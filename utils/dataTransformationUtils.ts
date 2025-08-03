/**
 * Data Transformation Utilities for Chord Visualizer
 *
 * This utility provides functions for converting between different data formats
 * used in the chord visualization system.
 *
 * Author: Razi Berg
 */

/**
 * Converts analysis result groups to words with chord format
 *
 * @param analysisResult - The analysis result containing groups
 * @returns Array of words with their metadata
 */
export const convertAnalysisToWordsWithChords = (analysisResult: any) => {
  if (!analysisResult?.groups) return [];

  return analysisResult.groups
    .filter((group: any) => group.word) // Only groups with words
    .map((group: any, index: number) => ({
      text: group.word!,
      wordIndex: index,
      start: group.start,
      end: group.end,
    }));
};

/**
 * Converts chord data to chord positions format
 *
 * @param chordData - Array of chord data objects
 * @returns Array of chord positions
 */
export const convertChordDataToPositions = (chordData: any[]) => {
  return chordData.map((chord) => ({
    chordText: chord.text,
    position: chord.position,
  }));
};

/**
 * Converts character width map to character widths array format
 *
 * @param charWidthMap - Map of character codes to widths
 * @param wordsWithChords - Array of words to process
 * @returns Array of character metrics for each word
 */
export const convertCharWidthMapToArray = (
  charWidthMap: Map<number, number>,
  wordsWithChords: any[]
) => {
  if (!charWidthMap || !wordsWithChords.length) return [];

  return wordsWithChords.map((word) => {
    const charMetrics: Array<{ char: string; width: number }> = [];
    const defaultWidth = charWidthMap.get(32) || 0;
    for (let i = 0; i < word.text.length; i++) {
      const charCode = word.text.charCodeAt(i);
      const width = charWidthMap.get(charCode) || defaultWidth;
      charMetrics.push({
        char: word.text[i],
        width: width,
      });
    }
    return charMetrics;
  });
};

/**
 * Builds relative character metrics from character width map and text
 *
 * @param charWidthMap - Map of character codes to widths
 * @param text - Text to process
 * @returns Map of character indices to relative character metrics
 */
export const buildRelativeCharMetrics = (
  charWidthMap: Map<number, number>,
  text: string
) => {
  if (charWidthMap.size === 0 || !text) return new Map();

  const newCharMetrics = new Map();
  const defaultWidth = charWidthMap.get(32) || 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const charCode = char.charCodeAt(0);
    const width = charWidthMap.get(charCode) || defaultWidth;
    newCharMetrics.set(i, {
      charIndex: i,
      wordIndex: -1, // We don't track word index in this approach
      relativeX: 0, // We don't need this for useGroupPositioning
      width: width,
    });
  }

  return newCharMetrics;
};
