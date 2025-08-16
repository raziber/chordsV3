// Utility functions for tuner operations
// Author: Razi Berg

// ================== Constants ==================
const A4_FREQUENCY = 440;
const SEMITONES = 12;
const CENTS_PER_SEMITONE = 100;
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const RMS_THRESHOLD = 0.01;
const GOOD_CORRELATION = 0.9;

// ================== Helpers ==================
export const getNoteData = (frequency: number) => {
  const midi = Math.round(SEMITONES * Math.log2(frequency / A4_FREQUENCY) + 69);
  const noteFrequency = A4_FREQUENCY * Math.pow(2, (midi - 69) / SEMITONES);
  const cents = Math.round(
    SEMITONES * CENTS_PER_SEMITONE * Math.log2(frequency / noteFrequency)
  );
  const note = NOTE_NAMES[midi % NOTE_NAMES.length];
  return { note, cents };
};

const rootMeanSquare = (buffer: Float32Array) => {
  let sum = 0;
  for (const v of buffer) sum += v * v;
  return Math.sqrt(sum / buffer.length);
};

// ================== Pitch Detection ==================
export const autoCorrelate = (buffer: Float32Array, sampleRate: number) => {
  const size = buffer.length;
  const maxSamples = Math.floor(size / 2);
  if (rootMeanSquare(buffer) < RMS_THRESHOLD) return -1;
  let bestOffset = -1;
  let bestCorrelation = 0;
  let lastCorrelation = 1;

  for (let offset = 0; offset < maxSamples; offset += 1) {
    let correlation = 0;
    for (let i = 0; i < maxSamples; i += 1) {
      correlation += Math.abs(buffer[i] - buffer[i + offset]);
    }
    correlation = 1 - correlation / maxSamples;
    if (correlation > GOOD_CORRELATION && correlation > lastCorrelation) {
      bestCorrelation = correlation;
      bestOffset = offset;
    } else if (bestCorrelation > GOOD_CORRELATION && correlation < lastCorrelation) {
      return sampleRate / bestOffset;
    }
    lastCorrelation = correlation;
  }
  return bestCorrelation > GOOD_CORRELATION ? sampleRate / bestOffset : -1;
};
