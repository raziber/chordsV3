/**
 * Debug components for chord visualizer
 * Author: Razi Berg
 */
import React from "react";
import { View, Text, StyleSheet, Switch } from "react-native";
import { COLORS } from "@/constants/chordVisualizerConstants";

interface ChordMeasurementPanelProps {
  chords: Array<{ text: string; position: number }>;
  title: string;
  onChordMeasurement: (
    index: number,
    width: number,
    height: number,
    text: string
  ) => void;
  showDebug: boolean;
}

export const ChordMeasurementPanel: React.FC<ChordMeasurementPanelProps> = ({
  chords,
  title,
  onChordMeasurement,
  showDebug,
}) => {
  if (chords.length === 0) return null;

  return (
    <View style={[styles.container, !showDebug && styles.hidden]}>
      <Text style={styles.label}>{title}:</Text>
      <View style={styles.wrapper}>
        {chords.map((chord, index) => (
          <View
            key={`chord-measure-${index}`}
            style={styles.chordContainer}
            onLayout={(event) => {
              const { width, height } = event.nativeEvent.layout;
              onChordMeasurement(index, width, height, chord.text);
            }}
          >
            <Text style={styles.chordText}>{chord.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

interface DebugInfoProps {
  showDebug: boolean;
  onToggleDebug: (value: boolean) => void;
  chordMetrics: any[];
  chordMeasurementComplete: boolean;
  overflowChordMetrics: any[];
  overflowChordMeasurementComplete: boolean;
  wordMetrics: any[];
  lineCharMetrics: any[];
  relativeCharMetrics: Map<any, any>;
  lineBreaks: any[];
  dynamicFirstLineInset: number;
  measurementComplete: boolean;
  completionTime: number | null;
}

export const DebugInfo: React.FC<DebugInfoProps> = ({
  showDebug,
  onToggleDebug,
  chordMetrics,
  chordMeasurementComplete,
  overflowChordMetrics,
  overflowChordMeasurementComplete,
  wordMetrics,
  lineCharMetrics,
  relativeCharMetrics,
  lineBreaks,
  dynamicFirstLineInset,
  measurementComplete,
  completionTime,
}) => {
  return (
    <View style={styles.debugToggle}>
      <Switch
        trackColor={{
          false: COLORS.switch.trackOff,
          true: COLORS.switch.trackOn,
        }}
        thumbColor={showDebug ? COLORS.switch.thumbOn : COLORS.switch.thumbOff}
        onValueChange={onToggleDebug}
        value={showDebug}
      />
      <Text style={styles.debugLabel}>
        Debug Mode {showDebug ? "ON" : "OFF"} - Chords: {chordMetrics.length}{" "}
        (Complete: {chordMeasurementComplete ? "YES" : "NO"}), Overflow:{" "}
        {overflowChordMetrics.length} (Complete:{" "}
        {overflowChordMeasurementComplete ? "YES" : "NO"}), Words:{" "}
        {wordMetrics.length}, Chars: {lineCharMetrics.length} (Rel:{" "}
        {relativeCharMetrics.size}), Lines: {lineBreaks.length}, Inset:{" "}
        {dynamicFirstLineInset}px, Complete:{" "}
        {measurementComplete ? "YES" : "NO"}
        {completionTime && (
          <Text style={styles.timerText}>
            {" "}
            - Render Time: {completionTime.toFixed(2)}ms
          </Text>
        )}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(248, 113, 113, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.chord,
  },
  hidden: {
    opacity: 0,
    position: "absolute",
    zIndex: -1,
  },
  label: {
    color: COLORS.debugBlue,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  wrapper: {
    flexDirection: "row",
    gap: 8,
  },
  chordContainer: {
    backgroundColor: COLORS.chordBackground,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignItems: "center",
  },
  chordText: {
    color: COLORS.chord,
    fontWeight: "bold",
    fontSize: 14,
  },
  debugToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 8,
    marginHorizontal: 48,
    marginBottom: 24,
  },
  debugLabel: {
    color: "#9CA3AF",
    fontSize: 16,
  },
  timerText: {
    color: "#10B981",
    fontWeight: "600",
  },
});
