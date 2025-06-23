/**
 * Simple Deezer API service
 * Provides helper functions to fetch related artist top tracks.
 */

import {
  DEEZER_API_BASE_URL,
  DEEZER_DEFAULT_LIMIT,
} from "../constants/deezer";
import {
  DeezerSearchResponse,
  DeezerRelatedArtistsResponse,
  DeezerTopTracksResponse,
  DeezerTrack,
} from "../types/deezer.types";

function buildUrl(path: string, params?: Record<string, string | number>): string {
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

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function searchTrack(query: string): Promise<DeezerTrack | null> {
  const url = buildUrl("/search", { q: query });
  const data = await fetchJson<DeezerSearchResponse>(url);
  return data.data && data.data.length > 0 ? data.data[0] : null;
}

export async function getRelatedArtists(artistId: number): Promise<number[]> {
  const url = buildUrl(`/artist/${artistId}/related`);
  const data = await fetchJson<DeezerRelatedArtistsResponse>(url);
  return data.data.slice(0, DEEZER_DEFAULT_LIMIT).map((a) => a.id);
}

export async function getTopTrack(artistId: number): Promise<DeezerTrack | null> {
  const url = buildUrl(`/artist/${artistId}/top`, { limit: 10 });
  const data = await fetchJson<DeezerTopTracksResponse>(url);
  return data.data && data.data.length > 0 ? data.data[0] : null;
}

export async function getSongSuggestions(
  song: string,
  artist?: string,
): Promise<DeezerTrack[]> {
  const searchTerm = artist ? `${song} ${artist}` : song;
  const track = await searchTrack(encodeURIComponent(searchTerm));
  if (!track) return [];
  const relatedIds = await getRelatedArtists(track.artist.id);
  const suggestions: DeezerTrack[] = [];
  for (const id of relatedIds) {
    const topTrack = await getTopTrack(id);
    if (topTrack) suggestions.push(topTrack);
  }
  return suggestions;
}

export const deezerService = {
  searchTrack,
  getRelatedArtists,
  getTopTrack,
  getSongSuggestions,
};
