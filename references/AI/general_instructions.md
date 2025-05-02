**Chords App - Functional and UX Specification**

---

## APP OVERVIEW

A mobile application for displaying guitar song chords with a modern, streamlined user experience. The app retrieves data from Ultimate Guitar and re-renders it with improved clarity, usability, and design. In the future more websites might be included in addition to Ultimate Guitar for which the fetching and parsing might be a little different but the data saving format and displaying will remain the same.

This app supports Google Sign-In (via Firebase). No behavior tracking is done at this stage. Cached data persists for 24 hours before being re-fetched.

---

## SEARCH FUNCTIONALITY

### Search Suggestions

- **Behavior**: On every input change (character added/removed), an API call is made to:  
  `https://www.ultimate-guitar.com/static/article/suggestions/${firstLetter}/${encodedSearchTerm}.js`

- **Response Format**:

  ```json
  {
    "suggestions": ["suggestion 1", "suggestion 2", ...]
  }
  ```

- **Limitation**: API only handles terms ≤ 5 characters. For longer terms, filter previous suggestions locally.
- **Display**: Suggestions appear in a dropdown under the search bar. Clicking one fills the search bar and initiates a search.

### Search Request

- **URL**:  
  `https://www.ultimate-guitar.com/search.php?search_type=title&page=${pageToSearch}&value=${encodedSearchTerm}`

- **Initial Fetch**:

  - On search submission, the app fetches and processes page 1 of results immediately.
  - These results are parsed and displayed without delay.

- **Progressive Fetching**:

  - After rendering the first page, the app continues to asynchronously fetch additional result pages (e.g., page 2, page 3, etc.) until all pages are retrieved, a predefined cap is reached, the user clicks on a result, or navigates away from the search page.

- **Caching Policy**:

  - Parsed search results and parsed song data are cached for 24 hours.
  - Before making a fetch, the app checks the cache.
  - If a parsed entry is found and is less than 24 hours old, it is used directly.

- **Response Format**: (HTML with embedded JSON in `<div class="js-store" data-content="...">`):
  - Decode with `html-entities`
  - Extract `store.page.data`

```json
{
  "results_count": int,
  "results": [{...}],
  "pagination": {
    "total": int,
    "current": int
  },
  "not_found": bool
}
```

- **Result Item Structure**:

#### `<result_item>` format (only items with an `id` field are kept):

```json
{
  "id": int,
  "song_id": int,
  "song_name": "",
  "artist_id": int,
  "artist_name": "",
  "type": "",
  "part": "",
  "version": int,
  "votes": int,
  "difficulty": "",
  "rating": float,
  "date": <unix_timestamp>,
  "status": "",
  "preset_id": int,
  "tab_access_type": "",
  "tp_version": int,
  "tonality_name": "",
  "version_description": "",
  "verified": 0,
  "unique_chords": "",
  "ug_difficulty": "",
  "artist_url": "",
  "tab_url": "",
  "recording": {
    "is_acoustic": 1,
    "tonality_name": "",
    "performance": null,
    "video_urls": null,
    "album_id": int,
    "recording_artists": [
      {
        "join_field": " feat. ",
        "artist": {
          "id": int,
          "name": "",
          "artist_url": ""
        }
      }
    ]
  },
  "album_cover": {
    "has_album_cover": true,
    "web_album_cover": {
      "small": ""
    }
  },
  "artist_cover": {
    "has_artist_cover": true,
    "web_artist_cover": {
      "small": ""
    }
  }
}
```

### Post-processing

1. **Filter Valid Entries**:  
   Only results containing an `id` field are kept.

2. **De-duplicate**:  
   From all collected results (including later pages), only one version per unique `song_id` is retained.

   - The selected version is the one with the highest number of `votes`.

3. **Sort Results**:  
   The resulting list is sorted in descending order by `votes`.

4. **Display**:  
   Songs are displayed as flat, unified result cards in the UI — no distinction is made between which page they were originally fetched from.

### Display Result Cards

Each card shows:

- Song name
- Artist(s), using `join_field` if needed
- Vote count
- Album cover, fallback to artist cover, fallback to default image
- Click action: On click, the app initiates a fetch request using the selected result's `tab_url`.

---

### TAB FETCHING

- **Trigger**: Initiated immediately when a search result is clicked
- **UX Behavior**:
  - While fetching and parsing, the full player modal begins expanding with a smooth animation.
  - If content isn't ready by the end of the animation, a loading indicator is displayed.
- **Failure Handling**:
  - If fetching fails, a clear message is displayed in the player: "Failed to fetch this song. Please try again later."
- **Source**: The `tab_url` field from the search result
- **Response**: HTML containing:  
  `<div class="js-store" data-content="...">`
- **Decode** the content using the html-entities library, then extract `store.page.data.tab_view`

### Relevant Fields from `tab_view`:

```json
{
  "wiki_tab": {
    "content": "<song_tab_content>",
    "date": <unix_timestamp>
  },
  "strummings": [
    {
      "part": "",
      "denuminator": int,
      "bpm": int,
      "is_triplet": 0/1,
      "measures": [
        { "measure": 3 },
        { "measure": 202 }
      ]
    }
  ],
  "meta": {
    "capo": int,
    "tonality": "",
    "difficulty": "",
    "tuning": {
      "name": "",
      "value": "",
      "index": int
    }
  },
  "versions": [ {<result_item_0>}, {<result_item_1>}, ... ],
  "applicature": {
    "G": [
      {
        "frets": [2, 3, 2, ...],
        "fingers": [0, 2, 0, ...],
        "type": "MAJOR",
        "baseDisplayNote": ""
      }
    ],
    "Em": [ ... ]
  }
}
```

---

## SONG DISPLAY

### Mini Player (Collapsed State)

- **Position**: Anchored 5px above the bottom nav bar
- **Height**: ~60–80px
- **Contents**:
  - Album/Artist cover (left)
  - Song title + artist(s)
  - Next song button (right)
  - Add to favorites button
  - Devices button
- **Interaction**:
  - Tap: Expand to full player
  - Persistent across all screens

### Full Player (Expanded State)

- **Position**: Full-screen modal overlay
- **Contents**:
  - Album cover
  - Title + artist(s)
  - relevant metadata such as capo, tonality, tuning
  - Scrollable lyrics + chords (see Song Rendering for more detail)
  - Queue button
  - Context menu
- **Gestures**:
  - Swipe left: Next song
  - Swipe right: Previous song
  - Swipe down / tap chevron: Collapse to mini player
- **Behavior**: Blocks UI underlay while expanded
- **Song Rendering**

  #### **Pre-Intro Section**

  - This is a **text-only block** that appears **before** the first labeled section (e.g., `[Intro]`).
  - By default, it is **collapsed**.
  - The user must **click a button** to expand and view it.
  - When displayed, it is shown as **plain text**, with no special formatting or interactions.

  ***

  #### **Song Sections**

  Each song is composed of multiple sections, each containing:

  - A **section title** (e.g., `[Verse 1]`, `[Chorus]`), and
  - A list of **lines**, which may include chords, tabs, and lyrics.

  ***

  #### **Line Rendering Rules**

  ##### Chords display

  - Chords are shown inside a clickable frame. When tapped, the chord diagram is rendered on-demand using its ChordShape data.
  - Diagrams for visible chords in the viewport are rendered in the background after the main content loads.

  Each line is rendered based on its content and the `is_bar_line` flag:

  ##### If `is_bar_line` is `true`:

  - The line contains **only chords**, with **no lyrics or tabs**.
  - Chords are displayed in a **horizontal row** with **constant spacing** between them (not aligned to lyrics).
  - Each chord is:
    - Displayed inside a **frame or pill-shaped container**
    - **Clickable** — tapping the chord opens a **popup overlay** displaying a chord diagram (fingering, frets, etc.)

  ##### If `is_bar_line` is `false`:

  - The line includes **lyrics**, and may also contain chords and/or tabs.
  - The visual layout follows a **three-layer vertical stack**:

    ```
    ┌──────────────────────────┐
    │ Chords Line              │ ← Chords positioned above specific characters in the lyrics
    ├──────────────────────────┤
    │ Tabs Line (optional)     │ ← Rendered in the middle
    ├──────────────────────────┤
    │ Lyrics Line              │ ← Always at the bottom
    └──────────────────────────┘
    ```

  - **Chord Positioning**:

    - Each chord has a `position` field specifying the **character index** in the lyrics line over which its **center** should be placed.
    - The chord is rendered at that exact horizontal offset.
    - Each chord is shown inside a **clickable frame**, which opens a **popup overlay** showing how to play the chord (fingering, frets, etc.)

  - **Overflow Handling**:
    - If a chord’s **left edge** would extend past the beginning of the lyrics line (i.e., negative space),  
      the **lyrics line** and any **tab lines** are **shifted to the right** to keep all elements visible and aligned properly.

---

### Transitions

- Smooth animated transition between mini and full player views
- Modal begins expanding immediately when a result is selected
- If content is not yet ready, a loading spinner is shown inside the modal
- Once parsing completes, tab content is rendered dynamically
- Smooth animated transition between states
- Use `react-native-reanimated` + `react-native-gesture-handler`

---

## TAB PARSING

After the tab content is fetched, the parsing is performed in stages from large blocks to smaller parts.

### Stage 1: Pre-Intro and Song Part Split

- Search the song tab content (`wiki_tab.content`) for the first appearance of `[Intro]` (case insensitive, and whitespace insensitive).
- Split the content into:
  - **Pre-Intro**: Everything before the first `[Intro]` tag.
  - **Song Part**: Everything from `[Intro]` and onward, including the tag.

### Stage 2: Section Splitting

- A section title is defined as any line that contains only a square-bracketed tag (e.g., `[Chorus]`, `[Verse 1]`) except for `[tab]`, `[/tab]`, `[ch]`, and `[/ch]`.
- Titles may include leading/trailing whitespace and should still be recognized (e.g., `  [ chorus ]`).
- The song part is split into sections at each such title.
- Each section has:
  - A title (trimmed, normalized capitalization)
  - A content block: everything until the next title or end of the song

### Stage 3: Line Splitting

Lines are defined as:

- Content enclosed in `[tab]...[/tab]`
- OR any standalone line outside those tags, split by newline characters

### Stage 4: SubLine Splitting

Each line is further split into subLines using newline characters.

### Stage 5: SubLine Comment Extraction

- Check if the subline ends with a "comment" or repetition hint such as:
  - "x2", "x4", "times 5", "play 6 times", "repeat 4 times", etc.
- If found:
  - Remove the comment from the subline
  - Attach it to the parent line's metadata as a comment or modifier

### Stage 6: SubLine Classification

#### Chords

- If the subline consists only of `[ch]...[/ch]` tags and pipe characters `|`
- **Classified as chords**

#### Tabs

- If the trimmed subline starts with a note (e.g., G, Eb, C, etc.), followed by a pipe `|`, and then contains a mix of:

  - `-`, digits `0-9`, `x`, `g`, `(n)`, `h`, `p`, `r`, `>`, `t`, `b`, `br`, `pb`, `pbr`, `/`, `\`, `~`, `s`, `P`, `PM`, `TR`, `N`, `|`
  - And ends with another pipe `|`

- **Example**:  
  `E|------------3-|-0---2--1---12--x---g----4p2--2/3---------------------|`
- **Classified as tabs**

#### Fallback

- Any other non-empty subline is **classified as lyrics**

### Stage 7: Line Object Construction

After all sublines are classified, each full line is assembled into a structured object containing musical, lyrical, and display-relevant metadata.

---

**Line Structure:**

for the example line:

```
[tab][ch]G[/ch]             [ch]Dm[/ch]     [ch]Ebm7b5[/ch]\n
E|----------3-|-0---2--1---12--x---g----4p2--2/3---------------------|\n
A|----------3-|-0---2--1---12--x-------------------------------------|\n
     This is the    line of the song[/tab]
```

```json
{
  "modifiers": {
    "repeat": 2
  },
  "tabs": [
    {
      "string": "E",
      "length": 68,
      "notes": [
        { "fret": "3", "position": 12 },
        { "fret": "|", "position": 14 },
        { "fret": "0", "position": 16 },
        { "fret": "2", "position": 20 },
        { "fret": "1", "position": 23 },
        { "fret": "12", "position": 27 },
        { "fret": "x", "position": 31 },
        { "fret": "g", "position": 35 },
        { "fret": "4", "position": 40 },
        { "fret": "p", "position": 41 },
        { "fret": "2", "position": 42 },
        { "fret": "2", "position": 45 },
        { "fret": "/", "position": 46 },
        { "fret": "3", "position": 47 }
      ]
    },
    {
      "string": "A",
      "length": 68,
      "notes": [
        { "fret": "3", "position": 12 },
        { "fret": "0", "position": 16 },
        { "fret": "2", "position": 20 },
        { "fret": "1", "position": 23 },
        { "fret": "12", "position": 27 },
        { "fret": "x", "position": 31 }
      ]
    }
  ],
  "chords": [
    { "chord": "G", "position": 0.5 },
    { "chord": "Dm", "position": 15 },
    { "chord": "Ebm7b5", "position": 24 }
  ],
  "lyrics": "     This is the    line of the song",
  "is_bar_line": false
}
```

---

**Field Descriptions:**

- **modifiers:**  
  A dictionary of repeat indicators or structural annotations extracted from subline comments (e.g., `"repeat": 2` for “x2” endings).

- **tabs:**  
  A list of tab lines (string-specific), parsed from sublines classified as tab content. Each entry holds note positions and fret values per string.

- **chords:**  
  A list of chord symbols found in chord sublines.  
  Each item includes:

  - `chord`: The chord name (e.g., G, D#, Ebm7b5)
  - `position`: The character index in the corresponding lyrics subline where the chord was placed.

- **lyrics:**  
  A string representing the lyrics in this line, if any.

- **is_bar_line:**  
  A boolean flag. `true` means this line contains only chords, with no lyrics or tab content, and should be rendered as a horizontal chord bar.  
  This value is determined during parsing using:

```ts
is_bar_line = lyrics === "" && tabs.length === 0 && chords.length > 0;
```

---

### Error Recovery

- If parsing fails due to malformed or unexpected content (e.g., broken tags, unbalanced sections), the app invokes an AI-powered recovery mechanism.
- The AI is given only the specific portion that failed (e.g., a single line or section) along with a custom prompt instructing how to fix or normalize it so that the existing parser can process it successfully.
- Each parsing error is wrapped in an object like:

```ts
interface ParsingError {
  errorType: "UnclosedTag" | "InvalidChordLine" | "MalformedTabBlock";
  rawText: string;
  prompt: string;
}
```

- This structure allows custom prompts per failure type for AI-based re-parsing.

## APP UI

### Display Layering and Visibility Hierarchy

This section describes the visual stacking order of major UI components from back to front:

1. **App Pages** (Home, Search, Library)
   - Furthest back
2. **Navigation Bar**
3. **Mini Player + Full Player Modal**
4. **Keyboard**
   - Always the topmost UI layer
   - Appears above all app UI, including modals and the navigation bar

### Navigation Bar

- **Position**: Fixed at screen bottom
- **Tabs**:
  1. Home (left)
  2. Search (center)
  3. Library (right)

### Search Page

- Search bar at top
- 'X' appears when not empty to clear input
- Keyboard opens and input focused when entering page
- Dropdown with suggestions on input
- Clicking a suggestion runs search

### User State

```ts
interface UserPreferences {
  playlists: Playlist[];
  playbackHistory: PlaybackHistoryItem[];
}

interface Playlist {
  id: string;
  name: string;
  songIds: number[];
  isDefaultFavorite?: boolean; // true for the built-in "Favorites" playlist
}

interface PlaybackHistoryItem {
  songId: number;
  timestamp: number; // last played time
}
```

- Each user has one built-in playlist named "Liked Songs", which behaves like any other playlist but is initialized by default, cannot be deleted, and can be added to with a special button.
- Users can create and manage additional custom playlists.
- Playback history is stored and used to derive recently viewed songs.
- All local state is stored in IndexedDB or localStorage if the user is not logged in.

### Home and Library Pages

- Blank for now

---

## ADDITIONAL NOTES AND CLARIFICATIONS

---

### 📶 Offline Mode Behavior

- Cached songs remain available offline and are accessible via a **context menu** (e.g., "Offline Songs").
- Search and network requests require a connection.
- Cached data persists for 24 hours and expires unless manually removed.

---

### 🌍 RTL Lyrics Support

- The app supports **right-to-left (RTL)** lyrics in songs (e.g., Hebrew).
- Chords are correctly aligned above their associated characters even in RTL text.
- The rest of the UI remains in English and is not mirrored.

---

### 🔄 Cloud Syncing

- When logged in with **Google Sign-In**, user data (liked songs, playlists, history) is **synced across devices** using Firebase.
- When not logged in, all state is stored locally using `IndexedDB` or `localStorage`.

---

### 🧪 Testing Approach

- Emphasis is on **integration-level tests** to validate the full flow: fetching → parsing → rendering.
- **Unit tests** are used where logic is self-contained and deterministic (e.g., `parseChordLine()`).
- Parsing should handle malformed content gracefully using the AI-based recovery system.

---

### 🎯 Chord Center Alignment Clarification

- The `position` field in `ChordPosition` denotes the **visual center** of the chord above the lyrics.
- Chords with **odd character length** may have a **fractional position** (e.g., `12.5`) to reflect proper centering.
- Rendering should use sub-character alignment where supported.

---

### 📐 UI Units

- Use **`dp` (density-independent pixels)** for layout spacing and dimensions.
- Use **`sp` (scale-independent pixels)** for text sizes to support font scaling and accessibility.
- Avoid raw `px` except for static assets or explicit pixel-perfect alignment.

---
