/**
 * ChordMeasurementComponent - Handles measurement of unique chord dimensions
 *
 * This component takes all chords, extracts unique chord texts, and measures their
 * dimensions in a single location. It renders unique chords in a hidden view and
 * measures their layout when the view is rendered, providing callbacks for
 * measurement completion.
 *
 * Author: Razi Berg
 */
import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { hexToRgba } from "@/utils/hexToRgba";
import {
  CHORD_FONT_SIZE,
  CHORD_FONT_WEIGHT,
  CHORD_VERTICAL_PADDING,
  CHORD_HORIZONTAL_PADDING,
  CHORD_CONTAINER_RADIUS,
  CHORD_CONTAINER_HEIGHT,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import { ChordData } from "@/types/chordVisualizer.types";
import { getUniqueChordTexts } from "@/utils/chordVisualizerUtils";

// ======================= Types =======================
interface ChordMeasurementComponentProps {
  chords: ChordData[];
  showDebug: boolean;
  onChordMeasurement: (
    chordText: string,
    width: number,
    height: number
  ) => void;
}

// ======================= Component =======================
export function ChordMeasurementComponent({
  chords,
  showDebug,
  onChordMeasurement,
}: ChordMeasurementComponentProps) {
  // ======================= State =======================
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);

  // ======================= Hooks =======================
  const { accentColor } = useAccentColor();

  // ======================= Logic =======================
  // Get unique chord texts from chord array
  const uniqueChords = useMemo(() => {
    return getUniqueChordTexts([], chords, []);
  }, [chords]);

  // ======================= Render =======================
  return (
    <>
      {/* Unique chord measurement */}
      {uniqueChords.length > 0 && (
        <View
          style={[
            styles.chordMeasurementContainer,
            {
              borderColor: accentColor,
              backgroundColor: hexToRgba(accentColor, 0.1),
            },
            !showDebug && styles.hidden,
          ]}
        >
          <Text style={styles.measurementLabel}>
            Unique Chord Measurement ({uniqueChords.length} chords):
          </Text>
          <View style={styles.chordMeasurementWrapper}>
            {uniqueChords.map((chordText, index) => (
              <View
                key={`unique-chord-measure-${index}`}
                style={[
                  styles.chordMeasureContainer,
                  { backgroundColor: hexToRgba(accentColor, 0.2) },
                ]}
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  onChordMeasurement(chordText, width, height);
                }}
              >
                <Text
                  style={[styles.chordMeasureText, { color: accentColor }]}
                >
                  {chordText}
                </Text>
              </View>
            ))}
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
    borderRadius: 6,
    borderWidth: 1,
  },
  chordMeasurementWrapper: {
    flexDirection: "row",
    gap: 8,
  },
  chordMeasureContainer: {
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    alignItems: "center",
  },
  chordMeasureText: {
    fontWeight: CHORD_FONT_WEIGHT,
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
