# Database Service Usage Guide

This document shows how to use the new `DatabaseService` from any page in your app. The service provides simple wrapper functions for all Firestore database interactions.

## Quick Start

```typescript
import DatabaseService from "@/services/databaseService";
import type { Playlist, PlaylistSong, User } from "@/services/databaseService";
```

## Examples by Use Case

### 1. User Management

```typescript
// ==========================================
// USER OPERATIONS
// ==========================================

// Create a new user (when they first sign in)
const success = await DatabaseService.createUser(
  userId,
  "user@example.com",
  "John Doe",
  "https://example.com/photo.jpg" // optional
);

// Get user profile
const user = await DatabaseService.getUser(userId);
if (user) {
  console.log("User name:", user.name);
  console.log("Created at:", user.createdAt);
}

// Update user profile
const updated = await DatabaseService.updateUser(userId, {
  name: "John Smith",
  photo: "https://example.com/new-photo.jpg",
});

// Update last login (automatically done on profile operations)
await DatabaseService.updateLastLogin(userId);
```

### 2. Playlist Management

```typescript
// ==========================================
// PLAYLIST OPERATIONS
// ==========================================

// Get all user playlists
const playlists = await DatabaseService.getUserPlaylists(userId);
console.log("User has", playlists.length, "playlists");

// Create a new playlist
const playlistId = await DatabaseService.createPlaylist(
  userId,
  "My Rock Songs"
);

// Delete a playlist (cannot delete default playlists like "Liked Songs")
const deleted = await DatabaseService.deletePlaylist(userId, playlistId);

// Rename a playlist
const renamed = await DatabaseService.renamePlaylist(
  userId,
  playlistId,
  "My Metal Songs"
);
```

### 3. Song Management

```typescript
// ==========================================
// SONG OPERATIONS
// ==========================================

// Add a song to any playlist
const songData: TabResult = {
  song_id: "123",
  song_name: "Stairway to Heaven",
  artist_name: "Led Zeppelin",
  tab_url: "https://ultimate-guitar.com/tab/123",
  votes: 1500,
};

const added = await DatabaseService.addSongToPlaylist(
  userId,
  playlistId,
  songData
);

// Remove a song from a playlist
const removed = await DatabaseService.removeSongFromPlaylist(
  userId,
  playlistId,
  "123"
);

// Get all songs from a playlist
const songs = await DatabaseService.getPlaylistSongs(userId, playlistId);

// Check if a song is in a playlist
const isInPlaylist = await DatabaseService.isSongInPlaylist(
  userId,
  playlistId,
  "123"
);
```

### 4. Liked Songs (Convenience Methods)

```typescript
// ==========================================
// LIKED SONGS SHORTCUTS
// ==========================================

// Add to liked songs (shortcut for addSongToPlaylist with "liked-songs")
const liked = await DatabaseService.addToLikedSongs(userId, songData);

// Remove from liked songs
const unliked = await DatabaseService.removeFromLikedSongs(userId, "123");

// Get all liked songs
const likedSongs = await DatabaseService.getLikedSongs(userId);

// Check if song is liked
const isLiked = await DatabaseService.isSongLiked(userId, "123");

// Get liked song IDs as a Set for quick lookup
const likedIds = await DatabaseService.getLikedSongIds(userId);
if (likedIds.has("123")) {
  console.log("Song is liked!");
}
```

### 5. Search History

```typescript
// ==========================================
// SEARCH HISTORY
// ==========================================

// Add a search to history
await DatabaseService.addSearchHistory(userId, "led zeppelin", 25); // 25 results

// Get search history
const searchHistory = await DatabaseService.getSearchHistory(userId, 10); // last 10 searches

// Clear all search history
const cleared = await DatabaseService.clearSearchHistory(userId);
```

### 6. Recently Played

```typescript
// ==========================================
// RECENTLY PLAYED
// ==========================================

// Add a song to recently played
await DatabaseService.addRecentlyPlayed(userId, {
  songId: "123",
  song_name: "Stairway to Heaven",
  artist_name: "Led Zeppelin",
  tab_url: "https://ultimate-guitar.com/tab/123",
});

// Get recently played songs
const recentSongs = await DatabaseService.getRecentlyPlayed(userId, 20);

// Clear recently played history
const cleared = await DatabaseService.clearRecentlyPlayed(userId);
```

### 7. Batch Operations

```typescript
// ==========================================
// BATCH OPERATIONS
// ==========================================

// Add multiple songs to a playlist at once
const songs: TabResult[] = [songData1, songData2, songData3];
const result = await DatabaseService.addMultipleSongsToPlaylist(
  userId,
  playlistId,
  songs
);
console.log(`Added ${result.success} songs, ${result.failed} failed`);
```

### 8. User Statistics

```typescript
// ==========================================
// USER STATISTICS
// ==========================================

const stats = await DatabaseService.getUserStats(userId);
console.log("Total playlists:", stats.totalPlaylists);
console.log("Total liked songs:", stats.totalLikedSongs);
console.log("Total recently played:", stats.totalRecentlyPlayed);
console.log("Total searches:", stats.totalSearches);
```

### 9. Utility Methods

```typescript
// ==========================================
// UTILITY METHODS
// ==========================================

// Get current user ID
const currentUserId = DatabaseService.getCurrentUserId();

// Check if user is authenticated
const isAuth = DatabaseService.isUserAuthenticated();

// Generate consistent song ID from TabResult
const songId = DatabaseService.generateSongId(songData);
```

## Using from React Components

### Example: Search Page with Database Integration

```typescript
import React, { useState, useEffect, useCallback } from "react";
import DatabaseService from "@/services/databaseService";
import { useAuth } from "@/contexts/AuthContext";

export default function SearchScreen() {
  const { user } = useAuth();
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());

  // Load liked songs when component mounts
  useEffect(() => {
    const loadLikedSongs = async () => {
      if (!user?.id) return;

      try {
        const likedIds = await DatabaseService.getLikedSongIds(user.id);
        setLikedSongIds(likedIds);
      } catch (error) {
        console.error("Failed to load liked songs:", error);
      }
    };

    loadLikedSongs();
  }, [user?.id]);

  // Handle adding/removing song from liked songs
  const handleToggleLike = useCallback(
    async (song: TabResult) => {
      if (!user?.id) return;

      try {
        const songId = DatabaseService.generateSongId(song);
        const isCurrentlyLiked = likedSongIds.has(songId);

        if (isCurrentlyLiked) {
          await DatabaseService.removeFromLikedSongs(user.id, songId);
          setLikedSongIds((prev) => {
            const newSet = new Set(prev);
            newSet.delete(songId);
            return newSet;
          });
        } else {
          await DatabaseService.addToLikedSongs(user.id, song);
          setLikedSongIds((prev) => new Set(prev).add(songId));
        }
      } catch (error) {
        console.error("Failed to toggle like:", error);
      }
    },
    [user?.id, likedSongIds]
  );

  // Handle search with history tracking
  const handleSearch = useCallback(
    async (query: string, results: TabResult[]) => {
      if (!user?.id) return;

      try {
        // Add search to history
        await DatabaseService.addSearchHistory(user.id, query, results.length);
      } catch (error) {
        console.error("Failed to save search history:", error);
        // Don't throw - this is non-critical
      }
    },
    [user?.id]
  );

  // Rest of your component...
}
```

### Example: Profile Page with User Stats

```typescript
import React, { useState, useEffect } from "react";
import DatabaseService from "@/services/databaseService";
import { useAuth } from "@/contexts/AuthContext";

export default function ProfileScreen() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadUserStats = async () => {
      if (!user?.id) return;

      try {
        const userStats = await DatabaseService.getUserStats(user.id);
        setStats(userStats);
      } catch (error) {
        console.error("Failed to load user stats:", error);
      }
    };

    loadUserStats();
  }, [user?.id]);

  return (
    <View>
      {stats && (
        <>
          <Text>Playlists: {stats.totalPlaylists}</Text>
          <Text>Liked Songs: {stats.totalLikedSongs}</Text>
          <Text>Recently Played: {stats.totalRecentlyPlayed}</Text>
          <Text>Total Searches: {stats.totalSearches}</Text>
        </>
      )}
    </View>
  );
}
```

## Error Handling

The DatabaseService includes comprehensive error handling:

```typescript
try {
  const result = await DatabaseService.addToLikedSongs(userId, song);
  if (result) {
    console.log("Song added successfully");
  } else {
    console.log("Song was already in liked songs");
  }
} catch (error) {
  console.error("Failed to add song:", error);
  // Handle error (show toast, etc.)
}
```

## Migration from PlaylistService

Your existing code using `PlaylistService` will continue to work without changes, as it now uses `DatabaseService` internally. However, for new code, use `DatabaseService` directly:

```typescript
// Old way (still works)
import { PlaylistService } from "@/services/playlistService";
await PlaylistService.addToLikedSongs(userId, song);

// New way (recommended)
import DatabaseService from "@/services/databaseService";
await DatabaseService.addToLikedSongs(userId, song);
```

## Type Safety

The service exports TypeScript interfaces for type safety:

```typescript
import type {
  User,
  Playlist,
  PlaylistSong,
  SearchHistory,
  RecentlyPlayed,
} from "@/services/databaseService";

const playlist: Playlist = await DatabaseService.getUserPlaylists(userId)[0];
const song: PlaylistSong = playlist.songs[0];
```

This service provides a clean, simple API for all your database needs while handling all the Firestore complexity internally.
