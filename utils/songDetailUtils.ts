/**
 * Utility functions for SongDetailModal component
 * Author: Razi Berg
 */

import { Animated, Dimensions } from "react-native";
import { MODAL_ANIMATION_DURATION } from "@/constants/songDetailConstants";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

/**
 * Creates and handles slide animation for the modal
 */
export const createSlideAnimation = (initialValue: number = SCREEN_HEIGHT) => {
  const slideAnim = new Animated.Value(initialValue);

  const slideUp = () => {
    slideAnim.setValue(SCREEN_HEIGHT);
    return Animated.timing(slideAnim, {
      toValue: 0,
      duration: MODAL_ANIMATION_DURATION,
      useNativeDriver: true,
    });
  };

  const slideDown = () => {
    return Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT,
      duration: MODAL_ANIMATION_DURATION,
      useNativeDriver: true,
    });
  };

  return { slideAnim, slideUp, slideDown };
};

/**
 * Processes text layout event to calculate character positions for multi-line text
 */
export const processTextLayout = (
  event: any,
  lyricsText: string
): Array<{
  startIndex: number;
  endIndex: number;
  width: number;
  height: number;
  positions: Array<{ x: number }>;
}> => {
  const lines = event.nativeEvent.lines;
  if (!lines || lines.length === 0 || !lyricsText) {
    return [];
  }

  const lineData: Array<{
    startIndex: number;
    endIndex: number;
    width: number;
    height: number;
    positions: Array<{ x: number }>;
  }> = [];

  let currentCharIndex = 0;

  lines.forEach((line: any) => {
    const lineText = line.text || "";
    const lineWidth = line.width || 0;
    const lineHeight = line.height || 0;

    const startIndex = currentCharIndex;
    const endIndex = currentCharIndex + lineText.length - 1;

    // Calculate character positions within this specific line
    const positions: Array<{ x: number }> = [];
    for (let i = 0; i < lineText.length; i++) {
      const x =
        lineText.length > 1 ? (i / (lineText.length - 1)) * lineWidth : 0;
      positions.push({ x });
    }

    lineData.push({
      startIndex,
      endIndex,
      width: lineWidth,
      height: lineHeight,
      positions,
    });

    currentCharIndex += lineText.length;
  });

  return lineData;
};
