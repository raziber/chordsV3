/**
 * LyricsChordLine - Renders a single line with both lyrics and chords
 *
 * This component handles the rendering of one line that can contain:
 * - Lyrics text
 * - Chords positioned above the lyrics
 * - Pre-line chords (for the first line)
 * - Overflow chords (for the last line)
 *
 * Author: Razi Berg
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  LYRICS_FONT_SIZE,
  LYRICS_FONT_WEIGHT,
  CHORD_FONT_SIZE,
  CHORD_FONT_WEIGHT,
  CHORD_VERTICAL_PADDING,
  CHORD_HORIZONTAL_PADDING,
  CHORD_CONTAINER_RADIUS,
  CHORD_CONTAINER_HEIGHT,
  COLORS,
  EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
  PRE_LINE_CHORDS_TO_LYRICS_GAP,
} from "@/constants/chordVisualizerConstants";
import { PositionedChord, WordWithSpaces } from "@/types/chordVisualizer.types";

// ======================= Types =======================
interface LyricsChordLineProps {
  lineIndex: number;
  // Lyrics for this line
  lyricsText: string;
  lyricsStartX: number; // Inset for first line, 0 for others
  // Chords positioned above lyrics
  positionedChords: PositionedChord[];
  // Pre-line chords (only for first line)
  preLineChords?: Array<{
    chord: { text: string; position: number };
    xPosition: number;
    chordIndex: number;
  }>;
  // Overflow chords (only for last line)
  overflowChords?: Array<{
    chord: { text: string; position: number };
    xPosition: number;
    chordIndex: number;
  }>;
  overflowStartX?: number; // Start position for overflow chords
  showDebug: boolean;
}

// ======================= Component =======================
export function LyricsChordLine({
  lineIndex,
  lyricsText,
  lyricsStartX,
  positionedChords,
  preLineChords = [],
  overflowChords = [],
  overflowStartX = 0,
  showDebug,
}: LyricsChordLineProps) {
  // Filter chords for this specific line
  const linePositionedChords = positionedChords.filter(
    (chord) => chord.lineIndex === lineIndex
  );

  // ======================= Render =======================
  return (
    <View style={styles.lineContainer}>
      {/* Pre-line chords (only for first line) */}
      {lineIndex === 0 && preLineChords.length > 0 && (
        <View style={styles.preLineChordsContainer}>
          {preLineChords.map((chordData, index) => (
            <View
              key={`preline-${index}`}
              style={[
                styles.chordContainer,
                {
                  left: EXTERNAL_CHORDS_HORIZONTAL_MARGIN + chordData.xPosition,
                },
              ]}
            >
              <Text style={styles.chordText}>{chordData.chord.text}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Chords positioned above lyrics */}
      {linePositionedChords.length > 0 && (
        <View style={styles.positionedChordsContainer}>
          {linePositionedChords.map((chord, index) => (
            <View
              key={`positioned-${index}`}
              style={[
                styles.chordContainer,
                {
                  left: lyricsStartX + chord.x,
                },
              ]}
            >
              <Text style={styles.chordText}>{chord.text}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Lyrics line */}
      <View style={styles.lyricsContainer}>
        <View
          style={[styles.lyricsTextContainer, { marginLeft: lyricsStartX }]}
        >
          <Text style={styles.lyricsText}>{lyricsText}</Text>
        </View>
      </View>

      {/* Overflow chords (only for last line) */}
      {overflowChords.length > 0 && (
        <View style={styles.overflowChordsContainer}>
          {overflowChords.map((chordData, index) => (
            <View
              key={`overflow-${index}`}
              style={[
                styles.chordContainer,
                {
                  left: overflowStartX + chordData.xPosition,
                },
              ]}
            >
              <Text style={styles.chordText}>{chordData.chord.text}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Debug info */}
      {showDebug && (
        <View style={styles.debugContainer}>
          <Text style={styles.debugText}>
            Line {lineIndex}: {linePositionedChords.length} chords,{" "}
            {preLineChords.length} pre-line, {overflowChords.length} overflow
          </Text>
        </View>
      )}
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  lineContainer: {
    position: "relative",
    marginBottom: CHORD_CONTAINER_HEIGHT + 8, // Space for chords above + gap
  },
  preLineChordsContainer: {
    position: "absolute",
    top: -CHORD_CONTAINER_HEIGHT - 4,
    left: 0,
    right: 0,
    height: CHORD_CONTAINER_HEIGHT,
  },
  positionedChordsContainer: {
    position: "absolute",
    top: -CHORD_CONTAINER_HEIGHT - 4,
    left: 0,
    right: 0,
    height: CHORD_CONTAINER_HEIGHT,
  },
  overflowChordsContainer: {
    position: "absolute",
    top: LYRICS_FONT_SIZE + 8,
    left: 0,
    right: 0,
    height: CHORD_CONTAINER_HEIGHT,
  },
  chordContainer: {
    position: "absolute",
    backgroundColor: COLORS.chordBackground,
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    alignItems: "center",
    height: CHORD_CONTAINER_HEIGHT,
    justifyContent: "center",
  },
  chordText: {
    color: COLORS.chord,
    fontWeight: CHORD_FONT_WEIGHT,
    fontSize: CHORD_FONT_SIZE,
  },
  lyricsContainer: {
    flexDirection: "row",
  },
  lyricsTextContainer: {
    flex: 1,
  },
  lyricsText: {
    color: COLORS.lyrics,
    fontSize: LYRICS_FONT_SIZE,
    fontWeight: LYRICS_FONT_WEIGHT,
    letterSpacing: 1,
    lineHeight: LYRICS_FONT_SIZE * 1.2,
  },
  debugContainer: {
    marginTop: 4,
    padding: 4,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 4,
  },
  debugText: {
    color: COLORS.debugBlue,
    fontSize: 10,
    fontWeight: "500",
  },
});
