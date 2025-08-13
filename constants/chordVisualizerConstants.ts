/**
 * Constants for chord visualizer component
 * Author: Razi Berg
 */

// ======================= Style Constants =======================
export const CHORD_FONT_SIZE = 14;
export const CHORD_FONT_WEIGHT = "bold" as const;
export const LYRICS_FONT_SIZE = 22;
export const LYRICS_FONT_WEIGHT = "normal" as const;
export const CHORD_TO_LYRICS_TOP_SPACING = 2;
export const SPACING_ABOVE_CHORD = 5;
export const CHORD_VERTICAL_PADDING = 2;
export const CHORD_HORIZONTAL_PADDING = 6;
export const CHORD_CONTAINER_RADIUS = 4;
export const GAP_BETWEEN_CHORDS = 8;
export const EXTERNAL_CHORDS_HORIZONTAL_MARGIN = 8;
export const PRE_LINE_CHORDS_TO_LYRICS_GAP = 8; // horizontal gap between pre-line chords and lyrics start

// Calculate derived constants
export const CHORD_CONTAINER_HEIGHT = 26; // Based on actual measured height (was: CHORD_FONT_SIZE + CHORD_VERTICAL_PADDING * 2)
export const LINE_TOP_PADDING =
  CHORD_CONTAINER_HEIGHT + CHORD_TO_LYRICS_TOP_SPACING;

// ======================= Layout Constants =======================
export const LINE_DETECTION_THRESHOLD = 5; // pixels
export const CONTENT_HORIZONTAL_PADDING = 16; // matches marginLeft/marginRight in visualization style
export const CHORD_LINE_VERTICAL_SPACING = 2; // vertical gap between wrapped chord lines
export const ROW_VERTICAL_MARGIN = 8; // vertical margin between rows in group visualization

// ======================= Color Constants =======================
export const COLORS = {
  background: "#111827",
  text: "#F9FAFB",
  lyrics: "#F3F4F6",
  chord: "#F87171",
  chordBackground: "rgba(248, 113, 113, 0.2)",
  infoPillBackground: "#333333",
  debugBlue: "#60A5FA",
  debugGreen: "#22C55E",
  debugMarker: "#FF6B6B",
  debugCharMarker: "#10B981",
  debugOverflowMarker: "#D1D5DB",
  switch: {
    trackOff: "#4B5563",
    trackOn: "#3B82F6",
    thumbOn: "#FFFFFF",
    thumbOff: "#D1D5DB",
  },
} as const;
