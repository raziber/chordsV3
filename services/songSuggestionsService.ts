import { TabResult, SearchResult } from '@/types/search';
import { DeezerTrack } from '@/types/deezer.types';
import { getSongSuggestions } from '@/services/deezerService';
import { transformSongDataToUGResults } from '@/services/songTransformationService';
import CacheService from '@/services/cacheService';

// ======================= Constants =======================

const CACHE_PREFIX = 'song-suggestions:';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // one week
const MAX_PAGES_PER_SUGGESTION = 1;

// ======================= Helper Functions =======================

const buildCacheKey = (title: string, artist?: string): string => {
  const t = title.trim().toLowerCase();
  const a = artist?.trim().toLowerCase() || '';
  return `${CACHE_PREFIX}${t}__${a}`;
};

const convertSearchResultToTabResult = (
  searchResult: SearchResult,
  albumCoverUrl?: string,
  artistCoverUrl?: string,
  preview?: string
): TabResult => ({
  id: searchResult.id,
  song_id: searchResult.song_id,
  song_name: searchResult.song_name,
  artist_name: searchResult.artist_name,
  type: searchResult.type,
  tab_url: searchResult.tab_url,
  votes: searchResult.votes,
  preview,
  rating: undefined,
  difficulty: undefined,
  album_cover: albumCoverUrl
    ? { has_album_cover: true, web_album_cover: albumCoverUrl }
    : undefined,
  artist_cover: artistCoverUrl
    ? { has_artist_cover: true, web_artist_cover: artistCoverUrl }
    : undefined,
});

const transformDeezerTracksToUGResults = async (
  tracks: DeezerTrack[],
  limit: number
): Promise<TabResult[]> => {
  const suggestions: TabResult[] = [];
  for (const track of tracks.slice(0, limit)) {
    try {
      const ugResults = await transformSongDataToUGResults(
        track.title,
        track.artist.name,
        MAX_PAGES_PER_SUGGESTION
      );
      if (ugResults.length > 0) {
        const tab = convertSearchResultToTabResult(
          ugResults[0],
          track.album?.cover,
          track.artist.picture,
          track.preview
        );
        suggestions.push(tab);
      }
    } catch (err) {
      console.warn(
        `Failed to get UG results for ${track.title} by ${track.artist.name}:`,
        err
      );
    }
  }
  return suggestions;
};

// ======================= Main Export =======================

export const getCachedSongSuggestions = async (
  title: string,
  artist?: string,
  limit = 5
): Promise<TabResult[]> => {
  const cacheKey = buildCacheKey(title, artist);
  const cached = await CacheService.getItem<TabResult[]>(cacheKey);
  if (cached) {
    return cached.slice(0, limit);
  }

  const tracks = await getSongSuggestions(title, artist, limit);
  if (tracks.length === 0) {
    return [];
  }

  const suggestions = await transformDeezerTracksToUGResults(tracks, limit);
  if (suggestions.length > 0) {
    await CacheService.setItem(cacheKey, suggestions, CACHE_TTL);
  }
  return suggestions.slice(0, limit);
};

export default { getCachedSongSuggestions };
