/**
 * Testing Screen - Demonstrates the new reusable LyricsWithChords component
 *
 * This page now shows how to easily use the LyricsWithChords component
 * anywhere in the app with minimal setup and full functionality.
 *
 * Author: Razi Berg
 */
import React from "react";
import { SafeAreaView, StyleSheet, View, Text, ScrollView } from "react-native";
import { LyricsWithChords } from "@/components/LyricsWithChords";
import { ChordData } from "@/types/chordVisualizer.types";
import {
  COLORS,
  ROW_VERTICAL_MARGIN,
} from "@/constants/chordVisualizerConstants";

// ======================= Sample Data =======================
const sampleLine1 = "Love of my life - you've hurt me";
const sampleChords1: ChordData[] = [
  { text: "A", position: 0.5 },
  { text: "F#m", position: 26.5 },
];

const sampleLine2 = "You've broken my heart and now you leave me";
const sampleChords2: ChordData[] = [
  { text: "G#m", position: 0 },
  { text: "Bm", position: 14.5 },
  { text: "E", position: 34 },
];

const sampleLine3 = "Love of my life can't you see?";
const sampleChords3: ChordData[] = [
  { text: "E7", position: 0 },
  { text: "A", position: 7.5 },
  { text: "D", position: 23.5 },
];

const sampleLine4 = "";
const sampleChords4: ChordData[] = [
  { text: "D", position: 0 },
  { text: "Bm", position: 1 },
  { text: "Em", position: 2 },
  { text: "A", position: 3 },
];

const sampleLine5 = "";
const sampleChords5: ChordData[] = [
  { text: "D", position: 0 },
  { text: "Bm", position: 1 },
  { text: "G", position: 2 },
  { text: "D", position: 3 },
  { text: "E", position: 4 },
];

const sampleLine6 = "And this is only lyrics";
const sampleChords6: ChordData[] = [];

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= Render =======================
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.content}>
          <Text style={styles.title}>🎵 Chord Visualizer</Text>
          <Text style={styles.subtitle}>
            Now using the new LyricsWithChords component!
          </Text>

          {/* Examples */}
          <View style={styles.examplesSection}>
            <Text style={styles.sectionTitle}>Simple Usage Examples:</Text>

            <View style={styles.exampleGroup}>
              <Text style={styles.exampleLabel}>Line By Line:</Text>
              <LyricsWithChords
                lyrics={sampleLine4}
                chords={sampleChords4}
                containerStyle={styles.exampleLine}
              />
              <LyricsWithChords
                lyrics={sampleLine5}
                chords={sampleChords5}
                containerStyle={styles.exampleLine}
              />
              <LyricsWithChords
                lyrics={sampleLine1}
                chords={sampleChords1}
                containerStyle={styles.exampleLine}
              />
              <LyricsWithChords
                lyrics={sampleLine2}
                chords={sampleChords2}
                containerStyle={styles.exampleLine}
              />
              <LyricsWithChords
                lyrics={sampleLine3}
                chords={sampleChords3}
                containerStyle={styles.exampleLine}
              />
              <LyricsWithChords
                lyrics={sampleLine4}
                chords={sampleChords4}
                containerStyle={styles.exampleLine}
              />
              <LyricsWithChords
                lyrics={sampleLine5}
                chords={sampleChords5}
                containerStyle={styles.exampleLine}
              />
              <LyricsWithChords
                lyrics={sampleLine6}
                chords={sampleChords6}
                containerStyle={styles.exampleLine}
              />
            </View>
          </View>

          {/* Usage Code Example */}
          <View style={styles.codeSection}>
            <Text style={styles.sectionTitle}>How to Use:</Text>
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

// Scale controls (place anywhere)
<ScaleControls title="Scale Settings" />

// With custom styling
<LyricsWithChords
  lyrics="Your lyrics"
  chords={chordsArray}
  containerStyle={{ marginVertical: 8 }}
/>`}
              </Text>
            </View>
          </View>

          {/* Benefits */}
          <View style={styles.benefitsSection}>
            <Text style={styles.sectionTitle}>Benefits of New Component:</Text>
            <Text style={styles.benefitItem}>
              ✅ Drop-in replacement - just provide lyrics & chords
            </Text>
            <Text style={styles.benefitItem}>
              ✅ Self-contained - all measurement logic included
            </Text>
            <Text style={styles.benefitItem}>
              ✅ Database-persisted scale settings
            </Text>
            <Text style={styles.benefitItem}>✅ No debugging clutter</Text>
            <Text style={styles.benefitItem}>
              ✅ Reusable anywhere in the app
            </Text>
            <Text style={styles.benefitItem}>
              ✅ Scale controls can be placed separately
            </Text>
            <Text style={styles.benefitItem}>
              ✅ Same functionality with 95% less code
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingVertical: 100,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: 24,
    fontStyle: "italic",
  },
  demonstrationSection: {
    marginVertical: 24,
    padding: 16,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  examplesSection: {
    marginVertical: 16,
    padding: 4,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  codeSection: {
    marginVertical: 16,
  },
  benefitsSection: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#f59e0b",
    marginBottom: 12,
  },
  sectionDescription: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 16,
    fontStyle: "italic",
  },
  lyricsContainer: {
    backgroundColor: "#111827",
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#4b5563",
  },
  exampleGroup: {
    borderWidth: 0,
    borderColor: "#4b5563",
  },
  exampleLabel: {
    fontSize: 14,
    color: "#e5e7eb",
    fontWeight: "500",
    marginBottom: 4,
  },
  exampleLine: {
    // backgroundColor: "#111827",
    padding: 0,
    marginBottom: ROW_VERTICAL_MARGIN,
    borderRadius: 0,
    borderWidth: 0,
    borderColor: "#4b5563",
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
  benefitItem: {
    fontSize: 14,
    color: "#e5e7eb",
    marginVertical: 2,
    paddingLeft: 8,
  },
});

export default ChordVisualizer;
