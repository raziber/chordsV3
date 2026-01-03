#include "PitchDetector.hpp"
#include <algorithm>
#include <cmath>

PitchDetector::PitchDetector(int sampleRate, int window, int hop)
    : sampleRate_(sampleRate), window_(window), hop_(hop), time_(0), hasResult_(false) {
  buffer_.reserve(window * 2);
}

void PitchDetector::push(const int16_t* pcm, int n) {
  for (int i = 0; i < n; ++i) {
    buffer_.push_back(static_cast<float>(pcm[i]) / 32768.0f);
    if (buffer_.size() >= static_cast<size_t>(window_)) {
      auto res = processWindow(buffer_.data());
      res.t = time_;
      last_ = res;
      hasResult_ = true;
      buffer_.erase(buffer_.begin(), buffer_.begin() + hop_);
      time_ += static_cast<double>(hop_) / sampleRate_;
    }
  }
}

bool PitchDetector::poll(PitchResult& out) {
  if (!hasResult_) return false;
  out = last_;
  hasResult_ = false;
  return true;
}

PitchResult PitchDetector::processWindow(const float* data) {
  int tauMin = sampleRate_ / 1200; // 1200 Hz
  int tauMax = sampleRate_ / 70;   // 70 Hz
  std::vector<float> diff(window_ / 2);
  std::vector<float> cmndf(window_ / 2);

  for (int tau = 0; tau < window_ / 2; ++tau) {
    float sum = 0.0f;
    for (int i = 0; i < window_ / 2; ++i) {
      float d = data[i] - data[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }
  cmndf[0] = 1.0f;
  float runningSum = 0.0f;
  for (int tau = 1; tau < window_ / 2; ++tau) {
    runningSum += diff[tau];
    cmndf[tau] = diff[tau] * tau / runningSum;
  }
  int tau = tauMin;
  float threshold = 0.1f;
  for (; tau < tauMax; ++tau) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 < tauMax && cmndf[tau + 1] < cmndf[tau]) tau++;
      break;
    }
  }
  float pitch = 0.0f;
  float conf = 0.0f;
  if (tau < tauMax) {
    pitch = static_cast<float>(sampleRate_) / tau;
    conf = 1.0f - cmndf[tau];
  }
  float rms = 0.0f;
  for (int i = 0; i < window_; ++i) rms += data[i] * data[i];
  rms = std::sqrt(rms / window_);
  return {pitch, conf, rms, 0.0};
}
