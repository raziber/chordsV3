# Services Guide

This guide covers all services in the Chords app that handle data operations, search functionality, and business logic.

## Table of Contents

- [Database Service](#database-service)
- [Playlist Service](#playlist-service)
- [Suggestion Service](#suggestion-service)
- [Architecture Overview](#architecture-overview)

---

<details>
<summary><h2 id="database-service">Database Service</h2></summary>

### Overview

The `DatabaseService` is a TypeScript service that wraps all Firestore interactions in simple function calls, providing:

- **Simplicity**: One import, all database operations available
- **Type Safety**: Full TypeScript support with exported interfaces
- **Performance**: Optimized queries and batch operations
- **Reliability**: Comprehensive error handling and graceful fallbacks
- **Maintainability**: Single place to modify database logic

### Quick Start

```typescript
import DatabaseService from "@/services/databaseService";
import type { Playlist, PlaylistSong, User } from "@/services/databaseService";
```

### User Management

```typescript
// Create a new user (when they first sign in)
const success = await DatabaseService.createUser(
  userId,
  "user@example.com",
  "John Doe",
  "https://example.com/photo.jpg" // optional
);

// Get user profile
const user = await DatabaseService.getUser(userId);

// Update user profile
const updated = await DatabaseService.updateUser(userId, {
  name: "John Smith",
  photo: "https://example.com/new-photo.jpg",
});

// Update last login
await DatabaseService.updateLastLogin(userId);
```

### Playlist Management

```typescript
// Create a new playlist
const playlistId = await DatabaseService.createPlaylist(userId, {
  name: "My Favorites",
  description: "Songs I love to play",
  isPublic: false,
  coverImage: "https://example.com/cover.jpg", // optional
});

// Get user's playlists
const playlists = await DatabaseService.getUserPlaylists(userId);

// Get specific playlist with songs
const playlist = await DatabaseService.getPlaylist(playlistId);

// Update playlist metadata
const updated = await DatabaseService.updatePlaylist(playlistId, {
  name: "Updated Name",
  description: "New description",
});

// Delete playlist
const deleted = await DatabaseService.deletePlaylist(playlistId);
```

### Song Management

```typescript
// Add song to playlist
const added = await DatabaseService.addSongToPlaylist(playlistId, {
  songId: "unique-song-id",
  title: "Wonderwall",
  artist: "Oasis",
  tabUrl: "https://example.com/tab",
  addedAt: new Date(),
});

// Remove song from playlist
const removed = await DatabaseService.removeSongFromPlaylist(
  playlistId,
  songId
);

// Get playlist songs
const songs = await DatabaseService.getPlaylistSongs(playlistId);

// Update song position (for reordering)
const reordered = await DatabaseService.reorderPlaylistSongs(
  playlistId,
  songId,
  newPosition
);
```

### Search and Discovery

```typescript
// Search public playlists
const publicPlaylists = await DatabaseService.searchPublicPlaylists(
  "acoustic songs"
);

// Get popular playlists
const popular = await DatabaseService.getPopularPlaylists();

// Get recently updated playlists
const recent = await DatabaseService.getRecentPlaylists();
```

### Analytics and Statistics

```typescript
// Track playlist views
await DatabaseService.incrementPlaylistViews(playlistId);

// Get user statistics
const stats = await DatabaseService.getUserStats(userId);

// Track song plays
await DatabaseService.trackSongPlay(userId, songId);
```

### Error Handling

All DatabaseService methods return `false` or `null` on failure and log errors appropriately:

```typescript
const playlist = await DatabaseService.getPlaylist(playlistId);
if (!playlist) {
  console.log("Playlist not found or error occurred");
  return;
}

// Success - use playlist data
console.log(`Playlist: ${playlist.name}`);
```

### Types

The service exports comprehensive TypeScript interfaces:

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  photo?: string;
  createdAt: Date;
  lastLogin: Date;
}

interface Playlist {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  coverImage?: string;
  createdAt: Date;
  updatedAt: Date;
  songCount: number;
  views: number;
}

interface PlaylistSong {
  id: string;
  playlistId: string;
  songId: string;
  title: string;
  artist: string;
  tabUrl: string;
  addedAt: Date;
  position: number;
}
```

### Performance Considerations

- **Batch Operations**: Use batch writes for multiple operations
- **Pagination**: Large datasets are automatically paginated
- **Caching**: Implement local caching for frequently accessed data
- **Offline Support**: Service gracefully handles offline scenarios

</details>

---

<details>
<summary><h2 id="playlist-service">Playlist Service</h2></summary>

### Overview

The `PlaylistService` provides high-level playlist operations built on top of `DatabaseService`. It includes business logic, validation, and specialized playlist functionality.

### Core Features

- Playlist creation and management
- Song addition/removal with validation
- Playlist sharing and collaboration
- Import/export functionality
- Playlist templates and recommendations

### Advanced Operations

```typescript
// Import playlist from external source
const imported = await PlaylistService.importPlaylist(
  userId,
  playlistData,
  source
);

// Export playlist to various formats
const exported = await PlaylistService.exportPlaylist(
  playlistId,
  format // 'json', 'csv', 'txt'
);

// Duplicate playlist
const duplicated = await PlaylistService.duplicatePlaylist(
  originalPlaylistId,
  userId,
  newName
);

// Merge multiple playlists
const merged = await PlaylistService.mergePlaylists(
  playlistIds,
  userId,
  mergedName
);
```

### Collaboration Features

```typescript
// Share playlist with other users
const shared = await PlaylistService.sharePlaylist(
  playlistId,
  recipientUserId,
  permissions // 'view', 'edit'
);

// Get shared playlists
const sharedPlaylists = await PlaylistService.getSharedPlaylists(userId);

// Accept/decline playlist invitation
const accepted = await PlaylistService.respondToInvitation(
  invitationId,
  response // 'accept', 'decline'
);
```

### Smart Features

```typescript
// Generate playlist from preferences
const generated = await PlaylistService.generatePlaylist(userId, {
  genre: "rock",
  difficulty: "beginner",
  length: 20,
  includeFavorites: true,
});

// Get playlist recommendations
const recommendations = await PlaylistService.getRecommendations(
  userId,
  playlistId
);

// Auto-organize playlist
const organized = await PlaylistService.autoOrganizePlaylist(
  playlistId,
  criteria // 'artist', 'genre', 'difficulty'
);
```

</details>

---

<details>
<summary><h2 id="suggestion-service">Suggestion Service</h2></summary>

### Overview

The `SuggestionService` provides intelligent song and playlist recommendations based on user behavior, preferences, and content analysis.

### Core Features

- Personalized song recommendations
- Similar song discovery
- Trending content identification
- User preference learning

### Song Recommendations

```typescript
// Get personalized song recommendations
const recommendations = await SuggestionService.getPersonalizedSongs(
  userId,
  limit // optional, default 20
);

// Find similar songs
const similar = await SuggestionService.findSimilarSongs(
  songId,
  criteria // 'artist', 'genre', 'chords'
);

// Get trending songs
const trending = await SuggestionService.getTrendingSongs(
  timeframe // 'day', 'week', 'month'
);
```

### Playlist Recommendations

```typescript
// Suggest songs for existing playlist
const suggestions = await SuggestionService.suggestForPlaylist(
  playlistId,
  count // number of suggestions
);

// Recommend playlists to user
const playlists = await SuggestionService.recommendPlaylists(
  userId,
  categories // optional filter
);

// Get collaborative recommendations
const collaborative = await SuggestionService.getCollaborativeRecommendations(
  userId,
  friendUserIds
);
```

### Learning and Adaptation

```typescript
// Track user interaction for learning
await SuggestionService.trackInteraction(userId, {
  type: "song_play",
  songId: songId,
  duration: playDuration,
  context: "playlist",
});

// Update user preferences
await SuggestionService.updatePreferences(userId, {
  genres: ["rock", "acoustic"],
  difficulty: "intermediate",
  instruments: ["guitar", "ukulele"],
});

// Get user preference profile
const profile = await SuggestionService.getUserProfile(userId);
```

### Analytics Integration

```typescript
// Get recommendation performance metrics
const metrics = await SuggestionService.getRecommendationMetrics(
  userId,
  timeframe
);

// A/B test recommendation algorithms
const testResults = await SuggestionService.runRecommendationTest(
  userId,
  testVariant
);
```

</details>

---

<details>
<summary><h2 id="architecture-overview">Architecture Overview</h2></summary>

### Service Layer Architecture

```
UI Components
    ↓
Contexts & Hooks
    ↓
Services Layer
    ↓
Database/External APIs
```

### Service Dependencies

- **DatabaseService**: Core data operations (no dependencies)
- **PlaylistService**: Built on DatabaseService + business logic
- **SuggestionService**: Uses DatabaseService + ML/analytics APIs

### Design Principles

1. **Single Responsibility**: Each service has a focused purpose
2. **Dependency Injection**: Services can be easily mocked/replaced
3. **Error Handling**: Consistent error handling across all services
4. **Type Safety**: Full TypeScript support with interfaces
5. **Performance**: Optimized for React Native constraints

### Service Configuration

```typescript
// services/config.ts
export const serviceConfig = {
  database: {
    retryAttempts: 3,
    timeout: 5000,
    cacheTTL: 300000, // 5 minutes
  },
  suggestions: {
    apiEndpoint: process.env.SUGGESTIONS_API_URL,
    modelVersion: "v2.1",
    batchSize: 50,
  },
  playlist: {
    maxSongsPerPlaylist: 1000,
    maxPlaylistsPerUser: 100,
    allowDuplicates: false,
  },
};
```

### Testing Services

```typescript
// Example service test
import DatabaseService from "@/services/databaseService";

describe("DatabaseService", () => {
  it("should create playlist successfully", async () => {
    const playlistId = await DatabaseService.createPlaylist(userId, {
      name: "Test Playlist",
      description: "Test Description",
      isPublic: false,
    });

    expect(playlistId).toBeTruthy();
    expect(typeof playlistId).toBe("string");
  });
});
```

### Service Integration

Services are typically used through React contexts and hooks:

```typescript
// contexts/PlaylistContext.tsx
const PlaylistContext = createContext({});

export const usePlaylist = () => {
  const context = useContext(PlaylistContext);
  if (!context) {
    throw new Error("usePlaylist must be used within PlaylistProvider");
  }
  return context;
};

// Usage in components
const { createPlaylist, getUserPlaylists } = usePlaylist();
```

</details>
