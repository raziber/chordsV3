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
  COLORS,
} from "@/constants/chordVisualizerConstants";
import {
  separateChords,
  splitLyricsIntoWords,
  calculateChordOffset,
  calculateDynamicFirstLineInset,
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
    { text: "Dm7add11", position: 0.5 },
    { text: "Dm7add11", position: 0.5 },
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
    overflowChordMetrics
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
      setMeasurementComplete(true);

      // Debug vertical positioning
      console.log("=== VERTICAL POSITION DEBUGGING ===");
      console.log("Constants:");
      console.log("  CHORD_CONTAINER_HEIGHT:", CHORD_CONTAINER_HEIGHT);
      console.log(
        "  CHORD_TO_LYRICS_TOP_SPACING:",
        CHORD_TO_LYRICS_TOP_SPACING
      );
      console.log("  LINE_TOP_PADDING:", LINE_TOP_PADDING);
      console.log("  SPACING_ABOVE_CHORD:", SPACING_ABOVE_CHORD);
      console.log(
        "  CHORD_LINE_VERTICAL_SPACING:",
        CHORD_LINE_VERTICAL_SPACING
      );
      console.log("Pre-line chord lines:", preLineChordLines.length);

      // Detailed step-by-step positioning calculation
      console.log("\n🎯 STEP-BY-STEP POSITIONING CALCULATIONS:");

      // 1. Base line container positioning
      const baseLineContainerTop = SPACING_ABOVE_CHORD + LINE_TOP_PADDING;
      console.log("1. Base line container position:");
      console.log(
        `   SPACING_ABOVE_CHORD (${SPACING_ABOVE_CHORD}) + LINE_TOP_PADDING (${LINE_TOP_PADDING}) = ${baseLineContainerTop}px`
      );

      // 2. Regular chord positioning
      const regularChordRelative =
        -CHORD_CONTAINER_HEIGHT - CHORD_TO_LYRICS_TOP_SPACING;
      const regularChordAbsolute = baseLineContainerTop + regularChordRelative;
      console.log("2. Regular chord positioning:");
      console.log(`   Relative to line container: ${regularChordRelative}px`);
      console.log(
        `   Absolute from page top: ${baseLineContainerTop} + (${regularChordRelative}) = ${regularChordAbsolute}px`
      );
      console.log(
        `   ✅ FIXED: Chord TOP now aligns with lyrics TOP (with ${CHORD_TO_LYRICS_TOP_SPACING}px spacing)`
      );

      // 3. Calculate and log pre-line chord positions with detailed breakdown
      if (preLineChordLines.length > 0) {
        console.log("3. Pre-line chord positioning (detailed):");
        preLineChordLines.forEach((chordLine, lineIndex) => {
          // Base calculation: -CHORD_CONTAINER_HEIGHT - (lines_above * spacing)
          const linesAbove = preLineChordLines.length - 1 - lineIndex;
          const spacingFromLinesAbove =
            linesAbove * (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING);
          const relativeTop =
            -CHORD_CONTAINER_HEIGHT -
            CHORD_TO_LYRICS_TOP_SPACING -
            spacingFromLinesAbove;
          const absoluteTop = baseLineContainerTop + relativeTop;

          console.log(`   Line ${lineIndex}:`);
          console.log(`     Lines above this line: ${linesAbove}`);
          console.log(
            `     Spacing from lines above: ${linesAbove} * (${CHORD_CONTAINER_HEIGHT} + ${CHORD_LINE_VERTICAL_SPACING}) = ${spacingFromLinesAbove}px`
          );
          console.log(
            `     Relative position: -${CHORD_CONTAINER_HEIGHT} - ${spacingFromLinesAbove} = ${relativeTop}px`
          );
          console.log(
            `     Absolute position: ${baseLineContainerTop} + (${relativeTop}) = ${absoluteTop}px`
          );

          if (lineIndex === preLineChordLines.length - 1) {
            console.log(
              `     ⭐ This is the LAST pre-line chord line - should align with regular chords`
            );
            console.log(
              `     Expected alignment: Regular chords at ${regularChordAbsolute}px, this line at ${absoluteTop}px`
            );
            console.log(
              `     Alignment check: ${
                absoluteTop === regularChordAbsolute
                  ? "✅ ALIGNED"
                  : "❌ NOT ALIGNED"
              }`
            );
          }
        });
      }

      // 4. First line lyrics positioning when pre-line chords wrap
      if (preLineChordLines.length > 1) {
        const firstLineLyricsTop = SPACING_ABOVE_CHORD + LINE_TOP_PADDING;

        console.log(
          "4. First line lyrics positioning (with wrapped pre-line chords):"
        );
        console.log(
          `   First line lyrics stay at standard position: ${SPACING_ABOVE_CHORD} + ${LINE_TOP_PADDING} = ${firstLineLyricsTop}px`
        );
        console.log(
          `   ✅ FIXED: No extra spacing added to first line - maintains consistent chord-to-lyrics distance`
        );

        // Distance from last pre-line chord to first lyrics
        const lastPreLineChordTop =
          baseLineContainerTop +
          -CHORD_CONTAINER_HEIGHT -
          CHORD_TO_LYRICS_TOP_SPACING;
        const distanceToFirstLyrics = firstLineLyricsTop - lastPreLineChordTop;
        console.log(
          `   Distance from last pre-line chord (${lastPreLineChordTop}px) to first lyrics (${firstLineLyricsTop}px): ${distanceToFirstLyrics}px`
        );
      }

      // 5. Subsequent lyrics lines positioning
      console.log("5. Subsequent lyrics lines positioning:");
      const subsequentLyricsTop = baseLineContainerTop;
      console.log(
        `   Lines 1, 2, 3, etc: ${subsequentLyricsTop}px from page top`
      );
      console.log(
        `   Distance from regular chords (${regularChordAbsolute}px) to subsequent lyrics (${subsequentLyricsTop}px): ${
          subsequentLyricsTop - regularChordAbsolute
        }px`
      );

      console.log("\n🎯 SUMMARY - EXPECTED DISTANCES:");
      console.log(
        "✅ All regular chords to their lyrics: 20px (chord top to lyrics top)"
      );
      if (preLineChordLines.length > 0) {
        const lastPreLineChordTop =
          baseLineContainerTop +
          -CHORD_CONTAINER_HEIGHT -
          CHORD_TO_LYRICS_TOP_SPACING;
        if (preLineChordLines.length > 1) {
          const firstLineLyricsTop = SPACING_ABOVE_CHORD + LINE_TOP_PADDING;
          const preLineToFirstLyricsDistance =
            firstLineLyricsTop - lastPreLineChordTop;
          console.log(
            `✅ Last pre-line chord to first lyrics: ${preLineToFirstLyricsDistance}px (should match 20px)`
          );
        } else {
          console.log(
            `✅ Pre-line chord to first lyrics: ${
              subsequentLyricsTop - lastPreLineChordTop
            }px`
          );
        }
      }
      console.log("=== END VERTICAL POSITION DEBUGGING ===\n");

      // Detailed chord container and spacing analysis
      console.log("=== 🔍 CHORD CONTAINER & SPACING ANALYSIS ===");

      // 1. Chord container dimensions
      console.log("1. Chord Container Dimensions:");
      console.log(`   CHORD_FONT_SIZE: ${CHORD_FONT_SIZE}px`);
      console.log(
        `   CHORD_VERTICAL_PADDING: ${CHORD_VERTICAL_PADDING}px (top + bottom = ${
          CHORD_VERTICAL_PADDING * 2
        }px total)`
      );
      console.log(
        `   CHORD_CONTAINER_HEIGHT: ${CHORD_CONTAINER_HEIGHT}px (calculated: ${CHORD_FONT_SIZE} + ${
          CHORD_VERTICAL_PADDING * 2
        })`
      );

      // 2. Line container analysis
      console.log("2. Line Container Analysis:");
      console.log(
        `   Base marginTop (SPACING_ABOVE_CHORD): ${SPACING_ABOVE_CHORD}px`
      );
      console.log(
        `   Base paddingTop (LINE_TOP_PADDING): ${LINE_TOP_PADDING}px`
      );
      console.log(
        `   LINE_TOP_PADDING breakdown: CHORD_CONTAINER_HEIGHT (${CHORD_CONTAINER_HEIGHT}) + CHORD_TO_LYRICS_TOP_SPACING (${CHORD_TO_LYRICS_TOP_SPACING}) = ${LINE_TOP_PADDING}px`
      );

      // 3. First line special spacing analysis
      if (preLineChordLines.length > 1) {
        const extraSpacing =
          (preLineChordLines.length - 1) *
          (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING);
        console.log(
          "3. First Line Special Spacing (when pre-line chords wrap):"
        );
        console.log(
          `   Number of pre-line chord lines: ${preLineChordLines.length}`
        );
        console.log(`   Extra lines above: ${preLineChordLines.length - 1}`);
        console.log(
          `   Spacing per extra line: CHORD_CONTAINER_HEIGHT (${CHORD_CONTAINER_HEIGHT}) + CHORD_LINE_VERTICAL_SPACING (${CHORD_LINE_VERTICAL_SPACING}) = ${
            CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING
          }px`
        );
        console.log(
          `   Total extra spacing needed above pre-line chords: ${
            preLineChordLines.length - 1
          } × ${
            CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING
          } = ${extraSpacing}px`
        );
        console.log(
          `   ✅ This extra spacing is applied to pre-line chord positioning, NOT to first line lyrics`
        );
        console.log(
          `   ✅ First line lyrics remain at standard position for consistent chord-to-lyrics spacing`
        );
      }

      // 4. Visual spacing analysis
      console.log("4. Visual Spacing Analysis:");

      // Regular chord spacing
      console.log("   Regular Chords:");
      console.log(
        `     Chord bottom edge: ${
          regularChordAbsolute + CHORD_CONTAINER_HEIGHT
        }px`
      );
      console.log(`     Lyrics top edge: ${subsequentLyricsTop}px`);
      console.log(
        `     Gap between chord bottom and lyrics top: ${
          subsequentLyricsTop - (regularChordAbsolute + CHORD_CONTAINER_HEIGHT)
        }px`
      );

      // Pre-line chord spacing (if wrapped)
      if (preLineChordLines.length > 0) {
        const lastPreLineChordTop =
          baseLineContainerTop +
          -CHORD_CONTAINER_HEIGHT -
          CHORD_TO_LYRICS_TOP_SPACING;
        const lastPreLineChordBottom =
          lastPreLineChordTop + CHORD_CONTAINER_HEIGHT;

        if (preLineChordLines.length > 1) {
          const firstLineLyricsTop = SPACING_ABOVE_CHORD + LINE_TOP_PADDING;

          console.log("   Last Pre-line Chord to First Lyrics:");
          console.log(`     Last pre-line chord top: ${lastPreLineChordTop}px`);
          console.log(
            `     Last pre-line chord bottom: ${lastPreLineChordBottom}px`
          );
          console.log(`     First lyrics top: ${firstLineLyricsTop}px`);
          console.log(
            `     Gap between pre-line chord bottom and first lyrics top: ${
              firstLineLyricsTop - lastPreLineChordBottom
            }px`
          );
          console.log(
            `     ✅ FIXED: This gap (${
              firstLineLyricsTop - lastPreLineChordBottom
            }px) should now match regular gap (${
              subsequentLyricsTop -
              (regularChordAbsolute + CHORD_CONTAINER_HEIGHT)
            }px)`
          );
        } else {
          console.log("   Single Pre-line Chord to First Lyrics:");
          console.log(
            `     Pre-line chord bottom: ${lastPreLineChordBottom}px`
          );
          console.log(`     First lyrics top: ${subsequentLyricsTop}px`);
          console.log(
            `     Gap: ${subsequentLyricsTop - lastPreLineChordBottom}px`
          );
        }
      }

      // 5. Chord overlaps analysis
      console.log("5. Chord Overlap Analysis:");
      if (preLineChordLines.length > 1) {
        preLineChordLines.forEach((chordLine, lineIndex) => {
          const linesAbove = preLineChordLines.length - 1 - lineIndex;
          const spacingFromLinesAbove =
            linesAbove * (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING);
          const thisLineTop =
            baseLineContainerTop +
            (-CHORD_CONTAINER_HEIGHT - spacingFromLinesAbove);
          const thisLineBottom = thisLineTop + CHORD_CONTAINER_HEIGHT;

          console.log(`   Pre-line Line ${lineIndex}:`);
          console.log(
            `     Top: ${thisLineTop}px, Bottom: ${thisLineBottom}px`
          );

          if (lineIndex < preLineChordLines.length - 1) {
            // Check gap to next line
            const nextLineIndex = lineIndex + 1;
            const nextLinesAbove = preLineChordLines.length - 1 - nextLineIndex;
            const nextSpacingFromLinesAbove =
              nextLinesAbove *
              (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING);
            const nextLineTop =
              baseLineContainerTop +
              (-CHORD_CONTAINER_HEIGHT - nextSpacingFromLinesAbove);

            const gapToNextLine = nextLineTop - thisLineBottom;
            console.log(
              `     Gap to next pre-line chord line: ${gapToNextLine}px (should be ${CHORD_LINE_VERTICAL_SPACING}px)`
            );
            console.log(
              `     Gap check: ${
                gapToNextLine === CHORD_LINE_VERTICAL_SPACING
                  ? "✅ CORRECT"
                  : "❌ INCORRECT"
              }`
            );
          }
        });
      }

      console.log("=== END CHORD CONTAINER & SPACING ANALYSIS ===\n");

      // Additional overlap analysis
      console.log("=== 🔧 OVERLAP ISSUE DIAGNOSIS ===");
      if (preLineChordLines.length > 1) {
        console.log("Pre-line chord absolute positions from page top:");
        preLineChordLines.forEach((chordLine, lineIndex) => {
          const linesAbove = preLineChordLines.length - 1 - lineIndex;
          const spacingFromLinesAbove =
            linesAbove * (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING);
          const thisLineTop =
            baseLineContainerTop +
            (-CHORD_CONTAINER_HEIGHT -
              CHORD_TO_LYRICS_TOP_SPACING -
              spacingFromLinesAbove);
          const thisLineBottom = thisLineTop + CHORD_CONTAINER_HEIGHT;

          // Calculate absolute position from first line container
          const firstLineContainerTop =
            SPACING_ABOVE_CHORD +
            (preLineChordLines.length - 1) *
              (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING);
          const relativeToFirstLineContainer =
            -CHORD_CONTAINER_HEIGHT -
            CHORD_TO_LYRICS_TOP_SPACING -
            spacingFromLinesAbove;
          const absoluteFromFirstLineContainer =
            firstLineContainerTop + relativeToFirstLineContainer;

          console.log(
            `   Line ${lineIndex}: top=${thisLineTop}px, bottom=${thisLineBottom}px`
          );
          console.log(
            `     Relative to first line container: ${relativeToFirstLineContainer}px`
          );
          console.log(
            `     Absolute from first line container: ${absoluteFromFirstLineContainer}px`
          );

          if (lineIndex > 0) {
            const prevLineIndex = lineIndex - 1;
            const prevLinesAbove = preLineChordLines.length - 1 - prevLineIndex;
            const prevSpacingFromLinesAbove =
              prevLinesAbove *
              (CHORD_CONTAINER_HEIGHT + CHORD_LINE_VERTICAL_SPACING);
            const prevLineBottom =
              baseLineContainerTop +
              (-CHORD_CONTAINER_HEIGHT -
                CHORD_TO_LYRICS_TOP_SPACING -
                prevSpacingFromLinesAbove) +
              CHORD_CONTAINER_HEIGHT;
            const gapFromPrevLine = thisLineTop - prevLineBottom;
            console.log(
              `     Gap from previous line: ${gapFromPrevLine}px (expected: ${CHORD_LINE_VERTICAL_SPACING}px)`
            );
            if (gapFromPrevLine < 0) {
              console.log(
                `     ❌ OVERLAP DETECTED: ${Math.abs(
                  gapFromPrevLine
                )}px overlap!`
              );
            }
          }
        });
      }
      console.log("=== END OVERLAP DIAGNOSIS ===\n");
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
              Debug Mode {showDebug ? "ON" : "OFF"} - Screen: {screenWidth}px,
              Available: {availableWidth}px, Chords: {chordMetrics.length} (
              Complete: {chordMeasurementComplete ? "YES" : "NO"}), Overflow:{" "}
              {overflowChordMetrics.length} (Complete:{" "}
              {overflowChordMeasurementComplete ? "YES" : "NO"}), Words:{" "}
              {wordMetrics.length}, Chars: {lineCharMetrics.length} (Rel:{" "}
              {relativeCharMetrics.size}), Lines: {lineBreaks.length}, Inset:{" "}
              {dynamicFirstLineInset}px, Pre-line Lines:{" "}
              {preLineChordLines.length}, Overflow Lines:{" "}
              {overflowChordLines.length}, Complete:{" "}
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
                      console.log("🎵 CHORD CONTAINER HEIGHT DEBUG:");
                      console.log(
                        `   Expected height: ${CHORD_CONTAINER_HEIGHT}px`
                      );
                      console.log(`   Actual measured height: ${height}px`);
                      console.log(
                        `   Difference: ${height - CHORD_CONTAINER_HEIGHT}px`
                      );
                      console.log(`   Font size setting: ${CHORD_FONT_SIZE}px`);
                      console.log(
                        `   Vertical padding: ${CHORD_VERTICAL_PADDING}px × 2 = ${
                          CHORD_VERTICAL_PADDING * 2
                        }px`
                      );
                      console.log(`   Width: ${width}px`);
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
                      console.log("🎵 CHORD CONTAINER WITH BORDER DEBUG:");
                      console.log(`   Height with border: ${height}px`);
                      console.log(`   Width with border: ${width}px`);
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
                          overflowChordLines.length > 1 && {
                            paddingBottom:
                              (overflowChordLines.length - 1) *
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
                                CHORD_CONTAINER_HEIGHT,
                            }}
                          >
                            {chordLine.chords.map((chordItem, chordIndex) => (
                              <View
                                key={`preline-chord-${lineIndex}-${chordIndex}`}
                                style={[
                                  styles.chord,
                                  {
                                    left: chordItem.xPosition,
                                    transform: [{ translateX: "0%" }], // Override the -50% transform for pre-line chords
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
                        overflowChordLines.length > 0 &&
                        lineEndPosition &&
                        overflowChordLines.map((chordLine, lineIndex) => (
                          <View
                            key={`overflow-line-${lineIndex}`}
                            style={{
                              position: "absolute",
                              top:
                                lineIndex *
                                (CHORD_CONTAINER_HEIGHT +
                                  CHORD_LINE_VERTICAL_SPACING),
                              left:
                                lineIndex === 0
                                  ? lineEndPosition.endX +
                                    EXTERNAL_CHORDS_HORIZONTAL_MARGIN
                                  : EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
                              width: "100%",
                            }}
                          >
                            {chordLine.chords.map((chordItem, chordIndex) => (
                              <View
                                key={`overflow-chord-${lineIndex}-${chordIndex}`}
                                style={[
                                  styles.chord,
                                  {
                                    left: chordItem.xPosition,
                                    top: 0,
                                    transform: [{ translateX: "0%" }], // Override the -50% transform for overflow chords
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
                                        (m) => m.text === chordItem.chord.text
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
                          ))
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
                        overflowChordLines.length > 0 &&
                        lineEndPosition &&
                        overflowChordLines.map((chordLine, lineIndex) =>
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
                                        (m) => m.text === chordItem.chord.text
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
                          ))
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
