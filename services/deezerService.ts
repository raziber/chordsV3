/**
 * Deezer API service for searching tracks and discovering related artists
 * Provides comprehensive functionality for track search, artist relations, and song suggestions
 * Author: Razi Berg
 */

import { DEEZER_API_BASE_URL, DEEZER_DEFAULT_LIMIT } from "../constants/deezer";
import {
  DeezerSearchResponse,
  DeezerRelatedArtistsResponse,
  DeezerTopTracksResponse,
  DeezerTrack,
} from "../types/deezer.types";

// ======================= Constants =======================

const TOP_TRACKS_LIMIT = 10;

// ======================= Utility Functions =======================

/**
 * Constructs a complete Deezer API URL with optional query parameters
 */
function buildApiUrl(
  path: string,
  params?: Record<string, string | number>
): string {
  const url = new URL(path, DEEZER_API_BASE_URL);
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) =>
      searchParams.append(key, String(value))
    );
    url.search = searchParams.toString();
  }
  return url.toString();
}

/**
 * Performs HTTP request and parses JSON response with error handling
 */
async function fetchJsonData<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Deezer API error: ${response.status} ${response.statusText}`
    );
  }
  return (await response.json()) as T;
}

// ======================= API Functions =======================

/**
 * Searches for a track by query string and returns the first result
 */
export async function searchTrack(query: string): Promise<DeezerTrack | null> {
  const url = buildApiUrl("/search", { q: query });
  const data = await fetchJsonData<DeezerSearchResponse>(url);
  return data.data && data.data.length > 0 ? data.data[0] : null;
}

/**
 * Retrieves related artist IDs for a given artist
 */
export async function getRelatedArtists(artistId: number): Promise<number[]> {
  const url = buildApiUrl(`/artist/${artistId}/related`);
  const data = await fetchJsonData<DeezerRelatedArtistsResponse>(url);
  return data.data.slice(0, DEEZER_DEFAULT_LIMIT).map((artist) => artist.id);
}

/**
 * Gets a random top track for a specific artist
 */
export async function getTopTrack(
  artistId: number
): Promise<DeezerTrack | null> {
  const url = buildApiUrl(`/artist/${artistId}/top`, {
    limit: TOP_TRACKS_LIMIT,
  });
  const data = await fetchJsonData<DeezerTopTracksResponse>(url);
  if (!data.data || data.data.length === 0) {
    return null;
  }

  const tracks = data.data.slice(0, TOP_TRACKS_LIMIT);
  const randomIndex = Math.floor(Math.random() * tracks.length);
  return tracks[randomIndex];
}

/**
 * Gets a random top track for an artist that is different from a given track
 */
export async function getDifferentTrackByArtist(
  artistId: number,
  excludeTrackId?: number
): Promise<DeezerTrack | null> {
  const url = buildApiUrl(`/artist/${artistId}/top`, {
    limit: TOP_TRACKS_LIMIT,
  });
  const data = await fetchJsonData<DeezerTopTracksResponse>(url);

  if (!data.data || data.data.length === 0) {
    return null;
  }

  const filtered = data.data
    .slice(0, TOP_TRACKS_LIMIT)
    .filter((t) => t.id !== excludeTrackId);

  if (filtered.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * filtered.length);
  return filtered[randomIndex];
}

/**
 * Retrieves top tracks for a specific artist
 */
export async function getTopTracks(
  artistId: number,
  limit: number = TOP_TRACKS_LIMIT
): Promise<DeezerTrack[]> {
  const url = buildApiUrl(`/artist/${artistId}/top`, { limit });
  const data = await fetchJsonData<DeezerTopTracksResponse>(url);
  if (!data.data || data.data.length === 0) {
    return [];
  }
  return data.data.slice(0, limit);
}

/**
 * Generates song suggestions based on related artists of the searched track
 */
export async function getSongSuggestions(
  songTitle: string,
  artistName?: string,
  limit: number = DEEZER_DEFAULT_LIMIT
): Promise<DeezerTrack[]> {
  const searchQuery = artistName ? `${songTitle} ${artistName}` : songTitle;
  const foundTrack = await searchTrack(encodeURIComponent(searchQuery));

  if (!foundTrack) {
    return [];
  }

  const sameArtistTrackPromise = getDifferentTrackByArtist(
    foundTrack.artist.id,
    foundTrack.id
  );

  const relatedArtistIds = await getRelatedArtists(foundTrack.artist.id);
  const relatedPromises = relatedArtistIds.map((artistId) =>
    getTopTrack(artistId)
  );

  const results = await Promise.all([sameArtistTrackPromise, ...relatedPromises]);

  const uniqueTracks = results
    .filter((track): track is DeezerTrack => track !== null)
    .filter(
      (track, index, self) =>
        self.findIndex((t) => t.id === track.id) === index
    );

  return uniqueTracks.slice(0, limit);
}

// ======================= Service Export =======================

export const deezerService = {
  searchTrack,
  getRelatedArtists,
  getTopTrack,
  getTopTracks,
  getDifferentTrackByArtist,
  getSongSuggestions,
};
