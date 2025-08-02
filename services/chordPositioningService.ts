/**
 * Chord Positioning Service - Handles chord positioning calculations
 *
 * This service provides functions for calculating chord positions based on
 * character metrics and line positioning data.
 *
 * Author: Razi Berg
 */
import {
  ChordData,
  PositionedChord,
  LineEndPosition,
  LineCharacterMetrics,
  LineBreakInfo,
} from "@/types/chordVisualizer.types";

/**
 * Calculates the positions of chords based on character metrics
 * This uses the character metrics to determine the x position of each chord
 * relative to the lyrics, ensuring proper alignment with the text.
 *
 * @param chordData - The chords that need to be positioned based on lyrics
 * @param lineCharMetrics - The character metrics for each line of lyrics
 * @returns An array of positioned chords with their calculated x positions
 */
export const calculateChordPositions = (
  chordData: ChordData[],
  lineCharMetrics: LineCharacterMetrics[]
): PositionedChord[] => {
  if (lineCharMetrics.length === 0) return [];

  return chordData.map((chord) => {
    const pos = chord.position;
    const charIndex = Math.floor(pos);
    const charMetric = lineCharMetrics.find(
      (char) => char.charIndex === charIndex
    );

    if (charMetric) {
      const fractionInChar = pos % 1;
      return {
        text: chord.text,
        lineIndex: charMetric.lineIndex,
        x: charMetric.x + fractionInChar * charMetric.width,
      };
    }
    return { text: chord.text, lineIndex: 0, x: 0 };
  });
};

/**
 * Calculate line end positions for layout purposes
 *
 * @param lineCharMetrics - The character metrics for each line
 * @param lineBreaks - Information about line breaks
 * @returns Array of line end positions
 */
export const calculateLineEndPositions = (
  lineCharMetrics: LineCharacterMetrics[],
  lineBreaks: LineBreakInfo[]
): LineEndPosition[] => {
  if (lineCharMetrics.length === 0 || lineBreaks.length === 0) return [];

  return lineBreaks.map((line) => {
    const lastCharOfLine = lineCharMetrics
      .filter((char) => char.lineIndex === line.lineIndex)
      .sort((a, b) => b.charIndex - a.charIndex)[0];

    if (lastCharOfLine) {
      const lineEndX = lastCharOfLine.x + lastCharOfLine.width;
      return { lineIndex: line.lineIndex, endX: lineEndX };
    }
    return { lineIndex: line.lineIndex, endX: 0 };
  });
};
