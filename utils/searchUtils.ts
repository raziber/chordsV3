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
