/**
 * Song data structure for storing tab information and chord data
 * Author: Razi Berg
 */

// ========================================
// CHORD AND TAB TYPES
// ========================================

export interface ChordData {
  root: string;
  quality?: string;
  extensions?: string[];
  bass?: string;
  position?: number;
}

export interface ChordPosition {
  chord: string;
  position: number; // Character index in lyrics where chord center should be placed
}

export interface TabNote {
  fret: string; // Can be number, 'x', 'g', 'h', 'p', 'r', etc.
  position: number; // Character position in the tab line
}

export interface TabString {
  string: string; // Guitar string name (E, A, D, G, B, E)
  length: number; // Total length of the tab line
  notes: TabNote[]; // Array of notes/frets on this string
}

export interface ChordShape {
  id: string;
  frets: number[];
  fingers: number[];
  type: string;
  baseDisplayNote?: string;
  fret?: number;
  listCapos?: CapoInfo[];
  noteIndex?: number;
  notes?: number[];
}

export interface CapoInfo {
  fret: number;
  startString: number;
  lastString: number;
  finger: number;
}

// ========================================
// SONG STRUCTURE TYPES
// ========================================

export interface LineModifiers {
  repeat?: number; // Number of times to repeat (from x2, x4, etc.)
  comment?: string; // Any additional comments or instructions
}

export interface Line {
  modifiers: LineModifiers;
  tabs: TabString[];
  chords: ChordPosition[];
  lyrics: string;
  is_bar_line: boolean; // True if line contains only chords, no lyrics/tabs
}

export interface Section {
  name: string;
  lines: Line[];
  value?: string; // Raw content of the section
  instructions?: string; // e.g., "x2", "let ring", etc.
}

export interface Tuning {
  name?: string;
  value: string;
  index?: number;
}

// ========================================
// SONG METADATA AND MAIN INTERFACE
// ========================================

export type EntityId = string | number;

export interface SongMetadata {
  songId?: EntityId;
  artistId?: EntityId;
  title: string;
  artist: string;
  creationDate?: string;
  updateDate?: string;
  difficulty?: string;
  capo?: number;
  key?: string;
  tuning?: Tuning;
  type?: string;
  version?: EntityId;
  sourceUrl: string;
  timeSignature?: string;
  tempo?: number;
  strumming?: string;
  tags?: string[];
  genres?: string[];
  artistUrl?: string;
  rating?: number;
  votes?: number;
  username?: string;
  userIq?: number;
}

export interface Song {
  metadata: SongMetadata;
  preIntro?: string | null; // Optional pre-intro content
  sections: Section[];
  chordShapes?: Record<string, ChordShape[]>; // Chord name to array of chord shapes (applicature)
  rawData?: unknown; // Store the original raw data for reference
}

// ========================================
// ERROR HANDLING TYPES
// ========================================

export type ParsingErrorType =
  | "UnclosedTag"
  | "InvalidChordLine"
  | "MalformedTabBlock"
  | "InvalidSection"
  | "GeneralParsingError";

export interface ParsingError {
  errorType: ParsingErrorType;
  rawText: string;
  prompt: string;
}
