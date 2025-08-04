/**
 * Custom hook for managing SongDetailModal state and logic
 * Author: Razi Berg
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions } from "react-native";
import {
  createSlideAnimation,
  processTextLayout,
} from "@/utils/songDetailUtils";

const { height } = Dimensions.get("window");

interface CharPositions {
  [key: string]: {
    lines: Array<{
      startIndex: number;
      endIndex: number;
      width: number;
      height: number;
      positions: Array<{ x: number }>;
    }>;
  };
}

export const useSongDetailModal = (isVisible: boolean) => {
  // State management
  const [isPreIntroExpanded, setIsPreIntroExpanded] = useState(false);
  const [isChordModalVisible, setIsChordModalVisible] = useState(false);
  const [selectedChord, setSelectedChord] = useState<string | null>(null);
  const [charPositions, setCharPositions] = useState<CharPositions>({});

  // Animation setup
  const { slideAnim, slideUp, slideDown } = createSlideAnimation(
    isVisible ? 0 : height
  );
  const previousVisibility = useRef(isVisible);

  // Handle visibility changes and animations
  useEffect(() => {
    if (isVisible !== previousVisibility.current) {
      previousVisibility.current = isVisible;

      if (isVisible) {
        setIsPreIntroExpanded(false);
        slideUp().start();
      } else {
        slideDown().start();
      }
    }
  }, [isVisible]);

  // Text layout handler
  const handleTextLayout = (
    event: any,
    lineKey: string,
    lyricsText: string
  ) => {
    const lineData = processTextLayout(event, lyricsText);

    setCharPositions((prev) => ({
      ...prev,
      [lineKey]: { lines: lineData },
    }));
  };

  // Chord interaction handlers
  const handleChordClick = useCallback((chordName: string) => {
    setSelectedChord(chordName);
    setIsChordModalVisible(true);
  }, []);

  const closeChordModal = useCallback(() => {
    setIsChordModalVisible(false);
    setSelectedChord(null);
  }, []);

  return {
    // State
    isPreIntroExpanded,
    setIsPreIntroExpanded,
    isChordModalVisible,
    selectedChord,
    charPositions,
    slideAnim,

    // Handlers
    handleTextLayout,
    handleChordClick,
    closeChordModal,
  };
};
