/**
 * Spotify API configuration constants
 * Author: Razi Berg
 *
 * Centralizes all Spotify-related configuration for easy maintenance.
 * Contains client ID, endpoints, scopes, and redirect URI setup.
 */

// Spotify app credentials
export const SPOTIFY_CLIENT_ID = "6ded5c5d171b419cab3b72fa0b24ec25";

// Redirect URI for OAuth flow
// Using explicit URI format to ensure compatibility with Spotify
export const SPOTIFY_REDIRECT_URI = "myapp://callback";

// Requested scopes for user permissions
export const SPOTIFY_SCOPES = ["user-read-email", "user-read-private"];

// Spotify OAuth endpoints
export const SPOTIFY_AUTH_ENDPOINT = "https://accounts.spotify.com/authorize";
export const SPOTIFY_TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";

// Spotify Web API base URL
export const SPOTIFY_API_BASE_URL = "https://api.spotify.com/v1";

// Token storage keys
export const SPOTIFY_ACCESS_TOKEN_KEY = "spotify_access_token";
export const SPOTIFY_REFRESH_TOKEN_KEY = "spotify_refresh_token";
export const SPOTIFY_TOKEN_EXPIRY_KEY = "spotify_token_expiry";
