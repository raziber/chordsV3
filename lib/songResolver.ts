/**
 * Simple Song Resolver
 *
 * Takes a song name and artist name, searches Ultimate Guitar,
 * and returns the highest-voted chords result.
 */

import { SearchResult } from "@/types/search";
import { extractJsonFromHtml } from "./search/extractJsonFromHtml";
import { filterResults } from "./search/filterUtils";

export interface SongMatch {
  success: boolean;
  song?: {
    song_name: string;
    artist_name: string;
    tab_url: string;
    votes: number;
    type: string;
  };
  error?: string;
}

/**
 * Simple song resolver - searches Ultimate Guitar and returns the highest-voted chords result
 */
export async function resolveSongToUG(
  songName: string,
  artistName: string
): Promise<SongMatch> {
  try {
    // Create search query
    const searchQuery = `${songName} ${artistName}`.trim();
    const encodedSearchTerm = encodeURIComponent(searchQuery);
    const searchUrl = `https://www.ultimate-guitar.com/search.php?search_type=title&page=1&value=${encodedSearchTerm}`;

    // Fetch search results
    const response = await fetch(searchUrl);
    if (!response.ok) {
      return {
        success: false,
        error: `Search request failed with status ${response.status}`,
      };
    }

    const htmlContent = await response.text();
    const extractedJsonString = extractJsonFromHtml(htmlContent);

    if (!extractedJsonString) {
      return {
        success: false,
        error: "Could not extract search results from Ultimate Guitar",
      };
    }

    // Parse and filter results
    const parsedJson = JSON.parse(extractedJsonString);
    const rawResults: SearchResult[] = parsedJson.results || [];

    if (rawResults.length === 0) {
      return {
        success: false,
        error: "No search results found",
      };
    }

    // Filter results (removes pro tabs, official tabs, etc.) and get highest voted
    const filteredResults = filterResults(rawResults);

    if (filteredResults.length === 0) {
      return {
        success: false,
        error: "No valid chords found after filtering",
      };
    }

    // Get the highest voted result (filterResults already sorts by votes)
    const bestResult = filteredResults[0];

    return {
      success: true,
      song: {
        song_name: bestResult.song_name || songName,
        artist_name: bestResult.artist_name || artistName,
        tab_url: bestResult.tab_url || "",
        votes: bestResult.votes || 0,
        type: bestResult.type || "Unknown",
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Error resolving song: ${
        error instanceof Error ? error.message : String(error)
      }`,
    };
  }
}
