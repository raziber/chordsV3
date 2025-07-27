/**
 * LyricsChordDisplay - Container component that renders multiple lyrics+chord lines
 *
 * This component replaces the separate ChordDisplayComponent and LyricsDisplayComponent
 * by rendering integrated lines where each line contains both lyrics and chords.
 *
 * Author: Razi Berg
 */
import React, { useMemo } from "react";
import { View, StyleSheet } from "react-native";
import { LyricsChordLine } from "./LyricsChordLine";
import {
  CONTENT_HORIZONTAL_PADDING,
  EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
} from "@/constants/chordVisualizerConstants";
import {
  LineBreakInfo,
  PositionedChord,
  WordWithSpaces,
  LineCharacterMetrics,
  LineEndPosition,
} from "@/types/chordVisualizer.types";

// ======================= Types =======================
interface LyricsChordDisplayProps {
  lineBreaks: LineBreakInfo[];
  wordsWithSpaces: WordWithSpaces[];
  positionedChords: PositionedChord[];
  lineCharMetrics: LineCharacterMetrics[];
  dynamicFirstLineInset: number;
  preLineChordLines: Array<{
    chords: Array<{
      chord: { text: string; position: number };
      xPosition: number;
      chordIndex: number;
    }>;
    lineWidth: number;
  }>;
  correctedOverflowChordLines: Array<{
    chords: Array<{
      chord: { text: string; position: number };
      xPosition: number;
      chordIndex: number;
    }>;
    lineWidth: number;
  }>;
  lineEndPositions: LineEndPosition[];
  showDebug: boolean;
}

// ======================= Component =======================
export function LyricsChordDisplay({
  lineBreaks,
  wordsWithSpaces,
  positionedChords,
  lineCharMetrics,
  dynamicFirstLineInset,
  preLineChordLines,
  correctedOverflowChordLines,
  lineEndPositions,
  showDebug,
}: LyricsChordDisplayProps) {
  // ======================= Logic =======================
  // Extract lyrics text for each line
  const lyricsLines = useMemo(() => {
    return lineBreaks.map((lineBreak) => {
      const lineWords = wordsWithSpaces.slice(
        lineBreak.wordStartIndex,
        lineBreak.wordEndIndex + 1
      );

      return lineWords.map((word) => word.word).join("");
    });
  }, [lineBreaks, wordsWithSpaces]);

  // Calculate overflow start position for the last line
  const lastLineOverflowStartX = useMemo(() => {
    if (lineEndPositions.length === 0) return 0;

    const lastLineIndex = lineBreaks.length - 1;
    const lastLineEndPosition = lineEndPositions.find(
      (pos) => pos.lineIndex === lastLineIndex
    );

    return lastLineEndPosition
      ? lastLineEndPosition.endX + EXTERNAL_CHORDS_HORIZONTAL_MARGIN
      : 0;
  }, [lineEndPositions, lineBreaks]);

  // ======================= Render =======================
  return (
    <View style={styles.container}>
      {lineBreaks.map((lineBreak, index) => {
        const isFirstLine = index === 0;
        const isLastLine = index === lineBreaks.length - 1;

        // Get pre-line chords for first line
        const preLineChords =
          isFirstLine && preLineChordLines.length > 0
            ? preLineChordLines[preLineChordLines.length - 1].chords // Get the last (closest to lyrics) pre-line chord line
            : [];

        // Get overflow chords for last line
        const overflowChords =
          isLastLine && correctedOverflowChordLines.length > 0
            ? correctedOverflowChordLines[0].chords // Get the first overflow chord line
            : [];

        return (
          <LyricsChordLine
            key={lineBreak.lineIndex}
            lineIndex={lineBreak.lineIndex}
            lyricsText={lyricsLines[index] || ""}
            lyricsStartX={isFirstLine ? dynamicFirstLineInset : 0}
            positionedChords={positionedChords}
            preLineChords={preLineChords}
            overflowChords={overflowChords}
            overflowStartX={lastLineOverflowStartX}
            showDebug={showDebug}
          />
        );
      })}
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: CONTENT_HORIZONTAL_PADDING,
    paddingVertical: 16,
  },
});
