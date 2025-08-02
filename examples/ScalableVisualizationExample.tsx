/**
 * Example showing how to use the scale feature in GroupVisualizationComponent
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React, { useState } from "react";
import { View, Text, StyleSheet, Button } from "react-native";
import { GroupVisualizationComponent } from "@/components/chord-visualizer/GroupVisualizationComponent";

// ======================= Types =======================
interface ProcessedGroup {
  id: number;
  type: "word only" | "chord only" | "word-chord" | "multi-chord";
  wordWidth: number;
  wordText?: string;
  isWordVisible: boolean;
  start: number;
  end: number;
  chords?: string[];
  chordInfo?: {
    width: number;
    centerOffset: number;
  };
}

// ======================= Component =======================
export function ScalableVisualizationExample() {
  // ======================= Hooks =======================
  const [scale, setScale] = useState(1.0);
  const [chordScale, setChordScale] = useState(1.0);

  // ======================= Sample Data =======================
  const sampleGroups: ProcessedGroup[] = [
    {
      id: 1,
      type: "word-chord",
      wordWidth: 40,
      wordText: "Hello",
      isWordVisible: true,
      start: 0,
      end: 5,
      chords: ["C"],
      chordInfo: { width: 30, centerOffset: 20 },
    },
    {
      id: 2,
      type: "word-chord",
      wordWidth: 60,
      wordText: "world",
      isWordVisible: true,
      start: 6,
      end: 11,
      chords: ["Am"],
      chordInfo: { width: 35, centerOffset: 30 },
    },
    {
      id: 3,
      type: "word only",
      wordWidth: 50,
      wordText: "from",
      isWordVisible: true,
      start: 12,
      end: 16,
    },
    {
      id: 4,
      type: "word-chord",
      wordWidth: 80,
      wordText: "React",
      isWordVisible: true,
      start: 17,
      end: 22,
      chords: ["F"],
      chordInfo: { width: 25, centerOffset: 40 },
    },
  ];

  // ======================= Handlers =======================
  const handleScaleUp = () => setScale((prev) => Math.min(prev + 0.2, 2.0));
  const handleScaleDown = () => setScale((prev) => Math.max(prev - 0.2, 0.6));
  const handleReset = () => setScale(1.0);
  const handleChordScaleUp = () =>
    setChordScale((prev) => Math.min(prev + 0.2, 2.0));
  const handleChordScaleDown = () =>
    setChordScale((prev) => Math.max(prev - 0.2, 0.6));
  const handleChordReset = () => setChordScale(1.0);

  // ======================= Render =======================
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📏 Scalable Visualization Example</Text>

      <View style={styles.controls}>
        <Text style={styles.scaleText}>Words: {scale.toFixed(1)}x</Text>
        <View style={styles.buttonContainer}>
          <Button title="- Smaller" onPress={handleScaleDown} />
          <Button title="Reset" onPress={handleReset} />
          <Button title="+ Larger" onPress={handleScaleUp} />
        </View>
      </View>

      <View style={styles.controls}>
        <Text style={styles.scaleText}>Chords: {chordScale.toFixed(1)}x</Text>
        <View style={styles.buttonContainer}>
          <Button title="- Smaller" onPress={handleChordScaleDown} />
          <Button title="Reset" onPress={handleChordReset} />
          <Button title="+ Larger" onPress={handleChordScaleUp} />
        </View>
      </View>

      <Text style={styles.description}>
        ⚡ Words, spacing, and margins scale dynamically{"\n"}
        🎵 Chords now scale independently for perfect sizing
      </Text>

      <GroupVisualizationComponent
        processedGroups={sampleGroups}
        showDebug={true}
        containerWidth={350}
        scale={scale}
        chordScale={chordScale}
      />
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#111827",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#f59e0b",
    marginBottom: 16,
    textAlign: "center",
  },
  controls: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    alignItems: "center",
  },
  scaleText: {
    fontSize: 16,
    color: "#f3f4f6",
    marginBottom: 8,
    fontWeight: "600",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
  },
  description: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
});
