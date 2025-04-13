import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { decode } from "html-entities";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useThemeColor } from "@/hooks/useThemeColor";

// Types
interface Suggestion {
  id: string;
  text: string;
}

interface ParsedSearchResult {
  id: string;
  song_name: string;
  artist_name: string;
  type: string;
  rating?: number;
  votes?: number;
  url?: string;
  [key: string]: any; // For any additional fields in the JSON
}

interface SearchResult {
  id?: string | number;
  song_id?: string | number;
  song_name?: string;
  artist_id?: string | number;
  artist_name?: string;
  type?: string;
  tab_url?: string;
  marketing_type?: string;
  votes?: number;
  duration?: string;
  [key: string]: any; // For other properties that may exist
}

// Function to extract search results JSON from HTML
const extractSearchResultsJson = (html: string): string | null => {
  try {
    // Look for data-content attribute with JSON data
    const dataContentMatch = html.match(/data-content="([^"]+)"/);

    if (!dataContentMatch || !dataContentMatch[1]) {
      console.log("No data-content attribute found in HTML");
      return null;
    }

    // Use the html-entities library to decode only the extracted JSON string
    const decodedJson = decode(dataContentMatch[1]);
    console.log("Found and decoded JSON data");

    try {
      // Parse the JSON to extract the results array
      const parsedJson = JSON.parse(decodedJson);

      // Check if we have the expected structure from json_test.txt
      if (parsedJson?.store?.page?.data?.results) {
        console.log(
          `Found ${parsedJson.store.page.data.results.length} search results`
        );

        // Save just the results array
        const searchResults = parsedJson.store.page.data.results;
        return JSON.stringify(searchResults, null, 2);
      } else {
        console.log(
          "JSON found but doesn't contain expected results structure"
        );
        return decodedJson;
      }
    } catch (parseError) {
      console.error("Error parsing JSON:", parseError);
      return decodedJson;
    }
  } catch (error) {
    console.error("Error extracting JSON data:", error);
    return null;
  }
};

// Search result item component
const SuggestionItem = ({
  item,
  onSelect,
}: {
  item: Suggestion;
  onSelect: (item: Suggestion) => void;
}) => {
  const handlePress = () => {
    // Prevent immediate keyboard dismissal on suggestion tap
    // by using a small delay before calling the selection handler
    setTimeout(() => {
      onSelect(item);
    }, 10);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <ThemedView style={styles.resultItem}>
        <ThemedText style={styles.suggestionText}>{item.text}</ThemedText>
      </ThemedView>
    </TouchableOpacity>
  );
};

// Search result display component
const SearchResultItem = ({ item }: { item: ParsedSearchResult }) => {
  return (
    <ThemedView style={styles.searchResultItem}>
      <ThemedText style={styles.songTitle}>{item.song_name}</ThemedText>
      <ThemedText style={styles.artistName}>{item.artist_name}</ThemedText>
      <ThemedText style={styles.resultType}>Type: {item.type}</ThemedText>
      {item.rating !== undefined && (
        <ThemedText style={styles.rating}>Rating: {item.rating}</ThemedText>
      )}
    </ThemedView>
  );
};

// Search result item component to display an individual search result
const TabResultItem = ({ item }: { item: any }) => {
  // Rating and votes display
  const ratingDisplay = item.rating
    ? `★ ${parseFloat(item.rating).toFixed(1)}`
    : "";

  const votesDisplay = item.votes ? `(${item.votes} votes)` : "";

  // Determine which cover image to show
  let coverImageUrl = null;

  // Check if album cover exists and has the album cover flag
  if (
    item.album_cover &&
    item.album_cover.has_album_cover &&
    item.album_cover.web_album_cover
  ) {
    // Handle the object structure correctly
    if (typeof item.album_cover.web_album_cover === "string") {
      coverImageUrl = item.album_cover.web_album_cover;
    } else if (item.album_cover.web_album_cover.small) {
      // If it's an object with a small property (as seen in the example)
      coverImageUrl = item.album_cover.web_album_cover.small;
    }
  }
  // Otherwise check if artist cover exists and has the artist cover flag
  else if (
    item.artist_cover &&
    item.artist_cover.has_artist_cover &&
    item.artist_cover.web_artist_cover
  ) {
    // Handle the object structure correctly
    if (typeof item.artist_cover.web_artist_cover === "string") {
      coverImageUrl = item.artist_cover.web_artist_cover;
    } else if (item.artist_cover.web_artist_cover.small) {
      // If it's an object with a small property (as seen in the example)
      coverImageUrl = item.artist_cover.web_artist_cover.small;
    }
  }

  // Log image URL for debugging
  if (coverImageUrl) {
    console.log("Using image URL:", coverImageUrl);
  }

  // Use a placeholder if no valid cover image is found
  const placeholderImageUrl =
    "https://www.ultimate-guitar.com/static/article/image/0/0_logo_1.png";

  return (
    <TouchableOpacity activeOpacity={0.7} style={styles.tabResultItem}>
      <View style={styles.tabResultContainer}>
        <View style={styles.tabImageContainer}>
          <ThemedView style={styles.tabImagePlaceholder}>
            <Image
              source={{ uri: coverImageUrl || placeholderImageUrl }}
              style={styles.tabImage}
              resizeMode={coverImageUrl ? "cover" : "contain"}
            />
          </ThemedView>
        </View>

        <View style={styles.tabContentContainer}>
          <View style={styles.tabResultHeader}>
            <ThemedText style={styles.tabSongName}>{item.song_name}</ThemedText>
            <ThemedText style={styles.tabRating}>
              {ratingDisplay} {votesDisplay}
            </ThemedText>
          </View>

          <ThemedText style={styles.tabArtistName}>
            {item.artist_name}
          </ThemedText>

          <View style={styles.tabMetadata}>
            <ThemedText style={styles.tabType}>{item.type || ""}</ThemedText>
            {item.difficulty && (
              <ThemedText style={styles.tabDifficulty}>
                • {item.difficulty}
              </ThemedText>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Empty or loading states component
const SearchStateDisplay = ({
  isLoading,
  hasSearchText,
  hasSuggestions,
  accentColor,
}: {
  isLoading: boolean;
  hasSearchText: boolean;
  hasSuggestions: boolean;
  accentColor: string;
}) => {
  if (isLoading) {
    return (
      <ThemedView style={styles.centerContent}>
        <ActivityIndicator size="large" color={accentColor} />
      </ThemedView>
    );
  }

  if (hasSuggestions) {
    return null; // FlatList will render suggestions
  }

  return (
    <ThemedView style={styles.centerContent}>
      <ThemedText>
        {hasSearchText ? "No suggestions found" : "Start typing to search"}
      </ThemedText>
    </ThemedView>
  );
};

export default function SearchScreen() {
  // State
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [lastValidSuggestions, setLastValidSuggestions] = useState<
    Suggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRequestedTerm, setLastRequestedTerm] = useState("");
  const [searchResults, setSearchResults] = useState<string | null>(null);
  const [parsedResults, setParsedResults] = useState<string | null>(null);
  const [tabResults, setTabResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Reference to the TextInput for keyboard management
  const searchInputRef = useRef<TextInput>(null);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "tabIconDefault");
  const accentColor = useThemeColor({}, "tint");

  // Filter suggestions from cache when typing
  const filterPreviousSuggestions = useCallback(
    (term: string) => {
      if (!term.trim() || lastValidSuggestions.length === 0) {
        return;
      }

      const lowercaseTerm = term.toLowerCase();
      const filteredSuggestions = lastValidSuggestions.filter((suggestion) =>
        suggestion.text.toLowerCase().includes(lowercaseTerm)
      );

      setSuggestions(filteredSuggestions);
      console.log(
        `Filtered to ${filteredSuggestions.length} suggestions based on "${term}"`
      );
    },
    [lastValidSuggestions]
  );

  // Filter suggestions to avoid showing ones that exactly match the search term
  const filterSuggestions = useCallback(
    (suggestions: Suggestion[], term: string) => {
      // If there's only one suggestion and it exactly matches the search term (case insensitive),
      // return an empty array to hide the suggestions overlay
      if (
        suggestions.length === 1 &&
        suggestions[0].text.toLowerCase() === term.toLowerCase().trim()
      ) {
        return [];
      }
      return suggestions;
    },
    []
  );

  // API request to fetch suggestions
  const fetchSuggestions = useCallback(
    async (term: string) => {
      // Skip empty searches
      if (!term.trim()) {
        setSuggestions([]);
        return;
      }

      // Prevent duplicate requests
      if (term === lastRequestedTerm) {
        console.log(`Skipping duplicate request for: "${term}"`);
        return;
      }

      setLastRequestedTerm(term);
      setIsLoading(true);
      setError(null);

      try {
        // Prepare search term for API
        const firstLetter = term.charAt(0).toLowerCase();
        const apiSearchTerm = term.toLowerCase().trim().replace(/\s+/g, "_");
        const encodedSearchTerm = encodeURIComponent(apiSearchTerm);
        const url = `https://www.ultimate-guitar.com/static/article/suggestions/${firstLetter}/${encodedSearchTerm}.js`;

        console.log("Fetching suggestions from:", url);
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();

        if (data?.suggestions?.length) {
          // Format API response
          let formattedSuggestions = data.suggestions.map(
            (suggestion: string, index: number) => ({
              id: `suggestion-${index}`,
              text: suggestion,
            })
          );

          // Additional filtering for multi-word searches
          if (term.includes(" ")) {
            const fullLowercaseTerm = term.toLowerCase().trim();
            formattedSuggestions = formattedSuggestions.filter(
              (suggestion: Suggestion) =>
                suggestion.text.toLowerCase().includes(fullLowercaseTerm)
            );
          }

          setSuggestions(filterSuggestions(formattedSuggestions, term));

          // Cache valid results
          if (formattedSuggestions.length > 0) {
            setLastValidSuggestions(formattedSuggestions);
          } else {
            filterPreviousSuggestions(term);
          }
        } else {
          filterPreviousSuggestions(term);
        }
      } catch (err) {
        // Handle errors, treating 403 as expected
        const errorMessage = err instanceof Error ? err.message : String(err);
        const statusCode = errorMessage.match(/status (\d+)/)?.[1];

        if (statusCode === "403") {
          console.info(
            "Search limit reached (403) - using filtered suggestions for:",
            term
          );
        } else {
          console.error("Error fetching suggestions:", err);
        }

        // Fall back to cached results
        if (lastValidSuggestions.length > 0) {
          filterPreviousSuggestions(term);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      lastRequestedTerm,
      lastValidSuggestions,
      filterPreviousSuggestions,
      filterSuggestions,
    ]
  );

  // Function to perform the actual search and get results
  const performActualSearch = useCallback(async (term: string) => {
    if (!term.trim()) return;

    // Dismiss keyboard and remove focus from search input
    Keyboard.dismiss();
    if (searchInputRef.current) {
      searchInputRef.current.blur();
    }

    setIsSearching(true);
    setSearchResults(null);
    setParsedResults(null);

    try {
      // URL encode the search term
      const encodedSearchTerm = encodeURIComponent(term.trim());
      const searchUrl = `https://www.ultimate-guitar.com/search.php?search_type=title&value=${encodedSearchTerm}`;

      console.log("Performing actual search:", searchUrl);

      const response = await fetch(searchUrl);

      if (!response.ok) {
        throw new Error(`Search request failed with status ${response.status}`);
      }

      // Get the HTML content
      const htmlContent = await response.text();
      setSearchResults(htmlContent);

      // Extract JSON data from HTML
      const extractedJson = extractSearchResultsJson(htmlContent);
      setParsedResults(extractedJson);

      if (extractedJson) {
        try {
          // Try to parse the JSON into an object for the FlatList
          const parsedResults = JSON.parse(extractedJson);

          // Filter out results where:
          // 1. tab_url starts with "https://www.ultimate-guitar.com/pro"
          // 2. type is "Official"
          const filteredResults = parsedResults.filter(
            (result: SearchResult) => {
              return !(
                (result.tab_url &&
                  result.tab_url.startsWith(
                    "https://www.ultimate-guitar.com/pro"
                  )) ||
                result.type === "Official"
              );
            }
          );

          // Step 1: Group results by song_id
          const songGroups = new Map();

          // Group results by song_id
          // Define the structure of a search result item
          interface TabResult {
            song_id?: string | number;
            tab_url?: string;
            votes?: number;
            [key: string]: any; // For other properties
          }

          // Define the structure of grouped results
          type SongGroup = Map<string, TabResult[]>;

          filteredResults.forEach((result: TabResult) => {
            // Skip items without an song_id
            if (!result.song_id) return;

            const songId = result.song_id.toString();

            if (!songGroups.has(songId)) {
              songGroups.set(songId, []);
            }

            songGroups.get(songId).push(result);
          });

          // Step 2: For each group, find the result with the most votes
          const uniqueResults: TabResult[] = [];

          songGroups.forEach((resultsForSong, songId) => {
            // Sort results by votes (highest first)
            // Define an interface for the song result items
            interface SongResult {
              votes?: number;
              [key: string]: any;
            }

            // Sort results by votes (highest first)
            resultsForSong.sort((a: SongResult, b: SongResult) => {
              const votesA: number = a.votes || 0;
              const votesB: number = b.votes || 0;
              return votesB - votesA;
            });

            // Take the first result (highest votes)
            if (resultsForSong.length > 0) {
              uniqueResults.push(resultsForSong[0]);
            }
          });

          setTabResults(uniqueResults);
          console.log(
            `Successfully processed ${uniqueResults.length} unique search results (filtered from ${filteredResults.length} filtered, ${parsedResults.length} total)`
          );
        } catch (parseError) {
          console.error("Error parsing extracted JSON:", parseError);
          setTabResults([]);
        }
      } else {
        console.warn("No search results JSON data found in the response");
        setTabResults([]);
      }
    } catch (err) {
      console.error("Error fetching search results:", err);
      setError(
        `Failed to fetch search results: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
      setTabResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search to limit API calls
  useEffect(() => {
    if (!searchText.trim()) {
      setSuggestions([]);
      return;
    }

    const debounceTimeout = setTimeout(() => {
      fetchSuggestions(searchText.trim());
    }, 500);

    return () => clearTimeout(debounceTimeout);
  }, [searchText]);

  // Handle input changes
  const handleSearchInputChange = useCallback(
    (text: string) => {
      setSearchText(text);
      setError(null);

      if (!text.trim()) {
        setSuggestions([]);
      } else {
        filterPreviousSuggestions(text);
      }
    },
    [filterPreviousSuggestions]
  );

  // Handle explicit search (pressing Enter)
  const performSearch = useCallback(() => {
    if (searchText.trim()) {
      fetchSuggestions(searchText);
    }
  }, [searchText, fetchSuggestions]);

  // Handle suggestion selection
  const handleSuggestionSelect = useCallback(
    (suggestion: Suggestion) => {
      console.log("Selected suggestion:", suggestion.text);

      // Set the selected suggestion as the search text
      setSearchText(suggestion.text);

      // Ensure keyboard remains open on selection
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }

      // Perform the actual search with the selected suggestion
      performActualSearch(suggestion.text);
    },
    [performActualSearch]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ThemedView style={styles.container}>
          {/* Search input - always visible */}
          <View style={styles.searchBarContainer}>
            <TextInput
              ref={searchInputRef}
              style={[styles.searchInput, { color: textColor }]}
              placeholder="Search songs, artists..."
              placeholderTextColor={placeholderColor}
              value={searchText}
              onChangeText={handleSearchInputChange}
              onSubmitEditing={() => performActualSearch(searchText)}
              returnKeyType="search"
              autoFocus={true}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
            />
          </View>

          {/* Main content area */}
          {isSearching ? (
            <ThemedView style={styles.centerContent}>
              <ActivityIndicator size="large" color={accentColor} />
              <ThemedText style={{ marginTop: 10 }}>Searching...</ThemedText>
            </ThemedView>
          ) : tabResults.length > 0 ? (
            <FlatList
              data={tabResults}
              keyExtractor={(item, index) => item.id || `result-${index}`}
              renderItem={({ item }) => <TabResultItem item={item} />}
              ListHeaderComponent={
                <ThemedText style={styles.resultsTitle}>
                  Search Results ({tabResults.length})
                </ThemedText>
              }
            />
          ) : parsedResults ? (
            <ScrollView style={styles.resultsContainer}>
              <ThemedText style={styles.resultsTitle}>
                Decoded JSON Data (No results to display):
              </ThemedText>
              <ThemedText style={styles.jsonContent} numberOfLines={0}>
                {parsedResults}
              </ThemedText>
            </ScrollView>
          ) : searchResults ? (
            <ScrollView style={styles.resultsContainer}>
              <ThemedText style={styles.resultsTitle}>
                Raw HTML (JSON not found):
              </ThemedText>
              <ThemedText style={styles.htmlContent} numberOfLines={0}>
                {searchResults.substring(0, 1000)}...
              </ThemedText>
            </ScrollView>
          ) : (
            <View style={{ flex: 1 }}>
              {suggestions.length > 0 ? (
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <SuggestionItem
                      item={item}
                      onSelect={handleSuggestionSelect}
                    />
                  )}
                  keyboardShouldPersistTaps="always"
                  keyboardDismissMode="none"
                />
              ) : (
                <SearchStateDisplay
                  isLoading={isLoading}
                  hasSearchText={!!searchText}
                  hasSuggestions={suggestions.length > 0}
                  accentColor={accentColor}
                />
              )}
            </View>
          )}

          {/* Suggestions overlay - shown only when the search input is focused */}
          {searchText.trim() !== "" &&
            !isSearching &&
            searchResults &&
            suggestions.length > 0 &&
            isInputFocused && (
              <View style={styles.suggestionsContainer}>
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <SuggestionItem
                      item={item}
                      onSelect={handleSuggestionSelect}
                    />
                  )}
                  keyboardShouldPersistTaps="always"
                  keyboardDismissMode="none"
                />
              </View>
            )}
        </ThemedView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchBarContainer: {
    marginBottom: 16,
  },
  searchInput: {
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  resultItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  suggestionText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    textTransform: "capitalize",
  },
  resultsContainer: {
    flex: 1,
    marginTop: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 8,
  },
  htmlContent: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
  },
  jsonContent: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
  },
  suggestionsContainer: {
    position: "absolute",
    top: 66, // Just below the search input
    left: 16,
    right: 16,
    maxHeight: 300,
    backgroundColor:
      Platform.OS === "ios" ? "rgba(255, 255, 255, 0.95)" : "#fff",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  searchResultItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  songTitle: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
  },
  artistName: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#555",
  },
  resultType: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  rating: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabResultItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tabResultContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  tabImageContainer: {
    marginRight: 16,
  },
  tabImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  tabImage: {
    width: "100%",
    height: "100%",
  },
  tabContentContainer: {
    flex: 1,
  },
  tabResultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tabSongName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
    flex: 1,
    marginRight: 8,
  },
  tabRating: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabArtistName: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#555",
    marginTop: 4,
  },
  tabMetadata: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  tabType: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabDifficulty: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
    marginLeft: 4,
  },
});
