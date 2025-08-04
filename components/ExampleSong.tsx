/**
 * ExampleSong Component - A reusable component showing a sample song with chords
 *
 * This component displays the "Love of My Life" by Queen example with chords,
 * perfect for use in settings screens, demos, or anywhere you need to show
 * how chord visualization works.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { LyricsWithChords } from "@/components/LyricsWithChords";
import { MeasurementCacheProvider } from '@/contexts/MeasurementCacheContext';
import { ChordData } from "@/types/chordVisualizer.types";
import { ROW_VERTICAL_MARGIN } from "@/constants/chordVisualizerConstants";
import { type UseScaleSettingsReturn } from "@/hooks/useScaleSettings";

// ======================= Types =======================
interface ExampleSongProps {
  /** Optional title to display above the song */
  title?: string;
  /** Custom container styling */
  containerStyle?: ViewStyle;
  /** Custom line styling for each lyrics line */
  lineStyle?: ViewStyle;
  /** Whether to show the title line */
  showTitle?: boolean;
  /** Optional override for scale settings */
  scaleSettings?: UseScaleSettingsReturn;
}

// ======================= Sample Data =======================
const SAMPLE_SONG_DATA = {
  title: "Love of My Life - Queen",
  lines: [
    {
      lyrics: "Love of My Life - Queen",
      chords: [] as ChordData[],
    },
    {
      lyrics: "",
      chords: [
        { text: "D", position: 0 },
        { text: "Bm", position: 1 },
        { text: "Em", position: 2 },
        { text: "A", position: 3 },
      ] as ChordData[],
    },
    {
      lyrics: "",
      chords: [
        { text: "D", position: 0 },
        { text: "Bm", position: 1 },
        { text: "G", position: 2 },
        { text: "D", position: 3 },
        { text: "E", position: 4 },
      ] as ChordData[],
    },
    {
      lyrics: "Love of my life - you've hurt me",
      chords: [
        { text: "A", position: 0.5 },
        { text: "F#m", position: 26.5 },
      ] as ChordData[],
    },
    {
      lyrics: "You've broken my heart and now you leave me",
      chords: [
        { text: "Bm", position: 8 },
        { text: "E", position: 27.5 },
        { text: "E7", position: 38 },
      ] as ChordData[],
    },
    {
      lyrics: "Love of my life can't you see?",
      chords: [
        { text: "E7", position: 0.5 },
        { text: "A", position: 12 },
        { text: "D", position: 26.5 },
      ] as ChordData[],
    },
  ],
};

// ======================= Component =======================
export function ExampleSong({
  title,
  containerStyle,
  lineStyle,
  showTitle = true,
  scaleSettings,
}: ExampleSongProps) {
  // ======================= Render =======================
  return (
    <MeasurementCacheProvider>
      <View style={[styles.container, containerStyle]}>
      {title && <Text style={styles.title}>{title}</Text>}

      {SAMPLE_SONG_DATA.lines.map((line, index) => {
        // Skip the title line if showTitle is false
        if (index === 0 && !showTitle) {
          return null;
        }

        return (
          <LyricsWithChords
            key={index}
            lyrics={line.lyrics}
            chords={line.chords}
            containerStyle={[styles.exampleLine, lineStyle]}
            scaleSettings={scaleSettings}
          />
        );
      })}
    </View>
    </MeasurementCacheProvider>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    // Default container styling
  },
  title: {
    fontSize: 14,
    color: "#e5e7eb",
    fontWeight: "500",
    marginBottom: 4,
  },
  exampleLine: {
    padding: 0,
    marginBottom: ROW_VERTICAL_MARGIN,
    borderRadius: 0,
    borderWidth: 0,
  },
});
