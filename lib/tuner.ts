/**
 * Tuner - thin wrapper around native JSI bridge
 * Author: Razi Berg
 */
import { NativeModules } from 'react-native';

NativeModules.TunerInstaller?.install();

export type PitchFrame = {
  hz: number;
  confidence: number;
  rms: number;
  t: number;
};

export const Tuner = {
  start: async (_opts?: unknown) => (global as any).Tuner?.start?.(_opts),
  stop: async () => (global as any).Tuner?.stop?.(),
  subscribe: (cb: (f: PitchFrame) => void) =>
    (global as any).Tuner?.subscribe?.(cb) ?? (() => {}),
};
