/**
 * Song transformation service - converts song/artist data to Ultimate Guitar search results
 * Author: Razi Berg
 */

import { SearchResult } from "@/types/search";
import { SEARCH_DEFAULTS } from "@/constants/searchConstants";
import { buildSearchUrl, parseSearchResponse } from "@/utils/searchUtils";
import CacheService from "@/services/cacheService";

// ======================= Constants =======================

const EXCLUDED_TAB_TYPES = ["Pro", "Power", "Drum Tabs", "Video"] as const;
const PAGE_404_STATUS = 404;
const FIRST_PAGE = 1;

const CACHE_PREFIX = "ug-track-results:";
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

// ======================= Types =======================

interface TransformationCallbacks {
  setIsProcessing?: (isProcessing: boolean) => void;
  setError?: (error: string | null) => void;
  onProgress?: (processed: number, total: number) => void;
}

// ======================= Network Functions =======================

/**
 * Fetches search results HTML from Ultimate Guitar for a specific page
 */
const fetchSearchPageHtml = async (
  searchTerm: string,
  pageNumber: number
): Promise<string | null> => {
  const searchUrl = buildSearchUrl(searchTerm, pageNumber);

  try {
    const response = await fetch(searchUrl);

    if (!response.ok) {
      // 404 on pagination pages is normal - indicates no more results
      if (response.status === PAGE_404_STATUS && pageNumber > FIRST_PAGE) {
        console.log(
          `No more pages available (page ${pageNumber} returned 404)`
        );
        return null;
      }

      console.error(
        `Search request for page ${pageNumber} failed with status ${response.status}`
      );
      return null;
    }

    return await response.text();
  } catch (networkError) {
    console.error(`Network error fetching page ${pageNumber}:`, networkError);
    return null;
  }
};

// ======================= Data Processing Functions =======================

/**
 * Extracts and parses search results from HTML content
 */
const extractSearchResults = (
  htmlContent: string,
  pageNumber: number
): SearchResult[] | null => {
  const parsed = parseSearchResponse(htmlContent, pageNumber);

  if (parsed.notFound || !parsed.results.length) {
    return null;
  }

  return parsed.results;
};

/**
 * Filters search results to remove pro/official tabs and unwanted content types
 */
const filterSearchResults = (searchResults: SearchResult[]): SearchResult[] => {
  return searchResults.filter(
    (result) =>
      !result.marketing_type && !EXCLUDED_TAB_TYPES.includes(result.type as any)
  );
};

/**
 * Deduplicates search results by song ID, keeping the highest voted version
 */
const deduplicateBySongId = (searchResults: SearchResult[]): SearchResult[] => {
  const uniqueSongMap = new Map<string | number, SearchResult>();

  for (const result of searchResults) {
    const songId = result.song_id;
    if (!songId) continue;

    const existingResult = uniqueSongMap.get(songId);
    const currentVotes = result.votes || 0;
    const existingVotes = existingResult?.votes || 0;

    // Keep result with more votes, or first one if votes are equal
    if (!existingResult || currentVotes > existingVotes) {
      uniqueSongMap.set(songId, result);
    }
  }

  return Array.from(uniqueSongMap.values());
};

// ======================= Transformation Operations =======================

/**
 * Searches Ultimate Guitar for a single song without deduplication
 */
const searchSingleSongWithoutDeduplication = async (
  songTitle: string,
  artistName: string,
  pageNumber: number
): Promise<SearchResult[] | null> => {
  const searchTerm = `${songTitle} ${artistName}`.trim();
  const htmlContent = await fetchSearchPageHtml(searchTerm, pageNumber);

  if (!htmlContent) {
    return null;
  }

  const searchResults = extractSearchResults(htmlContent, pageNumber);
  if (!searchResults) {
    return null;
  }

  const filteredResults = filterSearchResults(searchResults);
  if (!filteredResults.length) {
    return null;
  }

  return filteredResults;
};

/**
 * Transforms song/artist data into Ultimate Guitar search results with parallel processing
 * Used for converting Last.fm, Spotify, or other music service data into UG tabs
 */
export const transformSongDataToUGResults = async (
  songTitle: string,
  artistName: string,
  maxPages: number = SEARCH_DEFAULTS.QUICK_SEARCH_PAGES,
  maxConcurrentRequests: number = SEARCH_DEFAULTS.MAX_THREADS
): Promise<SearchResult[]> => {
  // Validate input parameters
  if (!songTitle?.trim() || !artistName?.trim() || maxPages <= 0) {
    return [];
  }

  const cacheKey =
    `${CACHE_PREFIX}${songTitle.trim().toLowerCase()}__${artistName.trim().toLowerCase()}__${maxPages}`;
  const cached = await CacheService.getItem<SearchResult[]>(cacheKey);
  if (cached) {
    return cached;
  }

  const allSearchResults: SearchResult[] = [];

  // Process pages in batches to respect concurrency limits
  for (
    let batchStart = 0;
    batchStart < maxPages;
    batchStart += maxConcurrentRequests
  ) {
    const batchPromises: Promise<SearchResult[] | null>[] = [];

    // Create batch of page requests
    const batchEnd = Math.min(batchStart + maxConcurrentRequests, maxPages);
    for (let pageIndex = batchStart + 1; pageIndex <= batchEnd; pageIndex++) {
      batchPromises.push(
        searchSingleSongWithoutDeduplication(songTitle, artistName, pageIndex)
      );
    }

    // Execute batch and collect results
    const batchResults = await Promise.all(batchPromises);
    const validBatchResults = batchResults
      .filter((results): results is SearchResult[] => results !== null)
      .flat();

    allSearchResults.push(...validBatchResults);
  }

  // Return deduplicated results
  const deduped = deduplicateBySongId(allSearchResults);
  await CacheService.setItem(cacheKey, deduped, CACHE_TTL);
  return deduped;
};

/**
 * Legacy function for backward compatibility with general search terms
 * Supports the old API where a single search term was passed
 */
export const searchMultiplePagesParallel = async (
  searchTerm: string,
  maxPages: number,
  maxConcurrentRequests: number = SEARCH_DEFAULTS.MAX_THREADS
): Promise<SearchResult[]> => {
  // Validate input parameters
  if (!searchTerm?.trim() || maxPages <= 0) {
    return [];
  }

  const allSearchResults: SearchResult[] = [];

  // Process pages in batches to respect concurrency limits
  for (
    let batchStart = 0;
    batchStart < maxPages;
    batchStart += maxConcurrentRequests
  ) {
    const batchPromises: Promise<SearchResult[] | null>[] = [];

    // Create batch of page requests
    const batchEnd = Math.min(batchStart + maxConcurrentRequests, maxPages);
    for (let pageIndex = batchStart + 1; pageIndex <= batchEnd; pageIndex++) {
      batchPromises.push(
        searchSinglePageWithoutDeduplication(searchTerm, pageIndex)
      );
    }

    // Execute batch and collect results
    const batchResults = await Promise.all(batchPromises);
    const validBatchResults = batchResults
      .filter((results): results is SearchResult[] => results !== null)
      .flat();

    allSearchResults.push(...validBatchResults);
  }

  // Return deduplicated results
  return deduplicateBySongId(allSearchResults);
};

/**
 * Searches Ultimate Guitar for a general search term without deduplication
 */
const searchSinglePageWithoutDeduplication = async (
  searchTerm: string,
  pageNumber: number
): Promise<SearchResult[] | null> => {
  const htmlContent = await fetchSearchPageHtml(searchTerm, pageNumber);

  if (!htmlContent) {
    return null;
  }

  const searchResults = extractSearchResults(htmlContent, pageNumber);
  if (!searchResults) {
    return null;
  }

  const filteredResults = filterSearchResults(searchResults);
  if (!filteredResults.length) {
    return null;
  }

  return filteredResults;
};
