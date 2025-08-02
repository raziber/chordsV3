# Services Guide

This guide covers all services in the Chords app that handle data operations, search functionality, and business logic.

## Table of Contents

- [Database Service](#database-service)
- [User Settings Service](#user-settings-service)
- [Playlist Service](#playlist-service)
- [Song Transformation Service](#song-transformation-service)
- [Suggestions Service](#suggestions-service)
- [Spotify Auth Service](#spotify-auth-service)
- [Last.fm Service](#lastfm-service)
- [Chart Service](#chart-service)
- [Cache Service](#cache-service)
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
  preview: "https://example.com/preview.mp3",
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
  preview?: string;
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
<summary><h2 id="user-settings-service">User Settings Service</h2></summary>

### Overview

The `UserSettingsService` manages user preferences and settings in Firebase Firestore. It stores settings as a field within the user document to comply with Firebase security rules.

**Key Features:**

- **Scale Settings**: Manages text and chord scale preferences for chord visualization
- **Firestore Integration**: Stores settings in `/users/{userId}` document with merge operations
- **Security Compliant**: Works with existing Firebase security rules for user documents
- **Type Safety**: Full TypeScript support with exported interfaces
- **Error Handling**: Comprehensive error handling and fallback to defaults

### File Location

```typescript
services / userSettingsService.ts;
```

### Types

```typescript
interface ScaleSettings {
  textScale: number;
  chordScale: number;
}

interface UserSettings {
  scaleSettings: ScaleSettings;
  updatedAt: Date;
}
```

### Usage Examples

#### Get User Settings

```typescript
import { UserSettingsService } from "@/services/userSettingsService";

// Get all user settings (returns defaults if not found)
const settings = await UserSettingsService.getUserSettings(userId);
console.log(settings.scaleSettings.textScale); // 1.0 (default)

// Get only scale settings
const scaleSettings = await UserSettingsService.getScaleSettings(userId);
console.log(scaleSettings.chordScale); // 1.0 (default)
```

#### Update Scale Settings

```typescript
// Update both text and chord scales
await UserSettingsService.updateScaleSettings(userId, {
  textScale: 1.2,
  chordScale: 0.9,
});
```

#### Using with useScaleSettings Hook

```typescript
import { useScaleSettings } from "@/hooks/useScaleSettings";
import { useAuth } from "@/contexts/AuthContext";

const MyComponent = () => {
  const { user } = useAuth();
  const {
    textScale,
    chordScale,
    setTextScale,
    setChordScale,
    isLoading,
    error,
  } = useScaleSettings({ userId: user?.id || null });

  return (
    <Slider
      value={textScale}
      onValueChange={setTextScale} // Auto-saves with debounce
      minimumValue={0.6}
      maximumValue={2.0}
    />
  );
};
```

### Methods

#### `getUserSettings(userId: string): Promise<UserSettings>`

Gets complete user settings from Firestore. Returns default settings if no document exists.

#### `updateScaleSettings(userId: string, scaleSettings: ScaleSettings): Promise<void>`

Updates user scale settings in Firestore. Creates document if it doesn't exist.

#### `getScaleSettings(userId: string): Promise<ScaleSettings>`

Gets only scale settings from Firestore. Convenience method that calls `getUserSettings()`.

### Best Practices

- **Use the Hook**: For React components, use `useScaleSettings` hook which provides debouncing
- **Error Handling**: Always handle potential errors when calling service methods
- **User Authentication**: Ensure user is authenticated before calling methods
- **Default Values**: Service automatically returns defaults for new users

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
<summary><h2 id="song-transformation-service">Song Transformation Service</h2></summary>

### Overview

The `songTransformationService` converts song/artist data from external sources (Last.fm, Spotify, etc.) into Ultimate Guitar search results:

- **Data Transformation**: Converts song titles and artist names into UG search queries
- **Parallel Processing**: Fetches multiple pages simultaneously for comprehensive results
- **Smart Concurrency**: Respects rate limits with configurable concurrent request limits
- **Result Deduplication**: Automatically removes duplicate tabs, keeping the highest-voted version
- **Content Filtering**: Removes Pro tabs, Power tabs, and unwanted content types
- **Legacy Support**: Maintains backward compatibility with existing search functions

### Quick Start

```typescript
import {
  transformSongDataToUGResults,
  searchMultiplePagesParallel, // Legacy function
} from "@/services/songTransformationService";

// Transform specific song/artist data to UG results
const results = await transformSongDataToUGResults("Wonderwall", "Oasis");

// Legacy general search (for backward compatibility)
const legacyResults = await searchMultiplePagesParallel("wonderwall oasis", 3);
```

### Main Functions

**`transformSongDataToUGResults(songTitle, artistName, maxPages?, maxConcurrentRequests?)`**

Primary function for transforming song/artist data:

- `songTitle`: The song title to search for
- `artistName`: The artist name to search for
- `maxPages`: Optional. Max pages to fetch (defaults to `SEARCH_DEFAULTS.QUICK_SEARCH_PAGES`)
- `maxConcurrentRequests`: Optional. Max concurrent requests (defaults to `SEARCH_DEFAULTS.MAX_THREADS`)

**`searchMultiplePagesParallel(searchTerm, maxPages, maxConcurrentRequests?)`**

Legacy function for general search terms:

- `searchTerm`: The general search term
- `maxPages`: Maximum number of pages to fetch
- `maxConcurrentRequests`: Optional. Max concurrent requests

### Use Cases

```typescript
// Transform Last.fm track data
const lastfmTrack = { name: "Hotel California", artist: { name: "Eagles" } };
const ugResults = await transformSongDataToUGResults(
  lastfmTrack.name,
  lastfmTrack.artist.name
);

// Transform Spotify track data
const spotifyTrack = {
  name: "Stairway to Heaven",
  artists: [{ name: "Led Zeppelin" }],
};
const ugResults2 = await transformSongDataToUGResults(
  spotifyTrack.name,
  spotifyTrack.artists[0].name,
  2 // Search 2 pages for more results
);

// Batch transformation
const tracks = [
  { title: "Wonderwall", artist: "Oasis" },
  { title: "Black", artist: "Metallica" },
  { title: "Creep", artist: "Radiohead" },
];

const allResults = await Promise.all(
  tracks.map((track) => transformSongDataToUGResults(track.title, track.artist))
);
```

### Features

- **Automatic Filtering**: Removes Pro tabs, Power tabs, Drum tabs, and Video content
- **Vote-Based Deduplication**: For duplicate songs, keeps the version with most votes
- **Batch Processing**: Processes pages in batches to respect concurrency limits
- **404 Handling**: Treats 404s on pagination as normal end-of-results
- **Error Recovery**: Continues processing even if some pages fail
- **Flexible Input**: Handles both structured song/artist data and general search terms
- **Result Caching**: Stores UG results for each song/artist pair for 24 hours

### Integration with External APIs

Perfect for transforming data from:

- **Last.fm API**: Similar tracks, user favorites, charts
- **Spotify API**: Playlists, recommendations, user library
- **Apple Music**: Track collections, playlists
- **CSV/JSON Data**: Song lists, setlists, favorites

### Configuration

Uses constants from `@/constants/searchConstants`:

- `SEARCH_DEFAULTS.MAX_THREADS`: Default concurrent request limit
- `SEARCH_DEFAULTS.QUICK_SEARCH_PAGES`: Default page count for quick searches

</details>

---

<details>
<summary><h2 id="suggestions-service">Suggestions Service</h2></summary>

### Overview

The `SearchSuggestionsService` handles fetching and managing search suggestions from the Ultimate Guitar API. It provides intelligent caching, error handling, and fallback mechanisms for a smooth user experience.

### Quick Start

```typescript
import { getSearchSuggestions } from "@/services/searchSuggestionsService";

// In a component handler
const fetchSuggestionsHandler = useCallback(
  async (term: string) => {
    await getSearchSuggestions(term, lastRequestedTerm, lastValidSuggestions, {
      setSuggestions,
      setLastValidSuggestions,
      setIsLoading,
      setError,
      setLastRequestedTerm,
    });
  },
  [lastRequestedTerm, lastValidSuggestions]
);
```

-### Features

- **Smart Caching**: Prevents duplicate API requests for the same term and caches results for one week
- **Fallback Logic**: Uses cached suggestions when API is unavailable
- **Rate Limit Handling**: Gracefully handles 403 errors from Ultimate Guitar
- **404 Handling**: Treats 404 responses as normal "no suggestions" cases
- **Multi-word Support**: Enhanced filtering for complex search terms
- **Loading States**: Manages loading and error states for UI feedback

### API Integration

The service connects to Ultimate Guitar's suggestions endpoint:

- **Endpoint**: `https://www.ultimate-guitar.com/static/article/suggestions/{firstLetter}/{searchTerm}.js`
- **Format**: Converts search terms to API-compatible format (lowercase, underscores)
- **Encoding**: Handles special characters and spaces properly

### Error Handling

```typescript
// The service handles various error scenarios:
// - 403 (Rate Limited): Falls back to cached suggestions
// - 404 (Not Found): Treated as no suggestions
// - Network errors: Uses previous valid suggestions
// - Empty responses: Filters cached results
// - Invalid terms: Returns empty array
```

### Callback Pattern

Uses a callback pattern to update component state without coupling the service to specific components:

```typescript
interface SuggestionsCallbacks {
  setSuggestions: (suggestions: Suggestion[]) => void;
  setLastValidSuggestions?: (suggestions: Suggestion[]) => void;
  setIsLoading?: (isLoading: boolean) => void;
  setError?: (error: string | null) => void;
  setLastRequestedTerm?: (term: string) => void;
}
```

</details>

---

<details>
<summary><h2 id="spotify-auth-service">Spotify Auth Service</h2></summary>

### Overview

The `spotifyAuthService` handles OAuth authentication with Spotify using the Authorization Code Flow with PKCE (Proof Key for Code Exchange). It provides secure authentication without requiring a client secret in the mobile app.

### Quick Start

```typescript
import {
  spotifyAuthService,
  type SpotifyUser,
} from "@/services/spotifyAuthService";

// Check if user is already authenticated
const isAuth = await spotifyAuthService.isAuthenticated();

// Login (opens Spotify auth in browser)
const tokens = await spotifyAuthService.login();

// Get current user info
const user = await spotifyAuthService.getCurrentUser();

// Logout
await spotifyAuthService.logout();
```

### Authentication Flow

1. **PKCE Setup**: Generates code verifier and challenge for security
2. **Authorization**: Opens Spotify login in browser with PKCE parameters
3. **Redirect**: User redirects back to app with authorization code
4. **Token Exchange**: Exchanges code + verifier for access/refresh tokens
5. **Secure Storage**: Stores tokens using Expo SecureStore
6. **Auto Refresh**: Automatically refreshes expired tokens when needed

### Key Features

- **PKCE Security**: No client secret required, secure for mobile apps
- **Automatic Token Management**: Handles expiration and refresh automatically
- **Secure Storage**: Tokens stored securely on device using Expo SecureStore
- **Type Safety**: Full TypeScript support with exported interfaces

### Configuration

Uses constants from `constants/spotify.ts`:

```typescript
export const SPOTIFY_CLIENT_ID = "6ded5c5d171b419cab3b72fa0b24ec25";
export const SPOTIFY_REDIRECT_URI = makeRedirectUri({ scheme: "myapp" });
export const SPOTIFY_SCOPES = ["user-read-email", "user-read-private"];
```

### API Methods

#### Authentication

```typescript
// Login with OAuth flow
const tokens = await spotifyAuthService.login();

// Check authentication status
const isAuthenticated = await spotifyAuthService.isAuthenticated();

// Logout and clear tokens
await spotifyAuthService.logout();

// Get valid access token (auto-refreshes if needed)
const accessToken = await spotifyAuthService.getValidAccessToken();
```

#### API Requests

```typescript
// Make authenticated request to Spotify API
const response = await spotifyAuthService.makeAuthenticatedRequest("/me");

// Get current user profile
const user: SpotifyUser = await spotifyAuthService.getCurrentUser();
```

### Error Handling

The service handles common authentication scenarios:

- **Token Expiration**: Automatically refreshes tokens when needed
- **Authentication Required**: Throws clear errors when login is needed
- **Network Errors**: Provides meaningful error messages
- **Invalid Tokens**: Clears invalid tokens and requires re-authentication

### Example Usage

```typescript
// Complete authentication flow
const handleSpotifyLogin = async () => {
  try {
    // Check if already authenticated
    const isAuth = await spotifyAuthService.isAuthenticated();

    if (!isAuth) {
      // Start OAuth flow
      await spotifyAuthService.login();
    }

    // Get user info
    const user = await spotifyAuthService.getCurrentUser();
    console.log(`Hello ${user.display_name}!`);
  } catch (error) {
    console.error("Spotify authentication failed:", error);
  }
};
```

### Security Notes

- Uses PKCE flow recommended for mobile apps
- Client secret is not required or stored in app
- Tokens are stored securely using Expo SecureStore
- Redirect URI must match Spotify app configuration

</details>

---

<details>
<summary><h2 id="lastfm-service">Last.fm Service</h2></summary>

### Overview

The `lastfmService` provides integration with the Last.fm API for music discovery and metadata. It offers methods to find similar tracks, search for songs, and get detailed track information with proper error handling and rate limiting.

### Quick Start

```typescript
import { lastfmService } from "@/services/lastfmService";
import type { SimilarTrack, TrackSearchResult } from "@/types/lastfm.types";

// Find similar songs (simplified method)
const similar = await lastfmService.findSimilarSongs("Believe", "Cher", 10);

// Search for tracks
const results = await lastfmService.findSong("Believe", "Cher", 5);

// Get similar tracks with full options
const similar = await lastfmService.getSimilarTracks({
  artist: "Cher",
  track: "Believe",
  limit: 10,
  autocorrect: true,
});
```

### Key Features

- **Music Discovery**: Find similar tracks based on Last.fm's listening data
- **Track Search**: Search for songs by name and artist
- **Track Information**: Get detailed metadata about tracks
- **Rate Limiting**: Built-in rate limiting to respect API limits
- **Error Handling**: Comprehensive error handling with meaningful messages
- **Type Safety**: Full TypeScript support with exported interfaces
- **Flexible API**: Both simple convenience methods and full-featured methods

### Configuration

Uses constants from `constants/lastfm.ts` and environment variables:

```typescript
export const LASTFM_API_KEY = process.env.EXPO_PUBLIC_LASTFM_API_KEY!;
export const LASTFM_API_BASE_URL = "http://ws.audioscrobbler.com/2.0/";
export const LASTFM_DEFAULT_LIMIT = 10;
export const LASTFM_MAX_LIMIT = 200;
```

**Environment Setup**: Add your Last.fm API key to `.env.local`:

```bash
EXPO_PUBLIC_LASTFM_API_KEY=your_lastfm_api_key_here
```

### Core Methods

#### Similar Tracks

```typescript
// Get similar tracks with full options
const similarTracks = await lastfmService.getSimilarTracks({
  artist: "The Beatles",
  track: "Hey Jude",
  limit: 20,
  autocorrect: true, // Corrects misspelled names
});

// Simplified method for similar songs
const similar = await lastfmService.findSimilarSongs(
  "Hey Jude",
  "The Beatles",
  10
);

// Result format
interface SimilarTrack {
  name: string;
  artist: string;
  match: number; // Similarity score 0-100
  url?: string;
  mbid?: string;
  images?: LastfmImage[];
}
```

#### Track Search

```typescript
// Search with artist and track name
const results = await lastfmService.searchTracks({
  track: "Bohemian Rhapsody",
  artist: "Queen",
  limit: 10,
  page: 1,
});

// Search by track name only
const results = await lastfmService.findSong("Bohemian Rhapsody");

// Result format
interface TrackSearchResult {
  name: string;
  artist: string;
  url?: string;
  mbid?: string;
  listeners?: string;
  images?: LastfmImage[];
}
```

#### Track Information

```typescript
// Get detailed track information
const trackInfo = await lastfmService.getTrackInfo({
  artist: "Queen",
  track: "Bohemian Rhapsody",
  autocorrect: true,
  username: "optional-username", // For personalized data
});

// Returns detailed track data including:
// - Basic info (name, artist, url)
// - Play statistics (playcount, listeners)
// - Album information
// - Tags and genres
// - Wiki content (if available)
```

### Error Handling

The service provides comprehensive error handling:

```typescript
try {
  const similar = await lastfmService.findSimilarSongs(
    "InvalidSong",
    "InvalidArtist"
  );
} catch (error) {
  // Errors include context and API error codes
  console.error(error.message); // "Failed to get similar tracks: Track not found"
}
```

Common error scenarios:

- **Track Not Found**: Returns empty array or throws if track doesn't exist
- **API Rate Limits**: Built-in rate limiting prevents API limit errors
- **Network Issues**: Clear error messages for connection problems
- **Invalid Parameters**: Validates input parameters and provides feedback

### Rate Limiting

The service includes automatic rate limiting:

- **200ms delay** between requests (configurable)
- **Automatic throttling** to respect Last.fm API limits
- **Transparent handling** - no impact on your code

### Example Usage

```typescript
// Complete similar songs discovery workflow
const discoverSimilarSongs = async (songName: string, artistName: string) => {
  try {
    // Get similar tracks
    const similarTracks = await lastfmService.findSimilarSongs(
      songName,
      artistName,
      15
    );

    // Filter by match score (above 70%)
    const highMatches = similarTracks.filter((track) => track.match > 70);

    // Get additional info for top matches
    const enrichedTracks = await Promise.all(
      highMatches.slice(0, 5).map(async (track) => {
        const info = await lastfmService.getTrackInfo({
          artist: track.artist,
          track: track.name,
        });
        return { ...track, info };
      })
    );

    return enrichedTracks;
  } catch (error) {
    console.error("Failed to discover similar songs:", error);
    return [];
  }
};
```

### Future Extensions

The service is designed to be easily extended with additional Last.fm API methods:

- Artist similarity and information
- Top charts and trending tracks
- User-specific data (requires authentication)
- Album information and similar albums
- Tag-based recommendations

</details>

---

<details>
<summary><h2 id="chart-service">Chart Service</h2></summary>

### Overview

`chartService` fetches popular tracks from Last.fm and caches the results for 24 hours using `cacheService`.
It also supports fetching top tracks for a specific tag, like `rock`.

### Quick Start

```typescript
import chartService from "@/services/chartService";

// Returns top 50 tracks, cached for a day
const tracks = await chartService.getLastfmTopTracks(50);

// Returns top 50 rock tracks
const rockTracks = await chartService.getLastfmTagTopTracks("rock", 50);
```

</details>

---

<details>
<summary><h2 id="cache-service">Cache Service</h2></summary>

### Overview

`cacheService` provides helper functions for storing JSON data in `AsyncStorage` with optional expiration.

### Quick Start

```typescript
import CacheService from "@/services/cacheService";

await CacheService.setItem("top-songs", results, 3600_000);
const cached = await CacheService.getItem("top-songs");
```

### API Highlights

- `setItem(key, value, ttl?)` – save data with an optional time to live (ms)
- `getItem(key)` – retrieve data or `null` if expired
- `removeItem(key)` – delete one entry
- `clear()` – clear all entries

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
- **SearchSuggestionsService**: Built on DatabaseService + analytics and recommendation logic
- **spotifyAuthService**: OAuth authentication with Spotify API using PKCE flow
- **LastFmService**: Last.fm API integration for music metadata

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
