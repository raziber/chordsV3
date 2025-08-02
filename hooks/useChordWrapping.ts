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

export const useChordWrapping = (chordMetrics: ChordMetrics[]) => {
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

  // Calculate available width for lyrics
  const availableWidth = useMemo(() => {
    // For simplified mode, we just calculate content width minus padding
    const contentWidth = screenWidth - CONTENT_HORIZONTAL_PADDING * 2;
    return contentWidth;
  }, [screenWidth]);

  // For simplified mode, no dynamic inset needed
  const dynamicFirstLineInset = 0;

  return {
    screenWidth,
    availableWidth,
    dynamicFirstLineInset,
  };
};
