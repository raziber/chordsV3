/**
 * Testing Screen - Simple chord visualizer with lyrics (Refactored)
 *
 * Components structure:
 * - ChordMeasurementComponent: Measures unique chords from all categories (pre-line, positioned, overflow)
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
import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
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
import { WordMeasurementComponent } from "@/components/chord-visualizer/WordMeasurementComponent";
import { useWordMeasurement } from "@/hooks/useWordMeasurement";
import { useChordLyricsAnalysis } from "@/hooks/useChordLyricsAnalysis";
import { useChordWordRelativePositions } from "@/hooks/useChordWordRelativePositions";
import { useGroupPositioning } from "@/hooks/useGroupPositioning";
import { GroupVisualizationComponent } from "@/components/chord-visualizer/GroupVisualizationComponent";

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= Data Setup =======================
  const PRE_LINE_SPACES = 2;
  const originalLyrics =
    "Love of my life - you've hurt me, You've broken my heart and now you leave me. Love of my life can't you see?";
  const chordData: ChordData[] = [
    // Intro
    { text: "D", position: -9.0 },
    { text: "Bm", position: -8.0 },
    { text: "Em", position: -7.0 },
    { text: "A", position: -6.0 },
    { text: "D", position: -5.0 },
    { text: "Bm", position: -4.0 },
    { text: "G", position: -3.0 },
    { text: "D", position: -2.0 },
    { text: "E", position: -1.0 },
    // Verse 1
    { text: "A", position: 0.5 },
    { text: "F#m", position: 26.5 },
    { text: "Bm", position: 42.0 },
    { text: "E", position: 61.5 },
    { text: "E7", position: 72.0 },
    { text: "A", position: 79.5 },
    { text: "A7", position: 91.0 },
    { text: "D", position: 105.5 },
    // Outro
    { text: "D", position: 120.0 },
    { text: "Bm", position: 130.0 },
    { text: "Em", position: 140.0 },
    { text: "A", position: 150.0 },
    { text: "D", position: 160.0 },
    { text: "Bm", position: 170.0 },
    { text: "G", position: 180.0 },
    { text: "D", position: 190.0 },
    { text: "E", position: 200.0 },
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
  const [charWidthMap, setCharWidthMap] = useState<Map<number, number>>(
    new Map()
  ); // Maps charCode to width
  const [measurementComplete, setMeasurementComplete] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [completionTime, setCompletionTime] = useState<number | null>(null);

  // Track if we've already calculated chord positions to prevent double calculation
  const chordPositionsCalculated = useRef(false);
  const [savedChordWordRelativePositions, setSavedChordWordRelativePositions] =
    useState<any[]>([]);

  // ======================= Hooks =======================
  const {
    chordMetrics,
    chordMetricsMap,
    chordMeasurementComplete,
    positionedChordMetrics,
    positionedChordMeasurementComplete,
    overflowChordMetrics,
    overflowChordMeasurementComplete,
    handleChordMeasurement,
  } = useChordMeasurement(preLineChords, chordsToPosition, overflowChords);

  const {
    uniqueWords,
    wordMeasurementComplete,
    wordMetricsMap,
    handleWordMeasurement: handleWordMeasurementFromHook,
  } = useWordMeasurement(trimmedLyrics);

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

  // ======================= Analysis Hook =======================
  const analysisResult = useChordLyricsAnalysis(
    chordMeasurementComplete,
    wordMeasurementComplete,
    originalLyrics,
    chordsToPosition,
    chordMetricsMap, // From useChordMeasurement
    wordMetricsMap // From useWordMeasurement
  );

  // ======================= Chord-Word Relative Positions Hook =======================
  // Convert analysisResult to format expected by useChordWordRelativePositions
  const wordsWithChords = useMemo(() => {
    if (!analysisResult?.groups) return [];

    return analysisResult.groups
      .filter((group) => group.word) // Only groups with words
      .map((group, index) => ({
        text: group.word!,
        wordIndex: index,
        start: group.start,
        end: group.end,
      }));
  }, [analysisResult]);

  const chordPositions = useMemo(() => {
    return chordsToPosition.map((chord) => ({
      chordText: chord.text,
      position: chord.position,
    }));
  }, [chordsToPosition]);

  // Convert charWidthMap to charWidthsArray format
  const charWidthsArray = useMemo(() => {
    if (!charWidthMap || !wordsWithChords.length) return [];

    return wordsWithChords.map((word) => {
      const charMetrics = [];
      for (let i = 0; i < word.text.length; i++) {
        const charCode = word.text.charCodeAt(i);
        const width = charWidthMap.get(charCode) || 0;
        charMetrics.push({
          char: word.text[i],
          width: width,
        });
      }
      return charMetrics;
    });
  }, [charWidthMap, wordsWithChords]);

  const chordWordRelativePositions = useChordWordRelativePositions(
    // Only run once when measurements are complete and haven't been calculated yet
    measurementComplete && !chordPositionsCalculated.current
      ? wordsWithChords
      : [],
    measurementComplete && !chordPositionsCalculated.current
      ? chordPositions
      : [],
    measurementComplete && !chordPositionsCalculated.current
      ? charWidthsArray
      : [],
    measurementComplete && !chordPositionsCalculated.current
      ? wordMetricsMap
      : undefined
  );

  // Save the results and mark as calculated once we have results
  useEffect(() => {
    if (
      measurementComplete &&
      chordWordRelativePositions.length > 0 &&
      !chordPositionsCalculated.current
    ) {
      setSavedChordWordRelativePositions(chordWordRelativePositions);
      chordPositionsCalculated.current = true;
      console.log(
        `🔒 Saved ${chordWordRelativePositions.length} chord-word relative positions`
      );
    }
  }, [measurementComplete, chordWordRelativePositions]);

  // Use saved positions if available, otherwise use current calculation
  const finalChordWordRelativePositions =
    savedChordWordRelativePositions.length > 0
      ? savedChordWordRelativePositions
      : chordWordRelativePositions;

  // ======================= Group Positioning Hook =======================
  const processedGroups = useGroupPositioning(
    // Only run when both analysis is complete AND we have chord-word positions (or no chords to position)
    (analysisResult?.analysisComplete || false) &&
      (chordsToPosition.length === 0 ||
        finalChordWordRelativePositions.length > 0),
    analysisResult,
    chordsToPosition,
    chordMetricsMap,
    wordMetricsMap,
    relativeCharMetrics,
    finalChordWordRelativePositions || [],
    preLineChords
  );

  // Debug: Log processed groups status
  useEffect(() => {
    console.log(`🔧 Processed Groups Status:`, {
      analysisComplete: analysisResult?.analysisComplete || false,
      chordsToPosition: chordsToPosition.length,
      chordWordRelativePositions: chordWordRelativePositions.length,
      savedChordWordRelativePositions: savedChordWordRelativePositions.length,
      finalChordWordRelativePositions: finalChordWordRelativePositions.length,
      processedGroupsLength: processedGroups.length,
      conditionMet:
        (analysisResult?.analysisComplete || false) &&
        (chordsToPosition.length === 0 ||
          finalChordWordRelativePositions.length > 0),
    });
  }, [
    analysisResult?.analysisComplete,
    chordsToPosition.length,
    chordWordRelativePositions.length,
    savedChordWordRelativePositions.length,
    finalChordWordRelativePositions.length,
    processedGroups.length,
  ]);

  // ======================= Effects =======================
  // Start performance timer
  useEffect(() => {
    const start = performance.now();
    setStartTime(start);
  }, []);

  // Track measurement completion
  useEffect(() => {
    // For GroupVisualization independence, we only need these measurements
    const expectedCharCount = calculateExpectedCharCount(wordsWithSpaces);
    const charsComplete = relativeCharMetrics.size >= expectedCharCount;
    const chordsComplete =
      preLineChords.length === 0 || chordMeasurementComplete;
    const positionedChordsComplete =
      chordsToPosition.length === 0 || positionedChordMeasurementComplete;
    const overflowChordsComplete =
      overflowChords.length === 0 || overflowChordMeasurementComplete;
    const uniqueWordsComplete = wordMeasurementComplete;

    if (
      charsComplete &&
      chordsComplete &&
      positionedChordsComplete &&
      overflowChordsComplete &&
      uniqueWordsComplete &&
      !measurementComplete
    ) {
      const endTime = performance.now();
      const duration = startTime ? endTime - startTime : 0;
      setCompletionTime(duration);
      setMeasurementComplete(true);
    }
  }, [
    relativeCharMetrics,
    wordsWithSpaces,
    measurementComplete,
    chordMeasurementComplete,
    positionedChordMeasurementComplete,
    overflowChordMeasurementComplete,
    wordMeasurementComplete,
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

  const handleCharMeasurement = (charCode: number, width: number) => {
    setCharWidthMap((prev) => {
      const newMap = new Map(prev);
      newMap.set(charCode, width);
      return newMap;
    });
  };

  const handleLogGroups = () => {
    console.log("=== GROUPS LOG ===");
    console.log(`Total groups: ${processedGroups.length}`);
    console.log(
      `Chord-word positions: ${(finalChordWordRelativePositions || []).length}`
    );

    processedGroups.forEach((group, index) => {
      // Find chord-word relative position for this group's chords
      const groupChordPositions = group.chords
        ?.map((chordText) => {
          const relativePos = (finalChordWordRelativePositions || []).find(
            (pos: any) => {
              return (
                pos.chordText === chordText &&
                pos.charStart === group.start &&
                pos.charEnd === group.end
              );
            }
          );
          return relativePos;
        })
        .filter(Boolean);

      console.log(`\nGroup #${group.id} [${group.type}]:`);
      console.log(
        `  Word: "${group.wordText}" (w:${group.wordWidth.toFixed(
          1
        )}, visible:${group.isWordVisible ? "Y" : "N"})`
      );
      console.log(`  Range: ${group.start}-${group.end}`);
      if (group.calculatedPos) {
        console.log(
          `  Position: x=${group.calculatedPos.x.toFixed(
            1
          )}, y=${group.calculatedPos.y.toFixed(
            1
          )}, chordX=${group.calculatedPos.chordX.toFixed(1)}`
        );
      } else {
        console.log(`  Position: not calculated`);
      }

      if (group.chordInfo && group.chords && group.chords.length > 0) {
        console.log(
          `  Chord: "${group.chords[0]}" w:${group.chordInfo.width.toFixed(
            1
          )}, offset:${group.chordInfo.centerOffset.toFixed(1)}`
        );

        if (
          groupChordPositions &&
          groupChordPositions.length > 0 &&
          groupChordPositions[0]
        ) {
          console.log(
            `  Word-relative position: ${(
              (groupChordPositions[0] as any)?.positionInWord * 100
            ).toFixed(1)}%`
          );
          console.log(
            `  Char range in word: ${
              (groupChordPositions[0] as any)?.charStart
            }-${(groupChordPositions[0] as any)?.charEnd}`
          );
        } else {
          console.log(`  ❌ No relative position data found`);
        }
      }
    });

    console.log("\n=== CHORD-WORD POSITIONS RAW ===");
    (finalChordWordRelativePositions || []).forEach((pos: any, index: any) => {
      console.log(
        `${index}: ${pos.chordText} @word${pos.wordIndex}[${pos.charStart}-${
          pos.charEnd
        }] ${(pos.positionInWord * 100).toFixed(1)}%`
      );
    });

    console.log("=== END GROUPS LOG ===");
  };

  // Build relativeCharMetrics from charWidthMap and text when char measurements are available
  useEffect(() => {
    if (charWidthMap.size > 0 && trimmedLyrics) {
      const newCharMetrics = new Map<number, RelativeCharacterMetrics>();

      for (let i = 0; i < trimmedLyrics.length; i++) {
        const char = trimmedLyrics[i];
        const charCode = char.charCodeAt(0);
        const width = charWidthMap.get(charCode);

        if (width !== undefined) {
          newCharMetrics.set(i, {
            charIndex: i,
            wordIndex: -1, // We don't track word index in this approach
            relativeX: 0, // We don't need this for useGroupPositioning
            width: width,
          });
        }
      }

      setRelativeCharMetrics(newCharMetrics);
    }
  }, [charWidthMap, trimmedLyrics]);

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

          {/* Log Groups Button */}
          {showDebug && processedGroups.length > 0 && (
            <View style={styles.logButtonContainer}>
              <TouchableOpacity
                style={styles.logButton}
                onPress={handleLogGroups}
              >
                <Text style={styles.logButtonText}>
                  📊 Log Groups to Console
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.visualization}>
            {/* Chord Measurement */}
            <ChordMeasurementComponent
              preLineChords={preLineChords}
              positionedChords={chordsToPosition}
              overflowChords={overflowChords}
              showDebug={showDebug}
              onChordMeasurement={handleChordMeasurement}
            />

            {/* Lyrics Measurement */}
            <WordMeasurementComponent
              text={trimmedLyrics}
              showDebug={showDebug}
              onWordMeasurement={handleWordMeasurementFromHook} // Use the hook's handler
              onCharMeasurement={handleCharMeasurement}
              measuredCharWidths={charWidthMap}
              measuredWordWidths={wordMetricsMap}
            />

            {/* COMMENTED OUT - Testing independence from LyricsMeasurementComponent */}
            {/*
            <LyricsMeasurementComponent
              wordsWithSpaces={wordsWithSpaces}
              dynamicFirstLineInset={dynamicFirstLineInset}
              availableWidth={availableWidth}
              showDebug={showDebug}
              onWordMetrics={handleWordMetrics}
              onCharMetrics={handleCharMetrics}
            />
            */}

            {/* Display Components */}
            {/* Wait for chord and word measurements needed for group processing */}
            {wordMeasurementComplete &&
              relativeCharMetrics.size > 0 &&
              processedGroups.length > 0 && (
                <View style={styles.displayContainer}>
                  {/* Group Visualization */}
                  <GroupVisualizationComponent
                    processedGroups={processedGroups}
                    showDebug={showDebug}
                    containerWidth={availableWidth}
                  />
                </View>
              )}

            {/* Debug: Show Processed Groups */}
            {showDebug && processedGroups.length > 0 && (
              <View style={styles.debugSection}>
                <Text style={styles.debugTitle}>
                  🔧 Processed Groups ({processedGroups.length})
                </Text>
                {/* Debug: Show chord-word relative positions data */}
                {(finalChordWordRelativePositions || []).length > 0 && (
                  <Text
                    style={[
                      styles.debugText,
                      { color: "#10b981", marginBottom: 8 },
                    ]}
                  >
                    📍 Chord-Word Positions:{" "}
                    {(finalChordWordRelativePositions || [])
                      .map(
                        (p: any) =>
                          `${p.chordText}@word${p.wordIndex}[${p.charStart}-${
                            p.charEnd
                          }](${(p.positionInWord * 100).toFixed(1)}%)`
                      )
                      .join(", ")}
                  </Text>
                )}
                {processedGroups.map((group, index) => {
                  // Find chord-word relative position for this group's chords
                  // Match by chord text and character range instead of word index
                  const groupChordPositions = group.chords
                    ?.map((chordText) => {
                      const relativePos = (
                        finalChordWordRelativePositions || []
                      ).find((pos: any) => {
                        // Match by chord text and check if chord position falls within group's character range
                        return (
                          pos.chordText === chordText &&
                          pos.charStart === group.start &&
                          pos.charEnd === group.end
                        );
                      });
                      return relativePos;
                    })
                    .filter(Boolean);

                  return (
                    <View key={group.id} style={styles.debugItem}>
                      <Text style={styles.debugText}>
                        #{group.id} [{group.type}] Word: "{group.wordText}" (w:
                        {group.wordWidth.toFixed(1)}, visible:
                        {group.isWordVisible ? "Y" : "N"}) Range: {group.start}-
                        {group.end}
                        {group.chordInfo &&
                          group.chords &&
                          group.chords.length > 0 && (
                            <Text style={styles.debugChord}>
                              {" "}
                              Chord: "{group.chords[0]}" w:
                              {group.chordInfo.width.toFixed(1)}, offset:
                              {group.chordInfo.centerOffset.toFixed(1)}
                              {groupChordPositions &&
                                groupChordPositions.length > 0 &&
                                groupChordPositions[0] && (
                                  <Text style={styles.debugWordPos}>
                                    {" "}
                                    | Word-rel:{" "}
                                    {(
                                      (groupChordPositions[0] as any)
                                        ?.positionInWord * 100
                                    ).toFixed(1)}
                                    %
                                  </Text>
                                )}
                              {(!groupChordPositions ||
                                groupChordPositions.length === 0) && (
                                <Text
                                  style={[
                                    styles.debugWordPos,
                                    { color: "#ef4444" },
                                  ]}
                                >
                                  {" "}
                                  | No rel-pos found
                                </Text>
                              )}
                            </Text>
                          )}
                      </Text>
                    </View>
                  );
                })}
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
  debugSection: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#f59e0b",
    marginBottom: 8,
  },
  debugItem: {
    marginVertical: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#111827",
    borderRadius: 4,
  },
  debugText: {
    fontSize: 11,
    color: "#e5e7eb",
    fontFamily: "monospace",
  },
  debugChord: {
    color: "#ef4444",
    fontWeight: "500",
  },
  debugWordPos: {
    color: "#10b981",
    fontWeight: "500",
  },
  logButtonContainer: {
    marginTop: 16,
    marginBottom: 8,
    alignItems: "center",
  },
  logButton: {
    backgroundColor: "#059669",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#047857",
  },
  logButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default ChordVisualizer;
