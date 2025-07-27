/**
 * ChordMeasurementComponent - Handles measurement of chord dimensions
 *
 * This component measures the dimensions of pre-line and overflow chords
 * and provides callbacks for measurement completion.
 * It does this by rendering the chords in a hidden view
 * and measuring their layout when the view is rendered.
 *
 * Author: Razi Berg
 */
import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  CHORD_FONT_SIZE,
  CHORD_VERTICAL_PADDING,
  CHORD_HORIZONTAL_PADDING,
  CHORD_CONTAINER_RADIUS,
  CHORD_CONTAINER_HEIGHT,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import { ChordData } from "@/types/chordVisualizer.types";

// ======================= Types =======================
interface ChordMeasurementComponentProps {
  preLineChords: ChordData[];
  positionedChords: ChordData[];
  overflowChords: ChordData[];
  showDebug: boolean;
  onChordMeasurement: (
    index: number,
    width: number,
    height: number,
    text: string
  ) => void;
  onPositionedChordMeasurement: (
    index: number,
    width: number,
    height: number,
    text: string
  ) => void;
  onOverflowChordMeasurement: (
    index: number,
    width: number,
    height: number,
    text: string
  ) => void;
}

// ======================= Component =======================
export function ChordMeasurementComponent({
  preLineChords,
  positionedChords,
  overflowChords,
  showDebug,
  onChordMeasurement,
  onPositionedChordMeasurement,
  onOverflowChordMeasurement,
}: ChordMeasurementComponentProps) {
  // ======================= State =======================
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);

  // ======================= Render =======================
  return (
    <>
      {/* Pre-line chord measurement */}
      {preLineChords.length > 0 && (
        <View
          style={[
            styles.chordMeasurementContainer,
            !showDebug && styles.hidden,
          ]}
        >
          <Text style={styles.measurementLabel}>
            Pre-line Chord Measurement:
          </Text>
          <View style={styles.chordMeasurementWrapper}>
            {preLineChords.map((chord, index) => (
              <View
                key={`chord-measure-${index}`}
                style={styles.chordMeasureContainer}
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  onChordMeasurement(index, width, height, chord.text);
                }}
              >
                <Text style={styles.chordMeasureText}>{chord.text}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Positioned chord measurement */}
      {positionedChords.length > 0 && (
        <View
          style={[
            styles.chordMeasurementContainer,
            !showDebug && styles.hidden,
          ]}
        >
          <Text style={styles.measurementLabel}>
            Positioned Chord Measurement:
          </Text>
          <View style={styles.chordMeasurementWrapper}>
            {positionedChords.map((chord, index) => (
              <View
                key={`positioned-chord-measure-${index}`}
                style={styles.chordMeasureContainer}
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  onPositionedChordMeasurement(
                    index,
                    width,
                    height,
                    chord.text
                  );
                }}
              >
                <Text style={styles.chordMeasureText}>{chord.text}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Overflow chord measurement */}
      {overflowChords.length > 0 && (
        <View
          style={[
            styles.chordMeasurementContainer,
            !showDebug && styles.hidden,
          ]}
        >
          <Text style={styles.measurementLabel}>
            Overflow Chord Measurement:
          </Text>
          <View style={styles.chordMeasurementWrapper}>
            {overflowChords.map((chord, index) => (
              <View
                key={`overflow-chord-measure-${index}`}
                style={styles.chordMeasureContainer}
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  onOverflowChordMeasurement(index, width, height, chord.text);
                }}
              >
                <Text style={styles.chordMeasureText}>{chord.text}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Debug: Chord Container Height Testing */}
      {showDebug && (
        <View style={styles.chordMeasurementContainer}>
          <Text style={styles.measurementLabel}>
            Chord Container Height Debug:
          </Text>
          <Text style={styles.measurementLabel}>
            Expected: {CHORD_CONTAINER_HEIGHT}px | Measured:{" "}
            {measuredHeight ? measuredHeight.toFixed(1) : "..."}px
          </Text>
          <View style={styles.debugWrapper}>
            {/* Expected height chord */}
            <View style={styles.debugContainer}>
              <Text style={styles.debugLabel}>
                Expected ({CHORD_CONTAINER_HEIGHT}px)
              </Text>
              <View
                style={[
                  styles.chordMeasureContainer,
                  { height: CHORD_CONTAINER_HEIGHT },
                ]}
              >
                <Text style={styles.chordMeasureText}>Am7</Text>
              </View>
            </View>

            {/* Measured height chord */}
            <View style={styles.debugContainer}>
              <Text style={styles.debugLabel}>
                Measured ({measuredHeight ? measuredHeight.toFixed(1) : "..."}
                px)
              </Text>
              <View
                style={styles.chordMeasureContainer}
                onLayout={(event) => {
                  const { height } = event.nativeEvent.layout;
                  setMeasuredHeight(height);
                }}
              >
                <Text style={styles.chordMeasureText}>Am7</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  chordMeasurementContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(248, 113, 113, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.chord,
  },
  chordMeasurementWrapper: {
    flexDirection: "row",
    gap: 8,
  },
  chordMeasureContainer: {
    backgroundColor: COLORS.chordBackground,
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    alignItems: "center",
  },
  chordMeasureText: {
    color: COLORS.chord,
    fontWeight: "bold",
    fontSize: CHORD_FONT_SIZE,
  },
  hidden: {
    opacity: 0,
    position: "absolute",
    zIndex: -1,
  },
  measurementLabel: {
    color: COLORS.debugBlue,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  debugContainer: {
    alignItems: "center",
    marginHorizontal: 4,
  },
  debugWrapper: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  debugLabel: {
    color: COLORS.debugBlue,
    fontSize: 10,
    fontWeight: "500",
    marginBottom: 4,
    textAlign: "center",
  },
});
