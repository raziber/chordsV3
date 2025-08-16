/**
 * WordMeasurementComponent - Handles measurement of unique word dimensions
 *
 * This component takes all words (from lyrics),
 * extracts unique word texts, and measures their dimensions in a single location.
 * It renders unique words in a hidden view and measures their layout
 * when the view is rendered, providing callbacks for measurement completion.
 *
 * Author: Razi Berg
 */
import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  LYRICS_FONT_SIZE,
  LYRICS_FONT_WEIGHT,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import { getUniqueWordsFromText } from "@/utils/chordVisualizerUtils";

// ======================= Types =======================
interface WordMeasurementComponentProps {
  text: string;
  showDebug: boolean;
  onWordMeasurement: (wordText: string, width: number, height: number) => void;
  measuredWordWidths?: Map<string, { width: number; height: number }>;
}

// ======================= Component =======================
export function WordMeasurementComponent({
  text,
  showDebug,
  onWordMeasurement,
  measuredWordWidths,
}: WordMeasurementComponentProps) {

  // ======================= Logic =======================
  // Get unique words from text
  const uniqueTexts = useMemo(() => {
    const words = getUniqueWordsFromText(text);
    // Always ensure " -" is included for measurement
    if (!words.includes(" -")) {
      words.push(" -");
    }
    return words;
  }, [text]);

  // ======================= Render =======================
  return (
    <>
      {/* Unique word measurement */}
      {uniqueTexts.length > 0 && (
        <View
          style={[styles.wordMeasurementContainer, !showDebug && styles.hidden]}
        >
          <Text style={styles.measurementLabel}>
            Unique Word Measurement ({uniqueTexts.length} words):
          </Text>
          <View style={styles.wordMeasurementWrapper}>
            {uniqueTexts.map((wordText, index) => (
              <View
                key={`unique-word-measure-${index}`}
                style={styles.wordMeasureContainer}
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  onWordMeasurement(wordText, width, height);
                }}
              >
                <Text style={styles.wordMeasureText}>{wordText}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Debug: Show measured word widths */}
      {showDebug && measuredWordWidths && measuredWordWidths.size > 0 && (
        <View style={styles.debugResultsContainer}>
          <Text style={styles.debugResultsTitle}>
            📏 Measured Word Widths ({measuredWordWidths.size} words):
          </Text>
          <View style={styles.debugResultsWrapper}>
            {Array.from(measuredWordWidths.entries()).map(([word, metrics]) => (
              <Text key={word} style={styles.debugResultText}>
                "{word}": {metrics.width.toFixed(1)}px ×{" "}
                {metrics.height.toFixed(1)}px
              </Text>
            ))}
          </View>
        </View>
      )}
    </>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  wordMeasurementContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.debugGreen,
  },
  wordMeasurementWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 0,
  },
  wordMeasureContainer: {
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderRadius: 0,
    borderWidth: 0.1,
    borderColor: COLORS.debugGreen,
  },
  wordMeasureText: {
    color: COLORS.debugGreen,
    fontWeight: LYRICS_FONT_WEIGHT,
    fontSize: LYRICS_FONT_SIZE,
  },
  hidden: {
    opacity: 0,
    position: "absolute",
    zIndex: -1,
  },
  measurementLabel: {
    color: COLORS.debugBlue,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  debugResultsContainer: {
    marginBottom: 16,
    padding: 10,
    backgroundColor: "rgba(251, 146, 60, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#FB923C",
  },
  debugResultsTitle: {
    color: "#FB923C",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
  },
  debugResultsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  debugResultText: {
    color: "#FB923C",
    fontSize: 10,
    backgroundColor: "rgba(251, 146, 60, 0.2)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
});
