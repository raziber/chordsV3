/**
 * DebugControlsComponent - Handles debug toggle and timing information
 * Author: Razi Berg
 */
import React from "react";
import { View, Text, Switch, StyleSheet } from "react-native";
import { COLORS } from "@/constants/chordVisualizerConstants";

// ======================= Types =======================
interface DebugControlsComponentProps {
  showDebug: boolean;
  measurementComplete: boolean;
  completionTime: number | null;
  onToggleDebug: (value: boolean) => void;
}

// ======================= Component =======================
export function DebugControlsComponent({
  showDebug,
  measurementComplete,
  completionTime,
  onToggleDebug,
}: DebugControlsComponentProps) {
  // ======================= Render =======================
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
        Debug Mode {showDebug ? "ON" : "OFF"} | Complete:{" "}
        {measurementComplete ? "YES" : "NO"}
        {completionTime && (
          <Text style={{ color: "#10B981", fontWeight: "600" }}>
            {" "}
            - Render Time: {completionTime.toFixed(2)}ms
          </Text>
        )}
      </Text>
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  debugToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 8,
    marginHorizontal: 48,
    marginBottom: 24,
    borderWidth: 0,
    borderColor: "#4900d0ff",
  },
  debugLabel: {
    color: "#9CA3AF",
    fontSize: 16,
    borderWidth: 0,
    borderColor: "#00ff6eff",
  },
});
