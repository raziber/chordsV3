/**
 * Song Data Transformation Utilities
 *
 * Utilities for converting song data structures to formats compatible
 * with the LyricsWithChords component.
 *
 * Author: Razi Berg
 */

import { Line } from "@/types/song";
import { ChordData } from "@/types/chordVisualizer.types";

/**
 * Converts a Song Line to LyricsWithChords compatible format
 *
 * @param line - The song line containing lyrics and chord positions
 * @returns Object with lyrics string and chord data array
 */
export const convertLineToLyricsWithChords = (
  line: Line
): {
  lyrics: string;
  chords: ChordData[];
} => {
  const lyrics = line.lyrics || "";

  // Convert ChordPosition[] to ChordData[]
  const chords: ChordData[] = line.chords.map((chordPosition) => ({
    text: chordPosition.chord,
    position: chordPosition.position,
  }));

  return {
    lyrics,
    chords,
  };
};
