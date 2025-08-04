/**
 * MeasurementCacheContext - Shares chord, word, and character measurements
 * Author: Razi Berg
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  loaded: boolean;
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
  const [loaded, setLoaded] = useState(false);
  const [chordMetricsMap, setChordMetricsMap] = useState<
    Map<string, ChordMetrics>
  >(new Map());
  const [wordMetricsMap, setWordMetricsMap] = useState<
    Map<string, WordMetrics>
  >(new Map());
  const [charWidthMap, setCharWidthMap] = useState<Map<number, number>>(
    new Map(),
  );

  useEffect(() => {
    const loadCache = async () => {
      try {
        const [chords, words, chars] = await AsyncStorage.multiGet([
          'chord-metrics-cache',
          'word-metrics-cache',
          'char-width-cache',
        ]);
        if (chords[1]) {
          const parsedChords: ChordMetrics[] = JSON.parse(chords[1]);
          setChordMetricsMap(new Map(parsedChords.map((m) => [m.text, m])));
        }
        if (words[1]) {
          const parsedWords: WordMetrics[] = JSON.parse(words[1]);
          setWordMetricsMap(new Map(parsedWords.map((m) => [m.text, m])));
        }
        if (chars[1]) {
          const parsedChars: Array<[number, number]> = JSON.parse(chars[1]);
          setCharWidthMap(new Map(parsedChars));
        }
      } catch {
        // ignore storage errors
      } finally {
        setLoaded(true);
      }
    };
    loadCache();
  }, []);

  const persistChords = (map: Map<string, ChordMetrics>) => {
    AsyncStorage.setItem('chord-metrics-cache', JSON.stringify([...map.values()]));
  };

  const persistWords = (map: Map<string, WordMetrics>) => {
    AsyncStorage.setItem('word-metrics-cache', JSON.stringify([...map.values()]));
  };

  const persistChars = (map: Map<number, number>) => {
    AsyncStorage.setItem('char-width-cache', JSON.stringify([...map.entries()]));
  };

  const addChordMetric = (text: string, width: number, height: number) => {
    setChordMetricsMap((prev) => {
      if (prev.has(text)) return prev;
      const newMap = new Map(prev);
      newMap.set(text, { text, width, height });
      persistChords(newMap);
      return newMap;
    });
  };

  const addWordMetric = (text: string, width: number, height: number) => {
    setWordMetricsMap((prev) => {
      if (prev.has(text)) return prev;
      const newMap = new Map(prev);
      newMap.set(text, { text, width, height });
      persistWords(newMap);
      return newMap;
    });
  };

  const addCharWidth = (charCode: number, width: number) => {
    setCharWidthMap((prev) => {
      if (prev.has(charCode)) return prev;
      const newMap = new Map(prev);
      newMap.set(charCode, width);
      persistChars(newMap);
      return newMap;
    });
  };

  return (
    <MeasurementCacheContext.Provider
      value={{
        chordMetricsMap,
        wordMetricsMap,
        charWidthMap,
        loaded,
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

