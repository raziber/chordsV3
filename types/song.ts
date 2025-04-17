/**
 * Song data structure for storing tab information
 */

export interface ChordData {
  root: string;
  quality?: string;
  extensions?: string[];
  bass?: string;
  position?: number;
}

export interface Line {
  type: "lyrics" | "chords" | "tabs" | "instruction" | "misc";
  content: string;
  chords?: ChordData[];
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

export interface SongMetadata {
  songId?: string | number;
  artistId?: string | number;
  title: string;
  artist: string;
  creationDate?: string;
  updateDate?: string;
  difficulty?: string;
  capo?: number;
  key?: string;
  tuning?: Tuning;
  type?: string;
  version?: string | number;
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
  preIntro?: String | null; // Optional pre-intro content
  sections: Section[];
  rawData?: any; // Store the original raw data for reference
}
