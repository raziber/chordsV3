/**
 * LyricsWithChordsExample - Example usage of the LyricsWithChords component
 *
 * Demonstrates how to use the LyricsWithChords component with sample data.
 * Shows both the lyrics/chords display and scale controls.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { LyricsWithChords } from "@/components/LyricsWithChords";
import { MeasurementCacheProvider } from '@/contexts/MeasurementCacheContext';
import { ScaleControls } from "@/components/ScaleControls";
import { ChordData } from "@/types/chordVisualizer.types";

// ======================= Sample Data =======================
const sampleLyricsLine1 = "Love of my life - you've hurt me";
const sampleChords1: ChordData[] = [
  { text: "A", position: 0.5 },
  { text: "F#m", position: 26.5 },
];

const sampleLyricsLine2 = "You've broken my heart and now you leave me";
const sampleChords2: ChordData[] = [
  { text: "G#m", position: 0 },
  { text: "Bm", position: 14.5 },
  { text: "E", position: 34 },
];

const sampleLyricsLine3 = "Love of my life can't you see?";
const sampleChords3: ChordData[] = [
  { text: "E7", position: 0 },
  { text: "A", position: 7.5 },
  { text: "D", position: 23.5 },
];

// ======================= Component =======================
export function LyricsWithChordsExample() {
  return (
    <MeasurementCacheProvider>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>🎵 Lyrics with Chords Example</Text>

      <Text style={styles.subtitle}>
        This demonstrates the reusable LyricsWithChords component
      </Text>

      {/* Scale Controls */}
      <ScaleControls title="📏 Scale Settings" />

      {/* Example lyrics with chords */}
      <View style={styles.lyricsSection}>
        <Text style={styles.sectionTitle}>Sample Song:</Text>

        <LyricsWithChords
          lyrics={sampleLyricsLine1}
          chords={sampleChords1}
          containerStyle={styles.lyricsLine}
        />

        <LyricsWithChords
          lyrics={sampleLyricsLine2}
          chords={sampleChords2}
          containerStyle={styles.lyricsLine}
        />

        <LyricsWithChords
          lyrics={sampleLyricsLine3}
          chords={sampleChords3}
          containerStyle={styles.lyricsLine}
        />
      </View>

      {/* Usage Examples */}
      <View style={styles.usageSection}>
        <Text style={styles.sectionTitle}>Usage Examples:</Text>

        <View style={styles.codeBlock}>
          <Text style={styles.codeText}>
            {`// Simple usage
<LyricsWithChords
  lyrics="Love of my life - you've hurt me"
  chords={[
    { text: "A", position: 0.5 },
    { text: "F#m", position: 26.5 }
  ]}
/>

// With custom styling
<LyricsWithChords
  lyrics="Your lyrics here"
  chords={chordsArray}
  containerStyle={{ marginVertical: 8 }}
/>

// Scale controls (can be anywhere in app)
<ScaleControls title="Scale Settings" />

// Scale controls with custom options
<ScaleControls
  showTextScale={true}
  showChordScale={false}
  title="Text Size Only"
  minScale={0.8}
  maxScale={1.5}
/>`}
          </Text>
        </View>
      </View>

      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>Features:</Text>
        <Text style={styles.featureText}>✅ Self-contained and reusable</Text>
        <Text style={styles.featureText}>
          ✅ Database-persisted scale settings
        </Text>
        <Text style={styles.featureText}>
          ✅ Automatic text measurement and positioning
        </Text>
        <Text style={styles.featureText}>✅ No debugging clutter</Text>
        <Text style={styles.featureText}>✅ Easy to integrate anywhere</Text>
        <Text style={styles.featureText}>✅ Responsive scaling and layout</Text>
      </View>
    </ScrollView>
    </MeasurementCacheProvider>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#f9fafb",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: 24,
    fontStyle: "italic",
  },
  lyricsSection: {
    marginVertical: 24,
    padding: 16,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  lyricsLine: {
    marginVertical: 8,
    paddingVertical: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#f59e0b",
    marginBottom: 12,
  },
  usageSection: {
    marginVertical: 16,
  },
  codeBlock: {
    backgroundColor: "#0f172a",
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#334155",
  },
  codeText: {
    fontSize: 11,
    color: "#e2e8f0",
    fontFamily: "monospace",
    lineHeight: 16,
  },
  featuresSection: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  featureText: {
    fontSize: 14,
    color: "#e5e7eb",
    marginVertical: 2,
    paddingLeft: 8,
  },
});
