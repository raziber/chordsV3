/**
 * Tiny facade over native tuner JSI.
 * Author: Razi Berg
 */

export type PitchFrame = {
  hz: number;
  confidence: number;
  rms: number;
  t: number;
};

export interface TunerAPI {
  start(opts?: { sampleRate?: number; window?: number; hop?: number }): Promise<void>;
  stop(): Promise<void>;
  subscribe(cb: (f: PitchFrame) => void): () => void;
}

export const Tuner: TunerAPI = (globalThis as any).Tuner;
