/**
 * Tuner - mock tuner emitting fake pitch data
 * Author: Razi Berg
 */
export type TunerReading = {
  hz: number;
  confidence: number;
  rms: number;
  t: number;
};

export type TunerCallback = (reading: TunerReading) => void;

const subscribers = new Set<TunerCallback>();
let interval: NodeJS.Timeout | null = null;

const EMIT_INTERVAL_MS = 50;
const MOCK_BASE_HZ = 440;
const MOCK_VARIANCE = 20;

function emitReading() {
  const reading: TunerReading = {
    hz: MOCK_BASE_HZ + Math.random() * MOCK_VARIANCE - MOCK_VARIANCE / 2,
    confidence: Math.random(),
    rms: Math.random(),
    t: Date.now(),
  };

  subscribers.forEach((cb) => cb(reading));
}

export const Tuner = {
  start(_opts?: Record<string, unknown>) {
    if (interval) return;
    interval = setInterval(emitReading, EMIT_INTERVAL_MS);
  },
  stop() {
    if (!interval) return;
    clearInterval(interval);
    interval = null;
  },
  subscribe(cb: TunerCallback) {
    subscribers.add(cb);
    return () => {
      subscribers.delete(cb);
    };
  },
};
