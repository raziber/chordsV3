/**
 * Service for fetching top songs from a specific artist and converting them to UG tab results
 * Author: Razi Berg
 */

import { TabResult, SearchResult } from '@/types/search';
import CacheService from './cacheService';
import { searchTrack, getTopTracks } from './deezerService';
import { transformSongDataToUGResults } from './songTransformationService';

// ======================= Constants =======================
const CACHE_PREFIX = 'artist-songs:';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // one week
const MAX_PAGES_PER_SONG = 1;

// ======================= Helper Functions =======================
const buildCacheKey = (artist: string): string =>
  `${CACHE_PREFIX}${artist.trim().toLowerCase()}`;

const convertSearchResultToTabResult = (res: SearchResult): TabResult => ({
  id: res.id,
  song_id: res.song_id,
  song_name: res.song_name,
  artist_name: res.artist_name,
  type: res.type,
  tab_url: res.tab_url,
  votes: res.votes,
  rating: undefined,
  difficulty: undefined,
  album_cover: undefined,
  artist_cover: undefined,
});

// ======================= Main Export =======================
export const getArtistTopSongs = async (
  artist: string,
  limit = 5,
): Promise<TabResult[]> => {
  const cacheKey = buildCacheKey(artist);
  const cached = await CacheService.getItem<TabResult[]>(cacheKey);
  if (cached) {
    return cached.slice(0, limit);
  }

  const track = await searchTrack(encodeURIComponent(artist));
  if (!track) {
    return [];
  }

  const tracks = await getTopTracks(track.artist.id, limit);
  const results: TabResult[] = [];

  for (const t of tracks) {
    try {
      const ugResults = await transformSongDataToUGResults(
        t.title,
        t.artist.name,
        MAX_PAGES_PER_SONG,
      );
      if (ugResults.length > 0) {
        results.push(convertSearchResultToTabResult(ugResults[0]));
      }
    } catch (err) {
      console.warn(`Failed to get UG results for ${t.title} by ${t.artist.name}:`, err);
    }
  }

  if (results.length > 0) {
    await CacheService.setItem(cacheKey, results, CACHE_TTL);
  }

  return results.slice(0, limit);
};

export default { getArtistTopSongs };
