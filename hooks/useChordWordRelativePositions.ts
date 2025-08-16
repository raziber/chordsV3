import { useMemo } from "react";
import {
  isChordWithinWordRange,
  calculatePositionInWord,
} from "@/utils/chordVisualizerUtils";

interface WordWithChords {
  text: string;
  wordIndex: number;
  start: number;
  end: number;
}

interface ChordPosition {
  chordText: string;
  position: number;
}

interface RelativePosition {
  chordText: string;
  chordPosition: number;
  wordIndex: number;
  wordText: string;
  positionInWord: number;
  charStart: number;
  charEnd: number;
}

interface CharMetric {
  char: string;
  width: number;
}

interface WordMetric {
  text: string;
  width: number;
}

export function useChordWordRelativePositions(
  wordsWithChords: WordWithChords[],
  chordPositions: ChordPosition[],
  charWidthsArray: CharMetric[][],
  wordMetricsMap?: Map<string, WordMetric>
): RelativePosition[] {
  return useMemo(() => {
    // Don't process if we don't have character width data
    if (
      !charWidthsArray.length ||
      charWidthsArray.some((wordChars) =>
        wordChars.some((char) => char.width === 0)
      )
    ) {
      return [];
    }

    const results: RelativePosition[] = [];

    for (const { chordText, position: chordPosition } of chordPositions) {
      const word = wordsWithChords.find((w) =>
        isChordWithinWordRange(chordPosition, w.start, w.end)
      );

      if (!word) {
        continue;
      }

      const charWidths =
        charWidthsArray[word.wordIndex]?.map((cm) => cm.width) || [];

      if (charWidths.length === 0) {
        console.log(`⚠️ No character widths for word "${word.text}"`);
        results.push({
          chordText,
          chordPosition,
          wordIndex: word.wordIndex,
          wordText: word.text,
          positionInWord: 0.5,
          charStart: word.start,
          charEnd: word.end,
        });
        continue;
      }

      if (chordPosition === word.start || chordPosition === word.end) {
        results.push({
          chordText,
          chordPosition,
          wordIndex: word.wordIndex,
          wordText: word.text,
          positionInWord: chordPosition === word.start ? 0 : 1,
          charStart: word.start,
          charEnd: word.end,
        });
      } else {
        const wordMetric = wordMetricsMap?.get(word.text);
        const totalWordWidth =
          wordMetric?.width || charWidths.reduce((sum, w) => sum + w, 0);
        const positionInWord = calculatePositionInWord(
          chordPosition,
          word.start,
          charWidths,
          totalWordWidth,
        );
        results.push({
          chordText,
          chordPosition,
          wordIndex: word.wordIndex,
          wordText: word.text,
          positionInWord: Math.max(0, Math.min(positionInWord, 1)),
          charStart: word.start,
          charEnd: word.end,
        });
      }
    }

    return results;
  }, [wordsWithChords, chordPositions, charWidthsArray, wordMetricsMap]);
}
