# SongItem Component Guide

## Overview

`SongItem` is a fully self-contained, reusable component that wraps `TabResultItem` with built-in functionality. It can be dropped anywhere in your app without additional setup.

## Component Architecture

- **`TabResultItem`** - Basic display component (requires manual setup)
- **`SongItem`** - High-level wrapper with built-in functionality (recommended)

## Built-in Features

- Tab data fetching & parsing
- Song detail modal (full content, chords, lyrics)
- Song options modal (playlist, queue, share, etc.)
- Recently played tracking
- Loading states & error handling
- Add/remove liked songs
- Haptic feedback

## Basic Usage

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

// In lists
{songs.map(song => (
  <SongItem key={song.id} item={song} isLiked={isLiked(song)} />
))}
```

## Props Reference

| Prop              | Type                                          | Required | Description                              |
| ----------------- | --------------------------------------------- | -------- | ---------------------------------------- |
| `item`            | `TabResult`                                   | ✅       | The song data to display                 |
| `isLiked`         | `boolean`                                     | ❌       | Whether the song is currently liked      |
| `onLikedChange`   | `(item: TabResult, isLiked: boolean) => void` | ❌       | Called when like status changes          |
| `onAddToPlaylist` | `(song: TabResult) => void`                   | ❌       | Called when "Add to playlist" is pressed |
| `onAddToQueue`    | `(song: TabResult) => void`                   | ❌       | Called when "Add to queue" is pressed    |
| `onPlayNext`      | `(song: TabResult) => void`                   | ❌       | Called when "Play next" is pressed       |
| `onShare`         | `(song: TabResult) => void`                   | ❌       | Called when "Share" is pressed           |
| `onDownload`      | `(song: TabResult) => void`                   | ❌       | Called when "Download" is pressed        |
| `onReport`        | `(song: TabResult) => void`                   | ❌       | Called when "Report" is pressed          |
| `onError`         | `(error: string) => void`                     | ❌       | Called when an error occurs              |

## Common Use Cases

### Search Results

```tsx
{
  searchResults.map((song) => (
    <SongItem key={song.song_id} item={song} isLiked={isLiked(song)} />
  ));
}
```

### Playlist Songs

```tsx
{
  playlistSongs.map((song) => (
    <SongItem
      key={song.id}
      item={convertToTabResult(song)}
      isLiked={likedSongs.has(song.id)}
      onLikedChange={handleLikedChange}
    />
  ));
}
```

### Featured Song

```tsx
<SongItem item={featuredSong} isLiked={false} />
```

### Recently Played

```tsx
{
  recentSongs.map((song) => (
    <SongItem
      key={song.id}
      item={song}
      isLiked={checkIfLiked(song)}
      onError={handleError}
    />
  ));
}
```

## Migration from TabResultItem

**Before (complex setup required):**

```tsx
const [selectedSong, setSelectedSong] = useState<Song | null>(null);
const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
// ...plus handler functions and modal components

<TabResultItem
  item={song}
  onPress={handleComplexSongPress}
  onAddPress={handleComplexAddPress}
  onMenuPress={handleComplexMenuPress}
  isLiked={isLiked}
/>;
```

**After (simple drop-in):**

```tsx
<SongItem item={song} isLiked={isLiked} onLikedChange={handleLikedChange} />
```

## Related Files

- `components/SongItem.tsx` - Main component implementation
- `examples/SimpleSongList.tsx` - Reusable list component example
- `examples/SimplifiedPlaylistDetail.tsx` - Full page implementation example

## Performance Notes

- Reduces component complexity by ~40% (typical 480→300 lines)
- Self-contained modal management
- Automatic state cleanup on unmount
