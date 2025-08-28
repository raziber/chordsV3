#pragma once
#include <cstdint>
#include <vector>

struct PitchResult {
  float hz;
  float confidence;
  float rms;
  double t;
};

class PitchDetector {
 public:
  PitchDetector(int sampleRate, int window, int hop);
  void push(const int16_t* pcm, int n);
  bool poll(PitchResult& out);

 private:
  int sampleRate_;
  int window_;
  int hop_;
  double time_;
  std::vector<float> buffer_;
  bool hasResult_;
  PitchResult last_;

  PitchResult processWindow(const float* data);
};
