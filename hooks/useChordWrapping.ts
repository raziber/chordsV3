/**
 * Custom hook for chord wrapping calculations
 * Author: Razi Berg
 */
import { useState, useEffect, useMemo } from "react";
import { Dimensions } from "react-native";
import {
  wrapChords,
  calculateWrappedChordsHeight,
} from "../utils/chordVisualizerUtils";
import {
  GAP_BETWEEN_CHORDS,
  EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
  CONTENT_HORIZONTAL_PADDING,
  CHORD_CONTAINER_HEIGHT,
  CHORD_LINE_VERTICAL_SPACING,
  PRE_LINE_CHORDS_TO_LYRICS_GAP,
} from "@/constants/chordVisualizerConstants";

interface ChordData {
  text: string;
  position: number;
}

interface ChordMetrics {
  text: string;
  width: number;
  height: number;
}

export const useChordWrapping = (
  preLineChords: ChordData[],
  overflowChords: ChordData[],
  chordMetrics: ChordMetrics[],
  overflowChordMetrics: ChordMetrics[]
) => {
  const [screenWidth, setScreenWidth] = useState(
    Dimensions.get("window").width
  );

  // Listen for screen dimension changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenWidth(window.width);
    });

    return () => subscription?.remove();
  }, []);

  // Calculate available width for chords
  const availableWidth = useMemo(() => {
    // For pre-line chords: they start at EXTERNAL_CHORDS_HORIZONTAL_MARGIN from the content edge
    // So available width = content width - external margin (they don't need margin on the right)
    // Content width = screen width - content padding (left + right)
    const contentWidth = screenWidth - CONTENT_HORIZONTAL_PADDING * 2;
    const calculated = contentWidth - EXTERNAL_CHORDS_HORIZONTAL_MARGIN;

    console.log(
      `📐 Available width calculation: ${screenWidth}px screen - ${
        CONTENT_HORIZONTAL_PADDING * 2
      }px padding - ${EXTERNAL_CHORDS_HORIZONTAL_MARGIN}px margin = ${calculated}px`
    );

    return calculated;
  }, [screenWidth]);

  // Wrap pre-line chords
  const preLineChordLines = useMemo(() => {
    return wrapChords(
      preLineChords,
      chordMetrics,
      availableWidth,
      GAP_BETWEEN_CHORDS
    );
  }, [preLineChords, chordMetrics, availableWidth]);

  // Wrap overflow chords
  const overflowChordLines = useMemo(() => {
    return wrapChords(
      overflowChords,
      overflowChordMetrics,
      availableWidth,
      GAP_BETWEEN_CHORDS
    );
  }, [overflowChords, overflowChordMetrics, availableWidth]);

  // Calculate heights for wrapped chord sections
  const preLineWrappedHeight = useMemo(() => {
    return calculateWrappedChordsHeight(
      preLineChordLines,
      CHORD_CONTAINER_HEIGHT,
      CHORD_LINE_VERTICAL_SPACING
    );
  }, [preLineChordLines]);

  const overflowWrappedHeight = useMemo(() => {
    return calculateWrappedChordsHeight(
      overflowChordLines,
      CHORD_CONTAINER_HEIGHT,
      CHORD_LINE_VERTICAL_SPACING
    );
  }, [overflowChordLines]);

  // Calculate dynamic first line inset based on the last line of pre-line chords (closest to lyrics)
  const dynamicFirstLineInset = useMemo(() => {
    if (preLineChordLines.length === 0) return 0;

    // Get the last line (closest to lyrics) - this has the highest index
    const lastLine = preLineChordLines[preLineChordLines.length - 1];
    const lastLineWidth = lastLine.lineWidth;

    console.log(
      `🎵 Dynamic inset calculation: ${
        preLineChordLines.length
      } lines, using line ${
        preLineChordLines.length - 1
      } width: ${lastLineWidth}px + gap: ${PRE_LINE_CHORDS_TO_LYRICS_GAP}px`
    );

    return (
      lastLineWidth +
      EXTERNAL_CHORDS_HORIZONTAL_MARGIN +
      PRE_LINE_CHORDS_TO_LYRICS_GAP
    );
  }, [preLineChordLines]);

  return {
    screenWidth,
    availableWidth,
    preLineChordLines,
    overflowChordLines,
    preLineWrappedHeight,
    overflowWrappedHeight,
    dynamicFirstLineInset,
  };
};
