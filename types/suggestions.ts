/**
 * Song Suggestion Interfaces
 *
 * This file defines interfaces for various types of song suggestions
 * that can be integrated throughout the app.
 */

// ========================================
// CORE SUGGESTION TYPES
// ========================================

export interface SuggestionSong {
  id: string;
  song_name: string;
  artist_name: string;
  tab_url: string;
  type?: string;
  votes?: number;
  rating?: number;
  difficulty?: string;
  album_cover?: {
    has_album_cover?: boolean;
    web_album_cover?: string | { small?: string; [key: string]: any };
  };
  artist_cover?: {
    has_artist_cover?: boolean;
    web_artist_cover?: string | { small?: string; [key: string]: any };
  };
}

export interface SuggestionPlaylist {
  id: string;
  name: string;
  description?: string;
  category: PlaylistCategory;
  songs: SuggestionSong[];
  metadata?: SuggestionMetadata;
  coverImage?: string;
  songCount: number;
}

export interface SuggestionMetadata {
  source: SuggestionSource;
  confidence?: number; // 0-1 scale for algorithm confidence
  lastUpdated: Date;
  region?: string; // For charts like "Israel", "Global", etc.
  genre?: string;
  mood?: string;
  seedData?: SeedData; // What this suggestion is based on
}

// ========================================
// ENUM TYPES
// ========================================

export enum SuggestionSource {
  API = "api",
  ALGORITHM = "algorithm",
  CURATED = "curated",
  USER_HISTORY = "user_history",
  CHART = "chart",
}

export enum PlaylistCategory {
  // Homescreen suggestions
  GLOBAL_CHART = "global_chart",
  REGIONAL_CHART = "regional_chart",
  GENRE_PLAYLIST = "genre_playlist",
  MOOD_PLAYLIST = "mood_playlist",

  // Song/Artist based
  SONG_RADIO = "song_radio",
  ARTIST_RADIO = "artist_radio",

  // User based
  PERSONALIZED = "personalized",
  ADD_TO_PLAYLIST = "add_to_playlist",
}

export enum SuggestionType {
  HOMESCREEN_PLAYLIST = "homescreen_playlist",
  SONG_RADIO = "song_radio",
  ARTIST_RADIO = "artist_radio",
  PERSONALIZED_PLAYLIST = "personalized_playlist",
  PLAYLIST_ADDITIONS = "playlist_additions",
}

// ========================================
// SEED DATA INTERFACES
// ========================================

export interface SeedData {
  type: "song" | "artist" | "playlist" | "user_history";
  songs?: SuggestionSong[];
  artistName?: string;
  playlistId?: string;
  userId?: string;
}

// ========================================
// HOMESCREEN SUGGESTIONS
// ========================================

export interface HomescreenSuggestion {
  id: string;
  type: SuggestionType.HOMESCREEN_PLAYLIST;
  title: string;
  subtitle?: string;
  playlists: SuggestionPlaylist[];
  priority: number; // For ordering on homescreen
  isVisible: boolean;
}

export interface ChartPlaylist extends SuggestionPlaylist {
  category: PlaylistCategory.GLOBAL_CHART | PlaylistCategory.REGIONAL_CHART;
  chartPosition?: number;
  chartType: "top_100" | "trending" | "new_releases";
  region?: string; // e.g., "Israel", "Global", "US"
}

export interface GenrePlaylist extends SuggestionPlaylist {
  category: PlaylistCategory.GENRE_PLAYLIST;
  genre: string; // e.g., "rock", "pop", "jazz", "blues"
  subGenres?: string[];
}

export interface MoodPlaylist extends SuggestionPlaylist {
  category: PlaylistCategory.MOOD_PLAYLIST;
  mood: string; // e.g., "chill", "energetic", "melancholic", "upbeat"
  tempo?: "slow" | "medium" | "fast";
  energy?: "low" | "medium" | "high";
}

// ========================================
// RADIO SUGGESTIONS (Song/Artist Based)
// ========================================

export interface SongRadioSuggestion {
  id: string;
  type: SuggestionType.SONG_RADIO;
  seedSong: SuggestionSong;
  playlist: SuggestionPlaylist;
  similarityScore?: number;
}

export interface ArtistRadioSuggestion {
  id: string;
  type: SuggestionType.ARTIST_RADIO;
  seedArtist: string;
  playlist: SuggestionPlaylist;
  includesSeedArtist?: boolean;
}

// ========================================
// PERSONALIZED SUGGESTIONS
// ========================================

export interface PersonalizedSuggestion {
  id: string;
  type: SuggestionType.PERSONALIZED_PLAYLIST;
  userId: string;
  playlist: SuggestionPlaylist;
  basedOn: PersonalizationFactors;
}

export interface PersonalizationFactors {
  recentlyPlayed?: SuggestionSong[];
  mostPlayedGenres?: string[];
  mostPlayedArtists?: string[];
  playlistHistory?: string[];
  searchHistory?: string[];
  timeOfDay?: "morning" | "afternoon" | "evening" | "night";
  dayOfWeek?: "weekday" | "weekend";
}

// ========================================
// PLAYLIST ADDITION SUGGESTIONS
// ========================================

export interface PlaylistAdditionSuggestion {
  id: string;
  type: SuggestionType.PLAYLIST_ADDITIONS;
  targetPlaylistId: string;
  suggestedSongs: SuggestionSong[];
  reasoning: string; // Why these songs are suggested
  confidence: number; // 0-1 scale
}

// ========================================
// API REQUEST/RESPONSE INTERFACES
// ========================================

export interface SuggestionRequest {
  type: SuggestionType;
  userId?: string;
  seedData?: SeedData;
  limit?: number;
  region?: string;
  filters?: SuggestionFilters;
}

export interface SuggestionFilters {
  genres?: string[];
  excludeGenres?: string[];
  difficulty?: string[];
  minRating?: number;
  maxResults?: number;
  includeInstrumental?: boolean;
}

export interface SuggestionResponse {
  success: boolean;
  data?: SuggestionPlaylist[] | SuggestionSong[];
  error?: string;
  metadata?: {
    totalResults: number;
    page?: number;
    hasMore?: boolean;
    requestId: string;
  };
}
