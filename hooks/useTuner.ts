// Hook for detecting pitch from microphone
// Author: Razi Berg

import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { autoCorrelate, getNoteData } from '@/utils/frequency';

const DEFAULT_NOTE = '—';

export const useTuner = () => {
  const [note, setNote] = useState(DEFAULT_NOTE);
  const [frequency, setFrequency] = useState(0);
  const [cents, setCents] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let context: any;
    let analyser: any;
    let buffer: Float32Array;
    const handleFrequency = (freq: number) => {
      const data = getNoteData(freq);
      setNote(data.note);
      setCents(data.cents);
      setFrequency(Number(freq.toFixed(1)));
    };
    const update = () => {
      analyser.getFloatTimeDomainData(buffer);
      const freq = autoCorrelate(buffer, context.sampleRate);
      if (freq > 0) handleFrequency(freq);
      requestAnimationFrame(update);
    };
    const start = async () => {
      context = new ((window as any).AudioContext || (window as any).webkitAudioContext)();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = context.createMediaStreamSource(stream);
      analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      buffer = new Float32Array(analyser.fftSize);
      source.connect(analyser);
      update();
    };
    start();
    return () => context?.close();
  }, []);
  return { note, frequency, cents };
};

export default useTuner;
