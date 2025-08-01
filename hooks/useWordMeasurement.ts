/**
 * Custom hook for unique word measurement logic
 * Author: Razi Berg
 */
import { useState, useEffect, useMemo } from "react";
import { getUniqueWordsFromText } from "@/utils/chordVisualizerUtils";

interface WordMetrics {
  text: string;
  width: number;
  height: number;
}

interface WordData {
  text: string;
}

export const useWordMeasurement = (text: string) => {
  const [wordMetrics, setWordMetrics] = useState<Map<string, WordMetrics>>(
    new Map()
  );
  const [wordMeasurementComplete, setWordMeasurementComplete] = useState(false);

  // Get unique word texts from the input text
  const uniqueWords = useMemo(() => {
    return getUniqueWordsFromText(text);
  }, [text]);

  // Auto-complete word measurement if no words
  useEffect(() => {
    if (uniqueWords.length === 0) {
      setWordMeasurementComplete(true);
    } else {
      setWordMeasurementComplete(false);
    }
  }, [uniqueWords.length]);

  const handleWordMeasurement = (
    wordText: string,
    width: number,
    height: number
  ) => {
    setWordMetrics((prev) => {
      const newMap = new Map(prev);
      newMap.set(wordText, {
        text: wordText,
        width,
        height,
      });

      // Check if all unique words are measured
      if (newMap.size === uniqueWords.length) {
        setWordMeasurementComplete(true);
      }

      return newMap;
    });
  };

  return {
    // Main metrics map
    wordMetricsMap: wordMetrics,
    wordMeasurementComplete,

    // Unique words array
    uniqueWords,

    // Handler
    handleWordMeasurement,
  };
};
