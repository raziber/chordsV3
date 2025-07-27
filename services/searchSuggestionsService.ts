// Service for managing search suggestions from Ultimate Guitar API
// Handles fetching, caching, and filtering of search suggestions for display
// Author: Razi Berg

import { Suggestion } from "@/types/search";
import CacheService from "@/services/cacheService";

// ======================= Constants =======================
const CACHE_PREFIX = "search-suggestions:";
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // one week

// ======================= Suggestion Filtering Utilities =======================

/**
 * Filters suggestions based on a search term
 * @param suggestions Array of suggestions to filter
 * @param term Search term to filter by
 * @returns Filtered suggestions
 */
const filterSuggestions = (
  suggestions: Suggestion[],
  term: string
): Suggestion[] => {
  // If there's only one suggestion and it exactly matches the search term (case insensitive),
  // return an empty array to hide the suggestions overlay
  if (
    suggestions.length === 1 &&
    suggestions[0].text.toLowerCase() === term.toLowerCase().trim()
  ) {
    return [];
  }
  return suggestions;
};

/**
 * Filters previous suggestions based on the current query using prefix matching
 * @param previousSuggestions Array of previously fetched suggestions
 * @param query Current search query
 * @returns Filtered suggestions that start with the query
 */
const filterPreviousSuggestions = (
  previousSuggestions: Suggestion[],
  query: string
): Suggestion[] => {
  if (!query) return [];

  const lowercaseQuery = query.toLowerCase();

  return previousSuggestions.filter((suggestion) =>
    suggestion.text.toLowerCase().startsWith(lowercaseQuery)
  );
};

// ======================= Service Interface =======================

interface SearchSuggestionsCallbacks {
  setDisplayedSuggestions: (suggestions: Suggestion[]) => void;
  setCachedSuggestions?: (suggestions: Suggestion[]) => void;
  setIsLoading?: (isLoading: boolean) => void;
  setError?: (error: string | null) => void;
  setLastRequestedTerm?: (term: string) => void;
}

/**
 * Gets search suggestions from the Ultimate Guitar API
 * @param term Search term to get suggestions for
 * @param lastRequestedTerm Last searched term to prevent duplicate requests
 * @param cachedSuggestions Previously cached suggestions for fallback
 * @param callbacks Object containing callback functions for state updates
 * @returns Promise that resolves when the fetch operation completes
 */
export const getSearchSuggestions = async (
  term: string,
  lastRequestedTerm: string,
  cachedSuggestions: Suggestion[],
  callbacks: SearchSuggestionsCallbacks
): Promise<void> => {
  const {
    setDisplayedSuggestions,
    setCachedSuggestions,
    setIsLoading,
    setError,
    setLastRequestedTerm,
  } = callbacks;
  // Skip empty searches
  if (!term.trim()) {
    setDisplayedSuggestions([]);
    return;
  }
  // Prevent duplicate requests
  if (term === lastRequestedTerm) {
    return;
  }

  const cacheKey = `${CACHE_PREFIX}${term.toLowerCase().trim()}`;

  // Try to use cached suggestions first
  const cached = await CacheService.getItem<Suggestion[]>(cacheKey);
  if (cached) {
    setDisplayedSuggestions(filterSuggestions(cached, term));
    setCachedSuggestions?.(cached);
    return;
  }

  if (setLastRequestedTerm) {
    setLastRequestedTerm(term);
  }

  if (setIsLoading) {
    setIsLoading(true);
  }

  if (setError) {
    setError(null);
  }
  try {
    const apiSuggestions = await fetchSuggestionsFromAPI(term);

    if (apiSuggestions.length > 0) {
      // Additional filtering for multi-word searches
      let filteredApiSuggestions = apiSuggestions;
      if (term.includes(" ")) {
        const fullLowercaseTerm = term.toLowerCase().trim();
        filteredApiSuggestions = apiSuggestions.filter(
          (suggestion: Suggestion) =>
            suggestion.text.toLowerCase().includes(fullLowercaseTerm)
        );
      }

      const displayedSuggestions = filterSuggestions(
        filteredApiSuggestions,
        term
      );
      setDisplayedSuggestions(displayedSuggestions);

      // Cache valid results
      if (filteredApiSuggestions.length > 0) {
        await CacheService.setItem(cacheKey, filteredApiSuggestions, CACHE_TTL);
        setCachedSuggestions?.(filteredApiSuggestions);
      }
    } else {
      // Fall back to cached results
      const filteredCachedSuggestions = filterPreviousSuggestions(
        cachedSuggestions,
        term
      );
      setDisplayedSuggestions(filteredCachedSuggestions);
    }
  } catch (error) {
    handleSuggestionsError(
      error,
      term,
      cachedSuggestions,
      setDisplayedSuggestions
    );
  } finally {
    if (setIsLoading) {
      setIsLoading(false);
    }
  }
};

/**
 * Fetches raw suggestions from Ultimate Guitar API
 * @param term Search term
 * @returns Array of formatted suggestions from API response
 */
const fetchSuggestionsFromAPI = async (term: string): Promise<Suggestion[]> => {
  const firstLetter = term.charAt(0).toLowerCase();
  const apiSearchTerm = term.toLowerCase().trim().replace(/\s+/g, "_");
  const encodedSearchTerm = encodeURIComponent(apiSearchTerm);
  const url = `https://www.ultimate-guitar.com/static/article/suggestions/${firstLetter}/${encodedSearchTerm}.js`;

  const response = await fetch(url);

  // Treat 404 as normal "no suggestions" case
  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();

  if (data?.suggestions?.length) {
    return data.suggestions.map((suggestion: string, index: number) => ({
      id: `suggestion-${index}`,
      text: suggestion,
    }));
  }

  return [];
};

/**
 * Handles errors from suggestions API
 * @param error The error that occurred
 * @param term The search term that caused the error
 * @param cachedSuggestions Cached suggestions to fall back to
 * @param setDisplayedSuggestions Callback to update displayed suggestions state
 */
const handleSuggestionsError = (
  error: unknown,
  term: string,
  cachedSuggestions: Suggestion[],
  setDisplayedSuggestions: (suggestions: Suggestion[]) => void
): void => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const statusCode = errorMessage.match(/status (\d+)/)?.[1];
  if (statusCode === "403") {
    console.info(
      "⚠️ Search limit reached (403) - using filtered suggestions for:",
      term
    );
  } else if (statusCode === "404") {
    console.info(
      "ℹ️ No suggestions found (404) for:",
      term
    );
  } else {
    console.error("❌ Error fetching suggestions:", error);
  }

  // Fall back to cached results
  if (cachedSuggestions.length > 0) {
    const filteredCachedSuggestions = filterPreviousSuggestions(
      cachedSuggestions,
      term
    );
    setDisplayedSuggestions(filteredCachedSuggestions);
  } else {
    setDisplayedSuggestions([]);
  }
};

export default {
  getSearchSuggestions,
};
