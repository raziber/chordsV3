/**
 * Custom hook for unique chord measurement logic
 * Author: Razi Berg
 */
import { useState, useEffect, useMemo } from 'react';
import { getUniqueChordTexts } from '@/utils/chordVisualizerUtils';
import { useMeasurementCache } from '@/contexts/MeasurementCacheContext';

interface ChordMetrics {
  text: string;
  width: number;
  height: number;
}

interface ChordData {
  text: string;
  position: number;
}

export const useChordMeasurement = (chords: ChordData[]) => {
  const { chordMetricsMap, addChordMetric, loaded } = useMeasurementCache();
  const [chordMeasurementComplete, setChordMeasurementComplete] =
    useState(false);

  // Get unique chord texts from chord array
  const uniqueChords = useMemo(() => {
    return getUniqueChordTexts([], chords, []);
  }, [chords]);

  // Determine which chords still need measurement
  const chordsToMeasure = useMemo(() => {
    if (!loaded) return chords;
    return chords.filter((chord) => !chordMetricsMap.has(chord.text));
  }, [chords, chordMetricsMap, loaded]);

  useEffect(() => {
    if (!loaded) return;
    const complete = uniqueChords.every((ch) => chordMetricsMap.has(ch));
    setChordMeasurementComplete(complete);
  }, [uniqueChords, chordMetricsMap, loaded]);

  const handleChordMeasurement = (
    chordText: string,
    width: number,
    height: number,
  ) => {
    addChordMetric(chordText, width, height);
  };

  // Helper function to get metrics for all chords
  const chordMetrics = useMemo(() => {
    if (!loaded) return [];
    return chords
      .map((chord) => chordMetricsMap.get(chord.text))
      .filter(Boolean) as ChordMetrics[];
  }, [chords, chordMetricsMap, loaded]);

  return {
    chordMetricsMap,
    chordMeasurementComplete,
    chordMetrics,
    handleChordMeasurement,
    chordsToMeasure,
  };
};

