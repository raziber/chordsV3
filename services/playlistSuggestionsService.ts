import { PlaylistSong } from "./databaseService";
import { findSimilarSongs } from "./lastfmService";
import { transformSongDataToUGResults } from "./songTransformationService";
import { TabResult, SearchResult } from "@/types/search";

// Helper to convert SearchResult to TabResult
const convertSearchResultToTabResult = (result: SearchResult): TabResult => ({
  id: result.id,
  song_id: result.song_id,
  song_name: result.song_name,
  artist_name: result.artist_name,
  type: result.type,
  tab_url: result.tab_url,
  votes: result.votes,
  rating: undefined,
  difficulty: undefined,
  album_cover: undefined,
  artist_cover: undefined,
});

/**
 * Generates song suggestions for a playlist using Last.fm similar tracks.
 * Returns Ultimate Guitar tab results for suggested songs.
 * The algorithm uses up to the first 3 songs of the playlist as seed data
 * and fetches a small number of suggestions for each seed.
 */
export async function getPlaylistSongSuggestions(
  playlistSongs: PlaylistSong[],
  limit: number = 10,
  maxPagesPerSuggestion: number = 1,
): Promise<TabResult[]> {
  if (!playlistSongs.length) return [];

  // Normalize playlist songs for quick lookup to avoid suggesting them again
  const playlistSongSet = new Set(
    playlistSongs.map((s) =>
      `${s.song_name}`.trim().toLowerCase() + "__" + `${s.artist_name}`.trim().toLowerCase(),
    ),
  );

  const suggestions: TabResult[] = [];
  const seeds = playlistSongs.slice(0, 3); // limit network usage

  for (const seed of seeds) {
    try {
      const similar = await findSimilarSongs(seed.song_name, seed.artist_name, 5);
      for (const track of similar) {
        try {
          const ugResults = await transformSongDataToUGResults(
            track.name,
            track.artist,
            maxPagesPerSuggestion,
          );
          if (ugResults.length > 0) {
            suggestions.push(convertSearchResultToTabResult(ugResults[0]));
            if (suggestions.length >= limit) break;
          }
        } catch (err) {
          console.warn(
            `Failed to transform ${track.name} by ${track.artist} to UG result:`,
            err,
          );
        }
      }
    } catch (err) {
      console.warn(
        `Failed to fetch similar songs for ${seed.song_name} by ${seed.artist_name}:`,
        err,
      );
    }
    if (suggestions.length >= limit) break;
  }

  // Deduplicate by song_id
  const uniqueMap = new Map<string | number, TabResult>();
  const deduped: TabResult[] = [];
  for (const suggestion of suggestions) {
    const id = suggestion.song_id || suggestion.id;
    if (id == null || uniqueMap.has(id)) continue;
    const key = `${suggestion.song_name}`.trim().toLowerCase() + "__" + `${suggestion.artist_name}`.trim().toLowerCase();
    if (playlistSongSet.has(key)) continue; // skip songs already in playlist
    uniqueMap.set(id, suggestion);
    deduped.push(suggestion);
    if (deduped.length >= limit) break;
  }

  return deduped;
}

export default { getPlaylistSongSuggestions };
