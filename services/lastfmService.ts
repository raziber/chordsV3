/**
 * Last.fm API service
 * Author: Razi Berg
 *
 * Provides methods to interact with the Last.fm API for music discovery.
 * Supports getting similar tracks, track info, search functionality, and more.
 * Includes error handling, rate limiting, and proper type safety.
 */

import {
  LASTFM_API_KEY,
  LASTFM_API_BASE_URL,
  LASTFM_DEFAULT_FORMAT,
  LASTFM_DEFAULT_LIMIT,
  LASTFM_MAX_LIMIT,
  LASTFM_METHODS,
  LASTFM_RATE_LIMIT_DELAY,
} from "../constants/lastfm";
import {
  GetSimilarTracksParams,
  GetSimilarTracksResponse,
  SearchTracksParams,
  SearchTracksResponse,
  GetTrackInfoParams,
  GetTrackInfoResponse,
  LastfmApiResponse,
  LastfmServiceError,
  SimilarTrack,
  TrackSearchResult,
  LastfmTrack,
} from "../types/lastfm.types";

// ======================= Rate Limiting =======================

let lastRequestTime = 0;

/**
 * Ensures requests don't exceed rate limits
 */
async function respectRateLimit(): Promise<void> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < LASTFM_RATE_LIMIT_DELAY) {
    const delayNeeded = LASTFM_RATE_LIMIT_DELAY - timeSinceLastRequest;
    await new Promise((resolve) => setTimeout(resolve, delayNeeded));
  }

  lastRequestTime = Date.now();
}

// ======================= Helper Functions =======================

/**
 * Builds URL parameters for API requests
 */
function buildApiParams(
  method: string,
  params: Record<string, any>
): URLSearchParams {
  if (!LASTFM_API_KEY) {
    throw new Error(
      "Last.fm API key not configured. Please add EXPO_PUBLIC_LASTFM_API_KEY to your .env.local file and restart the development server."
    );
  }

  const urlParams = new URLSearchParams({
    method,
    api_key: LASTFM_API_KEY,
    format: LASTFM_DEFAULT_FORMAT,
    ...params,
  });

  return urlParams;
}

/**
 * Makes a request to the Last.fm API
 */
async function makeApiRequest<T>(
  method: string,
  params: Record<string, any>
): Promise<T> {
  await respectRateLimit();
  const urlParams = buildApiParams(method, params);
  const url = `${LASTFM_API_BASE_URL}?${urlParams.toString()}`;

    console.log("🌐 Last.fm API request URL:", url);

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }    const data: LastfmApiResponse<T> = await response.json();

    // console.log("🔍 Last.fm API raw response:", JSON.stringify(data, null, 2));

    // Check for API errors
    if (data.error) {
      const error: LastfmServiceError = {
        code: data.error,
        message: data.message || "Unknown API error",
        details: data,
      };

      // Log the specific error for debugging
      console.log(`❌ Last.fm API error ${data.error}: ${data.message}`);

      throw error;
    }

    return data as T;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Last.fm API request failed: ${error.message}`);
    }
    throw new Error("Last.fm API request failed: Unknown error");
  }
}

/**
 * Validates and clamps limit values
 */
function validateLimit(limit?: number): number {
  if (!limit) return LASTFM_DEFAULT_LIMIT;
  return Math.min(Math.max(1, limit), LASTFM_MAX_LIMIT);
}

/**
 * Transforms API track to simplified format
 */
function transformToSimilarTrack(track: LastfmTrack): SimilarTrack {
  return {
    name: track.name,
    artist: typeof track.artist === "string" ? track.artist : track.artist.name,
    match: track.match || 0,
    url: track.url,
    mbid: track.mbid,
    images: track.images,
  };
}

/**
 * Transforms API track to search result format
 */
function transformToSearchResult(track: LastfmTrack): TrackSearchResult {
  return {
    name: track.name,
    artist: typeof track.artist === "string" ? track.artist : track.artist.name,
    url: track.url,
    mbid: track.mbid,
    listeners: track.listeners,
    images: track.images,
  };
}

// ======================= Public API Methods =======================

/**
 * Get similar tracks for a given track
 */
export async function getSimilarTracks(
  params: GetSimilarTracksParams
): Promise<SimilarTrack[]> {
  const { artist, track, limit, autocorrect, mbid } = params;

  const apiParams: Record<string, any> = {
    artist,
    track,
    limit: validateLimit(limit),
  };

  if (autocorrect !== undefined) {
    apiParams.autocorrect = autocorrect ? "1" : "0";
  }

  if (mbid) {
    apiParams.mbid = mbid;
  }
  try {
    const response = await makeApiRequest<GetSimilarTracksResponse>(
      LASTFM_METHODS.TRACK_GET_SIMILAR,
      apiParams
    );

    // console.log("🔍 Last.fm API response:", JSON.stringify(response, null, 2));

    if (!response.similartracks?.track) {
      console.log("❌ No similartracks.track found in response");
      return [];
    }

    // Handle both single track and array responses
    const tracks = Array.isArray(response.similartracks.track)
      ? response.similartracks.track
      : [response.similartracks.track];    console.log(`📊 Similar tracks found: ${tracks.length}`);
    // Detailed track logging (commented out to reduce verbosity)
    // tracks.forEach((track, index) => {
    //   console.log(`  ${index + 1}. Raw track:`, track);
    // });

    return tracks.map(transformToSimilarTrack);
  } catch (error) {
    // Handle specific Last.fm error cases
    if (error && typeof error === "object" && "code" in error) {
      const lastfmError = error as LastfmServiceError;

      // Error code 6 = Track not found
      // Error code 2 = Invalid service
      if (lastfmError.code === 6) {
        console.log(
          `🔍 Track not found in Last.fm database: "${track}" by "${artist}"`
        );
        return []; // Return empty array instead of throwing error
      }
    }

    if (error instanceof Error) {
      throw new Error(`Failed to get similar tracks: ${error.message}`);
    }
    throw new Error("Failed to get similar tracks: Unknown error");
  }
}

/**
 * Search for tracks
 */
export async function searchTracks(
  params: SearchTracksParams
): Promise<TrackSearchResult[]> {
  const { track, artist, limit, page } = params;

  const apiParams: Record<string, any> = {
    track,
    limit: validateLimit(limit),
  };

  if (artist) {
    apiParams.artist = artist;
  }

  if (page) {
    apiParams.page = page;
  }

  try {
    const response = await makeApiRequest<SearchTracksResponse>(
      LASTFM_METHODS.TRACK_SEARCH,
      apiParams
    );

    if (!response.results?.trackmatches?.track) {
      return [];
    }

    // Handle both single track and array responses
    const tracks = Array.isArray(response.results.trackmatches.track)
      ? response.results.trackmatches.track
      : [response.results.trackmatches.track];

    return tracks.map(transformToSearchResult);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to search tracks: ${error.message}`);
    }
    throw new Error("Failed to search tracks: Unknown error");
  }
}

/**
 * Get detailed information about a track
 */
export async function getTrackInfo(
  params: GetTrackInfoParams
): Promise<LastfmTrack | null> {
  const { artist, track, autocorrect, mbid, username } = params;

  const apiParams: Record<string, any> = {
    artist,
    track,
  };

  if (autocorrect !== undefined) {
    apiParams.autocorrect = autocorrect ? "1" : "0";
  }

  if (mbid) {
    apiParams.mbid = mbid;
  }

  if (username) {
    apiParams.username = username;
  }

  try {
    const response = await makeApiRequest<GetTrackInfoResponse>(
      LASTFM_METHODS.TRACK_GET_INFO,
      apiParams
    );

    return response.track || null;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to get track info: ${error.message}`);
    }
    throw new Error("Failed to get track info: Unknown error");
  }
}

// ======================= Convenience Methods =======================

/**
 * Get similar tracks with simplified input (just song name and artist)
 */
export async function findSimilarSongs(
  songName: string,
  artistName: string,
  limit: number = LASTFM_DEFAULT_LIMIT
): Promise<SimilarTrack[]> {
  return getSimilarTracks({
    track: songName,
    artist: artistName,
    limit,
    autocorrect: true,
  });
}

/**
 * Search for a song with simplified input
 */
export async function findSong(
  songName: string,
  artistName?: string,
  limit: number = LASTFM_DEFAULT_LIMIT
): Promise<TrackSearchResult[]> {
  return searchTracks({
    track: songName,
    artist: artistName,
    limit,
  });
}

// ======================= Export Default Service =======================

export const lastfmService = {
  getSimilarTracks,
  searchTracks,
  getTrackInfo,
  findSimilarSongs,
  findSong,
};
