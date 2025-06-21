// Search screen component for discovering and interacting with songs
// Author: Razi Berg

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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Components
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { SuggestionItem } from "@/components/search/SuggestionItem";
import { TabResultItem } from "@/components/search/TabResultItem";
import { SearchStateDisplay } from "@/components/search/SearchStateDisplay";
import { SongDetailModal } from "@/components/modals/SongDetailModal";
import { SongOptionsModal } from "@/components/modals/SongOptionsModal";
import { SongItem } from "@/components/SongItem";

// Hooks
import { useThemeColor } from "@/hooks/useThemeColor";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";

// Services
import DatabaseService from "@/services/databaseService";
import { SearchHistoryService } from "@/services/searchHistoryService";

// Utilities
import { filterPreviousSuggestions } from "@/lib/search/filterUtils";
import { getSearchSuggestions } from "@/services/searchSuggestionsService";
import { performSearch } from "@/services/searchService";
import { fetchTabData } from "@/lib/search/fetchTabData";

// Types
import { Suggestion, SearchResult, TabResult } from "@/types/search";
import { Song } from "@/types/song";

// Constants
const DEBOUNCE_DELAY = 500;

export default function SearchScreen() {
  // ======================= Hooks =======================
  const { user } = useAuth();
  const { notifyPlaylistUpdate } = usePlaylistContext();

  // ======================= Refs =======================
  const searchInputRef = useRef<TextInput>(null);

  // ======================= Theme Colors =======================
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "tabIconDefault");
  const accentColor = useThemeColor({}, "tint");

  // ======================= State =======================
  // Search state
  const [searchText, setSearchText] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Suggestions state
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [lastValidSuggestions, setLastValidSuggestions] = useState<
    Suggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastRequestedTerm, setLastRequestedTerm] = useState("");

  // Search results state
  const [tabResults, setTabResults] = useState<TabResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<string | null>(null);
  const [parsedResults, setParsedResults] = useState<string | null>(null);

  // Modal state
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
  const [selectedSongForOptions, setSelectedSongForOptions] =
    useState<TabResult | null>(null);

  // Loading and feedback state
  const [isLoadingTab, setIsLoadingTab] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // User data state
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());

  // ======================= Effects =======================
  // Load liked songs when user changes
  useEffect(() => {
    const loadLikedSongs = async () => {
      if (!user?.id) {
        setLikedSongIds(new Set());
        return;
      }

      try {
        console.log("🔄 Loading liked songs for user:", user.name);
        const likedIds = await DatabaseService.getLikedSongIds(user.id);
        setLikedSongIds(likedIds);
      } catch (error) {
        console.error("❌ Error loading liked songs:", error);
        setLikedSongIds(new Set());
      }
    };

    loadLikedSongs();
  }, [user?.id]);

  // ======================= Handlers =======================  // Fetch suggestions with debouncing
  const fetchSuggestionsHandler = useCallback(
    async (term: string) => {
      await getSearchSuggestions(
        term,
        lastRequestedTerm,
        lastValidSuggestions,
        {
          setDisplayedSuggestions: setSuggestions,
          setCachedSuggestions: setLastValidSuggestions,
          setIsLoading,
          setError,
          setLastRequestedTerm,
        }
      );
    },
    [lastRequestedTerm, lastValidSuggestions]
  );

  // Debounced search for suggestions
  useEffect(() => {
    if (!searchText.trim()) {
      setSuggestions([]);
      return;
    }

    const debounceTimeout = setTimeout(() => {
      fetchSuggestionsHandler(searchText.trim());
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(debounceTimeout);
  }, [searchText, fetchSuggestionsHandler]);

  // Clear search input and results
  const handleClearSearch = useCallback(() => {
    setSearchText("");
    setSuggestions([]);
    setTabResults([]);
    setError(null);
    searchInputRef.current?.focus();
  }, []); // Handle input text changes
  const handleSearchInputChange = useCallback(
    (text: string) => {
      setSearchText(text);
      setError(null);
      if (!text.trim()) {
        setSuggestions([]);
      } else {
        // Only show cached suggestions if they're relevant to the new search term
        // Check if any cached suggestion starts with the new term (prefix matching)
        const lowercaseText = text.toLowerCase();
        const hasRelevantCache = lastValidSuggestions.some((suggestion) =>
          suggestion.text.toLowerCase().startsWith(lowercaseText)
        );

        if (hasRelevantCache) {
          const filtered = filterPreviousSuggestions(
            lastValidSuggestions,
            text
          );
          setSuggestions(filtered);
        } else {
          setSuggestions([]);
        }
      }
    },
    [lastValidSuggestions]
  );

  // Perform search and get results
  const performActualSearch = useCallback(
    async (term: string) => {
      await performSearch(term, {
        setIsSearching,
        setTabResults,
        setError,
        onDismissKeyboard: () => Keyboard.dismiss(),
        onBlurInput: () => {
          if (searchInputRef.current) {
            searchInputRef.current.blur();
          }
        },
      }); // Add search to history for logged-in users
      if (user?.id && term.trim()) {
        await SearchHistoryService.saveSearchWithResultCount(
          user.id,
          term.trim(),
          setTabResults
        );
      }
    },
    [user?.id]
  );

  // Handle suggestion selection
  const handleSuggestionSelect = useCallback(
    (suggestion: Suggestion) => {
      setSearchText(suggestion.text);

      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }

      performActualSearch(suggestion.text);
    },
    [performActualSearch]
  );

  // Handle tab result selection and load tab data
  const handleTabResultPress = useCallback(
    async (item: TabResult) => {
      if (!item.tab_url) {
        setError("No tab URL available for this result. Cannot fetch details.");
        return;
      }

      setIsLoadingTab(true);
      setError(null);

      try {
        const song = await fetchTabData(item.tab_url);

        if (song) {
          setSelectedSong(song);
          setIsDetailModalVisible(true);

          // Add to recently played for logged-in users
          if (user?.id) {
            try {
              const songId = DatabaseService.generateSongId(item);
              await DatabaseService.addRecentlyPlayed(user.id, {
                songId,
                song_name: item.song_name || "Unknown Song",
                artist_name: item.artist_name || "Unknown Artist",
                tab_url: item.tab_url,
              });
            } catch (error) {
              console.error("❌ Error adding to recently played:", error);
            }
          }
        } else {
          setError("Failed to load the tab. Please try again later.");
        }
      } catch (err) {
        setError("An error occurred while loading the tab.");
      } finally {
        setIsLoadingTab(false);
      }
    },
    [user?.id]
  );

  // Handle adding/removing songs from liked songs
  const handleAddToLikedSongs = useCallback(
    async (item: TabResult) => {
      if (!user?.id) {
        console.log("❌ No user ID available for adding to liked songs");
        setError("Please sign in to add songs to your favorites");
        return;
      }

      try {
        const songId = DatabaseService.generateSongId(item);
        const isCurrentlyLiked = likedSongIds.has(songId);

        if (isCurrentlyLiked) {
          console.log("🗑️ Removing from liked songs:", item.song_name);
          const success = await DatabaseService.removeFromLikedSongs(
            user.id,
            songId
          );
          if (success) {
            console.log("✅ Successfully removed from liked songs");
            setLikedSongIds((prev) => {
              const newSet = new Set(prev);
              newSet.delete(songId);
              return newSet;
            });
            notifyPlaylistUpdate();
          }
        } else {
          console.log("🎵 Adding to liked songs:", item.song_name);
          const success = await DatabaseService.addToLikedSongs(user.id, item);

          if (success) {
            console.log("✅ Successfully added to liked songs");
            setLikedSongIds((prev) => new Set(prev).add(songId));
            notifyPlaylistUpdate();
          } else {
            console.log("ℹ️ Song was already in liked songs");
            setLikedSongIds((prev) => new Set(prev).add(songId));
          }
        }
      } catch (error: any) {
        console.error("❌ Failed to update liked songs:", error);
        setError("Failed to update favorites. Please try again.");
        setTimeout(() => setError(null), 3000);
      }
    },
    [user?.id, likedSongIds, notifyPlaylistUpdate]
  );

  // ======================= Modal Handlers =======================
  // Handle menu press to show options modal
  const handleMenuPress = useCallback((item: TabResult) => {
    setSelectedSongForOptions(item);
    setIsOptionsModalVisible(true);
  }, []);

  // Handle closing the options modal
  const handleCloseOptionsModal = useCallback(() => {
    setIsOptionsModalVisible(false);
    setSelectedSongForOptions(null);
  }, []);

  // ======================= Song Option Handlers =======================
  const handleAddToPlaylist = useCallback((song: TabResult) => {
    console.log("🎵 Add to playlist:", song.song_name);
    // TODO: Implement add to playlist functionality
  }, []);

  const handleAddToQueue = useCallback((song: TabResult) => {
    console.log("⏭️ Add to queue:", song.song_name);
    // TODO: Implement add to queue functionality
  }, []);

  const handlePlayNext = useCallback((song: TabResult) => {
    console.log("▶️ Play next:", song.song_name);
    // TODO: Implement play next functionality
  }, []);

  const handleShare = useCallback((song: TabResult) => {
    console.log("📤 Share:", song.song_name);
    // TODO: Implement share functionality
  }, []);
  const handleDownload = useCallback((song: TabResult) => {
    console.log("💾 Download:", song.song_name);
    // TODO: Implement download functionality
  }, []);

  const handleReport = useCallback((song: TabResult) => {
    console.log("🚨 Report:", song.song_name);
    // TODO: Implement report functionality
  }, []);

  // ======================= Render Functions =======================
  const renderMainContent = () => {
    if (isSearching) {
      return (
        <ThemedView style={styles.centerContent}>
          <ActivityIndicator size="large" color={accentColor} />
          <ThemedText style={{ marginTop: 10 }}>Searching...</ThemedText>
        </ThemedView>
      );
    }

    if (error) {
      return (
        <ThemedView style={styles.centerContent}>
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        </ThemedView>
      );
    }

    if (successMessage) {
      return (
        <ThemedView style={styles.centerContent}>
          <ThemedText style={styles.successText}>{successMessage}</ThemedText>
        </ThemedView>
      );
    }

    if (tabResults.length > 0) {
      return (
        <FlatList
          data={tabResults}
          keyExtractor={(item, index) =>
            item.id?.toString() || `result-${index}`
          }
          renderItem={({ item }) => {
            const songId = DatabaseService.generateSongId(item);
            const isLiked = likedSongIds.has(songId);

            return (
              <TabResultItem
                item={item}
                onPress={handleTabResultPress}
                onAddPress={handleAddToLikedSongs}
                isLiked={isLiked}
                onMenuPress={handleMenuPress}
              />
            );
          }}
          ListHeaderComponent={
            <ThemedText style={styles.resultsTitle}>
              Search Results ({tabResults.length})
            </ThemedText>
          }
          keyboardShouldPersistTaps="handled"
        />
      );
    }

    return (
      <ThemedView style={styles.centerContent}>
        {searchText.trim() ? (
          <ThemedText>No results found for "{searchText}".</ThemedText>
        ) : (
          <ThemedText>Type to search for songs, artists...</ThemedText>
        )}
      </ThemedView>
    );
  };

  const renderSuggestionsOverlay = () => {
    const showOverlay =
      isInputFocused &&
      searchText.trim() !== "" &&
      !isSearching &&
      (isLoading || suggestions.length > 0);

    if (!showOverlay) {
      return null;
    }

    return (
      <View style={styles.suggestionsContainer}>
        {isLoading ? (
          <ActivityIndicator
            size="small"
            color={accentColor}
            style={styles.suggestionLoader}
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
          <ThemedText style={styles.noSuggestionsText}>
            No suggestions found.
          </ThemedText>
        )}
      </View>
    );
  };

  // ======================= Main Component =======================
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ThemedView style={styles.container}>
          {/* Search Input Section */}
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
                  onPress={handleClearSearch}
                >
                  <ThemedText style={styles.clearButtonText}>✕</ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Main Content */}
          {renderMainContent()}

          {/* Suggestions Overlay */}
          {renderSuggestionsOverlay()}
        </ThemedView>
      </KeyboardAvoidingView>

      {/* Modals */}
      {selectedSong && (
        <SongDetailModal
          isVisible={isDetailModalVisible}
          song={selectedSong}
          onClose={() => setIsDetailModalVisible(false)}
        />
      )}

      {selectedSongForOptions && (
        <SongOptionsModal
          visible={isOptionsModalVisible}
          song={selectedSongForOptions}
          onClose={handleCloseOptionsModal}
          onAddToPlaylist={handleAddToPlaylist}
          onAddToQueue={handleAddToQueue}
          onPlayNext={handlePlayNext}
          onShare={handleShare}
          onDownload={handleDownload}
          onReport={handleReport}
        />
      )}
    </SafeAreaView>
  );
}

// ======================= Styles =======================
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
    justifyContent: "flex-start",
    marginTop: 20,
    alignItems: "center",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    paddingHorizontal: 16,
  },
  successText: {
    color: "#34C759",
    textAlign: "center",
    paddingHorizontal: 16,
    fontWeight: "500",
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  suggestionsContainer: {
    position: "absolute",
    top: 66,
    left: 16,
    right: 16,
    maxHeight: 485,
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
  suggestionLoader: {
    paddingVertical: 20,
  },
  noSuggestionsText: {
    padding: 10,
    textAlign: "center",
    fontStyle: "italic",
  },
});
