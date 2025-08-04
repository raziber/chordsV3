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
  const { wordMetricsMap, charWidthMap, addWordMetric } = useMeasurementCache();
  const [wordMeasurementComplete, setWordMeasurementComplete] = useState(false);

  // Get unique word texts from the input text
  const uniqueWords = useMemo(() => {
    return getUniqueWordsFromText(text);
  }, [text]);

  const unmeasuredWords = useMemo(() => {
    return uniqueWords.filter((word) => !wordMetricsMap.has(word));
  }, [uniqueWords, wordMetricsMap]);

  const uniqueChars = useMemo(() => {
    const chars = new Set<string>();
    for (const char of text) {
      chars.add(char);
    }
    return Array.from(chars);
  }, [text]);

  const unmeasuredChars = useMemo(() => {
    return uniqueChars.filter((char) => !charWidthMap.has(char.charCodeAt(0)));
  }, [uniqueChars, charWidthMap]);

  const measurementText = useMemo(() => {
    const parts = [...unmeasuredWords, ...unmeasuredChars];
    if (!charWidthMap.has('-'.charCodeAt(0))) {
      parts.push('-');
    }
    if (!wordMetricsMap.has(' -')) {
      parts.push(' -');
    }
    return parts.join(' ');
  }, [unmeasuredWords, unmeasuredChars, charWidthMap, wordMetricsMap]);

  useEffect(() => {
    const complete = uniqueWords.every((word) => wordMetricsMap.has(word));
    setWordMeasurementComplete(complete);
  }, [uniqueWords, wordMetricsMap]);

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

