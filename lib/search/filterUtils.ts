import { Suggestion, SearchResult } from "@/types/search";

/**
 * Filters suggestions based on a search term
 * @param suggestions Array of suggestions to filter
 * @param term Search term to filter by
 * @returns Filtered suggestions
 */
export const filterSuggestions = (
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
export const filterPreviousSuggestions = (
  previousSuggestions: Suggestion[],
  query: string
): Suggestion[] => {
  if (!query) return [];

  const lowercaseQuery = query.toLowerCase();

  return previousSuggestions.filter((suggestion) =>
    suggestion.text.toLowerCase().startsWith(lowercaseQuery)
  );
};

/**
 * Merges new suggestions with existing ones, removing duplicates
 * @param existingSuggestions Current suggestions in state
 * @param newSuggestions New suggestions from API
 * @returns Merged array with duplicates removed
 */
export const mergeSuggestions = (
  existingSuggestions: Suggestion[],
  newSuggestions: Suggestion[]
): Suggestion[] => {
  // Create a map of existing suggestions by ID for quick lookup
  const existingMap = new Map(
    existingSuggestions.map((suggestion) => [suggestion.id, suggestion])
  );

  // Add new suggestions that don't already exist
  newSuggestions.forEach((suggestion) => {
    if (!existingMap.has(suggestion.id)) {
      existingMap.set(suggestion.id, suggestion);
    }
  });

  // Convert map back to array
  return Array.from(existingMap.values());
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
