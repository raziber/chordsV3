/**
 * ChordDisplayComponent - Handles rendering of positioned chords in lines
 * Author: Razi Berg
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  CHORD_FONT_SIZE,
  CHORD_FONT_WEIGHT,
  CHORD_VERTICAL_PADDING,
  CHORD_HORIZONTAL_PADDING,
  CHORD_CONTAINER_RADIUS,
  CHORD_CONTAINER_HEIGHT,
  CHORD_LINE_VERTICAL_SPACING,
  EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
  SPACING_ABOVE_CHORD,
  GAP_BETWEEN_CHORDS,
  CONTENT_HORIZONTAL_PADDING,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import {
  LineBreakInfo,
  PositionedChord,
  LineEndPosition,
  ChordMetrics,
} from "@/types/chordVisualizer.types";
import { ChordLine } from "@/utils/chordVisualizerUtils";

// ======================= Types =======================
interface ChordDisplayComponentProps {
  lineBreaks: LineBreakInfo[];
  positionedChords: PositionedChord[];
  preLineChordLines: ChordLine[];
  correctedOverflowChordLines: ChordLine[];
  lineEndPositions: LineEndPosition[];
  chordMetrics: ChordMetrics[];
  positionedChordMetrics: ChordMetrics[];
  overflowChordMetrics: ChordMetrics[];
  screenWidth: number;
  showDebug: boolean;
  availableWidth: number;
}

// ======================= Component =======================
export function ChordDisplayComponent({
  lineBreaks,
  positionedChords,
  preLineChordLines,
  correctedOverflowChordLines,
  lineEndPositions,
  chordMetrics,
  positionedChordMetrics,
  overflowChordMetrics,
  screenWidth,
  showDebug,
  availableWidth,
}: ChordDisplayComponentProps) {
  // ======================= Render =======================
  return (
    <>
      {lineBreaks.map((line) => {
        // Get chords for this line
        const chordsForLine = positionedChords.filter(
          (chord) => chord.lineIndex === line.lineIndex
        );

        // Check if this is the last line for overflow chords
        const isLastLine = line.lineIndex === lineBreaks.length - 1;
        const lineEndPosition = lineEndPositions.find(
          (pos) => pos.lineIndex === line.lineIndex
        );

        return (
          <View
            key={`chord-line-${line.lineIndex}`}
            style={styles.chordLineContainer}
          >
            {/* Pre-line chords for first line */}
            {line.lineIndex === 0 &&
              preLineChordLines.length > 0 &&
              preLineChordLines.map((chordLine, lineIndex) => (
                <View
                  key={`preline-line-${lineIndex}`}
                  style={{
                    position: "absolute",
                    top:
                      (lineIndex - preLineChordLines.length + 1) *
                      CHORD_CONTAINER_HEIGHT,
                  }}
                >
                  {chordLine.chords.map((chordItem, chordIndex) => (
                    <View
                      key={`preline-chord-${lineIndex}-${chordIndex}`}
                      style={[
                        styles.chord,
                        {
                          left: chordItem.xPosition,
                          transform: [{ translateX: "0%" }], // Override the -50% transform for pre-line chords
                        },
                      ]}
                    >
                      <Text style={styles.chordText}>
                        {chordItem.chord.text}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}

            {/* Chords for this line */}
            {chordsForLine.map((chord, chordIndex) => (
              <View
                key={`chord-${line.lineIndex}-${chordIndex}`}
                style={[
                  styles.chord,
                  {
                    left: chord.x,
                  },
                ]}
              >
                <Text style={styles.chordText}>{chord.text}</Text>
              </View>
            ))}

            {/* Overflow chords for last line */}
            {isLastLine &&
              correctedOverflowChordLines.length > 0 &&
              lineEndPosition &&
              correctedOverflowChordLines.map((chordLine, lineIndex) => {
                // Calculate available width for overflow chords
                const containerLeft =
                  lineIndex === 0
                    ? lineEndPosition.endX + EXTERNAL_CHORDS_HORIZONTAL_MARGIN
                    : EXTERNAL_CHORDS_HORIZONTAL_MARGIN;

                // Calculate remaining width from container start to screen edge
                const remainingWidth =
                  screenWidth - CONTENT_HORIZONTAL_PADDING - containerLeft;
                const containerWidth = Math.max(0, remainingWidth);

                return (
                  <View
                    key={`overflow-line-${lineIndex}`}
                    style={{
                      position: "absolute",
                      top:
                        lineIndex *
                        (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING),
                      left: containerLeft,
                      width: containerWidth,
                    }}
                  >
                    {chordLine.chords.map((chordItem, chordIndex) => (
                      <View
                        key={`overflow-chord-${lineIndex}-${chordIndex}`}
                        style={[
                          styles.chord,
                          {
                            left: chordItem.xPosition,
                            top: 0,
                            transform: [{ translateX: "0%" }], // Override the -50% transform for overflow chords
                          },
                        ]}
                      >
                        <Text style={styles.chordText}>
                          {chordItem.chord.text}
                        </Text>
                      </View>
                    ))}
                  </View>
                );
              })}

            {/* Debug markers and indicators */}
            {showDebug && (
              <>
                {/* Pre-line chord position markers */}
                {line.lineIndex === 0 &&
                  preLineChordLines.length > 0 &&
                  preLineChordLines.map((chordLine, lineIndex) =>
                    chordLine.chords.map((chordItem, chordIndex) => (
                      <React.Fragment
                        key={`preline-markers-${lineIndex}-${chordIndex}`}
                      >
                        {/* Chord start marker */}
                        <View
                          style={[
                            styles.chordPositionMarker,
                            {
                              left:
                                EXTERNAL_CHORDS_HORIZONTAL_MARGIN +
                                chordItem.xPosition,
                              top:
                                -CHORD_CONTAINER_HEIGHT -
                                (preLineChordLines.length - 1 - lineIndex) *
                                  (CHORD_CONTAINER_HEIGHT +
                                    CHORD_LINE_VERTICAL_SPACING) -
                                10,
                              backgroundColor: "#60A5FA", // Different color for pre-line chords
                            },
                          ]}
                        />
                        {/* Chord end marker */}
                        <View
                          style={[
                            styles.chordPositionMarker,
                            {
                              left:
                                EXTERNAL_CHORDS_HORIZONTAL_MARGIN +
                                chordItem.xPosition +
                                (chordMetrics.find(
                                  (m) => m.text === chordItem.chord.text
                                )?.width || 0),
                              top:
                                -CHORD_CONTAINER_HEIGHT -
                                (preLineChordLines.length - 1 - lineIndex) *
                                  (CHORD_CONTAINER_HEIGHT +
                                    CHORD_LINE_VERTICAL_SPACING) -
                                10,
                              backgroundColor: "#34D399", // Green for end markers
                              width: 1,
                            },
                          ]}
                        />
                      </React.Fragment>
                    ))
                  )}

                {/* Available width indicator line */}
                {line.lineIndex === 0 && (
                  <View
                    style={[
                      styles.availableWidthLine,
                      {
                        left: availableWidth,
                        top: -CHORD_CONTAINER_HEIGHT - 50,
                        height: 100,
                      },
                    ]}
                  />
                )}

                {/* Chord position markers for this line */}
                {chordsForLine.map((chord, chordIndex) => (
                  <View
                    key={`chord-marker-${line.lineIndex}-${chordIndex}`}
                    style={[
                      styles.chordPositionMarker,
                      {
                        left: chord.x,
                        top: -10,
                      },
                    ]}
                  />
                ))}

                {/* Overflow chord position markers for last line */}
                {isLastLine &&
                  correctedOverflowChordLines.length > 0 &&
                  lineEndPosition &&
                  correctedOverflowChordLines.map((chordLine, lineIndex) =>
                    chordLine.chords.map((chordItem, chordIndex) => (
                      <React.Fragment
                        key={`overflow-markers-${lineIndex}-${chordIndex}`}
                      >
                        {/* Chord start marker */}
                        <View
                          style={[
                            styles.chordPositionMarker,
                            {
                              left:
                                (lineIndex === 0
                                  ? lineEndPosition.endX +
                                    EXTERNAL_CHORDS_HORIZONTAL_MARGIN
                                  : EXTERNAL_CHORDS_HORIZONTAL_MARGIN) +
                                chordItem.xPosition,
                              top:
                                lineIndex *
                                  (CHORD_CONTAINER_HEIGHT +
                                    CHORD_LINE_VERTICAL_SPACING) -
                                10,
                              backgroundColor: "#D1D5DB", // Different color for overflow chords
                            },
                          ]}
                        />
                        {/* Chord end marker */}
                        <View
                          style={[
                            styles.chordPositionMarker,
                            {
                              left:
                                (lineIndex === 0
                                  ? lineEndPosition.endX +
                                    EXTERNAL_CHORDS_HORIZONTAL_MARGIN
                                  : EXTERNAL_CHORDS_HORIZONTAL_MARGIN) +
                                chordItem.xPosition +
                                (overflowChordMetrics.find(
                                  (m) => m.text === chordItem.chord.text
                                )?.width || 0),
                              top:
                                lineIndex *
                                  (CHORD_CONTAINER_HEIGHT +
                                    CHORD_LINE_VERTICAL_SPACING) -
                                10,
                              backgroundColor: "#34D399", // Green for end markers
                              width: 1,
                            },
                          ]}
                        />
                      </React.Fragment>
                    ))
                  )}
              </>
            )}
          </View>
        );
      })}
    </>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  chordLineContainer: {
    position: "relative",
  },
  chord: {
    position: "absolute",
    top: 0,
    backgroundColor: COLORS.chordBackground,
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    alignItems: "center",
    transform: [{ translateX: "-50%" }],
  },
  chordText: {
    color: COLORS.chord,
    fontWeight: CHORD_FONT_WEIGHT,
    fontSize: CHORD_FONT_SIZE,
  },
  chordPositionMarker: {
    position: "absolute",
    top: -10,
    width: 2,
    height: 50,
    backgroundColor: "#FF6B6B",
    opacity: 0.8,
    zIndex: 5,
    transform: [{ translateX: -1 }],
  },
  availableWidthLine: {
    position: "absolute",
    width: 3,
    backgroundColor: "#F59E0B",
    opacity: 0.9,
    zIndex: 10,
  },
});
