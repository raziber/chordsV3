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

  console.log(
    `🔧 Separated chords: ${preLine.length} pre-line, ${positioned.length} positioned, ${overflow.length} overflow`
  );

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

/**
 * Represents a single line of wrapped chords
 */
export interface ChordLine {
  chords: Array<{
    chord: ChordData;
    xPosition: number;
    chordIndex: number; // Original index in the chord array
  }>;
  lineWidth: number;
}

/**
 * Wraps chords into multiple lines based on available width
 */
export const wrapChords = (
  chords: ChordData[],
  chordMetrics: Array<{ text: string; width: number; height: number }>,
  availableWidth: number,
  gapBetweenChords: number
): ChordLine[] => {
  if (chords.length === 0) return [];

  const lines: ChordLine[] = [];
  let currentLine: ChordLine = { chords: [], lineWidth: 0 };

  chords.forEach((chord, index) => {
    // Find the metric for this chord
    const chordMetric = chordMetrics.find(
      (metric) => metric.text === chord.text
    );

    if (!chordMetric) {
      return;
    }

    // Calculate total width needed for this chord
    const chordWidth = chordMetric.width;
    const gapWidth = currentLine.chords.length > 0 ? gapBetweenChords : 0;
    const totalWidthNeeded = currentLine.lineWidth + gapWidth + chordWidth;

    // If this chord would exceed available width and we have chords in current line, start new line
    if (totalWidthNeeded > availableWidth && currentLine.chords.length > 0) {
      lines.push(currentLine);
      currentLine = { chords: [], lineWidth: 0 };
    }

    // Add chord to current line (recalculate position for new line)
    const xPosition =
      currentLine.lineWidth +
      (currentLine.chords.length > 0 ? gapBetweenChords : 0);
    currentLine.chords.push({
      chord,
      xPosition,
      chordIndex: index,
    });
    currentLine.lineWidth = xPosition + chordWidth;
  });

  // Add the last line if it has chords
  if (currentLine.chords.length > 0) {
    lines.push(currentLine);
  }

  return lines;
};

/**
 * Calculates total height needed for wrapped chord lines
 */
export const calculateWrappedChordsHeight = (
  chordLines: ChordLine[],
  chordContainerHeight: number,
  chordLineVerticalSpacing: number
): number => {
  if (chordLines.length === 0) return 0;

  // First line height + (additional lines * (height + spacing))
  return (
    chordContainerHeight +
    (chordLines.length - 1) * (chordContainerHeight + chordLineVerticalSpacing)
  );
};

/**
 * Extracts unique chord texts from multiple chord arrays
 */
export const getUniqueChordTexts = (
  preLineChords: ChordData[],
  positionedChords: ChordData[],
  overflowChords: ChordData[]
): string[] => {
  const allChords = [...preLineChords, ...positionedChords, ...overflowChords];
  const uniqueTexts = Array.from(new Set(allChords.map((chord) => chord.text)));
  return uniqueTexts;
};

/**
 * Extracts unique words from text with proper spacing preservation
 */
export const getUniqueWordsFromText = (text: string): string[] => {
  // This uses a regex to match words and their trailing spaces.
  // text.trimStart() removes leading spaces.
  // matchAll(/\S+(?:\s+)?/g) captures words with their trailing spaces (if any).
  // .map(...) normalizes any trailing spaces to a single space using .replace(/\s+$/, ' ').
  const wordsWithSpaces = Array.from(
    text.trimStart().matchAll(/\S+(?:\s+)?/g)
  ).map((match) => {
    const word = match[0];
    return word.endsWith(" ") ? word.replace(/\s+$/, " ") : word;
  });

  // Get unique words only
  const uniqueTexts = Array.from(new Set(wordsWithSpaces));
  return uniqueTexts;
};

/**
 * Checks if a chord position falls within a word's character range
 */
export const isChordWithinWordRange = (
  chordPosition: number,
  wordStart: number,
  wordEnd: number
): boolean => {
  return chordPosition >= wordStart && chordPosition < wordEnd + 1;
};
