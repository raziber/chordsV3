/**
 * Simple iTunes Search API service
 * Allows searching for songs and finding suggestions
 */

import {
  ITUNES_API_BASE_URL,
  ITUNES_SEARCH_ENDPOINT,
  ITUNES_DEFAULT_LIMIT,
} from "../constants/itunes";
import { ItunesSearchResponse, ItunesTrack } from "../types/itunes.types";

function buildSearchUrl(term: string, limit: number): string {
  const params = new URLSearchParams({
    term,
    entity: "song",
    limit: String(limit),
  });
  return `${ITUNES_API_BASE_URL}${ITUNES_SEARCH_ENDPOINT}?${params.toString()}`;
}

async function searchSongs(query: string, limit: number = ITUNES_DEFAULT_LIMIT): Promise<ItunesTrack[]> {
  const url = buildSearchUrl(query, limit);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  const data: ItunesSearchResponse = await response.json();
  return data.results || [];
}

async function findSimilarSongs(songName: string, artistName: string, limit: number = ITUNES_DEFAULT_LIMIT): Promise<ItunesTrack[]> {
  const query = `${artistName} ${songName}`;
  return searchSongs(query, limit);
}

export const itunesService = {
  searchSongs,
  findSimilarSongs,
};
