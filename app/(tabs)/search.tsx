import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  FlatList,
  ActivityIndicator,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  TouchableOpacity,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Components
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { SuggestionItem } from "@/components/search/SuggestionItem";
import { TabResultItem } from "@/components/search/TabResultItem";
import { SearchStateDisplay } from "@/components/search/SearchStateDisplay";
import { OverlayModal } from "@/components/ui/OverlayModal";

// Utilities and hooks
import { useThemeColor } from "@/hooks/useThemeColor";
import { filterPreviousSuggestions } from "@/lib/search/filterUtils";
import { fetchSuggestions } from "@/lib/search/fetchSuggestions";
import { performSearch } from "@/lib/search/performSearch";
import { fetchTabData } from "@/lib/search/fetchTabData";

// Types
import { Suggestion, SearchResult, TabResult } from "@/types/search";
import { Song } from "@/types/song";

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
  const [tabResults, setTabResults] = useState<TabResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isLoadingTab, setIsLoadingTab] = useState(false);
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);

  // Reference to the TextInput for keyboard management
  const searchInputRef = useRef<TextInput>(null);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "tabIconDefault");
  const accentColor = useThemeColor({}, "tint");

  // Custom hook to handle fetching suggestions
  const fetchSuggestionsHandler = useCallback(
    async (term: string) => {
      await fetchSuggestions(term, lastRequestedTerm, lastValidSuggestions, {
        setSuggestions,
        setLastValidSuggestions,
        setIsLoading,
        setError,
        setLastRequestedTerm,
      });
    },
    [lastRequestedTerm, lastValidSuggestions]
  );

  // Function to perform the actual search and get results
  const performActualSearch = useCallback(async (term: string) => {
    await performSearch(term, {
      setIsSearching,
      setSearchResults,
      setParsedResults,
      setTabResults,
      setError,
      onDismissKeyboard: () => Keyboard.dismiss(),
      onBlurInput: () => {
        if (searchInputRef.current) {
          searchInputRef.current.blur();
        }
      },
    });
  }, []);

  // Handle tab result selection
  const handleTabResultPress = useCallback(async (item: TabResult) => {
    console.log(
      "------------- Selected tab:",
      item.song_name,
      "by",
      item.artist_name
    );

    if (!item.tab_url) {
      console.error("No tab URL available for this result");
      return;
    }

    // Show loading state but don't show overlay yet
    console.log(
      "[SearchScreen] Setting loading state to true, starting tab fetch"
    );
    setIsLoadingTab(true);
    setError(null);

    try {
      // Call the function to fetch and parse tab data
      console.log(`[SearchScreen] Fetching tab data from: ${item.tab_url}`);
      const song = await fetchTabData(item.tab_url);

      if (song) {
        console.log("[SearchScreen] Successfully fetched and parsed tab data");

        console.log("[SearchScreen] Setting selectedSong state");
        // First set the selected song
        setSelectedSong(song);

        console.log("[SearchScreen] Setting isOverlayVisible to TRUE");
        // Only show the overlay AFTER we have the full song data
        setIsOverlayVisible(true);

        // Log some key metadata for verification
        console.log("Song Title:", song.metadata.title);
        console.log("Artist:", song.metadata.artist);
        console.log("Type:", song.metadata.type);
        console.log("Number of sections:", song.sections.length);
      } else {
        console.error("Failed to fetch tab data");
        setError("Failed to load the tab. Please try again later.");
      }
    } catch (err) {
      console.error("Error in tab fetch process:", err);
      setError("An error occurred while loading the tab.");
    } finally {
      console.log("[SearchScreen] Setting loading state to false");
      setIsLoadingTab(false);
    }
  }, []);

  // Handle closing the overlay
  const handleCloseOverlay = useCallback(() => {
    // First, hide the modal
    console.log("[SearchScreen] Setting isOverlayVisible to FALSE");
    setIsOverlayVisible(false);

    // After animation completes, reset the song data
    console.log(
      "[SearchScreen] Scheduling selectedSong cleanup after animation"
    );
    // This prevents the "layering" effect when reopening
    setTimeout(() => {
      console.log(
        "[SearchScreen] Cleaning up selectedSong state (setting to null)"
      );
      setSelectedSong(null);
    }, 300);
  }, []);

  // Effect to monitor overlay state changes
  useEffect(() => {
    console.log(
      `[SearchScreen] Overlay visibility changed: ${isOverlayVisible}`
    );
  }, [isOverlayVisible]);

  // Effect to monitor song data changes
  useEffect(() => {
    if (selectedSong) {
      console.log(
        `[SearchScreen] Selected song updated: ${selectedSong.metadata.title}`
      );
    } else {
      console.log("[SearchScreen] Selected song cleared");
    }
  }, [selectedSong]);

  // Show loading indicator separately from the overlay
  const renderLoadingIndicator = () => {
    if (!isLoadingTab) return null;

    return (
      <ThemedView style={styles.loadingOverlay}>
        <ActivityIndicator size="large" color={accentColor} />
        <ThemedText style={styles.loadingText}>Loading tab...</ThemedText>
      </ThemedView>
    );
  };

  // Debounced search to limit API calls
  useEffect(() => {
    if (!searchText.trim()) {
      setSuggestions([]);
      return;
    }

    const debounceTimeout = setTimeout(() => {
      fetchSuggestionsHandler(searchText.trim());
    }, 500);

    return () => clearTimeout(debounceTimeout);
  }, [searchText, fetchSuggestionsHandler]);

  // Handle input changes
  const handleSearchInputChange = useCallback(
    (text: string) => {
      setSearchText(text);
      setError(null);

      if (!text.trim()) {
        setSuggestions([]);
      } else {
        const filtered = filterPreviousSuggestions(lastValidSuggestions, text);
        setSuggestions(filtered);
      }
    },
    [lastValidSuggestions]
  );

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
            <View style={styles.searchInputWrapper}>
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
              {searchText.length > 0 && (
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={() => {
                    setSearchText("");
                    setSuggestions([]);
                    setTabResults([]);
                    setSearchResults(null);
                    searchInputRef.current?.focus();
                  }}
                >
                  <Text style={styles.clearButtonText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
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
              keyExtractor={(item, index) =>
                item.id?.toString() || `result-${index}`
              }
              renderItem={({ item }) => (
                <TabResultItem item={item} onPress={handleTabResultPress} />
              )}
              ListHeaderComponent={
                <ThemedText style={styles.resultsTitle}>
                  Search Results ({tabResults.length})
                </ThemedText>
              }
            />
          ) : suggestions.length > 0 ? (
            <FlatList
              data={suggestions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <SuggestionItem item={item} onSelect={handleSuggestionSelect} />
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

          {/* Song Detail Overlay - Only shown when data is ready */}
          <OverlayModal
            isVisible={isOverlayVisible}
            onClose={handleCloseOverlay}
            jsonData={selectedSong}
          />

          {/* Separate loading indicator */}
          {renderLoadingIndicator()}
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
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  clearButton: {
    marginLeft: 8,
    justifyContent: "center",
    alignItems: "center",
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#e0e0e0",
  },
  clearButtonText: {
    fontSize: 16,
    color: "#000",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  resultsTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 8,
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
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 10,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#fff",
  },
});
