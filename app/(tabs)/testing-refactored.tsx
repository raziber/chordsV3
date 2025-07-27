/**
 * Testing Screen - Simple chord visualizer with lyrics (Refactored)
 *
 * Components structure:
 * - ChordMeasurementComponent: Measures ALL chords (pre-line, positioned, overflow)
 * - LyricsMeasurementComponent: Measures lyrics and word positions
 * - DebugControlsComponent: Debug toggle and timing controls
 * - LyricsChordDisplay: Integrated display with both lyrics and chords per line
 *   - LyricsChordLine: Individual line with lyrics and positioned chords
 * - PreLineChordSequenceComponent: Shows pre-line chord sequence
 *
 * Chord Measurement Flow:
 * 1. Pre-line chords (before lyrics start) - measured
 * 2. Positioned chords (above lyrics) - measured
 * 3. Overflow chords (after lyrics end) - measured
 *
 * Author: Razi Berg
 */
import React, { useState, useMemo, useEffect } from "react";
import { SafeAreaView, StyleSheet, View, Text, ScrollView } from "react-native";
import {
  CONTENT_HORIZONTAL_PADDING,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import {
  separateChords,
  splitLyricsIntoWords,
  calculateExpectedCharCount,
} from "../../utils/chordVisualizerUtils";
import { useChordMeasurement } from "@/hooks/useChordMeasurement";
import { useLineProcessing } from "@/hooks/useLineProcessing";
import { useChordWrapping } from "@/hooks/useChordWrapping";
import {
  WordMetrics,
  RelativeCharacterMetrics,
  ChordData,
  PositionedChord,
  LineEndPosition,
} from "@/types/chordVisualizer.types";

// Import components
import { ChordMeasurementComponent } from "@/components/chord-visualizer/ChordMeasurementComponent";
import { LyricsMeasurementComponent } from "@/components/chord-visualizer/LyricsMeasurementComponent";
import { DebugControlsComponent } from "@/components/chord-visualizer/DebugControlsComponent";
import { LyricsChordDisplay } from "@/components/chord-visualizer/LyricsChordDisplay";
import { PreLineChordSequenceComponent } from "@/components/chord-visualizer/PreLineChordSequenceComponent";

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= Data Setup =======================
  const PRE_LINE_SPACES = 2;
  const originalLyrics =
    "  Wise men say, only fools rush in But I can't AVlp falling in love with you Like a river flows surely to the sea";
  const chordData: ChordData[] = [
    // Pre-line chords (before leading whitespace) - unique positions for proper testing
    { text: "Am11", position: -2.0 },
    { text: "Gsus4", position: -1.5 },
    { text: "F#dim7", position: -1.0 },
    { text: "Cmaj7add9", position: -0.5 },
    { text: "Bb13", position: 0 },
    { text: "Dm7add11", position: 0.5 },
    { text: "Dm7add11", position: 0.5 },
    { text: "Bg13", position: 0 },
    { text: "Bh13", position: 0 },
    // Positioned chords (within lyrics)
    { text: "C", position: 0.5 + PRE_LINE_SPACES },
    { text: "Em", position: 5.5 + PRE_LINE_SPACES },
    { text: "Am", position: 9.5 + PRE_LINE_SPACES },
    { text: "F", position: 19.5 + PRE_LINE_SPACES },
    { text: "C", position: 25.5 + PRE_LINE_SPACES },
    { text: "G", position: 30.5 + PRE_LINE_SPACES },
    { text: "F", position: 37.5 + PRE_LINE_SPACES },
    { text: "G", position: 39.5 + PRE_LINE_SPACES },
    { text: "Am", position: 45.5 + PRE_LINE_SPACES },
    { text: "F", position: 50.5 + PRE_LINE_SPACES },
    { text: "C", position: 61.5 + PRE_LINE_SPACES },
    { text: "G", position: 66.5 + PRE_LINE_SPACES },
    { text: "C", position: 71.5 + PRE_LINE_SPACES },
    // Overflow chords (after lyrics end)
    { text: "C#m7b5777777777777", position: 112 + PRE_LINE_SPACES },
    { text: "Fmaj7#11", position: 113 + PRE_LINE_SPACES },
    { text: "Bb9sus4", position: 114 + PRE_LINE_SPACES },
    { text: "Em7add9", position: 115 + PRE_LINE_SPACES },
    { text: "Am6/9", position: 116 + PRE_LINE_SPACES },
    { text: "D7alt", position: 117 + PRE_LINE_SPACES },
  ];

  // ======================= Lyrics Processing =======================
  const trimmedLyrics = originalLyrics.trimEnd();
  const leadingWhitespaceMatch = originalLyrics.match(/^(\s*)/);
  const leadingWhitespaceCount = leadingWhitespaceMatch
    ? leadingWhitespaceMatch[1].length
    : 0;

  // Separate chords into pre-line, positioned, and overflow categories
  const {
    preLineChords,
    positionedChords: chordsToPosition,
    overflowChords,
  } = useMemo(() => {
    return separateChords(chordData, leadingWhitespaceCount, trimmedLyrics);
  }, [leadingWhitespaceCount, trimmedLyrics.length]);

  const finalLyrics = trimmedLyrics.trim();

  // Split lyrics into words while preserving spaces
  const wordsWithSpaces = useMemo(
    () => splitLyricsIntoWords(finalLyrics),
    [finalLyrics]
  );

  // ======================= State =======================
  const [wordMetrics, setWordMetrics] = useState<WordMetrics[]>([]);
  const [relativeCharMetrics, setRelativeCharMetrics] = useState<
    Map<number, RelativeCharacterMetrics>
  >(new Map());
  const [measurementComplete, setMeasurementComplete] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [completionTime, setCompletionTime] = useState<number | null>(null);

  // ======================= Hooks =======================
  const {
    chordMetrics,
    chordMeasurementComplete,
    positionedChordMetrics,
    positionedChordMeasurementComplete,
    overflowChordMetrics,
    overflowChordMeasurementComplete,
    handleChordMeasurement,
    handlePositionedChordMeasurement,
    handleOverflowChordMeasurement,
  } = useChordMeasurement(preLineChords, chordsToPosition, overflowChords);

  const {
    screenWidth,
    availableWidth,
    preLineChordLines,
    overflowChordLines,
    preLineWrappedHeight,
    overflowWrappedHeight,
    dynamicFirstLineInset,
  } = useChordWrapping(
    preLineChords,
    overflowChords,
    chordMetrics,
    overflowChordMetrics
  );

  const { lineBreaks, lineCharMetrics } = useLineProcessing(
    wordMetrics,
    relativeCharMetrics,
    dynamicFirstLineInset
  );

  // ======================= Effects =======================
  // Start performance timer
  useEffect(() => {
    const start = performance.now();
    setStartTime(start);
  }, []);

  // Track measurement completion
  useEffect(() => {
    const wordsComplete =
      wordMetrics.length === wordsWithSpaces.length &&
      wordMetrics.every((w) => w.x !== undefined);
    const expectedCharCount = calculateExpectedCharCount(wordsWithSpaces);
    const charsComplete = relativeCharMetrics.size >= expectedCharCount;
    const linesDetected = lineBreaks.length > 0;
    const chordsComplete =
      preLineChords.length === 0 || chordMeasurementComplete;
    const positionedChordsComplete =
      chordsToPosition.length === 0 || positionedChordMeasurementComplete;
    const overflowChordsComplete =
      overflowChords.length === 0 || overflowChordMeasurementComplete;

    if (
      wordsComplete &&
      charsComplete &&
      linesDetected &&
      chordsComplete &&
      positionedChordsComplete &&
      overflowChordsComplete &&
      !measurementComplete
    ) {
      const endTime = performance.now();
      const duration = startTime ? endTime - startTime : 0;
      setCompletionTime(duration);
      setMeasurementComplete(true);
    }
  }, [
    wordMetrics,
    relativeCharMetrics,
    lineBreaks,
    wordsWithSpaces,
    measurementComplete,
    chordMeasurementComplete,
    positionedChordMeasurementComplete,
    overflowChordMeasurementComplete,
    preLineChords.length,
    chordsToPosition.length,
    overflowChords.length,
    startTime,
  ]);

  // ======================= Chord Positioning Logic =======================
  /**
   * Calculates the positions of chords based on character metrics
   * This uses the character metrics to determine the x position of each chord
   * relative to the lyrics, ensuring proper alignment with the text.
   * This is done right after line metrics are available and just before rendering
   * the lyrics display component.
   *
   * @param chordsToPosition - The chords that need to be positioned based on lyrics.
   * @param lineCharMetrics - The character metrics for each line of lyrics.
   *
   * @returns An array of positioned chords with their calculated x positions.
   */
  const positionedChords: PositionedChord[] = useMemo(() => {
    if (lineCharMetrics.length === 0) return [];

    return chordsToPosition.map((chord) => {
      const pos = chord.position;
      const charIndex = Math.floor(pos);
      const charMetric = lineCharMetrics.find(
        (char) => char.charIndex === charIndex
      );

      if (charMetric) {
        const fractionInChar = pos % 1;
        return {
          text: chord.text,
          lineIndex: charMetric.lineIndex,
          x: charMetric.x + fractionInChar * charMetric.width,
        };
      }
      return { text: chord.text, lineIndex: 0, x: 0 };
    });
  }, [lineCharMetrics, chordsToPosition]);

  // Calculate line end positions
  const lineEndPositions: LineEndPosition[] = useMemo(() => {
    if (lineCharMetrics.length === 0 || lineBreaks.length === 0) return [];

    return lineBreaks.map((line) => {
      const lastCharOfLine = lineCharMetrics
        .filter((char) => char.lineIndex === line.lineIndex)
        .sort((a, b) => b.charIndex - a.charIndex)[0];

      if (lastCharOfLine) {
        const lineEndX = lastCharOfLine.x + lastCharOfLine.width;
        return { lineIndex: line.lineIndex, endX: lineEndX };
      }
      return { lineIndex: line.lineIndex, endX: 0 };
    });
  }, [lineCharMetrics, lineBreaks]);

  // Re-wrap overflow chords with correct available width
  const correctedOverflowChordLines = useMemo(() => {
    if (overflowChords.length === 0 || lineEndPositions.length === 0) {
      return overflowChordLines;
    }

    const lastLineIndex = lineBreaks.length - 1;
    const lastLineEndPosition = lineEndPositions.find(
      (pos) => pos.lineIndex === lastLineIndex
    );

    if (!lastLineEndPosition) {
      return overflowChordLines;
    }

    // Calculate available widths
    const firstLineAvailableWidth = Math.max(
      0,
      screenWidth - CONTENT_HORIZONTAL_PADDING - (lastLineEndPosition.endX + 16) // 16 = EXTERNAL_CHORDS_HORIZONTAL_MARGIN
    );
    const subsequentLineAvailableWidth =
      screenWidth - CONTENT_HORIZONTAL_PADDING - 16;

    // Re-wrap overflow chords
    const correctedLines: any[] = [];
    let currentLine: any = { chords: [], lineWidth: 0 };
    let isFirstLine = true;

    overflowChords.forEach((chord, index) => {
      const chordMetric = overflowChordMetrics.find(
        (metric) => metric.text === chord.text
      );
      if (!chordMetric) return;

      const chordWidth = chordMetric.width;
      const gapWidth = currentLine.chords.length > 0 ? 8 : 0; // 8 = GAP_BETWEEN_CHORDS
      const totalWidthNeeded = currentLine.lineWidth + gapWidth + chordWidth;
      const currentAvailableWidth = isFirstLine
        ? firstLineAvailableWidth
        : subsequentLineAvailableWidth;

      if (
        totalWidthNeeded > currentAvailableWidth &&
        currentLine.chords.length > 0
      ) {
        correctedLines.push(currentLine);
        currentLine = { chords: [], lineWidth: 0 };
        isFirstLine = false;
      }

      const xPosition =
        currentLine.lineWidth + (currentLine.chords.length > 0 ? 8 : 0);
      currentLine.chords.push({ chord, xPosition, chordIndex: index });
      currentLine.lineWidth = xPosition + chordWidth;
    });

    if (currentLine.chords.length > 0) {
      correctedLines.push(currentLine);
    }

    return correctedLines;
  }, [
    overflowChords,
    overflowChordMetrics,
    lineEndPositions,
    lineBreaks,
    screenWidth,
    overflowChordLines,
  ]);

  // ======================= Handlers =======================
  const handleWordMetrics = (index: number, metrics: WordMetrics) => {
    setWordMetrics((prev) => {
      const newMetrics = [...prev];
      newMetrics[index] = metrics;
      return newMetrics;
    });
  };

  const handleCharMetrics = (
    charIndex: number,
    metrics: RelativeCharacterMetrics
  ) => {
    setRelativeCharMetrics((prev) => {
      const newMap = new Map(prev);
      newMap.set(charIndex, metrics);
      return newMap;
    });
  };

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

          <DebugControlsComponent
            showDebug={showDebug}
            measurementComplete={measurementComplete}
            completionTime={completionTime}
            onToggleDebug={setShowDebug}
          />

          <View style={styles.visualization}>
            {/* Chord Measurement */}
            <ChordMeasurementComponent
              preLineChords={preLineChords}
              positionedChords={chordsToPosition}
              overflowChords={overflowChords}
              showDebug={showDebug}
              onChordMeasurement={handleChordMeasurement}
              onPositionedChordMeasurement={handlePositionedChordMeasurement}
              onOverflowChordMeasurement={handleOverflowChordMeasurement}
            />

            {/* Lyrics Measurement */}
            <LyricsMeasurementComponent
              wordsWithSpaces={wordsWithSpaces}
              dynamicFirstLineInset={dynamicFirstLineInset}
              availableWidth={availableWidth}
              showDebug={showDebug}
              onWordMetrics={handleWordMetrics}
              onCharMetrics={handleCharMetrics}
            />

            {/* Display Components */}
            {measurementComplete && (
              <View style={styles.displayContainer}>
                {/* Integrated Lyrics + Chords Display */}
                <LyricsChordDisplay
                  lineBreaks={lineBreaks}
                  wordsWithSpaces={wordsWithSpaces}
                  positionedChords={positionedChords}
                  lineCharMetrics={lineCharMetrics}
                  dynamicFirstLineInset={dynamicFirstLineInset}
                  preLineChordLines={preLineChordLines}
                  correctedOverflowChordLines={correctedOverflowChordLines}
                  lineEndPositions={lineEndPositions}
                  showDebug={showDebug}
                />
              </View>
            )}
            <PreLineChordSequenceComponent
              preLineChords={preLineChords}
              showDebug={showDebug}
            />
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
    justifyContent: "center",
    paddingVertical: 24,
    borderWidth: 0,
    borderColor: "#fb00ffff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 48,
    textAlign: "center",
    alignSelf: "center",
    borderWidth: 0,
    borderColor: "#00ff6eff",
  },
  visualization: {
    position: "relative",
    marginLeft: 8, // CONTENT_HORIZONTAL_PADDING
    marginRight: 8, // CONTENT_HORIZONTAL_PADDING
    borderWidth: 0,
    borderColor: "#ffffffff",
  },
  displayContainer: {
    position: "relative",
    borderColor: "#eeff00ff",
    borderWidth: 0,
  },
});

export default ChordVisualizer;
