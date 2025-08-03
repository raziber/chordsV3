/**
 * ScaleControls - Reusable component for adjusting text and chord scale settings
 *
 * Provides sliders and preset buttons for adjusting scale settings.
 * Settings are automatically saved to the database with debouncing.
 * Can be used anywhere in the app where scale adjustment is needed.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Slider from "@react-native-community/slider";
import {
  useScaleSettings,
  type UseScaleSettingsReturn,
} from "@/hooks/useScaleSettings";

// ======================= Types =======================
interface ScaleControlsProps {
  /** Whether to show the text scale control (default: true) */
  showTextScale?: boolean;
  /** Whether to show the chord scale control (default: true) */
  showChordScale?: boolean;
  /** Optional title for the controls section */
  title?: string;
  /** Optional container style override */
  containerStyle?: any;
  /** Minimum scale value (default: 0.65) */
  minScale?: number;
  /** Maximum scale value (default: 2.0) */
  maxScale?: number;
  /** Step size for sliders (default: 0.01) */
  stepSize?: number;
  /** Whether to show preset buttons (default: true) */
  showPresets?: boolean;
  /** Optional override for scale settings */
  scaleSettings?: UseScaleSettingsReturn;
}

// ======================= Component =======================
export function ScaleControls({
  showTextScale = true,
  showChordScale = true,
  title = "Scale Settings",
  containerStyle,
  minScale = 0.65,
  maxScale = 2.0,
  stepSize = 0.01,
  showPresets = true,
  scaleSettings,
}: ScaleControlsProps) {
  // ======================= Scale Settings =======================
  const internalScale = useScaleSettings();
  const {
    textScale,
    chordScale,
    loading,
    error,
    setTextScale,
    setChordScale,
  } = scaleSettings ?? internalScale;

  // ======================= Preset Values =======================
  const presetValues = [0.8, 1.0, 1.2, 1.5];

  // ======================= Render =======================
  if (loading) {
    return (
      <View style={[styles.container, containerStyle]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.loadingText}>Loading scale settings...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, containerStyle]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.errorText}>⚠️ {error}</Text>
      </View>
    );
  }

  // Don't show anything if neither scale control is enabled
  if (!showTextScale && !showChordScale) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        containerStyle,
        { borderWidth: 0, borderColor: "#d8dce2ff", gap: 12 },
      ]}
    >
      {title && <Text style={styles.title}>{title}</Text>}

      {/* Text Scale Control */}
      {showTextScale && (
        <View style={styles.scaleGroup}>
          <Text style={styles.scaleLabel}>
            Words & Spacing: {textScale.toFixed(2)}x
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={minScale}
            maximumValue={maxScale}
            value={textScale}
            onValueChange={setTextScale}
            step={stepSize}
            minimumTrackTintColor="#3b82f6"
            maximumTrackTintColor="#374151"
            thumbTintColor="#ffffff"
          />
          {showPresets && (
            <View style={styles.presetButtons}>
              {presetValues.map((value) => (
                <TouchableOpacity
                  key={value}
                  style={[
                    styles.presetButton,
                    Math.abs(textScale - value) < 0.01 &&
                      styles.presetButtonActive,
                  ]}
                  onPress={() => setTextScale(value)}
                >
                  <Text
                    style={[
                      styles.presetButtonText,
                      Math.abs(textScale - value) < 0.01 &&
                        styles.presetButtonTextActive,
                    ]}
                  >
                    {value}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Chord Scale Control */}
      {showChordScale && (
        <View style={styles.scaleGroup}>
          <Text style={styles.scaleLabel}>
            Chords: {chordScale.toFixed(2)}x
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={minScale}
            maximumValue={maxScale}
            value={chordScale}
            onValueChange={setChordScale}
            step={stepSize}
            minimumTrackTintColor="#3b82f6"
            maximumTrackTintColor="#374151"
            thumbTintColor="#ffffff"
          />
          {showPresets && (
            <View style={styles.presetButtons}>
              {presetValues.map((value) => (
                <TouchableOpacity
                  key={value}
                  style={[
                    styles.presetButton,
                    Math.abs(chordScale - value) < 0.01 &&
                      styles.presetButtonActive,
                  ]}
                  onPress={() => setChordScale(value)}
                >
                  <Text
                    style={[
                      styles.presetButtonText,
                      Math.abs(chordScale - value) < 0.01 &&
                        styles.presetButtonTextActive,
                    ]}
                  >
                    {value}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 0,
    borderColor: "#374151",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#f59e0b",
    textAlign: "center",
  },
  scaleGroup: {
    alignItems: "center",
    borderWidth: 0,
    borderColor: "#4b5563",
  },
  scaleLabel: {
    fontSize: 16,
    color: "#f3f4f6",
    marginBottom: 8,
    fontWeight: "600",
  },
  slider: {
    width: 200,
    height: 40,
  },
  presetButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  presetButton: {
    backgroundColor: "#374151",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#4b5563",
    minWidth: 40,
  },
  presetButtonActive: {
    backgroundColor: "#3b82f6",
    borderColor: "#2563eb",
  },
  presetButtonText: {
    color: "#e5e7eb",
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
  presetButtonTextActive: {
    color: "#ffffff",
    fontWeight: "600",
  },
  infoText: {
    fontSize: 11,
    color: "#9ca3af",
    textAlign: "center",
    fontStyle: "italic",
    marginTop: 8,
  },
  loadingText: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    fontStyle: "italic",
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
    textAlign: "center",
  },
});
