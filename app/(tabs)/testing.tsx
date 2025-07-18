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
  SPACING_ABOVE_CHORD,
  CHORD_VERTICAL_PADDING,
  CHORD_HORIZONTAL_PADDING,
  CHORD_CONTAINER_RADIUS,
  GAP_BETWEEN_CHORDS,
  EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
  LINE_TOP_PADDING,
  COLORS,
} from "@/constants/chordVisualizerConstants";
import {
  separateChords,
  splitLyricsIntoWords,
  calculateChordOffset,
  calculateDynamicFirstLineInset,
  calculateExpectedCharCount,
} from "../../utils/chordVisualizerUtils";
import { useChordMeasurement } from "@/hooks/useChordMeasurement";
import { useLineProcessing } from "@/hooks/useLineProcessing";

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
    { text: "Cmaj7", position: 1 },
    { text: "G", position: 0.5 },
    { text: "Am", position: 0 },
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
    { text: "C#m", position: 112 + PRE_LINE_SPACES },
    { text: "Fmaj7", position: 113 + PRE_LINE_SPACES },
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

  // Start timer when component mounts
  useEffect(() => {
    const start = performance.now();
    setStartTime(start);
    console.log("Timer started:", start);
  }, []);

  // Calculate dynamic first line inset based on measured pre-line chords
  const dynamicFirstLineInset = useMemo(() => {
    return calculateDynamicFirstLineInset(
      preLineChords,
      chordMetrics,
      GAP_BETWEEN_CHORDS,
      EXTERNAL_CHORDS_HORIZONTAL_MARGIN
    );
  }, [preLineChords, chordMetrics]);

  // ======================= Line Processing =======================
  const { lineBreaks, lineCharMetrics } = useLineProcessing(
    wordMetrics,
    relativeCharMetrics,
    dynamicFirstLineInset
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
      console.log("Setting measurement complete to true");
      console.log("Timer ended:", endTime);
      console.log("Total duration:", duration, "ms");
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
        (char) => char.charIndex === charIndex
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
              Debug Mode {showDebug ? "ON" : "OFF"} - Chords:{" "}
              {chordMetrics.length} (Complete:{" "}
              {chordMeasurementComplete ? "YES" : "NO"}), Overflow:{" "}
              {overflowChordMetrics.length} (Complete:{" "}
              {overflowChordMeasurementComplete ? "YES" : "NO"}), Words:{" "}
              {wordMetrics.length}, Chars: {lineCharMetrics.length} (Rel:{" "}
              {relativeCharMetrics.size}), Lines: {lineBreaks.length}, Inset:{" "}
              {dynamicFirstLineInset}px, Complete:{" "}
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
                          chord.text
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
                          chord.text
                        );
                      }}
                    >
                      <Text style={styles.chordMeasureText}>{chord.text}</Text>
                    </View>
                  ))}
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
                    (chord) => chord.lineIndex === line.lineIndex
                  );

                  // Get words for this line
                  const wordsForLine = wordsWithSpaces.slice(
                    line.wordStartIndex,
                    line.wordEndIndex + 1
                  );

                  // Check if this is the last line for overflow chords
                  const isLastLine = line.lineIndex === lineBreaks.length - 1;
                  const lineEndPosition = lineEndPositions.find(
                    (pos) => pos.lineIndex === line.lineIndex
                  );

                  return (
                    <View
                      key={line.lineIndex}
                      style={[
                        styles.lineContainer,
                        (chordsForLine.length > 0 ||
                          (line.lineIndex === 0 && preLineChords.length > 0) ||
                          (isLastLine && overflowChords.length > 0)) &&
                          styles.lineContainerWithChords,
                      ]}
                    >
                      {/* Pre-line chords for first line */}
                      {line.lineIndex === 0 &&
                        preLineChords.length > 0 &&
                        preLineChords.map((chord, index) => {
                          const chordMetric = chordMetrics.find(
                            (metric) => metric.text === chord.text
                          );

                          // Calculate position based on accumulated widths
                          const xOffset = calculateChordOffset(
                            index,
                            preLineChords,
                            chordMetrics,
                            GAP_BETWEEN_CHORDS
                          );

                          return (
                            <View
                              key={`preline-display-${index}`}
                              style={[
                                styles.chord,
                                {
                                  left: xOffset,
                                  transform: [{ translateX: "0%" }], // Override the -50% transform for pre-line chords
                                },
                              ]}
                            >
                              <Text style={styles.chordText}>{chord.text}</Text>
                            </View>
                          );
                        })}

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
                        overflowChords.length > 0 &&
                        lineEndPosition &&
                        overflowChords.map((chord, index) => {
                          const overflowChordMetric = overflowChordMetrics.find(
                            (metric) => metric.text === chord.text
                          );

                          // Calculate position based on line end plus accumulated widths
                          const overflowOffset = calculateChordOffset(
                            index,
                            overflowChords,
                            overflowChordMetrics,
                            GAP_BETWEEN_CHORDS
                          );
                          const xOffset =
                            lineEndPosition.endX +
                            EXTERNAL_CHORDS_HORIZONTAL_MARGIN +
                            overflowOffset;

                          return (
                            <View
                              key={`overflow-display-${index}`}
                              style={[
                                styles.chord,
                                {
                                  left: xOffset,
                                  transform: [{ translateX: "0%" }], // Override the -50% transform for overflow chords
                                },
                              ]}
                            >
                              <Text style={styles.chordText}>{chord.text}</Text>
                            </View>
                          );
                        })}

                      {/* Debug: Pre-line chord position markers */}
                      {line.lineIndex === 0 &&
                        showDebug &&
                        preLineChords.length > 0 &&
                        preLineChords.map((chord, index) => {
                          const chordMetric = chordMetrics.find(
                            (metric) => metric.text === chord.text
                          );

                          // Calculate position based on accumulated widths
                          const xOffset = calculateChordOffset(
                            index,
                            preLineChords,
                            chordMetrics,
                            GAP_BETWEEN_CHORDS
                          );

                          return (
                            <View
                              key={`preline-marker-${index}`}
                              style={[
                                styles.chordPositionMarker,
                                {
                                  left: xOffset,
                                  top: -10,
                                  backgroundColor: "#60A5FA", // Different color for pre-line chords
                                },
                              ]}
                            />
                          );
                        })}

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
                        overflowChords.length > 0 &&
                        lineEndPosition &&
                        overflowChords.map((chord, index) => {
                          const overflowChordMetric = overflowChordMetrics.find(
                            (metric) => metric.text === chord.text
                          );

                          // Calculate position based on line end plus accumulated widths
                          const overflowOffset = calculateChordOffset(
                            index,
                            overflowChords,
                            overflowChordMetrics,
                            GAP_BETWEEN_CHORDS
                          );
                          const xOffset =
                            lineEndPosition.endX +
                            EXTERNAL_CHORDS_HORIZONTAL_MARGIN +
                            overflowOffset;

                          return (
                            <View
                              key={`overflow-marker-${index}`}
                              style={[
                                styles.chordPositionMarker,
                                {
                                  left: xOffset,
                                  top: -10,
                                  backgroundColor: "#D1D5DB", // Different color for overflow chords
                                },
                              ]}
                            />
                          );
                        })}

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
                              charMetric.lineIndex === line.lineIndex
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
    marginLeft: 8,
    marginRight: 8,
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
});

export default ChordVisualizer;
