/**
 * Functions for parsing chord notation from text
 */

/**
 * Represents a parsed chord with its properties
 */
export interface Chord {
  root: string;
  quality?: string;
  bass?: string;
}

/**
 * Parses a chord string into its components
 * @param chordText The chord text (e.g., "Am", "G/B", "Cmaj7")
 * @returns Parsed chord object or null if invalid
 */
export function parseChord(chordText: string): Chord | null {
  // Basic chord regex pattern
  const chordPattern = /^([A-G][#b]?)([a-zA-Z0-9]*)(?:\/([A-G][#b]?))?$/;
  const match = chordText.trim().match(chordPattern);

  if (!match) {
    return null;
  }

  const chord: Chord = {
    root: match[1], // Root note
    quality: match[2] || '', // Quality (e.g., m, maj7, 7) - return empty string instead of undefined
    bass: match[3] || undefined, // Bass note for slash chords
  };

  return chord;
}
