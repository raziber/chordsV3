/**
 * LyricsWithChords - Self-contained, reusable component for displaying lyrics with chords
 *
 * A simple, drop-in component that displays a line of lyrics with positioned chords above them.
 * Automatically handles text measurement, chord positioning, line wrapping, and scaling.
 * Uses database-per        {((cleanLyrics.trim() &&
        effectiveWordMeasurementComplete &&
        relativeCharMetrics.size > 0) ||
        (!cleanLyrics.trim() &&
          adjustedChords.length > 0 &&
          chordMeasurementComplete)) &&
        processedGroups.length > 0 && (
          <GroupVisualizationComponent
            processedGroups={processedGroups}
            showDebug={false}
            scale={textScale}
            chordScale={chordScale}
            hideContainer={true}
            onChordPress={onChordPress}
          />
        )}ttings via useScaleSettings hook.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React, { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useScaleSettings } from "@/hooks/useScaleSettings";
import { useChordMeasurement } from "@/hooks/useChordMeasurement";
import { useWordMeasurement } from "@/hooks/useWordMeasurement";
import { useChordLyricsAnalysis } from "@/hooks/useChordLyricsAnalysis";
import { useChordWordRelativePositions } from "@/hooks/useChordWordRelativePositions";
import { useGroupPositioning } from "@/hooks/useGroupPositioning";
import { ChordMeasurementComponent } from "@/components/chord-visualizer/ChordMeasurementComponent";
import { WordMeasurementComponent } from "@/components/chord-visualizer/WordMeasurementComponent";
import { GroupVisualizationComponent } from "@/components/chord-visualizer/GroupVisualizationComponent";
import {
  splitLyricsIntoWords,
  calculateExpectedCharCount,
} from "@/utils/chordVisualizerUtils";
import {
  ChordData,
  RelativeCharacterMetrics,
} from "@/types/chordVisualizer.types";
import { COLORS } from "@/constants/chordVisualizerConstants";

// ======================= Types =======================
interface LyricsWithChordsProps {
  /** The lyrics text to display */
  lyrics: string;
  /** Array of chord data with positions */
  chords: ChordData[];
  /** Optional container style override */
  containerStyle?: any;
  /** Optional chord click handler */
  onChordPress?: (chordName: string) => void;
}

// ======================= Component =======================
export function LyricsWithChords({
  lyrics,
  chords,
  containerStyle,
  onChordPress,
}: LyricsWithChordsProps) {
  // ======================= Scale Settings =======================
  const {
    textScale,
    chordScale,
    loading: scaleLoading,
    error: scaleError,
  } = useScaleSettings();

  // ======================= State =======================
  const [charWidthMap, setCharWidthMap] = useState<Map<number, number>>(
    new Map()
  );
  const [relativeCharMetrics, setRelativeCharMetrics] = useState<
    Map<number, RelativeCharacterMetrics>
  >(new Map());
  const [measurementComplete, setMeasurementComplete] = useState(false);

  // ======================= Data Processing =======================
  // Clean and process lyrics
  const processedLyrics = useMemo(() => {
    const leadingSpacesMatch = lyrics.match(/^(\s*)/);
    const leadingSpacesCount = leadingSpacesMatch
      ? leadingSpacesMatch[1].length
      : 0;
    const cleanLyrics = lyrics.replace(/^\s+/, "").trimEnd();

    // Adjust chord positions to account for removed leading spaces
    const adjustedChords = chords
      .map((chord) => ({
        ...chord,
        position: chord.position - leadingSpacesCount,
      }))
      .sort((a, b) => a.position - b.position);

    return {
      lyrics: cleanLyrics,
      chords: adjustedChords,
      leadingSpacesRemoved: leadingSpacesCount,
    };
  }, [lyrics, chords]);

  const { lyrics: cleanLyrics, chords: adjustedChords } = processedLyrics;

  // Split lyrics into words for processing
  const wordsWithSpaces = useMemo(
    () => splitLyricsIntoWords(cleanLyrics),
    [cleanLyrics]
  );

  // ======================= Hooks =======================
  const {
    chordMetrics,
    chordMetricsMap,
    chordMeasurementComplete,
    handleChordMeasurement,
  } = useChordMeasurement(adjustedChords);

  const {
    uniqueWords,
    wordMeasurementComplete,
    wordMetricsMap,
    handleWordMeasurement,
  } = useWordMeasurement(cleanLyrics);

  // For chord-only lines, we don't need word measurement
  const effectiveWordMeasurementComplete = cleanLyrics.trim()
    ? wordMeasurementComplete
    : true;

  // ======================= Analysis Hook =======================
  const analysisResult = useChordLyricsAnalysis(
    chordMeasurementComplete,
    effectiveWordMeasurementComplete,
    cleanLyrics,
    adjustedChords,
    chordMetricsMap,
    wordMetricsMap
  );

  // ======================= Chord-Word Relative Positions =======================
  const wordsWithChords = useMemo(() => {
    if (!analysisResult?.groups) return [];

    return analysisResult.groups
      .filter((group) => group.word)
      .map((group, index) => ({
        text: group.word!,
        wordIndex: index,
        start: group.start,
        end: group.end,
      }));
  }, [analysisResult]);

  const chordPositions = useMemo(() => {
    return adjustedChords.map((chord) => ({
      chordText: chord.text,
      position: chord.position,
    }));
  }, [adjustedChords]);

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
    measurementComplete ? wordsWithChords : [],
    measurementComplete ? chordPositions : [],
    measurementComplete ? charWidthsArray : [],
    measurementComplete ? wordMetricsMap : undefined
  );

  // ======================= Group Positioning =======================
  const needsChordWordPositions = useMemo(() => {
    if (!analysisResult?.groups) return false;
    return analysisResult.groups.some(
      (group) =>
        group.type === "word-chord" && group.chords && group.chords.length > 0
    );
  }, [analysisResult?.groups]);

  const processedGroups = useGroupPositioning(
    (analysisResult?.analysisComplete || false) &&
      (!needsChordWordPositions || chordWordRelativePositions.length > 0),
    analysisResult,
    adjustedChords,
    chordMetricsMap,
    wordMetricsMap,
    relativeCharMetrics,
    chordWordRelativePositions,
    []
  );

  // ======================= Effects =======================
  // Track measurement completion
  useEffect(() => {
    const hasLyrics = cleanLyrics.trim().length > 0;
    const expectedCharCount = hasLyrics
      ? calculateExpectedCharCount(wordsWithSpaces)
      : 0;
    const charsComplete = hasLyrics
      ? relativeCharMetrics.size >= expectedCharCount
      : true;
    const chordsComplete =
      adjustedChords.length === 0 || chordMeasurementComplete;
    const wordsComplete = hasLyrics ? wordMeasurementComplete : true;

    if (
      charsComplete &&
      chordsComplete &&
      wordsComplete &&
      !measurementComplete
    ) {
      setMeasurementComplete(true);
    }
  }, [
    relativeCharMetrics,
    wordsWithSpaces,
    measurementComplete,
    chordMeasurementComplete,
    wordMeasurementComplete,
    adjustedChords.length,
    cleanLyrics,
  ]);

  // Build relativeCharMetrics from charWidthMap
  useEffect(() => {
    if (charWidthMap.size > 0 && cleanLyrics) {
      const newCharMetrics = new Map<number, RelativeCharacterMetrics>();

      for (let i = 0; i < cleanLyrics.length; i++) {
        const char = cleanLyrics[i];
        const charCode = char.charCodeAt(0);
        const width = charWidthMap.get(charCode);

        if (width !== undefined) {
          newCharMetrics.set(i, {
            charIndex: i,
            wordIndex: -1,
            relativeX: 0,
            width: width,
          });
        }
      }

      setRelativeCharMetrics(newCharMetrics);
    } else if (!cleanLyrics.trim()) {
      // For chord-only lines, set empty but complete metrics
      setRelativeCharMetrics(new Map());
    }
  }, [charWidthMap, cleanLyrics]);

  // ======================= Handlers =======================
  const handleCharMeasurement = (charCode: number, width: number) => {
    setCharWidthMap((prev) => {
      const newMap = new Map(prev);
      newMap.set(charCode, width);
      return newMap;
    });
  };

  // ======================= Render =======================
  // Show loading or error states
  if (scaleLoading) {
    return (
      <View style={[styles.container, containerStyle]}>
        <Text style={styles.statusText}>Loading...</Text>
      </View>
    );
  }

  if (scaleError) {
    return (
      <View style={[styles.container, containerStyle]}>
        <Text style={styles.errorText}>Scale settings error: {scaleError}</Text>
      </View>
    );
  }

  // Don't render anything if no lyrics AND no chords
  if (!cleanLyrics.trim() && adjustedChords.length === 0) {
    return null;
  }

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Hidden measurement components - only render if needed */}
      {adjustedChords.length > 0 && (
        <ChordMeasurementComponent
          chords={adjustedChords}
          showDebug={false}
          onChordMeasurement={handleChordMeasurement}
        />
      )}

      {cleanLyrics.trim() && (
        <WordMeasurementComponent
          text={cleanLyrics}
          showDebug={false}
          onWordMeasurement={handleWordMeasurement}
          onCharMeasurement={handleCharMeasurement}
          measuredCharWidths={charWidthMap}
          measuredWordWidths={wordMetricsMap}
        />
      )}

      {/* Main visualization */}
      {((cleanLyrics.trim() &&
        effectiveWordMeasurementComplete &&
        relativeCharMetrics.size > 0) ||
        (!cleanLyrics.trim() &&
          adjustedChords.length > 0 &&
          chordMeasurementComplete)) &&
        processedGroups.length > 0 && (
          <GroupVisualizationComponent
            processedGroups={processedGroups}
            showDebug={false}
            scale={textScale}
            chordScale={chordScale}
            hideContainer={true}
          />
        )}
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent",
  },
  statusText: {
    fontSize: 14,
    color: COLORS.text,
    fontStyle: "italic",
    textAlign: "center",
    padding: 8,
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
    textAlign: "center",
    padding: 8,
  },
});
