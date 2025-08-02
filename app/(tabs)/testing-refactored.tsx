/**
 * Testing Screen - Simple chord visualizer with lyrics (Refactored)
 *
 * Components structure:
 * - ChordMeasurementComponent: Measures all chords directly
 * - WordMeasurementComponent: Measures lyrics and word positions
 * - DebugControlsComponent: Debug toggle and timing controls
 * - GroupVisualizationComponent: Displays chord/word groups with positioning
 *
 * Chord Processing Flow:
 * 1. All chords in chordData are used directly for visualization
 * 2. Chord-word relative positions are calculated for precise positioning
 * 3. Groups are processed and visualized with correct positioning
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
  LineEndPosition,
} from "@/types/chordVisualizer.types";

// Import components
import { ChordMeasurementComponent } from "@/components/chord-visualizer/ChordMeasurementComponent";
import { DebugControlsComponent } from "@/components/chord-visualizer/DebugControlsComponent";
import { LyricsChordDisplay } from "@/components/chord-visualizer/LyricsChordDisplay";
import { WordMeasurementComponent } from "@/components/chord-visualizer/WordMeasurementComponent";
import { useWordMeasurement } from "@/hooks/useWordMeasurement";
import { useChordLyricsAnalysis } from "@/hooks/useChordLyricsAnalysis";
import { useChordWordRelativePositions } from "@/hooks/useChordWordRelativePositions";
import {
  useGroupPositioning,
  ProcessedGroup,
} from "@/hooks/useGroupPositioning";
import { GroupVisualizationComponent } from "@/components/chord-visualizer/GroupVisualizationComponent";

const LEADING_SPACES_COUNT = 20;

// ======================= Simple Slider Component =======================
interface SimpleSliderProps {
  value: number;
  minimumValue: number;
  maximumValue: number;
  onValueChange: (value: number) => void;
  step?: number;
}

const SimpleSlider: React.FC<SimpleSliderProps> = ({
  value,
  minimumValue,
  maximumValue,
  onValueChange,
  step = 0.1,
}) => {
  const sliderWidth = 200;
  const normalizedValue =
    (value - minimumValue) / (maximumValue - minimumValue);
  const thumbPosition = normalizedValue * sliderWidth;

  const handlePress = (event: any) => {
    const { locationX } = event.nativeEvent;
    const newNormalizedValue = Math.max(
      0,
      Math.min(1, locationX / sliderWidth)
    );
    const newValue =
      minimumValue + newNormalizedValue * (maximumValue - minimumValue);
    const steppedValue = Math.round(newValue / step) * step;
    onValueChange(Math.max(minimumValue, Math.min(maximumValue, steppedValue)));
  };

  return (
    <View style={sliderStyles.container}>
      <TouchableOpacity
        style={[sliderStyles.track, { width: sliderWidth }]}
        onPress={handlePress}
        activeOpacity={1}
      >
        <View style={sliderStyles.trackFill} />
        <View
          style={[
            sliderStyles.thumb,
            { left: thumbPosition - 10 }, // Offset by half thumb width
          ]}
        />
      </TouchableOpacity>
    </View>
  );
};

const sliderStyles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 10,
  },
  track: {
    height: 4,
    backgroundColor: "#374151",
    borderRadius: 2,
    justifyContent: "center",
  },
  trackFill: {
    height: 4,
    backgroundColor: "#3b82f6",
    borderRadius: 2,
    position: "absolute",
  },
  thumb: {
    width: 20,
    height: 20,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#3b82f6",
    position: "absolute",
    top: -8,
  },
});

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= Data Setup =======================
  const originalLyricsRaw =
    " ".repeat(LEADING_SPACES_COUNT) +
    "Love of my life - you've hurt me, You've broken my heart and now you leave me. Love of my life can't you see?";

  // Count leading spaces and remove them - memoized to prevent recalculation on re-renders
  const { originalLyrics, leadingSpacesCount } = useMemo(() => {
    const leadingSpacesMatch = originalLyricsRaw.match(/^(\s*)/);
    const spacesCount = leadingSpacesMatch ? leadingSpacesMatch[1].length : 0;
    const processedLyrics = originalLyricsRaw.replace(/^\s+/, "");

    // Log the transformation for debugging (only once per lyrics change)
    if (spacesCount > 0) {
      console.log(
        `🔧 Removed ${spacesCount} leading spaces from lyrics and shifted all chord positions by -${spacesCount}`
      );
    }

    return {
      originalLyrics: processedLyrics,
      leadingSpacesCount: spacesCount,
    };
  }, [originalLyricsRaw]);

  // Chord data with positions adjusted for leading spaces - memoized to prevent recalculation
  const chordData: ChordData[] = useMemo(() => {
    const chordDataRaw: ChordData[] = [
      // Intro
      { text: "D", position: -9.0 + LEADING_SPACES_COUNT },
      { text: "Bm", position: -8.0 + LEADING_SPACES_COUNT },
      { text: "Em", position: -7.0 + LEADING_SPACES_COUNT },
      { text: "A", position: -6.0 + LEADING_SPACES_COUNT },
      { text: "D", position: -5.0 + LEADING_SPACES_COUNT },
      { text: "Bm", position: -4.0 + LEADING_SPACES_COUNT },
      { text: "G", position: -3.0 + LEADING_SPACES_COUNT },
      { text: "D", position: -2.0 + LEADING_SPACES_COUNT },
      { text: "E", position: -1.0 + LEADING_SPACES_COUNT },
      // Verse 1
      { text: "A", position: 0.5 + LEADING_SPACES_COUNT },
      { text: "F#m", position: 26.5 + LEADING_SPACES_COUNT },
      { text: "G#m", position: 27.5 + LEADING_SPACES_COUNT },
      { text: "Bm", position: 42.0 + LEADING_SPACES_COUNT },
      { text: "E", position: 61.5 + LEADING_SPACES_COUNT },
      { text: "E7", position: 72.0 + LEADING_SPACES_COUNT },
      { text: "A", position: 79.5 + LEADING_SPACES_COUNT },
      { text: "A7", position: 91.0 + LEADING_SPACES_COUNT },
      { text: "D", position: 105.5 + LEADING_SPACES_COUNT },
      // Outro
      { text: "D", position: 120.0 + LEADING_SPACES_COUNT },
      { text: "Bm", position: 130.0 + LEADING_SPACES_COUNT },
      { text: "Em", position: 140.0 + LEADING_SPACES_COUNT },
      { text: "A", position: 150.0 + LEADING_SPACES_COUNT },
      { text: "D", position: 160.0 + LEADING_SPACES_COUNT },
      { text: "Bm", position: 170.0 + LEADING_SPACES_COUNT },
      { text: "G", position: 180.0 + LEADING_SPACES_COUNT },
      { text: "D", position: 190.0 + LEADING_SPACES_COUNT },
      { text: "E", position: 200.0 + LEADING_SPACES_COUNT },
    ].sort((a, b) => a.position - b.position); // Ensure chords are sorted by position

    // Shift all chord positions by the number of leading spaces removed
    return chordDataRaw.map((chord) => ({
      ...chord,
      position: chord.position - leadingSpacesCount,
    }));
  }, [leadingSpacesCount]);

  // ======================= Lyrics Processing =======================
  const trimmedLyrics = originalLyrics.trimEnd();

  // Split lyrics into words while preserving spaces
  const wordsWithSpaces = useMemo(
    () => splitLyricsIntoWords(trimmedLyrics),
    [trimmedLyrics]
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
  const [scale, setScale] = useState(1.0); // Scale factor for visualization
  const [chordScale, setChordScale] = useState(1.0); // Scale factor for chords only

  // Track if we've already calculated chord positions to prevent double calculation
  const chordPositionsCalculated = useRef(false);
  const [savedChordWordRelativePositions, setSavedChordWordRelativePositions] =
    useState<any[]>([]);

  // ======================= Hooks =======================
  const {
    chordMetrics,
    chordMetricsMap,
    chordMeasurementComplete,
    handleChordMeasurement,
  } = useChordMeasurement(chordData);

  const {
    uniqueWords,
    wordMeasurementComplete,
    wordMetricsMap,
    handleWordMeasurement: handleWordMeasurementFromHook,
  } = useWordMeasurement(trimmedLyrics);

  const { screenWidth, availableWidth, dynamicFirstLineInset } =
    useChordWrapping(chordMetrics);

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
    chordData,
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
    return chordData.map((chord) => ({
      chordText: chord.text,
      position: chord.position,
    }));
  }, [chordData]);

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

  // Use saved positions if available, otherwise use current calculation - memoize to prevent infinite loops
  const finalChordWordRelativePositions = useMemo(() => {
    return savedChordWordRelativePositions.length > 0
      ? savedChordWordRelativePositions
      : chordWordRelativePositions;
  }, [savedChordWordRelativePositions, chordWordRelativePositions]);

  // ======================= Group Positioning Hook =======================
  // Check if we need chord-word relative positions (only for word-chord groups)
  const needsChordWordPositions = useMemo(() => {
    if (!analysisResult?.groups) return false;
    return analysisResult.groups.some(
      (group) =>
        group.type === "word-chord" && group.chords && group.chords.length > 0
    );
  }, [analysisResult?.groups]);

  const processedGroups = useGroupPositioning(
    // For chord-only groups, we don't need chord-word relative positions
    (analysisResult?.analysisComplete || false) &&
      (!needsChordWordPositions || finalChordWordRelativePositions.length > 0),
    analysisResult,
    chordData,
    chordMetricsMap,
    wordMetricsMap,
    relativeCharMetrics,
    finalChordWordRelativePositions || [],
    [] // No special chord arrays needed
  );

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
    const chordsComplete = chordData.length === 0 || chordMeasurementComplete;
    const uniqueWordsComplete = wordMeasurementComplete;

    if (
      charsComplete &&
      chordsComplete &&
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
    wordMeasurementComplete,
    chordData.length,
    startTime,
  ]);

  // ======================= Chord Positioning Logic =======================
  // REMOVED - This logic is no longer needed since we simplified chord handling
  /*
  const positionedChords = useMemo(() => {
    if (lineCharMetrics.length === 0) return [];
    return chordData.map((chord) => {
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
  }, [lineCharMetrics, chordData]);
  */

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

    processedGroups.forEach((group: ProcessedGroup, index: number) => {
      // Find chord-word relative position for this group's chords
      const groupChordPositions = group.chords
        ?.map((chordText: string) => {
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

          {/* Scale Controls */}
          <View style={styles.scaleControlsContainer}>
            <Text style={styles.scaleTitle}>📏 Scale Controls</Text>

            {/* Word Scale Controls */}
            <View style={styles.scaleControls}>
              <Text style={styles.scaleLabel}>
                Words & Spacing: {scale.toFixed(1)}x
              </Text>
              <SimpleSlider
                value={scale}
                minimumValue={0.6}
                maximumValue={2.0}
                onValueChange={setScale}
                step={0.1}
              />
              <View style={styles.scaleButtons}>
                <TouchableOpacity
                  style={styles.scaleButton}
                  onPress={() => setScale(0.8)}
                >
                  <Text style={styles.scaleButtonText}>Small</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.scaleButton}
                  onPress={() => setScale(1.0)}
                >
                  <Text style={styles.scaleButtonText}>Normal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.scaleButton}
                  onPress={() => setScale(1.4)}
                >
                  <Text style={styles.scaleButtonText}>Large</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Chord Scale Controls */}
            <View style={styles.scaleControls}>
              <Text style={styles.scaleLabel}>
                Chords: {chordScale.toFixed(1)}x
              </Text>
              <SimpleSlider
                value={chordScale}
                minimumValue={0.6}
                maximumValue={2.0}
                onValueChange={setChordScale}
                step={0.1}
              />
              <View style={styles.scaleButtons}>
                <TouchableOpacity
                  style={styles.scaleButton}
                  onPress={() => setChordScale(0.8)}
                >
                  <Text style={styles.scaleButtonText}>Small</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.scaleButton}
                  onPress={() => setChordScale(1.0)}
                >
                  <Text style={styles.scaleButtonText}>Normal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.scaleButton}
                  onPress={() => setChordScale(1.4)}
                >
                  <Text style={styles.scaleButtonText}>Large</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.scaleDescription}>
              Control words/spacing and chords independently for optimal
              readability.
            </Text>
          </View>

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
              chords={chordData}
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

            {/* Display Components */}
            {/* Wait for chord and word measurements needed for group processing */}
            {wordMeasurementComplete &&
              (relativeCharMetrics.size > 0 || trimmedLyrics.length === 0) &&
              processedGroups.length > 0 && (
                <View style={styles.displayContainer}>
                  {/* Group Visualization */}
                  <GroupVisualizationComponent
                    processedGroups={processedGroups}
                    showDebug={showDebug}
                    containerWidth={availableWidth}
                    scale={scale}
                    chordScale={chordScale}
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
                {processedGroups.map((group: ProcessedGroup, index: number) => {
                  // Find chord-word relative position for this group's chords
                  // Match by chord text and character range instead of word index
                  const groupChordPositions = group.chords
                    ?.map((chordText: string) => {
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
  scaleControlsContainer: {
    marginTop: 16,
    marginBottom: 8,
    padding: 16,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  scaleTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#f59e0b",
    marginBottom: 12,
    textAlign: "center",
  },
  scaleControls: {
    alignItems: "center",
    marginBottom: 12,
  },
  scaleLabel: {
    fontSize: 16,
    color: "#f3f4f6",
    marginBottom: 8,
    fontWeight: "600",
  },
  scaleButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  scaleButton: {
    backgroundColor: "#374151",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#4b5563",
  },
  scaleButtonText: {
    color: "#f3f4f6",
    fontSize: 14,
    fontWeight: "500",
  },
  scaleDescription: {
    fontSize: 12,
    color: "#9ca3af",
    textAlign: "center",
    fontStyle: "italic",
  },
});

export default ChordVisualizer;
