import { PlaylistSong } from './databaseService';
import { searchTrack, getRelatedArtists, getTopTrack } from './deezerService';
import { transformSongDataToUGResults } from './songTransformationService';
import CacheService from './cacheService';
import { TabResult, SearchResult } from '@/types/search';

const CACHE_PREFIX = 'playlist-suggestions:';
const CACHE_TTL = 24 * 60 * 60 * 1000; // one day

// Helper to convert SearchResult to TabResult with optional preview URL
const convertSearchResultToTabResult = (
  result: SearchResult,
  preview?: string,
  albumCoverUrl?: string,
  artistCoverUrl?: string
): TabResult => ({
  id: result.id,
  song_id: result.song_id,
  song_name: result.song_name,
  artist_name: result.artist_name,
  preview,
  type: result.type,
  tab_url: result.tab_url,
  votes: result.votes,
  rating: undefined,
  difficulty: undefined,
  album_cover: albumCoverUrl
    ? { has_album_cover: true, web_album_cover: albumCoverUrl }
    : undefined,
  artist_cover: artistCoverUrl
    ? { has_artist_cover: true, web_artist_cover: artistCoverUrl }
    : undefined,
});

/**
 * Generates song suggestions for a playlist using Deezer related artists.
 * Returns Ultimate Guitar tab results for suggested songs.
 * The algorithm picks a few random songs from the playlist as seed data,
 * finds artists related to those seeds via Deezer, and fetches top tracks
 * from artists that appear across multiple seed results.
 */
export async function getPlaylistSongSuggestions(
  playlistSongs: PlaylistSong[],
  limit: number = 10,
  maxPagesPerSuggestion: number = 1,
  playlistId?: string
): Promise<TabResult[]> {
  if (!playlistSongs.length) return [];

  // Normalize playlist songs for quick lookup to avoid suggesting them again
  const playlistSongSet = new Set(
    playlistSongs.map(
      (s) =>
        `${s.song_name}`.trim().toLowerCase() +
        '__' +
        `${s.artist_name}`.trim().toLowerCase()
    )
  );

  const cacheKey = playlistId ? `${CACHE_PREFIX}${playlistId}` : null;
  let cachedSuggestions: TabResult[] = [];
  if (cacheKey) {
    const cached = await CacheService.getItem<TabResult[]>(cacheKey);
    if (cached) {
      cachedSuggestions = cached.filter((tab) => {
        const key =
          `${tab.song_name}`.trim().toLowerCase() +
          '__' +
          `${tab.artist_name}`.trim().toLowerCase();
        return !playlistSongSet.has(key);
      });
    }
  }

  const suggestions: TabResult[] = [...cachedSuggestions];

  // Pick up to 5 random songs from the playlist as seed data
  const shuffled = [...playlistSongs].sort(() => Math.random() - 0.5);
  const seeds = shuffled.slice(0, 5);

  // Map of related artist id to occurrence count
  const relatedCount = new Map<number, number>();

  for (const seed of seeds) {
    try {
      const query = `${seed.song_name} ${seed.artist_name}`;
      const track = await searchTrack(encodeURIComponent(query));
      if (!track) continue;
      const artistId = track.artist.id;
      const related = await getRelatedArtists(artistId);
      related.forEach((id) => {
        relatedCount.set(id, (relatedCount.get(id) || 0) + 1);
      });
    } catch (err) {
      console.warn(
        `Failed to fetch related artists for ${seed.song_name} by ${seed.artist_name}:`,
        err
      );
    }
  }

  // Order related artists by how many seeds they appear in (desc)
  const candidateIds = Array.from(relatedCount.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  for (const artistId of candidateIds) {
    if (suggestions.length >= limit) break;
    try {
      const topTrack = await getTopTrack(artistId);
      if (!topTrack) continue;
      const ugResults = await transformSongDataToUGResults(
        topTrack.title,
        topTrack.artist.name,
        maxPagesPerSuggestion
      );
      if (ugResults.length > 0) {
        const tab = convertSearchResultToTabResult(
          ugResults[0],
          topTrack.preview,
          topTrack.album?.cover,
          topTrack.artist.picture
        );
        const id = tab.song_id || tab.id;
        const key =
          `${tab.song_name}`.trim().toLowerCase() +
          '__' +
          `${tab.artist_name}`.trim().toLowerCase();
        if (id == null) continue;
        if (playlistSongSet.has(key)) continue;
        if (suggestions.some((s) => (s.song_id || s.id) === id)) continue;
        suggestions.push(tab);
      }
    } catch (err) {
      console.warn(`Failed to build suggestion from artist ${artistId}:`, err);
    }
  }

  const finalSuggestions = suggestions.slice(0, limit);
  if (cacheKey) {
    await CacheService.setItem(cacheKey, finalSuggestions, CACHE_TTL);
  }

  return finalSuggestions;
}

export default { getPlaylistSongSuggestions };
