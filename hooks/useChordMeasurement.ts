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

export const useChordMeasurement = (
  preLineChords: ChordData[],
  positionedChords: ChordData[],
  overflowChords: ChordData[]
) => {
  const [chordMetrics, setChordMetrics] = useState<Map<string, ChordMetrics>>(
    new Map()
  );
  const [chordMeasurementComplete, setChordMeasurementComplete] =
    useState(false);

  // Get unique chord texts from all chord arrays
  const uniqueChords = useMemo(() => {
    return getUniqueChordTexts(preLineChords, positionedChords, overflowChords);
  }, [preLineChords, positionedChords, overflowChords]);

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

  // Helper functions to get metrics for specific chord categories
  const getPreLineChordMetrics = useMemo(() => {
    return preLineChords
      .map((chord) => chordMetrics.get(chord.text))
      .filter(Boolean) as ChordMetrics[];
  }, [preLineChords, chordMetrics]);

  const getPositionedChordMetrics = useMemo(() => {
    return positionedChords
      .map((chord) => chordMetrics.get(chord.text))
      .filter(Boolean) as ChordMetrics[];
  }, [positionedChords, chordMetrics]);

  const getOverflowChordMetrics = useMemo(() => {
    return overflowChords
      .map((chord) => chordMetrics.get(chord.text))
      .filter(Boolean) as ChordMetrics[];
  }, [overflowChords, chordMetrics]);

  return {
    // Main metrics map
    chordMetricsMap: chordMetrics,
    chordMeasurementComplete,

    // Legacy compatibility - specific metrics arrays for each category
    chordMetrics: getPreLineChordMetrics,
    positionedChordMetrics: getPositionedChordMetrics,
    overflowChordMetrics: getOverflowChordMetrics,

    // Legacy compatibility - completion flags
    positionedChordMeasurementComplete: chordMeasurementComplete,
    overflowChordMeasurementComplete: chordMeasurementComplete,

    // Handler
    handleChordMeasurement,
  };
};
