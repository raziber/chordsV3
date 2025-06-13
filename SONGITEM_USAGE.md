# SongItem Component Usage Guide

The `SongItem` component is a fully self-contained, reusable component that can be dropped anywhere in your app. It handles all the complex logic internally.

## Basic Usage

```tsx
import { SongItem } from "@/components/SongItem";

// Simple usage - just pass the song data
<SongItem item={songData} isLiked={false} />;
```

## Advanced Usage with Callbacks

```tsx
import { SongItem } from "@/components/SongItem";

<SongItem
  item={songData}
  isLiked={likedSongIds.has(songId)}
  onLikedChange={(song, isLiked) => {
    // Update your liked songs state
    if (isLiked) {
      setLikedSongIds((prev) => new Set(prev).add(songId));
    } else {
      setLikedSongIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(songId);
        return newSet;
      });
    }
  }}
  onAddToPlaylist={(song) => {
    console.log("Add to playlist:", song.song_name);
    // Your playlist logic here
  }}
  onError={(error) => {
    console.error("Song item error:", error);
    // Your error handling here
  }}
/>;
```

## What SongItem Handles Automatically

- ✅ Tab data fetching and parsing
- ✅ Song detail modal display with full song content
- ✅ Song options modal (add to playlist, queue, etc.)
- ✅ Recently played tracking (automatic)
- ✅ Loading states and error handling
- ✅ Add/remove from liked songs
- ✅ All user interactions and haptic feedback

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

## Examples of Where You Can Use It

```tsx
// In a search results list
{
  searchResults.map((song) => (
    <SongItem key={song.song_id} item={song} isLiked={isLiked(song)} />
  ));
}

// In a playlist
{
  playlistSongs.map((song) => (
    <SongItem key={song.id} item={convertToTabResult(song)} isLiked={true} />
  ));
}

// As a single featured song
<SongItem item={featuredSong} isLiked={false} />;

// In a "Recently Played" section
{
  recentSongs.map((song) => (
    <SongItem key={song.id} item={song} isLiked={checkIfLiked(song)} />
  ));
}
```

## Migration from TabResultItem

Instead of manually implementing all the complex logic for each usage:

**Before (complex setup required):**

```tsx
// Lots of state management
const [selectedSong, setSelectedSong] = useState<Song | null>(null);
const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
// ... plus all the handler functions

<TabResultItem
  item={song}
  onPress={handleComplexSongPress}
  onAddPress={handleComplexAddPress}
  onMenuPress={handleComplexMenuPress}
  isLiked={isLiked}
/>;
// ... plus separate modal components
```

**After (simple drop-in):**

```tsx
<SongItem item={song} isLiked={isLiked} onLikedChange={handleLikedChange} />
```
