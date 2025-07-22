/**
 * Testing Screen - Simple chord visualizer with lyrics
 * Author: Razi Berg
 */
import React, { useState, useMemo, useEffect } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  Switch,
  ScrollView,
} from "react-native";
import {
  CHORD_FONT_SIZE,
  LYRICS_FONT_SIZE,
  CHORD_TO_LYRICS_TOP_SPACING,
  SPACING_ABOVE_CHORD,
  CHORD_VERTICAL_PADDING,
  CHORD_HORIZONTAL_PADDING,
  CHORD_CONTAINER_RADIUS,
  CHORD_CONTAINER_HEIGHT,
  GAP_BETWEEN_CHORDS,
  EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
  LINE_TOP_PADDING,
  CHORD_LINE_VERTICAL_SPACING,
  PRE_LINE_CHORDS_TO_LYRICS_GAP,
  CONTENT_HORIZONTAL_PADDING,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import {
  separateChords,
  splitLyricsIntoWords,
  calculateExpectedCharCount,
  ChordLine,
} from "../../utils/chordVisualizerUtils";
import { useChordMeasurement } from "@/hooks/useChordMeasurement";
import { useLineProcessing } from "@/hooks/useLineProcessing";
import { useChordWrapping } from "@/hooks/useChordWrapping";

// ======================= Types =======================
interface WordMetrics {
  wordIndex: number;
  charStartIndex: number;
  charEndIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RelativeCharacterMetrics {
  charIndex: number;
  wordIndex: number;
  relativeX: number;
  width: number;
}

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= State =======================
  const PRE_LINE_SPACES = 2;
  const originalLyrics =
    "  Wise men say, only fools rush in But I can't help falling in love with you Like a river flows surely to the sea";
  const chordData = [
    // Pre-line chords (before leading whitespace) - unique positions for proper testing
    { text: "Am11", position: -2.0 },
    { text: "Gsus4", position: -1.5 },
    { text: "F#dim7", position: -1.0 },
    { text: "Cmaj7add9", position: -0.5 },
    { text: "Bb13", position: 0 },
    { text: "Dm7add11", position: 0.5 },
    { text: "Dm7add11", position: 0.5 },
    { text: "Bb13", position: 0 },
    { text: "Bb13", position: 0 },
    { text: "C6/9", position: 1.0 },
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
    // Overflow chords (after lyrics end) - adding more to test wrapping
    { text: "C#m7b5", position: 112 + PRE_LINE_SPACES },
    { text: "Fmaj7#11", position: 113 + PRE_LINE_SPACES },
    { text: "Bb9sus4", position: 114 + PRE_LINE_SPACES }, // Additional overflow chord
    { text: "Em7add9", position: 115 + PRE_LINE_SPACES }, // Additional overflow chord
    { text: "Am6/9", position: 116 + PRE_LINE_SPACES }, // Additional overflow chord
    { text: "D7alt", position: 117 + PRE_LINE_SPACES }, // Additional overflow chord
  ];

  // Process lyrics and chords before measurement
  const trimmedLyrics = originalLyrics.trimEnd();

  // Find leading whitespace
  const leadingWhitespaceMatch = originalLyrics.match(/^(\s*)/);
  const leadingWhitespaceCount = leadingWhitespaceMatch
    ? leadingWhitespaceMatch[1].length
    : 0;

  // Separate chords into pre-line, positioned, and overflow
  const {
    preLineChords,
    positionedChords: chordsToPosition,
    overflowChords,
  } = useMemo(() => {
    return separateChords(chordData, leadingWhitespaceCount, trimmedLyrics);
  }, [leadingWhitespaceCount, trimmedLyrics.length]);

  // Final lyrics after trimming both leading and trailing whitespace
  const finalLyrics = trimmedLyrics.trim();

  // Split lyrics into words while preserving spaces
  const wordsWithSpaces = useMemo(() => {
    return splitLyricsIntoWords(finalLyrics);
  }, [finalLyrics]);

  const [wordMetrics, setWordMetrics] = useState<WordMetrics[]>([]);
  const [relativeCharMetrics, setRelativeCharMetrics] = useState<
    Map<number, RelativeCharacterMetrics>
  >(new Map());
  const [measurementComplete, setMeasurementComplete] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [completionTime, setCompletionTime] = useState<number | null>(null);

  // ======================= Chord Measurement =======================
  const {
    chordMetrics,
    chordMeasurementComplete,
    overflowChordMetrics,
    overflowChordMeasurementComplete,
    handleChordMeasurement,
    handleOverflowChordMeasurement,
  } = useChordMeasurement(preLineChords, overflowChords);

  // ======================= Chord Wrapping =======================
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
    overflowChordMetrics,
  );

  // Start timer when component mounts
  useEffect(() => {
    const start = performance.now();
    setStartTime(start);
  }, []);

  // ======================= Line Processing =======================
  const { lineBreaks, lineCharMetrics } = useLineProcessing(
    wordMetrics,
    relativeCharMetrics,
    dynamicFirstLineInset,
  );

  // Update measurement completion based on word metrics and line detection
  useEffect(() => {
    const wordsComplete =
      wordMetrics.length === wordsWithSpaces.length &&
      wordMetrics.every((w) => w.x !== undefined);

    const expectedCharCount = calculateExpectedCharCount(wordsWithSpaces);
    const charsComplete = relativeCharMetrics.size >= expectedCharCount;
    const linesDetected = lineBreaks.length > 0;

    // Check if chord measurement is complete (only if we have pre-line chords)
    const chordsComplete =
      preLineChords.length === 0 || chordMeasurementComplete;

    // Check if overflow chord measurement is complete (only if we have overflow chords)
    const overflowChordsComplete =
      overflowChords.length === 0 || overflowChordMeasurementComplete;

    if (
      wordsComplete &&
      charsComplete &&
      linesDetected &&
      chordsComplete &&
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
    overflowChordMeasurementComplete,
    preLineChords.length,
    overflowChords.length,
    startTime,
  ]);

  // ======================= Positioned Chords =======================
  const positionedChords = useMemo(() => {
    if (lineCharMetrics.length === 0) return [];

    return chordsToPosition.map((chord) => {
      const pos = chord.position;
      const charIndex = Math.floor(pos);

      // Find the character metric for this position
      const charMetric = lineCharMetrics.find(
        (char) => char.charIndex === charIndex,
      );

      if (charMetric) {
        // Calculate position within the character if needed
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

  // ======================= Calculate Line End Positions =======================
  const lineEndPositions = useMemo(() => {
    if (lineCharMetrics.length === 0 || lineBreaks.length === 0) return [];

    return lineBreaks.map((line) => {
      // Find the last character of this line
      const lastCharOfLine = lineCharMetrics
        .filter((char) => char.lineIndex === line.lineIndex)
        .sort((a, b) => b.charIndex - a.charIndex)[0];

      if (lastCharOfLine) {
        // Calculate the end position of the line
        const lineEndX = lastCharOfLine.x + lastCharOfLine.width;
        return {
          lineIndex: line.lineIndex,
          endX: lineEndX,
        };
      }
      return {
        lineIndex: line.lineIndex,
        endX: 0,
      };
    });
  }, [lineCharMetrics, lineBreaks]);

  // ======================= Re-wrap Overflow Chords with Correct Available Width =======================
  const correctedOverflowChordLines = useMemo(() => {
    if (overflowChords.length === 0 || lineEndPositions.length === 0) {
      return overflowChordLines; // Return original if no corrections needed
    }

    // Get the last line end position
    const lastLineIndex = lineBreaks.length - 1;
    const lastLineEndPosition = lineEndPositions.find(
      (pos) => pos.lineIndex === lastLineIndex,
    );

    if (!lastLineEndPosition) {
      return overflowChordLines; // Return original if no line end position found
    }

    // Calculate available width for first overflow line (after lyrics)
    const firstLineAvailableWidth = Math.max(
      0,
      screenWidth -
        CONTENT_HORIZONTAL_PADDING -
        (lastLineEndPosition.endX + EXTERNAL_CHORDS_HORIZONTAL_MARGIN),
    );

    // Calculate available width for subsequent overflow lines (from left margin)
    const subsequentLineAvailableWidth =
      screenWidth -
      CONTENT_HORIZONTAL_PADDING -
      EXTERNAL_CHORDS_HORIZONTAL_MARGIN;

    // Re-wrap overflow chords with correct constraints
    const correctedLines: ChordLine[] = [];
    let currentLine: ChordLine = { chords: [], lineWidth: 0 };
    let isFirstLine = true;

    overflowChords.forEach((chord, index) => {
      const chordMetric = overflowChordMetrics.find(
        (metric) => metric.text === chord.text,
      );

      if (!chordMetric) {
        return;
      }

      const chordWidth = chordMetric.width;
      const gapWidth = currentLine.chords.length > 0 ? GAP_BETWEEN_CHORDS : 0;
      const totalWidthNeeded = currentLine.lineWidth + gapWidth + chordWidth;

      // Determine available width based on current line
      const currentAvailableWidth = isFirstLine
        ? firstLineAvailableWidth
        : subsequentLineAvailableWidth;

      // Check if we need to wrap to next line
      if (
        totalWidthNeeded > currentAvailableWidth &&
        currentLine.chords.length > 0
      ) {
        correctedLines.push(currentLine);
        currentLine = { chords: [], lineWidth: 0 };
        isFirstLine = false; // After first wrap, all subsequent lines start from left margin
      }

      // Add chord to current line
      const xPosition =
        currentLine.lineWidth +
        (currentLine.chords.length > 0 ? GAP_BETWEEN_CHORDS : 0);
      currentLine.chords.push({
        chord,
        xPosition,
        chordIndex: index,
      });
      currentLine.lineWidth = xPosition + chordWidth;
    });

    // Add the last line if it has chords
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

          {/* Debug Toggle */}
          <View style={styles.debugToggle}>
            <Switch
              trackColor={{
                false: COLORS.switch.trackOff,
                true: COLORS.switch.trackOn,
              }}
              thumbColor={
                showDebug ? COLORS.switch.thumbOn : COLORS.switch.thumbOff
              }
              onValueChange={setShowDebug}
              value={showDebug}
            />
            <Text style={styles.debugLabel}>
              Debug Mode {showDebug ? "ON" : "OFF"} | Complete:{" "}
              {measurementComplete ? "YES" : "NO"}
              {completionTime && (
                <Text style={{ color: "#10B981", fontWeight: "600" }}>
                  {" "}
                  - Render Time: {completionTime.toFixed(2)}ms
                </Text>
              )}
            </Text>
          </View>

          <View style={styles.visualization}>
            {/* Step 1: Chord measurement phase */}
            {preLineChords.length > 0 && (
              <View
                style={[
                  styles.chordMeasurementContainer,
                  !showDebug && styles.hidden,
                ]}
              >
                <Text style={styles.measurementLabel}>Chord Measurement:</Text>
                <View style={styles.chordMeasurementWrapper}>
                  {preLineChords.map((chord, index) => (
                    <View
                      key={`chord-measure-${index}`}
                      style={styles.chordMeasureContainer}
                      onLayout={(event) => {
                        const { width, height } = event.nativeEvent.layout;
                        handleChordMeasurement(
                          index,
                          width,
                          height,
                          chord.text,
                        );
                      }}
                    >
                      <Text style={styles.chordMeasureText}>{chord.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Step 2: Overflow chord measurement phase */}
            {overflowChords.length > 0 && (
              <View
                style={[
                  styles.chordMeasurementContainer,
                  !showDebug && styles.hidden,
                ]}
              >
                <Text style={styles.measurementLabel}>
                  Overflow Chord Measurement:
                </Text>
                <View style={styles.chordMeasurementWrapper}>
                  {overflowChords.map((chord, index) => (
                    <View
                      key={`overflow-chord-measure-${index}`}
                      style={styles.chordMeasureContainer}
                      onLayout={(event) => {
                        const { width, height } = event.nativeEvent.layout;
                        handleOverflowChordMeasurement(
                          index,
                          width,
                          height,
                          chord.text,
                        );
                      }}
                    >
                      <Text style={styles.chordMeasureText}>{chord.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Debug: Chord Container Height Testing */}
            {showDebug && (
              <View style={styles.chordMeasurementContainer}>
                <Text style={styles.measurementLabel}>
                  Chord Container Height Debug:
                </Text>
                <Text style={styles.measurementLabel}>
                  Expected: CHORD_CONTAINER_HEIGHT = {CHORD_CONTAINER_HEIGHT}px
                  (CHORD_FONT_SIZE {CHORD_FONT_SIZE} + CHORD_VERTICAL_PADDING{" "}
                  {CHORD_VERTICAL_PADDING} × 2)
                </Text>
                <View style={styles.chordMeasurementWrapper}>
                  <View
                    style={styles.chordMeasureContainer}
                    onLayout={(event) => {
                      const { width, height } = event.nativeEvent.layout;
                      // Simplified debug - just track completion
                    }}
                  >
                    <Text style={styles.chordMeasureText}>Am7</Text>
                  </View>
                  <View
                    style={[
                      styles.chordMeasureContainer,
                      { borderWidth: 1, borderColor: "red" },
                    ]}
                    onLayout={(event) => {
                      const { width, height } = event.nativeEvent.layout;
                      // Border debug container
                    }}
                  >
                    <Text style={styles.chordMeasureText}>Cmaj7</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Step 6: Invisible measurement rendering with wrapping */}
            <View
              style={[styles.measurementContainer, !showDebug && styles.hidden]}
            >
              <Text style={styles.measurementLabel}>
                Measurement (with wrapping):
              </Text>
              <View style={styles.lyricsContainer}>
                {/* First line spacer for inset */}
                <View
                  style={[
                    styles.firstLineSpacer,
                    { width: dynamicFirstLineInset },
                  ]}
                />
                {wordsWithSpaces.map((wordData, index) => (
                  <View
                    key={index}
                    style={styles.wordContainer}
                    onLayout={(event) => {
                      const { x, y, width, height } = event.nativeEvent.layout;
                      setWordMetrics((prev) => {
                        const newMetrics = [...prev];
                        newMetrics[index] = {
                          wordIndex: index,
                          charStartIndex: wordData.charStart,
                          charEndIndex: wordData.charEnd,
                          x,
                          y,
                          width,
                          height,
                        };

                        return newMetrics;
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
                            const absoluteCharIndex =
                              wordData.charStart + charIndex;

                            // Store relative character metrics for efficient merging later
                            setRelativeCharMetrics((prev) => {
                              const newMap = new Map(prev);
                              newMap.set(absoluteCharIndex, {
                                charIndex: absoluteCharIndex,
                                wordIndex: index,
                                relativeX: x,
                                width,
                              });

                              return newMap;
                            });
                          }}
                        >
                          {char}
                        </Text>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Step 10: Manual line-based rendering */}
            {measurementComplete && (
              <View style={styles.displayContainer}>
                {lineBreaks.map((line) => {
                  // Get chords for this line
                  const chordsForLine = positionedChords.filter(
                    (chord) => chord.lineIndex === line.lineIndex,
                  );

                  // Get words for this line
                  const wordsForLine = wordsWithSpaces.slice(
                    line.wordStartIndex,
                    line.wordEndIndex + 1,
                  );

                  // Check if this is the last line for overflow chords
                  const isLastLine = line.lineIndex === lineBreaks.length - 1;
                  const lineEndPosition = lineEndPositions.find(
                    (pos) => pos.lineIndex === line.lineIndex,
                  );

                  return (
                    <View
                      key={line.lineIndex}
                      style={[
                        styles.lineContainer,
                        (chordsForLine.length > 0 ||
                          (line.lineIndex === 0 &&
                            preLineChordLines.length > 0) ||
                          (isLastLine && overflowChordLines.length > 0)) &&
                          styles.lineContainerWithChords,
                        // First line: Add extra top spacing when pre-line chords wrap to multiple lines
                        line.lineIndex === 0 &&
                          preLineChordLines.length > 1 && {
                            marginTop:
                              SPACING_ABOVE_CHORD +
                              (preLineChordLines.length - 1) *
                                (CHORD_CONTAINER_HEIGHT +
                                  CHORD_LINE_VERTICAL_SPACING),
                          },
                        // Additional bottom padding for last line when overflow chords are wrapped
                        isLastLine &&
                          correctedOverflowChordLines.length > 1 && {
                            paddingBottom:
                              (correctedOverflowChordLines.length - 1) *
                              (CHORD_CONTAINER_HEIGHT +
                                CHORD_LINE_VERTICAL_SPACING),
                          },
                      ]}
                    >
                      {/* Pre-line chords for first line */}
                      {line.lineIndex === 0 &&
                        preLineChordLines.length > 0 &&
                        preLineChordLines.map((chordLine, lineIndex) => (
                          <View
                            key={`preline-line-${lineIndex}`}
                            style={{
                              position: "absolute",
                              top:
                                (lineIndex - preLineChordLines.length + 1) *
                                (CHORD_CONTAINER_HEIGHT +
                                  CHORD_LINE_VERTICAL_SPACING),
                            }}
                          >
                            {chordLine.chords.map((chordItem, chordIndex) => (
                              <View
                                key={`preline-chord-${lineIndex}-${chordIndex}`}
                                style={[
                                  styles.chord,
                                  {
                                    left: chordItem.xPosition,
                                    transform: [{ translateX: 0 }], // Override the -50% transform for pre-line chords
                                  },
                                ]}
                              >
                                <Text style={styles.chordText}>
                                  {chordItem.chord.text}
                                </Text>
                              </View>
                            ))}
                          </View>
                        ))}

                      {/* Chords for this line */}
                      {chordsForLine.map((chord, chordIndex) => (
                        <View
                          key={`chord-${line.lineIndex}-${chordIndex}`}
                          style={[
                            styles.chord,
                            {
                              left: chord.x,
                            },
                          ]}
                        >
                          <Text style={styles.chordText}>{chord.text}</Text>
                        </View>
                      ))}

                      {/* Overflow chords for last line */}
                      {isLastLine &&
                        correctedOverflowChordLines.length > 0 &&
                        lineEndPosition &&
                        correctedOverflowChordLines.map(
                          (chordLine, lineIndex) => {
                            // Calculate available width for overflow chords
                            const containerLeft =
                              lineIndex === 0
                                ? lineEndPosition.endX +
                                  EXTERNAL_CHORDS_HORIZONTAL_MARGIN
                                : EXTERNAL_CHORDS_HORIZONTAL_MARGIN;

                            // Calculate remaining width from container start to screen edge
                            const remainingWidth =
                              screenWidth -
                              CONTENT_HORIZONTAL_PADDING -
                              containerLeft;
                            const containerWidth = Math.max(0, remainingWidth);

                            return (
                              <View
                                key={`overflow-line-${lineIndex}`}
                                style={{
                                  position: "absolute",
                                  top:
                                    lineIndex *
                                    (CHORD_CONTAINER_HEIGHT +
                                      CHORD_LINE_VERTICAL_SPACING),
                                  left: containerLeft,
                                  width: containerWidth,
                                }}
                              >
                                {chordLine.chords.map(
                                  (chordItem, chordIndex) => (
                                    <View
                                      key={`overflow-chord-${lineIndex}-${chordIndex}`}
                                      style={[
                                        styles.chord,
                                        {
                                          left: chordItem.xPosition,
                                          top: 0,
                                          transform: [{ translateX: 0 }], // Override the -50% transform for overflow chords
                                        },
                                      ]}
                                    >
                                      <Text style={styles.chordText}>
                                        {chordItem.chord.text}
                                      </Text>
                                    </View>
                                  ),
                                )}
                              </View>
                            );
                          },
                        )}

                      {/* Debug: Pre-line chord position markers */}
                      {line.lineIndex === 0 &&
                        showDebug &&
                        preLineChordLines.length > 0 &&
                        preLineChordLines.map((chordLine, lineIndex) =>
                          chordLine.chords.map((chordItem, chordIndex) => (
                            <React.Fragment
                              key={`preline-markers-${lineIndex}-${chordIndex}`}
                            >
                              {/* Chord start marker */}
                              <View
                                style={[
                                  styles.chordPositionMarker,
                                  {
                                    left:
                                      EXTERNAL_CHORDS_HORIZONTAL_MARGIN +
                                      chordItem.xPosition,
                                    top:
                                      -CHORD_CONTAINER_HEIGHT -
                                      (preLineChordLines.length -
                                        1 -
                                        lineIndex) *
                                        (CHORD_CONTAINER_HEIGHT +
                                          CHORD_LINE_VERTICAL_SPACING) -
                                      10,
                                    backgroundColor: "#60A5FA", // Different color for pre-line chords
                                  },
                                ]}
                              />
                              {/* Chord end marker */}
                              <View
                                style={[
                                  styles.chordPositionMarker,
                                  {
                                    left:
                                      EXTERNAL_CHORDS_HORIZONTAL_MARGIN +
                                      chordItem.xPosition +
                                      (chordMetrics.find(
                                        (m) => m.text === chordItem.chord.text,
                                      )?.width || 0),
                                    top:
                                      -CHORD_CONTAINER_HEIGHT -
                                      (preLineChordLines.length -
                                        1 -
                                        lineIndex) *
                                        (CHORD_CONTAINER_HEIGHT +
                                          CHORD_LINE_VERTICAL_SPACING) -
                                      10,
                                    backgroundColor: "#34D399", // Green for end markers
                                    width: 1,
                                  },
                                ]}
                              />
                            </React.Fragment>
                          )),
                        )}

                      {/* Debug: Available width indicator line */}
                      {line.lineIndex === 0 && showDebug && (
                        <View
                          style={[
                            styles.availableWidthLine,
                            {
                              left: availableWidth,
                              top: -CHORD_CONTAINER_HEIGHT - 50,
                              height: 100,
                            },
                          ]}
                        />
                      )}

                      {/* Debug: Chord position markers for this line */}
                      {showDebug &&
                        chordsForLine.map((chord, chordIndex) => (
                          <View
                            key={`chord-marker-${line.lineIndex}-${chordIndex}`}
                            style={[
                              styles.chordPositionMarker,
                              {
                                left: chord.x,
                                top: -10,
                              },
                            ]}
                          />
                        ))}

                      {/* Debug: Overflow chord position markers for last line */}
                      {isLastLine &&
                        showDebug &&
                        correctedOverflowChordLines.length > 0 &&
                        lineEndPosition &&
                        correctedOverflowChordLines.map(
                          (chordLine, lineIndex) =>
                            chordLine.chords.map((chordItem, chordIndex) => (
                              <React.Fragment
                                key={`overflow-markers-${lineIndex}-${chordIndex}`}
                              >
                                {/* Chord start marker */}
                                <View
                                  style={[
                                    styles.chordPositionMarker,
                                    {
                                      left:
                                        (lineIndex === 0
                                          ? lineEndPosition.endX +
                                            EXTERNAL_CHORDS_HORIZONTAL_MARGIN
                                          : EXTERNAL_CHORDS_HORIZONTAL_MARGIN) +
                                        chordItem.xPosition,
                                      top:
                                        lineIndex *
                                          (CHORD_CONTAINER_HEIGHT +
                                            CHORD_LINE_VERTICAL_SPACING) -
                                        10,
                                      backgroundColor: "#D1D5DB", // Different color for overflow chords
                                    },
                                  ]}
                                />
                                {/* Chord end marker */}
                                <View
                                  style={[
                                    styles.chordPositionMarker,
                                    {
                                      left:
                                        (lineIndex === 0
                                          ? lineEndPosition.endX +
                                            EXTERNAL_CHORDS_HORIZONTAL_MARGIN
                                          : EXTERNAL_CHORDS_HORIZONTAL_MARGIN) +
                                        chordItem.xPosition +
                                        (overflowChordMetrics.find(
                                          (m) =>
                                            m.text === chordItem.chord.text,
                                        )?.width || 0),
                                      top:
                                        lineIndex *
                                          (CHORD_CONTAINER_HEIGHT +
                                            CHORD_LINE_VERTICAL_SPACING) -
                                        10,
                                      backgroundColor: "#34D399", // Green for end markers
                                      width: 1,
                                    },
                                  ]}
                                />
                              </React.Fragment>
                            )),
                        )}

                      {/* Lyrics for this line */}
                      <View style={styles.lineWordsContainer}>
                        {/* First line spacer for inset */}
                        {line.lineIndex === 0 && (
                          <View
                            style={[
                              styles.firstLineSpacer,
                              { width: dynamicFirstLineInset },
                            ]}
                          />
                        )}
                        {wordsForLine.map((wordData, wordIndex) => (
                          <View
                            key={`line-${line.lineIndex}-word-${wordIndex}`}
                            style={styles.characterContainer}
                          >
                            {wordData.word.split("").map((char, charIndex) => (
                              <Text
                                key={`line-${line.lineIndex}-word-${wordIndex}-char-${charIndex}`}
                                style={styles.lyricsChar}
                              >
                                {char}
                              </Text>
                            ))}
                          </View>
                        ))}
                      </View>

                      {/* Debug: Character position markers for this line */}
                      {showDebug &&
                        lineCharMetrics
                          .filter(
                            (charMetric) =>
                              charMetric.lineIndex === line.lineIndex,
                          )
                          .map((charMetric) => (
                            <View
                              key={`char-marker-${charMetric.charIndex}`}
                              style={[
                                styles.charMarker,
                                {
                                  left: charMetric.x,
                                  top: -5,
                                },
                              ]}
                            />
                          ))}

                      {/* Debug: Line boundary marker */}
                      {showDebug && (
                        <View style={styles.lineMarker}>
                          <Text style={styles.lineMarkerText}>
                            Line {line.lineIndex} (chars{" "}
                            {line.charStartIndex + leadingWhitespaceCount}-
                            {line.charEndIndex + leadingWhitespaceCount})
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            {/* Pre-line chords displayed as sequence (debug) */}
            {preLineChords.length > 0 && showDebug && (
              <View style={styles.preLineContainer}>
                <Text style={styles.preLineLabel}>
                  Pre-line chords (sequence):
                </Text>
                <View style={styles.preLineChords}>
                  {preLineChords.map((chord, index) => (
                    <View key={`preline-${index}`} style={styles.preLineChord}>
                      <Text style={styles.preLineChordText}>{chord.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ======================= Styles =======================
const styles = StyleSheet.create({
  // ======================= Page Setup =======================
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

  // ======================= Measurement & Layout =======================
  chordMeasurementContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(248, 113, 113, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.chord,
  },
  chordMeasurementWrapper: {
    flexDirection: "row",
    gap: 8,
  },
  chordMeasureContainer: {
    backgroundColor: COLORS.chordBackground,
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    alignItems: "center",
  },
  chordMeasureText: {
    color: COLORS.chord,
    fontWeight: "bold",
    fontSize: CHORD_FONT_SIZE,
  },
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
  displayContainer: {
    position: "relative",
    borderColor: "#eeff00ff",
    borderWidth: 0,
  },

  // ======================= Line Layout =======================
  lineContainer: {
    position: "relative",
    borderWidth: 0,
    borderColor: "#6B7280",
  },
  lineContainerWithChords: {
    paddingTop: LINE_TOP_PADDING,
    marginTop: SPACING_ABOVE_CHORD,
  },
  lineWordsContainer: {
    flexDirection: "row",
    flexWrap: "nowrap",
  },

  // ======================= Lyrics Content =======================
  lyricsContainer: {
    flexDirection: "row",
    position: "relative",
    flexWrap: "wrap",
  },
  firstLineSpacer: {
    height: 1,
    // Width is set dynamically in render
  },
  wordContainer: {
    // Container for each word - no extra styling needed, just for layout measurement
  },
  characterContainer: {
    flexDirection: "row",
    // Container for individual characters within a word
  },
  lyricsChar: {
    color: COLORS.lyrics,
    fontSize: LYRICS_FONT_SIZE,
    letterSpacing: 1,
  },

  // ======================= Chord Display =======================
  chord: {
    position: "absolute",
    top: 0,
    backgroundColor: COLORS.chordBackground,
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    alignItems: "center",
    transform: [{ translateX: "-50%" }],
  },
  chordText: {
    color: COLORS.chord,
    fontWeight: "bold",
    fontSize: CHORD_FONT_SIZE,
  },

  // ======================= Pre-line Chords =======================
  preLineContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  preLineLabel: {
    color: "#60A5FA",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  preLineChords: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  preLineChord: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    paddingHorizontal: CHORD_HORIZONTAL_PADDING,
    paddingVertical: CHORD_VERTICAL_PADDING,
    borderRadius: CHORD_CONTAINER_RADIUS,
    borderWidth: 1,
    borderColor: "#60A5FA",
  },
  preLineChordText: {
    color: "#93C5FD",
    fontSize: CHORD_FONT_SIZE,
    fontWeight: "600",
  },

  // ======================= Debug Controls =======================
  debugToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 8,
    marginHorizontal: 48,
    marginBottom: 24,
    borderWidth: 0,
    borderColor: "#4900d0ff",
  },
  debugLabel: {
    color: "#9CA3AF",
    fontSize: 16,
    borderWidth: 0,
    borderColor: "#00ff6eff",
  },

  // ======================= Debug Markers =======================
  lineMarker: {
    position: "absolute",
    top: -10,
    left: 0,
    backgroundColor: "rgba(34, 197, 94, 0.2)",
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
  lineMarkerText: {
    color: "#22C55E",
    fontSize: 10,
    fontWeight: "600",
  },
  charMarker: {
    position: "absolute",
    top: -5,
    width: 0.5,
    height: 40,
    backgroundColor: "#10B981",
    opacity: 0.7,
    transform: [{ translateX: -0.25 }],
  },
  chordPositionMarker: {
    position: "absolute",
    top: -10,
    width: 2,
    height: 50,
    backgroundColor: "#FF6B6B",
    opacity: 0.8,
    zIndex: 5,
    transform: [{ translateX: -1 }],
  },
  availableWidthLine: {
    position: "absolute",
    width: 3,
    backgroundColor: "#F59E0B",
    opacity: 0.9,
    zIndex: 10,
  },
});

export default ChordVisualizer;
