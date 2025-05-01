# Song Data Model & Types Specification

This document defines the structured data model used in the Chords App for storing, caching, and rendering parsed song data.

The model is designed to:

- Represent a full song’s metadata, chord structure, and tab layout.
- Be serializable to and from JSON.
- Be strongly typed for use in TypeScript.
- Support caching (IndexedDB, localStorage, etc.).

---

## Top-Level Type: `Song`

```ts
interface Song {
  id: number; // internal tab ID
  songId: number; // global song identifier
  title: string;
  artist: string;
  artistId: number;
  artistUrl: string;
  tabUrl: string;
  votes: number;
  rating: number;
  uploadDate: number; // UNIX timestamp
  difficulty: string;
  tonality: string;
  capo: number;
  tuning: Tuning;
  strumming: Strumming[];
  applicature: Record<string, ChordShape[]>;
  cover: Cover;
  recording?: Recording;
  versions: Version[];
  preIntro: string; // free text before [Intro]
  sections: Section[];
}
```

---

## Subtypes

### Tuning

```ts
interface Tuning {
  name: string; // e.g., "Standard"
  value: string; // e.g., "E A D G B E"
  index: number; // UG internal tuning index
}
```

---

### Strumming

```ts
interface Strumming {
  part: string; // label (e.g., "chorus")
  denuminator: number;
  bpm: number;
  is_triplet: boolean;
  measures: {
    measure: number;
  }[];
}
```

---

### ChordShape (Applicature)

```ts
interface ChordShape {
  frets: number[]; // e.g., [0, 3, 2, 0, 1, 0]
  fingers: number[]; // e.g., [0, 3, 2, 0, 1, 0]
  type: string; // e.g., "MAJOR", "MINOR"
  baseDisplayNote: string;
}
```

> `applicature` in the `Song` object is a mapping from chord names to an array of `ChordShape` objects.

---

### Cover

```ts
interface Cover {
  album?: string; // preferred
  artist?: string; // fallback
  fallback: string; // local asset path
}
```

---

### Recording

```ts
interface Recording {
  isAcoustic: boolean;
  albumId: number;
  recordingArtists: RecordingArtist[];
  videoUrls: string[] | null;
  performance: string | null;
}

interface RecordingArtist {
  joinField: string; // e.g., " feat. "
  artist: {
    id: number;
    name: string;
    artistUrl: string;
  };
}
```

---

### Version

This is the full `result_item` structure returned from Ultimate Guitar search and included in `tab_view.versions`.

```ts
interface Version {
  id: number;
  song_id: number;
  song_name: string;
  artist_id: number;
  artist_name: string;
  type: string; // e.g., "Chords", "Tab"
  part: string;
  version: number;
  votes: number;
  difficulty: string;
  rating: number;
  date: number;
  status: string;
  tab_access_type: string;
  tonality_name: string;
  version_description: string;
  unique_chords: string;
  ug_difficulty: string;
  artist_url: string;
  tab_url: string;
}
```

---

## Song Body Structure

### Section

```ts
interface Section {
  title: string; // e.g., "Chorus", "Verse 1"
  lines: Line[];
}
```

---

### Line

```ts
interface Line {
  lyrics: string;
  chords: ChordPosition[];
  tabs: TabLine[];
  modifiers: Record<string, string | number>;
  is_bar_line: boolean;
}
```

---

### ChordPosition

```ts
interface ChordPosition {
  chord: string; // e.g., "G", "Ebm7b5"
  position: number; // character index in lyrics string of the *center* of the chord, 0 indexed
}
```

---

### TabLine

```ts
interface TabLine {
  string: string; // e.g., "E", "Ab"
  length: number; // total character length of tab line not including string name and first pipe
  notes: Note[];
}
```

---

### Note

```ts
interface Note {
  fret: string; // e.g., "3", "x", "/", "h"
  position: number; // character index within the tab line, 0 indexed
}
```

---

## Caching & Serialization

- The entire `Song` object is designed to be **JSON-serializable** using `JSON.stringify()` and `JSON.parse()`.
- Avoid using classes, functions, `Map`, `Set`, or non-serializable constructs in runtime structures.
- Recommended caching targets:
  - Local Storage (if under 5MB)
  - IndexedDB (for larger/frequent access)
  - Filesystem (e.g. React Native FS module)

---

## Example Use

```ts
const songJson = JSON.stringify(song); // save to cache
const loadedSong: Song = JSON.parse(songJson); // retrieve from cache
```

---
