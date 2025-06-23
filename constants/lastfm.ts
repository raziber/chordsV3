/**
 * Last.fm API configuration constants
 * Author: Razi Berg
 *
 * Centralizes all Last.fm API configuration for easy maintenance.
 * Contains API key, endpoints, and rate limiting configuration.
 */

// Last.fm API credentials
export const LASTFM_API_KEY = process.env.EXPO_PUBLIC_LASTFM_API_KEY;

// Validate API key is present
if (!LASTFM_API_KEY) {
  console.warn(
    "⚠️ EXPO_PUBLIC_LASTFM_API_KEY not found in environment variables"
  );
  console.warn(
    "📝 Make sure to add it to your .env.local file and restart the development server"
  );
}

// Last.fm API base URL
export const LASTFM_API_BASE_URL = "http://ws.audioscrobbler.com/2.0/";

// Default request format
export const LASTFM_DEFAULT_FORMAT = "json";

// Default limits for various endpoints
export const LASTFM_DEFAULT_LIMIT = 10;
export const LASTFM_MAX_LIMIT = 200;

// Rate limiting configuration
export const LASTFM_RATE_LIMIT_DELAY = 200; // milliseconds between requests

// API Methods
export const LASTFM_METHODS = {
  TRACK_GET_SIMILAR: "track.getsimilar",
  TRACK_GET_INFO: "track.getinfo",
  TRACK_SEARCH: "track.search",
  ARTIST_GET_SIMILAR: "artist.getsimilar",
  ARTIST_GET_INFO: "artist.getinfo",
  ARTIST_SEARCH: "artist.search",
  CHART_GET_TOP_TRACKS: "chart.gettoptracks",
  CHART_GET_TOP_ARTISTS: "chart.gettopartists",
  TAG_GET_TOP_TRACKS: "tag.gettoptracks",
} as const;
