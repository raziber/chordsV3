# Components Guide

This guide covers all components in the Chords app, organized by category and functionality.

## Table of Contents

- [Modal Components](#modal-components)
- [Search Components](#search-components)
- [Library Components](#library-components)
- [UI Components](#ui-components)
- [Core Components](#core-components)

---

<details>
<summary><h2 id="modal-components">Modal Components</h2></summary>

### AddToPlaylistModal

Modal component for adding songs to existing playlists or creating new ones.

**Props:**

```typescript
interface AddToPlaylistModalProps {
  visible: boolean;
  song: Song;
  onClose: () => void;
  onAddToPlaylist: (playlistId: string, song: Song) => void;
}
```

**Features:**

- List existing playlists
- Create new playlist option
- Search/filter playlists
- Confirmation feedback

### ChordDiagramModal

Interactive modal displaying chord diagrams and fingering positions.

**Props:**

```typescript
interface ChordDiagramModalProps {
  visible: boolean;
  chord: ChordInfo;
  onClose: () => void;
  onVariationSelect?: (variation: ChordVariation) => void;
}
```

**Features:**

- Visual chord diagrams
- Multiple fingering variations
- Interactive fretboard
- Audio playback (if available)

### CreatePlaylistModal

Modal for creating new playlists with validation and customization options.

**Props:**

```typescript
interface CreatePlaylistModalProps {
  visible: boolean;
  onClose: () => void;
  onCreatePlaylist: (playlist: PlaylistData) => void;
}
```

**Features:**

- Form validation
- Playlist name and description
- Privacy settings
- Cover image selection

### LyricsLine

Component for displaying individual lines of lyrics with highlighting and navigation.

**Props:**

```typescript
interface LyricsLineProps {
  line: string;
  chords?: string[];
  isHighlighted?: boolean;
  onPress?: () => void;
}
```

**Features:**

- Chord positioning above lyrics
- Highlighting for current line
- Touch interaction
- Responsive text sizing

### SongDetailModal

Comprehensive modal showing detailed song information including chords, lyrics, and metadata.
This component has been refactored into smaller subcomponents for better maintainability.

**Props:**

```typescript
interface SongDetailModalProps {
  isVisible: boolean;
  song: Song | null;
  onClose: () => void;
}
```

**Features:**

- Full song lyrics with interactive chords
- Chord progressions with clickable chord pills
- Song metadata (artist, capo, tuning, key)
- Pre-intro content (expandable)
- Animated slide-up presentation
- Integration with ChordDiagramModal

**Subcomponents:**

- `SongDetailHeader` - Modal header with title and close button
- `SongMetadata` - Song metadata display section
- `PreIntroSection` - Expandable pre-intro content
- `ChordBar` - Horizontal chord progression display
- `SuggestionsSection` - Placeholder for song suggestions
- `LyricsLine` - Individual lyrics line with positioned chords

**Related Files:**

- Constants: `constants/songDetailConstants.ts`
- Utilities: `utils/songDetailUtils.ts`
- Hook: `hooks/useSongDetailModal.ts`

### SongOptionsModal

Context menu modal providing various actions for songs.

**Props:**

```typescript
interface SongOptionsModalProps {
  visible: boolean;
  song: Song;
  onClose: () => void;
  options: SongOption[];
}
```

**Features:**

- Add to playlist
- Favorite/unfavorite
- Share functionality
- Remove from playlist
- Edit song info

</details>

---

<details>
<summary><h2 id="search-components">Search Components</h2></summary>

### SearchStateDisplay

Core component for displaying search states and results.

**Props:**

```typescript
interface SearchStateDisplayProps {
  searchState: SearchState;
  results: SearchResult[];
  isLoading: boolean;
  error?: string;
}
```

**Features:**

- Loading indicators
- Empty state handling
- Error state display
- Results list rendering
- Pagination support

**Usage:**

```typescript
<SearchStateDisplay
  searchState={searchState}
  results={searchResults}
  isLoading={isSearching}
  error={searchError}
/>
```

</details>

---

<details>
<summary><h2 id="library-components">Library Components</h2></summary>

### PlaylistResultItem

Displays playlist items in search results and library views.

**Props:**

```typescript
interface PlaylistResultItemProps {
  playlist: Playlist;
  onPress: (playlist: Playlist) => void;
  onOptionsPress?: (playlist: Playlist) => void;
  showSongCount?: boolean;
}
```

**Features:**

- Playlist thumbnail
- Song count display
- Last modified date
- Options menu access
- Consistent styling with SongItem

**Usage:**

```typescript
<PlaylistResultItem
  playlist={playlist}
  onPress={handlePlaylistPress}
  onOptionsPress={handleOptionsPress}
  showSongCount={true}
/>
```

</details>

---

<details>
<summary><h2 id="ui-components">UI Components</h2></summary>

### Overview

The UI components provide consistent styling and behavior across the app. These components follow the design system and theming guidelines.

### ThemedText

Text component that automatically adapts to the current theme.

**Props:**

```typescript
interface ThemedTextProps extends TextProps {
  type?: "default" | "title" | "subtitle" | "caption";
  lightColor?: string;
  darkColor?: string;
}
```

### ThemedView

View component with automatic theme adaptation.

**Props:**

```typescript
interface ThemedViewProps extends ViewProps {
  lightColor?: string;
  darkColor?: string;
}
```

### HapticTab

Tab component with haptic feedback.

**Props:**

```typescript
interface HapticTabProps {
  onPress: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}
```

</details>

---

<details>
<summary><h2 id="core-components">Core Components</h2></summary>

### SongItem

Main component for displaying songs consistently throughout the app.

`SongItem` is a fully self-contained, reusable component that wraps `TabResultItem` with built-in functionality. It can be dropped anywhere in your app without additional setup.

#### Component Architecture

- **`TabResultItem`** - Basic display component (requires manual setup)
- **`SongItem`** - High-level wrapper with built-in functionality (recommended)

#### Built-in Features

- Tab data fetching & parsing
- Song detail modal (full content, chords, lyrics)
- Song options modal (playlist, queue, share, etc.)
- Recently played tracking
- Loading states & error handling
- Add/remove liked songs
- Haptic feedback

#### Basic Usage

```tsx
import { SongItem } from "@/components/SongItem";

// Simple usage
<SongItem item={songData} isLiked={false} />

// With state management
<SongItem
  item={song}
  isLiked={likedSongs.has(songId)}
  onLikedChange={(song, liked) => updateLikedState(song, liked)}
  onError={(error) => setError(error)}
/>
```

#### Props

```typescript
interface SongItemProps {
  item: SearchResult;
  isLiked: boolean;
  onLikedChange?: (song: SearchResult, liked: boolean) => void;
  onError?: (error: Error) => void;
  showOptions?: boolean;
  variant?: "default" | "compact" | "detailed";
}
```

### Collapsible

Component for creating collapsible content sections.

**Props:**

```typescript
interface CollapsibleProps {
  title: string;
  children: React.ReactNode;
  initiallyExpanded?: boolean;
}
```

### HelloWave

Animated wave component for welcome screens.

### ParallaxScrollView

Enhanced ScrollView with parallax effects for headers.

**Props:**

```typescript
interface ParallaxScrollViewProps {
  headerImage: React.ReactNode;
  headerBackgroundColor: string;
  children: React.ReactNode;
}
```

</details>

---

## Component Architecture

### Design Principles

- **Reusability**: Components are designed to be reusable across different screens
- **Consistency**: All components follow the same styling and behavior patterns
- **Accessibility**: Components include proper accessibility support
- **Performance**: Optimized for React Native performance best practices

### File Organization

Components are organized in the `components/` directory with the following structure:

```
components/
├── modals/          # Modal components
├── search/          # Search-related components
├── library/         # Library and playlist components
├── ui/              # Generic UI components
└── [ComponentName].tsx  # Core components
```

### Styling Guidelines

All components use `StyleSheet.create` and follow these conventions:

- Theme-aware colors using `useThemeColor`
- Consistent spacing using design system values
- Responsive design for different screen sizes
- Platform-specific styling when needed

### Testing

Component tests are located in `components/__tests__/` and follow these patterns:

- Snapshot testing for UI consistency
- Behavior testing for interactive components
- Accessibility testing
- Performance testing for complex components

---

<details>
<summary><h2 id="chord-visualizer-components">Chord Visualizer Components</h2></summary>

### GroupVisualizationComponent

Visual representation of processed chord-lyric groups with dynamic scaling support.

**File:** `components/chord-visualizer/GroupVisualizationComponent.tsx`

**Props:**

```typescript
interface GroupVisualizationComponentProps {
  processedGroups: ProcessedGroup[];
  showDebug: boolean;
  containerWidth?: number;
  scale?: number; // Scale factor for everything except chords (default: 1.0)
  chordScale?: number; // Scale factor for chords only (default: 1.0)
}
```

**Features:**

- **Dynamic Scaling**: Scale words, spacing, and margins independently from chords
- **Independent Chord Scaling**: Scale chords separately for optimal readability
- **Layout Calculation**: Smart positioning with overflow handling and line wrapping
- **Debug Mode**: Visual debugging with measurements and positioning info
- **Responsive**: Adapts to container width changes

**Scale Behavior:**

- **Words Scale (`scale`)**: Word font size, word widths, spacing, margins, padding
- **Chords Scale (`chordScale`)**: Chord font size, chord box widths
- **Range**: Typically 0.6x to 2.0x for optimal readability
- **Independent Control**: Adjust words and chords separately for perfect balance

**Usage Example:**

```tsx
<GroupVisualizationComponent
  processedGroups={processedGroups}
  showDebug={true}
  containerWidth={350}
  scale={1.2} // 20% larger words and spacing
  chordScale={0.9} // 10% smaller chords
/>
```

**Example Implementation:**

See `examples/ScalableVisualizationExample.tsx` for a complete implementation with scale controls.

</details>
