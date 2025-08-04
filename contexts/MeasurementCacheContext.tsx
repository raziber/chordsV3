/**
 * MeasurementCacheContext - Shares chord, word, and character measurements
 * Author: Razi Berg
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ChordMetrics {
  text: string;
  width: number;
  height: number;
}

interface WordMetrics {
  text: string;
  width: number;
  height: number;
}

interface MeasurementCacheContextValue {
  chordMetricsMap: Map<string, ChordMetrics>;
  wordMetricsMap: Map<string, WordMetrics>;
  charWidthMap: Map<number, number>;
  addChordMetric: (text: string, width: number, height: number) => void;
  addWordMetric: (text: string, width: number, height: number) => void;
  addCharWidth: (charCode: number, width: number) => void;
}

const MeasurementCacheContext = createContext<MeasurementCacheContextValue | null>(
  null,
);

export const MeasurementCacheProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [chordMetricsMap, setChordMetricsMap] = useState<
    Map<string, ChordMetrics>
  >(new Map());
  const [wordMetricsMap, setWordMetricsMap] = useState<
    Map<string, WordMetrics>
  >(new Map());
  const [charWidthMap, setCharWidthMap] = useState<Map<number, number>>(
    new Map(),
  );

  const addChordMetric = (text: string, width: number, height: number) => {
    setChordMetricsMap((prev) => {
      if (prev.has(text)) return prev;
      const newMap = new Map(prev);
      newMap.set(text, { text, width, height });
      return newMap;
    });
  };

  const addWordMetric = (text: string, width: number, height: number) => {
    setWordMetricsMap((prev) => {
      if (prev.has(text)) return prev;
      const newMap = new Map(prev);
      newMap.set(text, { text, width, height });
      return newMap;
    });
  };

  const addCharWidth = (charCode: number, width: number) => {
    setCharWidthMap((prev) => {
      if (prev.has(charCode)) return prev;
      const newMap = new Map(prev);
      newMap.set(charCode, width);
      return newMap;
    });
  };

  return (
    <MeasurementCacheContext.Provider
      value={{
        chordMetricsMap,
        wordMetricsMap,
        charWidthMap,
        addChordMetric,
        addWordMetric,
        addCharWidth,
      }}
    >
      {children}
    </MeasurementCacheContext.Provider>
  );
};

export const useMeasurementCache = () => {
  const context = useContext(MeasurementCacheContext);
  if (!context) {
    throw new Error(
      'useMeasurementCache must be used within MeasurementCacheProvider',
    );
  }
  return context;
};

