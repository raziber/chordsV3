/**
 * Functions for parsing chord notation with position information
 */

/**
 * Represents a parsed chord with detailed properties
 */
export interface ParsedChord {
  root: string;
  quality: string;
  extensions: string[];
  bass: string | null;
  position: number;
}

/**
 * Parses a chord string into its components with position information
 * @param chordText The chord text (e.g., "Am", "G/B", "Cmaj7")
 * @param spacesLeft Number of spaces to the left of the chord in the original text
 * @returns Parsed chord object with position information
 */
export function parseChord(chordText: string, spacesLeft: number): ParsedChord {
  // Basic chord regex pattern
  const chordPattern = /^([A-G][#b]?)([a-zA-Z0-9]*)(?:\/([A-G][#b]?))?$/;
  const match = chordText.trim().match(chordPattern);

  if (!match) {
    throw new Error(`Invalid chord format: ${chordText}`);
  }

  // Extract root, quality and bass
  const root = match[1]; // Root note (e.g., C, G#, Bb)
  const qualityPart = match[2] || ''; // Quality part (e.g., m, maj7, sus4)
  const bass = match[3] || null; // Bass note for slash chords (e.g., the G in C/G)
  
  // Compute the position based on spaces to the left and chord length
  const position = spacesLeft + chordText.length / 2;

  return {
    root,
    quality: qualityPart,
    extensions: [], // Ignore extensions for now as specified
    bass,
    position,
  };
}