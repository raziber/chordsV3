/**
 * Testing Screen - Demonstrates the new reusable LyricsWithChords component
 *
 * This page now shows how to easily use the LyricsWithChords component
 * anywhere in the app with minimal setup and full functionality.
 *
 * Author: Razi Berg
 */
import React from "react";
import { StyleSheet, View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ExampleSong } from "@/components/ExampleSong";
import { ChordDiagram } from "@/components/ChordDiagram";
import SkiaTest from "@/components/debug/SkiaTest";
import { COLORS } from "@/constants/chordVisualizerConstants";
import DustSeparator from "@/components/ui/DustSeparator";

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= Render =======================
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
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

          {/* Skia Test Section */}
          <View style={styles.examplesSection}>
            <Text style={styles.sectionTitle}>🎨 Skia Graphics Test:</Text>
            <SkiaTest />
          </View>

          {/* Chord Diagram Section */}
          <View style={styles.examplesSection}>
            <Text style={styles.sectionTitle}>Chord Diagrams:</Text>
            <View style={styles.exampleGroup}>
              <ChordDiagram
                name="C"
                frets={[-1, 3, 2, 0, 1, 0]}
                fingers={[null, 3, 2, null, 1, null]}
              />
              <ChordDiagram
                name="Bm"
                frets={[-1, 2, 4, 4, 3, 2]}
                fingers={[null, 1, 3, 4, 2, 1]}
                barres={[
                  { fret: 2, start: 1, end: 5, finger: 1 },
                  { fret: 3, start: 0, end: 2, finger: 6 },
                ]}
              />
            </View>
          </View>

          {/* Examples */}
          <View style={styles.examplesSection}>
            <Text style={styles.sectionTitle}>Simple Usage Examples:</Text>

            <View style={styles.exampleGroup}>
              <ExampleSong
                title="Line By Line:"
                containerStyle={styles.exampleSong}
              />
            </View>
          </View>

          <DustSeparator
            title="Verse"
            width={{ mode: "percent", value: 0.9 }}
            sizeMode="power"
            sizeCurve={8} // >1 => skew small
            coreRadiusMin={0.2}
            coreRadiusMax={2.0}
            spreadCenter={15}
            spreadEdge={7}
            spreadCurve={1.4} // grows faster near edges
            color="#FF2A00"
            titleColor="#d24a19ff"
            fontSize={20}
          />

          {/* Usage Code Example */}
          <View style={styles.codeSection}>
            <Text style={styles.sectionTitle}>How to Use:</Text>
            <View style={styles.codeBlock}>
              <Text style={styles.codeText}>
                {`// Example song component (perfect for demos/settings)
<ExampleSong />

// With custom title
<ExampleSong title="Song Preview:" />

// Without the title line, custom styling
<ExampleSong
  showTitle={false}
  containerStyle={{ marginVertical: 16 }}
  lineStyle={{ marginBottom: 6 }}
/>

// Individual lyrics with chords
<LyricsWithChords
  lyrics="Love of my life - you've hurt me"
  chords={[
    { text: "A", position: 0.5 },
    { text: "F#m", position: 26.5 }
  ]}
/>`}
              </Text>
            </View>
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
    paddingHorizontal: 4,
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
  exampleSong: {
    // Custom styling for the example song component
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
