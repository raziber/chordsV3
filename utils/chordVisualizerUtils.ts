/**
 * Utility functions for chord visualizer
 * Author: Razi Berg
 */

interface ChordData {
  text: string;
  position: number;
}

interface WordWithSpaces {
  word: string;
  charStart: number;
  charEnd: number;
}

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
 * Calculates the expected character count from words with spaces
 */
export const calculateExpectedCharCount = (
  wordsWithSpaces: WordWithSpaces[]
): number => {
  return wordsWithSpaces.reduce((total, word) => total + word.word.length, 0);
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

/**
 * Calculates chord position within a word (0-1)
 */
export const calculatePositionInWord = (
  chordPos: number,
  wordStart: number,
  charWidths: number[],
  totalWidth: number,
) => {
  const rel = chordPos - wordStart;
  const i = Math.floor(rel);
  const offset =
    charWidths.slice(0, i).reduce((s, w) => s + w, 0) +
    (charWidths[i] || 0) * (rel - i);
  return totalWidth ? offset / totalWidth : 0.5;
};
