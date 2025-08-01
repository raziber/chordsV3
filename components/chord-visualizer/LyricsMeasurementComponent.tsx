/**
 * LyricsMeasurementComponent - Handles measurement of lyrics and word positions
 * Author: Razi Berg
 */
import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  LYRICS_FONT_SIZE,
  LYRICS_FONT_WEIGHT,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import {
  WordWithSpaces,
  WordMetrics,
  RelativeCharacterMetrics,
} from "@/types/chordVisualizer.types";

// ======================= Types =======================
interface LyricsMeasurementComponentProps {
  wordsWithSpaces: WordWithSpaces[];
  dynamicFirstLineInset: number;
  availableWidth: number;
  showDebug: boolean;
  onWordMetrics: (index: number, metrics: WordMetrics) => void;
  onCharMetrics: (charIndex: number, metrics: RelativeCharacterMetrics) => void;
}

// ======================= Component =======================
export function LyricsMeasurementComponent({
  wordsWithSpaces,
  dynamicFirstLineInset,
  availableWidth,
  showDebug,
  onWordMetrics,
  onCharMetrics,
}: LyricsMeasurementComponentProps) {
  // ======================= State =======================
  const [wordWidths, setWordWidths] = useState<{ [index: number]: number }>({});

  // ======================= Logic =======================
  // Calculate effective first line inset considering available width
  const effectiveFirstLineInset = Math.min(
    dynamicFirstLineInset,
    availableWidth
  );
  const insetOverflow = Math.max(0, dynamicFirstLineInset - availableWidth);

  // If inset overflows, we need to account for wrapping
  const shouldWrapFirstLine = insetOverflow > 0;

  // ======================= Render =======================
  return (
    <View style={[styles.measurementContainer, !showDebug && styles.hidden]}>
      <Text style={styles.measurementLabel}>Measurement (with wrapping):</Text>
      {showDebug && (
        <Text style={styles.debugLabel}>
          Inset: {dynamicFirstLineInset.toFixed(1)}px | Available:{" "}
          {availableWidth.toFixed(1)}px | Effective:{" "}
          {effectiveFirstLineInset.toFixed(1)}px
          {shouldWrapFirstLine && ` | Overflow: ${insetOverflow.toFixed(1)}px`}
        </Text>
      )}
      <View style={styles.lyricsContainer}>
        {/* First line spacer for inset */}
        <View
          style={[styles.firstLineSpacer, { width: effectiveFirstLineInset }]}
        />
        {wordsWithSpaces.map((wordData, index) => (
          <View
            key={index}
            style={[
              styles.wordContainer,
              showDebug && styles.wordContainerDebug,
            ]}
            onLayout={(event) => {
              const { x, y, width, height } = event.nativeEvent.layout;

              // Store width for debug display
              setWordWidths((prev) => ({ ...prev, [index]: width }));

              onWordMetrics(index, {
                wordIndex: index,
                charStartIndex: wordData.charStart,
                charEndIndex: wordData.charEnd,
                x,
                y,
                width,
                height,
              });
            }}
          >
            {/* Individual character measurement within word */}
            <View style={styles.characterContainer}>
              {wordData.word.split("").map((char, charIndex) => (
                <Text
                  key={`${index}-${charIndex}`}
                  style={styles.lyricsChar}
                  onLayout={(event) => {
                    const { x, width } = event.nativeEvent.layout;
                    const absoluteCharIndex = wordData.charStart + charIndex;

                    onCharMetrics(absoluteCharIndex, {
                      charIndex: absoluteCharIndex,
                      wordIndex: index,
                      relativeX: x,
                      width,
                    });
                  }}
                >
                  {char}
                </Text>
              ))}
            </View>
            {/* Debug: Show word width */}
            {showDebug && (
              <Text style={styles.wordWidthDebug}>
                {wordWidths[index] ? wordWidths[index].toFixed(1) : "..."}
              </Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  measurementContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#3B82F6",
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
  debugLabel: {
    color: COLORS.debugBlue,
    fontSize: 10,
    fontWeight: "500",
    marginBottom: 6,
    fontStyle: "italic",
  },
  lyricsContainer: {
    flexDirection: "row",
    position: "relative",
    flexWrap: "wrap",
  },
  firstLineSpacer: {
    height: 1,
  },
  wordContainer: {
    position: "relative",
  },
  wordContainerDebug: {
    marginBottom: 20, // Add space for debug text when visible
  },
  characterContainer: {
    flexDirection: "row",
  },
  lyricsChar: {
    color: COLORS.lyrics,
    fontSize: LYRICS_FONT_SIZE,
    fontWeight: LYRICS_FONT_WEIGHT,
    letterSpacing: 1,
  },
  wordWidthDebug: {
    position: "absolute",
    bottom: -16,
    left: 0,
    color: COLORS.debugBlue,
    fontSize: 8,
    fontWeight: "500",
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    paddingHorizontal: 2,
    paddingVertical: 1,
    borderRadius: 2,
  },
});
