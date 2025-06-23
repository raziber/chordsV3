import { PlaylistSong } from "./databaseService";
import { searchTrack, getRelatedArtists, getTopTrack } from "./deezerService";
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
 * Generates song suggestions for a playlist using Deezer related artists.
 * Returns Ultimate Guitar tab results for suggested songs.
 * The algorithm picks a few random songs from the playlist as seed data,
 * finds artists related to those seeds via Deezer, and fetches top tracks
 * from artists that appear across multiple seed results.
 */
export async function getPlaylistSongSuggestions(
  playlistSongs: PlaylistSong[],
  limit: number = 10,
  maxPagesPerSuggestion: number = 1
): Promise<TabResult[]> {
  if (!playlistSongs.length) return [];

  // Normalize playlist songs for quick lookup to avoid suggesting them again
  const playlistSongSet = new Set(
    playlistSongs.map(
      (s) =>
        `${s.song_name}`.trim().toLowerCase() +
        "__" +
        `${s.artist_name}`.trim().toLowerCase()
    )
  );

  const suggestions: TabResult[] = [];

  // Pick up to 5 random songs from the playlist as seed data
  const shuffled = [...playlistSongs].sort(() => Math.random() - 0.5);
  const seeds = shuffled.slice(0, 5);

  // Map of related artist id to occurrence count
  const relatedCount = new Map<number, number>();

  const seedPromises = seeds.map(async (seed) => {
    try {
      const query = `${seed.song_name} ${seed.artist_name}`;
      const track = await searchTrack(encodeURIComponent(query));
      if (!track) return [] as number[];
      const related = await getRelatedArtists(track.artist.id);
      return related;
    } catch (err) {
      console.warn(
        `Failed to fetch related artists for ${seed.song_name} by ${seed.artist_name}:`,
        err
      );
      return [] as number[];
    }
  });

  const seedResults = await Promise.all(seedPromises);
  seedResults.forEach((related) => {
    related.forEach((id) => {
      relatedCount.set(id, (relatedCount.get(id) || 0) + 1);
    });
  });

  // Order related artists by how many seeds they appear in (desc)
  const candidateIds = Array.from(relatedCount.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  const topTrackPromises = candidateIds.map(async (artistId) => {
    try {
      const topTrack = await getTopTrack(artistId);
      return { artistId, topTrack } as const;
    } catch (err) {
      console.warn(`Failed to fetch top track for artist ${artistId}:`, err);
      return { artistId, topTrack: null } as const;
    }
  });

  const topTracks = await Promise.all(topTrackPromises);

  for (const { artistId, topTrack } of topTracks) {
    if (suggestions.length >= limit) break;
    if (!topTrack) continue;
    try {
      const ugResults = await transformSongDataToUGResults(
        topTrack.title,
        topTrack.artist.name,
        maxPagesPerSuggestion
      );
      if (ugResults.length > 0) {
        const tab = convertSearchResultToTabResult(ugResults[0]);
        const id = tab.song_id || tab.id;
        const key =
          `${tab.song_name}`.trim().toLowerCase() +
          "__" +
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

  return suggestions.slice(0, limit);
}

export default { getPlaylistSongSuggestions };
