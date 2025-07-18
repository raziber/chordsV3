/**
 * Utility functions for chord visualizer
 * Author: Razi Berg
 */

interface ChordData {
  text: string;
  position: number;
}

interface ChordSeparationResult {
  preLineChords: ChordData[];
  positionedChords: ChordData[];
  overflowChords: ChordData[];
}

interface WordWithSpaces {
  word: string;
  charStart: number;
  charEnd: number;
}

/**
 * Separates chords into pre-line, positioned, and overflow categories
 */
export const separateChords = (
  chordData: ChordData[],
  leadingWhitespaceCount: number,
  trimmedLyrics: string
): ChordSeparationResult => {
  const preLine: ChordData[] = [];
  const positioned: ChordData[] = [];
  const overflow: ChordData[] = [];

  chordData.forEach((chord) => {
    if (chord.position < leadingWhitespaceCount) {
      // Chord is above leading whitespace
      preLine.push(chord);
    } else {
      // Adjust position by removing leading whitespace offset
      const adjustedChord = {
        ...chord,
        position: chord.position - leadingWhitespaceCount,
      };

      const trimmedLength = trimmedLyrics.length - leadingWhitespaceCount;
      if (adjustedChord.position < trimmedLength) {
        positioned.push(adjustedChord);
      } else {
        overflow.push(adjustedChord);
      }
    }
  });

  // Sort all arrays by position
  preLine.sort((a, b) => a.position - b.position);
  positioned.sort((a, b) => a.position - b.position);
  overflow.sort((a, b) => a.position - b.position);

  return {
    preLineChords: preLine,
    positionedChords: positioned,
    overflowChords: overflow,
  };
};

/**
 * Splits lyrics into words while preserving spaces
 */
export const splitLyricsIntoWords = (finalLyrics: string): WordWithSpaces[] => {
  const words: WordWithSpaces[] = [];
  let charIndex = 0;

  // Split by spaces but keep track of character positions
  const parts = finalLyrics.split(/(\s+)/);

  // Group words with their trailing spaces
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.length > 0 && !/^\s+$/.test(part)) {
      // This is a word (not just whitespace)
      let wordWithSpace = part;

      // Check if next part is whitespace and add it to this word
      if (i + 1 < parts.length && /^\s+$/.test(parts[i + 1])) {
        wordWithSpace += parts[i + 1];
        i++; // Skip the next iteration since we consumed the space
      }

      words.push({
        word: wordWithSpace,
        charStart: charIndex,
        charEnd: charIndex + wordWithSpace.length - 1,
      });

      charIndex += wordWithSpace.length;
    }
  }

  return words;
};

/**
 * Calculates chord offset position based on accumulated widths
 */
export const calculateChordOffset = (
  chordIndex: number,
  chords: ChordData[],
  chordMetrics: Array<{ text: string; width: number; height: number }>,
  gapBetweenChords: number
): number => {
  let xOffset = 0;
  for (let i = 0; i < chordIndex; i++) {
    const chordMetric = chordMetrics.find(
      (metric) => metric.text === chords[i].text
    );
    if (chordMetric) {
      xOffset += chordMetric.width + gapBetweenChords;
    }
  }
  return xOffset;
};

/**
 * Calculates the dynamic first line inset based on measured pre-line chords
 */
export const calculateDynamicFirstLineInset = (
  preLineChords: { text: string; position: number }[],
  chordMetrics: { text: string; width: number }[],
  gapBetweenChords: number,
  externalChordsHorizontalMargin: number
): number => {
  if (preLineChords.length === 0) return 0;
  if (chordMetrics.length === 0) return 0;

  // Calculate total width needed for pre-line chords
  const totalChordWidth = preLineChords.reduce((total, chord, index) => {
    const chordMetric = chordMetrics.find(
      (metric) => metric.text === chord.text
    );
    const chordWidth = chordMetric ? chordMetric.width : 0;
    const gapAfter = index < preLineChords.length - 1 ? gapBetweenChords : 0;
    return total + chordWidth + gapAfter;
  }, 0);

  return totalChordWidth + externalChordsHorizontalMargin;
};

/**
 * Calculates the expected character count from words with spaces
 */
export const calculateExpectedCharCount = (
  wordsWithSpaces: WordWithSpaces[]
): number => {
  return wordsWithSpaces.reduce((total, word) => total + word.word.length, 0);
};
