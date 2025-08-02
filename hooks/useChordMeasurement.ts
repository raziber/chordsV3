/**
 * Custom hook for unique chord measurement logic
 * Author: Razi Berg
 */
import { useState, useEffect, useMemo } from "react";
import { getUniqueChordTexts } from "@/utils/chordVisualizerUtils";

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
  const [chordMetrics, setChordMetrics] = useState<Map<string, ChordMetrics>>(
    new Map()
  );
  const [chordMeasurementComplete, setChordMeasurementComplete] =
    useState(false);

  // Get unique chord texts from chord array
  const uniqueChords = useMemo(() => {
    return getUniqueChordTexts([], chords, []);
  }, [chords]);

  // Auto-complete chord measurement if no chords
  useEffect(() => {
    if (uniqueChords.length === 0) {
      setChordMeasurementComplete(true);
    } else {
      setChordMeasurementComplete(false);
    }
  }, [uniqueChords.length]);

  const handleChordMeasurement = (
    chordText: string,
    width: number,
    height: number
  ) => {
    setChordMetrics((prev) => {
      const newMap = new Map(prev);
      newMap.set(chordText, {
        text: chordText,
        width,
        height,
      });

      // Check if all unique chords are measured
      if (newMap.size === uniqueChords.length) {
        setChordMeasurementComplete(true);
      }

      return newMap;
    });
  };

  // Helper function to get metrics for all chords
  const getAllChordMetrics = useMemo(() => {
    return chords
      .map((chord) => chordMetrics.get(chord.text))
      .filter(Boolean) as ChordMetrics[];
  }, [chords, chordMetrics]);

  return {
    // Main metrics map
    chordMetricsMap: chordMetrics,
    chordMeasurementComplete,

    // All chord metrics array
    chordMetrics: getAllChordMetrics,

    // Handler
    handleChordMeasurement,
  };
};
