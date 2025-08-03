/**
 * Scale Settings Test Component
 *
 * Simple test component to verify scale settings persistence works correctly.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";
import { useScaleSettings } from "@/hooks/useScaleSettings";
import { useAuth } from "@/contexts/AuthContext";
import { ExampleSong } from "@/components/ExampleSong";

// ======================= Component =======================
export const ScaleSettingsTest: React.FC = () => {
  const { user } = useAuth();
  const {
    textScale,
    chordScale,
    loading: isLoading,
    error,
    setTextScale,
    setChordScale,
  } = useScaleSettings();

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Scale Settings Test</Text>
        <Text style={styles.errorText}>
          Please sign in to test scale settings
        </Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Scale Settings Test</Text>
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧪 Scale Settings Test</Text>

      {error && <Text style={styles.errorText}>Error: {error}</Text>}

      <View style={styles.settingGroup}>
        <Text style={styles.label}>Text Scale: {textScale.toFixed(1)}x</Text>
        <Slider
          style={styles.slider}
          minimumValue={0.6}
          maximumValue={2.0}
          value={textScale}
          onValueChange={setTextScale}
          step={0.1}
          minimumTrackTintColor="#3b82f6"
          maximumTrackTintColor="#374151"
          thumbTintColor="#ffffff"
        />
      </View>

      <View style={styles.settingGroup}>
        <Text style={styles.label}>Chord Scale: {chordScale.toFixed(1)}x</Text>
        <Slider
          style={styles.slider}
          minimumValue={0.6}
          maximumValue={2.0}
          value={chordScale}
          onValueChange={setChordScale}
          step={0.1}
          minimumTrackTintColor="#3b82f6"
          maximumTrackTintColor="#374151"
          thumbTintColor="#ffffff"
        />
      </View>

      <Text style={styles.infoText}>
        Settings auto-save with 1-second debounce
      </Text>
    </View>
  );
};

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    margin: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#f59e0b",
    marginBottom: 16,
    textAlign: "center",
  },
  settingGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: "#f3f4f6",
    marginBottom: 8,
    fontWeight: "600",
  },
  slider: {
    width: "100%",
    height: 40,
  },
  errorText: {
    fontSize: 14,
    color: "#ef4444",
    textAlign: "center",
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: 16,
  },
  infoText: {
    fontSize: 12,
    color: "#9ca3af",
    textAlign: "center",
    fontStyle: "italic",
  },
});
