/**
 * Utility functions for search operations
 * Author: Razi Berg
 */

import { SearchResult, TabResult } from "@/types/search";
import { extractJsonFromHtml } from "@/lib/search/extractJsonFromHtml";

// ======================= Constants =======================

const ULTIMATE_GUITAR_BASE_URL = "https://www.ultimate-guitar.com/search.php";

// ======================= Types =======================

export interface ParsedSearchResponse {
  results: SearchResult[];
  hasMore: boolean;
  notFound: boolean;
}

// ======================= Utilities =======================

/**
 * Builds search URL for Ultimate Guitar
 */
export const buildSearchUrl = (term: string, page: number): string => {
  const encodedTerm = encodeURIComponent(term.trim());
  return `${ULTIMATE_GUITAR_BASE_URL}?search_type=title&page=${page}&value=${encodedTerm}`;
};

/**
 * Parses HTML response and extracts search results
 */
export const parseSearchResponse = (
  htmlContent: string,
  page: number
): ParsedSearchResponse => {
  const extractedJsonString = extractJsonFromHtml(htmlContent);

  if (!extractedJsonString) {
    console.warn(`No JSON data found in response for page ${page}`);
    return { results: [], hasMore: false, notFound: true };
  }

  try {
    const parsedJson = JSON.parse(extractedJsonString);
    const rawResults =
      parsedJson?.store?.page?.data?.results ||
      parsedJson?.results ||
      parsedJson;

    const notFound = parsedJson?.store?.page?.data?.not_found === true;
    const hasResults = Array.isArray(rawResults) && rawResults.length > 0;

    if (notFound || !hasResults) {
      console.log(`Page ${page} reported not_found or no results`);
      return { results: [], hasMore: false, notFound: true };
    }

    if (!Array.isArray(rawResults)) {
      console.warn(`Results from page ${page} is not an array:`, rawResults);
      return { results: [], hasMore: false, notFound: true };
    }

    return {
      results: rawResults as SearchResult[],
      hasMore: true,
      notFound: false,
    };
  } catch (parseError) {
    console.error(`Error parsing JSON for page ${page}:`, parseError);
    return { results: [], hasMore: false, notFound: true };
  }
};

/**
 * Sorts search results by vote count (highest first)
 */
export const sortByVotes = (results: TabResult[]): TabResult[] => {
  return [...results].sort((a, b) => (b.votes || 0) - (a.votes || 0));
};

/**
 * Filters search results by removing pro tabs and official tabs,
 * then groups results by song_id and returns the highest voted result for each song
 * @param results Search results to filter
 * @returns Filtered and grouped results with the highest voted tab for each song
 */
export const filterResults = (results: SearchResult[]): SearchResult[] => {
  if (!results || !results.length) return [];

  // Filter out results where:
  // 1. tab_url starts with "https://www.ultimate-guitar.com/pro"
  // 2. type is "Official"
  // 3. type is "Pro"
  const filteredResults = results.filter((result: SearchResult) => {
    return !(
      (result.tab_url &&
        result.tab_url.startsWith("https://www.ultimate-guitar.com/pro")) ||
      result.type === "Official" ||
      result.type === "Pro"
    );
  });

  // Step 1: Group results by song_id
  const songGroups = new Map();

  filteredResults.forEach((result) => {
    // Skip items without a song_id
    if (!result.song_id) return;

    const songId = result.song_id.toString();

    if (!songGroups.has(songId)) {
      songGroups.set(songId, []);
    }

    songGroups.get(songId).push(result);
  });

  // Step 2: For each group, find the result with the most votes
  const uniqueResults: SearchResult[] = [];

  songGroups.forEach((resultsForSong) => {
    // Sort results by votes (highest first)
    resultsForSong.sort((a: SearchResult, b: SearchResult) => {
      const votesA: number = a.votes || 0;
      const votesB: number = b.votes || 0;
      return votesB - votesA;
    });

    // Take the first result (highest votes)
    if (resultsForSong.length > 0) {
      uniqueResults.push(resultsForSong[0]);
    }
  });

  return uniqueResults;
};
