/**
 * Custom hook for unique word measurement logic
 * Author: Razi Berg
 */
import { useState, useEffect, useMemo } from 'react';
import { getUniqueWordsFromText } from '@/utils/chordVisualizerUtils';
import { useMeasurementCache } from '@/contexts/MeasurementCacheContext';

interface WordMetrics {
  text: string;
  width: number;
  height: number;
}

export const useWordMeasurement = (text: string) => {
  const { wordMetricsMap, charWidthMap, addWordMetric, loaded } =
    useMeasurementCache();
  const [wordMeasurementComplete, setWordMeasurementComplete] = useState(false);

  // Get unique word texts from the input text
  const uniqueWords = useMemo(() => {
    return getUniqueWordsFromText(text);
  }, [text]);

  const unmeasuredWords = useMemo(() => {
    if (!loaded) return uniqueWords;
    return uniqueWords.filter((word) => !wordMetricsMap.has(word));
  }, [uniqueWords, wordMetricsMap, loaded]);

  const uniqueChars = useMemo(() => {
    const chars = new Set<string>();
    for (const char of text) {
      chars.add(char);
    }
    return Array.from(chars);
  }, [text]);

  const unmeasuredChars = useMemo(() => {
    if (!loaded) return uniqueChars;
    return uniqueChars.filter((char) => !charWidthMap.has(char.charCodeAt(0)));
  }, [uniqueChars, charWidthMap, loaded]);

  const measurementText = useMemo(() => {
    const parts = [...unmeasuredWords, ...unmeasuredChars];
    if (loaded && !charWidthMap.has('-'.charCodeAt(0))) {
      parts.push('-');
    }
    if (loaded && !wordMetricsMap.has(' -')) {
      parts.push(' -');
    }
    return parts.join(' ');
  }, [
    unmeasuredWords,
    unmeasuredChars,
    charWidthMap,
    wordMetricsMap,
    loaded,
  ]);

  useEffect(() => {
    if (!loaded) return;
    const complete = uniqueWords.every((word) => wordMetricsMap.has(word));
    setWordMeasurementComplete(complete);
  }, [uniqueWords, wordMetricsMap, loaded]);

  const handleWordMeasurement = (
    wordText: string,
    width: number,
    height: number,
  ) => {
    addWordMetric(wordText, width, height);
  };

  return {
    wordMetricsMap,
    wordMeasurementComplete,
    uniqueWords,
    handleWordMeasurement,
    measurementText,
  };
};

