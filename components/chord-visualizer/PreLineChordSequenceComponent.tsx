/**
 * PreLineChordSequenceComponent - Displays pre-line chords as a sequence for debug
 * Author: Razi Berg
 */
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  CHORD_FONT_SIZE,
  CHORD_VERTICAL_PADDING,
  CHORD_HORIZONTAL_PADDING,
  CHORD_CONTAINER_RADIUS,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import { ChordData } from "@/types/chordVisualizer.types";

// ======================= Types =======================
interface PreLineChordSequenceComponentProps {
  preLineChords: ChordData[];
  showDebug: boolean;
}

// ======================= Component =======================
export function PreLineChordSequenceComponent({
  preLineChords,
  showDebug,
}: PreLineChordSequenceComponentProps) {
  if (preLineChords.length === 0 || !showDebug) {
    return null;
  }

  // ======================= Render =======================
  return (
    <View style={styles.preLineContainer}>
      <Text style={styles.preLineLabel}>Pre-line chords (sequence):</Text>
      <View style={styles.preLineChords}>
        {preLineChords.map((chord, index) => (
          <View key={`preline-${index}`} style={styles.preLineChord}>
            <Text style={styles.preLineChordText}>{chord.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  preLineContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  preLineLabel: {
    color: "#60A5FA",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  preLineChords: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  preLineChord: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    borderWidth: 1,
    borderColor: "#60A5FA",
  },
  preLineChordText: {
    color: "#93C5FD",
    fontSize: CHORD_FONT_SIZE,
    fontWeight: "600",
  },
});
