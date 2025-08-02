/**
 * Custom hook for analyzing chord and lyrics relationships
 * Runs after chord and word measurements are complete
 * Author: Razi Berg
 */
import { useMemo, useState, useEffect } from "react";
import { ChordData } from "@/types/chordVisualizer.types";

interface AnalysisResult {
  totalCharacters: number;
  chordsAnalyzed: number;
  groups: Array<{
    type: "word only" | "chord only" | "word-chord" | "multi-chord";
    start: number;
    end: number;
    word?: string;
    chords?: string[];
  }>;
  analysisComplete: boolean;
}

export const useChordLyricsAnalysis = (
  chordMeasurementComplete: boolean,
  wordMeasurementComplete: boolean,
  originalLyrics: string,
  chordsToPosition: ChordData[],
  chordMetricsMap: Map<string, any>, // Replace 'any' with your chord metrics type
  wordMetricsMap: Map<string, any> // Replace 'any' with your word metrics type
): AnalysisResult | null => {
  const analysisResult = useMemo(() => {
    // Work with trimmed lyrics since chords have been adjusted for trimmed coordinates
    const trimmedLyrics = originalLyrics.trim();

    // Prepare chord positions lookup
    const chordPositionsMap = new Map();
    chordsToPosition.forEach((chord) => {
      const idx = Math.floor(chord.position);
      if (!chordPositionsMap.has(idx)) {
        chordPositionsMap.set(idx, []);
      }
      chordPositionsMap.get(idx).push(chord.text);
    });

    // Prepare word boundaries using TRIMMED lyrics
    // We'll use a regex to find word boundaries and their indices, but ensure only a single trailing space
    const wordRegex = /\S+(?:\s+)?/g;
    const wordMatches = Array.from(trimmedLyrics.matchAll(wordRegex));
    const wordBoundaries = wordMatches.map((match) => {
      let text = match[0];
      // If the word ends with spaces, reduce to a single space
      if (/\s+$/.test(text)) {
        text = text.replace(/\s+$/, " ");
      }
      // Adjust end index if we trimmed spaces
      const start = match.index ?? 0;
      const end = start + text.length - 1;
      return { start, end, text };
    });

    // Grouping results
    const groups: Array<{
      type: "word only" | "chord only" | "word-chord" | "multi-chord";
      start: number;
      end: number;
      word?: string;
      chords?: string[];
    }> = [];

    // Handle chord-only scenario when there are no lyrics
    if (trimmedLyrics.length === 0 && chordsToPosition.length > 0) {
      // Create chord-only groups for all chords when there are no lyrics
      chordsToPosition.forEach((chord) => {
        const chordIndex = Math.floor(chord.position);
        groups.push({
          type: "chord only",
          start: chordIndex,
          end: chordIndex,
          chords: [chord.text],
        });
      });
    } else {
      // Original logic for when there are lyrics
      let charIndex = 0;
      let wordIdx = 0;
      while (charIndex < trimmedLyrics.length) {
        // Check if we're at the start of a word
        const word = wordBoundaries[wordIdx];
        if (word && charIndex === word.start) {
          // Check for chords in this word
          let chordsInWord: string[] = [];
          for (let i = word.start; i <= word.end; i++) {
            if (chordPositionsMap.has(i)) {
              chordsInWord = chordsInWord.concat(chordPositionsMap.get(i));
            }
          }
          if (chordsInWord.length === 0) {
            groups.push({
              type: "word only",
              start: word.start,
              end: word.end,
              word: word.text,
            });
          } else if (chordsInWord.length === 1) {
            groups.push({
              type: "word-chord",
              start: word.start,
              end: word.end,
              word: word.text,
              chords: chordsInWord,
            });
          } else {
            groups.push({
              type: "multi-chord",
              start: word.start,
              end: word.end,
              word: word.text,
              chords: chordsInWord,
            });
          }
          charIndex = word.end + 1;
          wordIdx++;
          continue;
        }
        // If not in a word, check for chord only
        if (chordPositionsMap.has(charIndex)) {
          groups.push({
            type: "chord only",
            start: charIndex,
            end: charIndex,
            chords: chordPositionsMap.get(charIndex),
          });
        }
        charIndex++;
      }
    }

    // Count chords analyzed
    let chordsAnalyzed = 0;
    groups.forEach((g) => {
      if (g.chords) chordsAnalyzed += g.chords.length;
    });

    const totalCharacters = trimmedLyrics.length;

    return {
      totalCharacters,
      chordsAnalyzed,
      groups,
      analysisComplete: !!(chordMeasurementComplete && wordMeasurementComplete),
    };
  }, [
    chordMeasurementComplete,
    wordMeasurementComplete,
    originalLyrics,
    chordsToPosition,
    chordMetricsMap,
    wordMetricsMap,
  ]);

  // Only log when analysis is complete for the first time
  const [hasLogged, setHasLogged] = useState(false);
  useEffect(() => {
    if (analysisResult?.analysisComplete && !hasLogged) {
      console.log(
        `🔍 Analysis: ${analysisResult.groups.length} groups, ${analysisResult.chordsAnalyzed} chords analyzed`
      );
      setHasLogged(true);
    }
  }, [
    analysisResult?.analysisComplete,
    analysisResult?.groups.length,
    analysisResult?.chordsAnalyzed,
    hasLogged,
  ]);

  return analysisResult;
};
