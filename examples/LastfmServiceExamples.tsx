/**
 * Example usage of the Last.fm service
 * Author: Razi Berg
 *
 * This file demonstrates how to use the lastfmService for music discovery
 * in the Chords app. Shows basic usage patterns and error handling.
 */

import { lastfmService } from "../services/lastfmService";
import type { SimilarTrack, TrackSearchResult } from "../types/lastfm.types";

// ======================= Basic Usage Examples =======================

/**
 * Example: Find similar songs using the simple convenience method
 */
export async function exampleFindSimilarSongs() {
  try {
    console.log("Finding songs similar to 'Believe' by Cher...");

    const similarSongs = await lastfmService.findSimilarSongs(
      "Believe",
      "Cher",
      10
    );

    console.log(`Found ${similarSongs.length} similar songs:`);
    similarSongs.forEach((song, index) => {
      console.log(
        `${index + 1}. ${song.name} by ${song.artist} (${song.match}% match)`
      );
    });

    return similarSongs;
  } catch (error) {
    console.error("Error finding similar songs:", error);
    return [];
  }
}

/**
 * Example: Search for songs with artist filter
 */
export async function exampleSearchSongs() {
  try {
    console.log("Searching for 'Bohemian Rhapsody' by Queen...");

    const searchResults = await lastfmService.findSong(
      "Bohemian Rhapsody",
      "Queen",
      5
    );

    console.log(`Found ${searchResults.length} search results:`);
    searchResults.forEach((result, index) => {
      console.log(
        `${index + 1}. ${result.name} by ${result.artist} (${
          result.listeners
        } listeners)`
      );
    });

    return searchResults;
  } catch (error) {
    console.error("Error searching for songs:", error);
    return [];
  }
}

/**
 * Example: Get detailed track information
 */
export async function exampleGetTrackInfo() {
  try {
    console.log("Getting info for 'Hey Jude' by The Beatles...");

    const trackInfo = await lastfmService.getTrackInfo({
      artist: "The Beatles",
      track: "Hey Jude",
      autocorrect: true,
    });

    if (trackInfo) {
      console.log("Track Info:");
      console.log(`- Name: ${trackInfo.name}`);
      console.log(`- Artist: ${trackInfo.artist.name}`);
      console.log(`- Play Count: ${trackInfo.playcount || "N/A"}`);
      console.log(`- Listeners: ${trackInfo.listeners || "N/A"}`);
      console.log(`- URL: ${trackInfo.url}`);
    } else {
      console.log("Track not found");
    }

    return trackInfo;
  } catch (error) {
    console.error("Error getting track info:", error);
    return null;
  }
}

// ======================= Advanced Usage Examples =======================

/**
 * Example: Music discovery workflow for chord app
 * Gets similar songs and enriches them with additional information
 */
export async function exampleMusicDiscoveryWorkflow(
  songName: string,
  artistName: string
) {
  try {
    console.log(
      `Starting music discovery for '${songName}' by ${artistName}...`
    );

    // Step 1: Get similar tracks
    const similarTracks = await lastfmService.getSimilarTracks({
      artist: artistName,
      track: songName,
      limit: 20,
      autocorrect: true,
    });

    console.log(`Found ${similarTracks.length} similar tracks`);

    // Step 2: Filter by high similarity (above 70%)
    const highSimilarityTracks = similarTracks.filter(
      (track) => track.match > 70
    );
    console.log(`${highSimilarityTracks.length} tracks with >70% similarity`);
    // Step 3: Get detailed info for top 5 matches
    const enrichedTracks = await Promise.all(
      highSimilarityTracks.slice(0, 5).map(async (track) => {
        try {
          const info = await lastfmService.getTrackInfo({
            artist: track.artist,
            track: track.name,
            autocorrect: true,
          });

          return {
            ...track,
            detailedInfo: info,
          };
        } catch (error) {
          console.warn(
            `Could not get info for ${track.name} by ${track.artist}`
          );
          return {
            ...track,
            detailedInfo: null,
          };
        }
      })
    );

    console.log("Enriched recommendations:");
    enrichedTracks.forEach((track, index) => {
      console.log(
        `${index + 1}. ${track.name} by ${track.artist} (${track.match}% match)`
      );
      if (track.detailedInfo) {
        console.log(`   Listeners: ${track.detailedInfo.listeners || "N/A"}`);
        console.log(`   Play count: ${track.detailedInfo.playcount || "N/A"}`);
      }
    });

    return enrichedTracks;
  } catch (error) {
    console.error("Music discovery workflow failed:", error);
    return [];
  }
}

/**
 * Example: Batch search for multiple songs
 */
export async function exampleBatchSongSearch(songQueries: string[]) {
  try {
    console.log(`Searching for ${songQueries.length} songs...`);

    const searchPromises = songQueries.map((query) =>
      lastfmService.findSong(query, undefined, 3)
    );

    const results = await Promise.all(searchPromises);

    console.log("Batch search results:");
    results.forEach((songResults, index) => {
      console.log(`\n${songQueries[index]}:`);
      songResults.forEach((result, resultIndex) => {
        console.log(`  ${resultIndex + 1}. ${result.name} by ${result.artist}`);
      });
    });

    return results;
  } catch (error) {
    console.error("Batch search failed:", error);
    return [];
  }
}

// ======================= Error Handling Examples =======================

/**
 * Example: Robust error handling with fallbacks
 */
export async function exampleRobustSimilarSongs(
  songName: string,
  artistName: string
) {
  try {
    // First attempt: exact search
    let similarSongs = await lastfmService.findSimilarSongs(
      songName,
      artistName,
      10
    );

    if (similarSongs.length === 0) {
      console.log("No exact matches found, trying with autocorrect...");

      // Second attempt: with autocorrect
      similarSongs = await lastfmService.getSimilarTracks({
        artist: artistName,
        track: songName,
        limit: 10,
        autocorrect: true,
      });
    }

    if (similarSongs.length === 0) {
      console.log("No similar songs found, trying general search...");

      // Third attempt: general search for the song
      const searchResults = await lastfmService.findSong(
        songName,
        artistName,
        5
      );

      if (searchResults.length > 0) {
        // Use the first search result to find similar songs
        const firstResult = searchResults[0];
        similarSongs = await lastfmService.findSimilarSongs(
          firstResult.name,
          firstResult.artist,
          10
        );
      }
    }

    console.log(`Final result: ${similarSongs.length} similar songs found`);
    return similarSongs;
  } catch (error) {
    console.error("All attempts failed:", error);
    return [];
  }
}

// ======================= Export for Testing =======================

export const lastfmExamples = {
  findSimilarSongs: exampleFindSimilarSongs,
  searchSongs: exampleSearchSongs,
  getTrackInfo: exampleGetTrackInfo,
  musicDiscoveryWorkflow: exampleMusicDiscoveryWorkflow,
  batchSongSearch: exampleBatchSongSearch,
  robustSimilarSongs: exampleRobustSimilarSongs,
};
