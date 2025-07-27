/**
 * LyricsDisplayComponent - Handles rendering of lyrics in lines with debug info
 * Author: Razi Berg
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  LYRICS_FONT_SIZE,
  LINE_TOP_PADDING,
  SPACING_ABOVE_CHORD,
  CHORD_CONTAINER_HEIGHT,
  CHORD_LINE_VERTICAL_SPACING,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import {
  LineBreakInfo,
  LineCharacterMetrics,
  WordWithSpaces,
  PositionedChord,
} from "@/types/chordVisualizer.types";
import { ChordLine } from "@/utils/chordVisualizerUtils";

// ======================= Types =======================
interface LyricsDisplayComponentProps {
  lineBreaks: LineBreakInfo[];
  wordsWithSpaces: WordWithSpaces[];
  dynamicFirstLineInset: number;
  preLineChordLines: ChordLine[];
  correctedOverflowChordLines: ChordLine[];
  positionedChords: PositionedChord[];
  lineCharMetrics: LineCharacterMetrics[];
  leadingWhitespaceCount: number;
  showDebug: boolean;
}

// ======================= Component =======================
export function LyricsDisplayComponent({
  lineBreaks,
  wordsWithSpaces,
  dynamicFirstLineInset,
  preLineChordLines,
  correctedOverflowChordLines,
  positionedChords,
  lineCharMetrics,
  leadingWhitespaceCount,
  showDebug,
}: LyricsDisplayComponentProps) {
  // ======================= Render =======================
  return (
    <>
      {lineBreaks.map((line) => {
        // Get chords for this line
        const chordsForLine = positionedChords.filter(
          (chord) => chord.lineIndex === line.lineIndex
        );

        // Get words for this line
        const wordsForLine = wordsWithSpaces.slice(
          line.wordStartIndex,
          line.wordEndIndex + 1
        );

        // Check if this is the last line for overflow chords
        const isLastLine = line.lineIndex === lineBreaks.length - 1;

        return (
          <View
            key={line.lineIndex}
            style={[
              styles.lineContainer,
              (chordsForLine.length > 0 ||
                (line.lineIndex === 0 && preLineChordLines.length > 0) ||
                (isLastLine && correctedOverflowChordLines.length > 0)) &&
                styles.lineContainerWithChords,
              // First line: Add extra top spacing when pre-line chords wrap to multiple lines
              line.lineIndex === 0 &&
                preLineChordLines.length > 1 && {
                  marginTop:
                    SPACING_ABOVE_CHORD +
                    (preLineChordLines.length - 1) *
                      (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING),
                },
              // Additional bottom padding for last line when overflow chords are wrapped
              isLastLine &&
                correctedOverflowChordLines.length > 1 && {
                  paddingBottom:
                    (correctedOverflowChordLines.length - 1) *
                    (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING),
                },
            ]}
          >
            {/* Lyrics for this line */}
            <View style={styles.lineWordsContainer}>
              {/* First line spacer for inset */}
              {line.lineIndex === 0 && (
                <View
                  style={[
                    styles.firstLineSpacer,
                    { width: dynamicFirstLineInset },
                  ]}
                />
              )}
              {wordsForLine.map((wordData, wordIndex) => (
                <View
                  key={`line-${line.lineIndex}-word-${wordIndex}`}
                  style={styles.characterContainer}
                >
                  {wordData.word.split("").map((char, charIndex) => (
                    <Text
                      key={`line-${line.lineIndex}-word-${wordIndex}-char-${charIndex}`}
                      style={styles.lyricsChar}
                    >
                      {char}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            {/* Debug: Character position markers for this line */}
            {showDebug &&
              lineCharMetrics
                .filter((charMetric) => charMetric.lineIndex === line.lineIndex)
                .map((charMetric) => (
                  <View
                    key={`char-marker-${charMetric.charIndex}`}
                    style={[
                      styles.charMarker,
                      {
                        left: charMetric.x,
                        top: -5,
                      },
                    ]}
                  />
                ))}

            {/* Debug: Line boundary marker */}
            {showDebug && (
              <View style={styles.lineMarker}>
                <Text style={styles.lineMarkerText}>
                  Line {line.lineIndex} (chars{" "}
                  {line.charStartIndex + leadingWhitespaceCount}-
                  {line.charEndIndex + leadingWhitespaceCount})
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  lineContainer: {
    position: "relative",
    borderWidth: 0,
    borderColor: "#6B7280",
  },
  lineContainerWithChords: {
    paddingTop: LINE_TOP_PADDING,
    marginTop: SPACING_ABOVE_CHORD,
  },
  lineWordsContainer: {
    flexDirection: "row",
    flexWrap: "nowrap",
  },
  firstLineSpacer: {
    height: 1,
  },
  characterContainer: {
    flexDirection: "row",
  },
  lyricsChar: {
    color: COLORS.lyrics,
    fontSize: LYRICS_FONT_SIZE,
    letterSpacing: 1,
  },
  charMarker: {
    position: "absolute",
    top: -5,
    width: 0.5,
    height: 40,
    backgroundColor: "#10B981",
    opacity: 0.7,
    transform: [{ translateX: -0.25 }],
  },
  lineMarker: {
    position: "absolute",
    top: -10,
    left: 0,
    backgroundColor: "rgba(34, 197, 94, 0.2)",
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
  lineMarkerText: {
    color: "#22C55E",
    fontSize: 10,
    fontWeight: "600",
  },
});
