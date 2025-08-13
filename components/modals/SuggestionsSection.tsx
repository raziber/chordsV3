/**
 * Suggestions section component for SongDetailModal - fetches related songs from Deezer
 * Author: Razi Berg
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  ScrollView,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { SongListItem } from "@/components/SongListItem";
import { SongOptionsModal } from "@/components/modals/SongOptionsModal";
import { Song } from "@/types/song";
import { TabResult } from "@/types/search";
import { getCachedSongSuggestions } from "@/services/songSuggestionsService";
import { getArtistTopSongs } from "@/services/artistSongsService";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";
import DatabaseService from '@/services/databaseService';
import { fetchTabData } from "@/lib/search/fetchTabData";

// ======================= Types =======================

interface SuggestionsSectionProps {
  song: Song;
  onSongDetailOpen?: (song: Song) => void;
}

// ======================= Constants =======================

const SUGGESTIONS_LIMIT = 5;

// ======================= Component =======================

export const SuggestionsSection: React.FC<SuggestionsSectionProps> = ({
  song,
  onSongDetailOpen,
}) => {
  const [suggestions, setSuggestions] = useState<TabResult[]>([]);
  const [artistSongs, setArtistSongs] = useState<TabResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());
  const [activePage, setActivePage] = useState(0);
  const pageWidth = Dimensions.get("window").width - 16;

  // Song options modal state
  const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
  const [selectedSongForOptions, setSelectedSongForOptions] =
    useState<TabResult | null>(null);
  // ======================= Context Hooks =======================
  const { user } = useAuth();
  const { notifyPlaylistUpdate } = usePlaylistContext();

  // ======================= Data Loading =======================

  /**
   * Load liked song IDs for heart indicator
   */
  const loadLikedSongs = useCallback(async () => {
    if (!user?.id) return;

    try {
      const likedIds = await DatabaseService.getLikedSongIds(user.id);
      setLikedSongIds(likedIds);
    } catch (error) {
      console.error("❌ Error loading liked songs:", error);
    }
  }, [user?.id]);

  // ======================= Song Interaction Handlers =======================
  /**
   * Handles song press to open song detail modal
   */
  const handleSongPress = useCallback(
    async (songItem: TabResult) => {
      if (!songItem.tab_url) {
        setError("No tab URL available for this result. Cannot fetch details.");
        return;
      }

      setIsLoading(true);
      setError(null);
      setSuggestions([]);

      try {
        // Call the function to fetch and parse tab data
        const songData = await fetchTabData(songItem.tab_url);

        if (songData) {
          // Use callback to let parent handle the modal
          onSongDetailOpen?.(songData);

          // Add to recently played for logged-in users
          if (user?.id) {
            try {
              const songId =
                (songItem as any).generatedId ||
                DatabaseService.generateSongId(songItem);
              await DatabaseService.addRecentlyPlayed(user.id, {
                songId,
                song_name: songItem.song_name || 'Unknown Song',
                artist_name: songItem.artist_name || 'Unknown Artist',
                tab_url: songItem.tab_url,
              });
            } catch (error) {
              console.error("❌ Error adding to recently played:", error);
              // Don't throw - this is non-critical
            }
          }
        } else {
          setError("Failed to load the tab. Please try again later.");
        }
      } catch (err) {
        setError("An error occurred while loading the tab.");
      } finally {
        // Keep loading state until new suggestions are fetched
      }
    },
    [user?.id, onSongDetailOpen]
  );

  /**
   * Handles adding/removing songs from liked songs
   */
  const handleAddToLikedSongs = useCallback(
    async (item: TabResult) => {
      if (!user?.id) {
        console.log("❌ No user ID available for adding to liked songs");
        setError("Please sign in to add songs to your favorites");
        return;
      }

      try {
        const songId = (item as any).generatedId || DatabaseService.generateSongId(item);
        const isCurrentlyLiked = likedSongIds.has(songId);

        if (isCurrentlyLiked) {
          // Remove from liked songs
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
          // Add to liked songs
          console.log("🎵 Adding to liked songs:", item.song_name);
          const success = await DatabaseService.addToLikedSongs(user.id, item);

          if (success) {
            console.log("✅ Successfully added to liked songs");
          } else {
            console.log("ℹ️ Song was already in liked songs");
          }

          // Always update the local state to reflect the song is liked
          setLikedSongIds((prev) => new Set(prev).add(songId));
          notifyPlaylistUpdate();
        }
      } catch (error: any) {
        console.error("❌ Failed to update liked songs:", error);
        setError("Failed to update favorites. Please try again.");
        setTimeout(() => setError(null), 3000); // ERROR_DISPLAY_TIMEOUT
      }
    },
    [user?.id, likedSongIds, notifyPlaylistUpdate]
  );

  /**
   * Shows song options modal for the selected song
   */
  const handleMenuPress = useCallback((item: TabResult) => {
    setSelectedSongForOptions(item);
    setIsOptionsModalVisible(true);
  }, []);

  /**
   * Closes the song options modal
   */
  const handleCloseOptionsModal = useCallback(() => {
    setIsOptionsModalVisible(false);
    setSelectedSongForOptions(null);
  }, []);

  // ======================= Modal Option Handlers =======================
  // TODO: Implement these handlers with actual functionality

  const handleAddToPlaylist = useCallback((songItem: TabResult) => {
    console.log("🎵 Add to playlist:", songItem.song_name);
  }, []);

  const handleAddToQueue = useCallback((songItem: TabResult) => {
    console.log("⏭️ Add to queue:", songItem.song_name);
  }, []);

  const handlePlayNext = useCallback((songItem: TabResult) => {
    console.log("▶️ Play next:", songItem.song_name);
  }, []);

  const handleShare = useCallback((songItem: TabResult) => {
    console.log("📤 Share:", songItem.song_name);
  }, []);

  const handleDownload = useCallback((songItem: TabResult) => {
    console.log("💾 Download:", songItem.song_name);
  }, []);

  const handleReport = useCallback((songItem: TabResult) => {
    console.log("🚨 Report:", songItem.song_name);
  }, []);
  // ======================= Effects =======================

  useEffect(() => {
    loadLikedSongs();
  }, [loadLikedSongs]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!song?.metadata?.title || !song?.metadata?.artist) {
        return;
      }

      setIsLoading(true);
      setError(null);
      setSuggestions([]);

      try {
        const ugSuggestions = await getCachedSongSuggestions(
          song.metadata.title,
          song.metadata.artist,
          SUGGESTIONS_LIMIT
        );

        if (ugSuggestions.length === 0) {
          setError("No similar songs found");
          return;
        }

        const mappedSuggestions = ugSuggestions
          .slice(0, SUGGESTIONS_LIMIT)
          .map((s) => ({ ...s, generatedId: DatabaseService.generateSongId(s) }));
        setSuggestions(mappedSuggestions);
      } catch (err) {
        console.error("Error fetching suggestions:", err);
        setError("Failed to load suggestions");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [song?.metadata?.title, song?.metadata?.artist]);

  useEffect(() => {
    const fetchArtistSongs = async () => {
      if (!song?.metadata?.artist) {
        return;
      }

      try {
        const results = await getArtistTopSongs(
          song.metadata.artist,
          SUGGESTIONS_LIMIT
        );
        const mappedResults = results.map((r) => ({
          ...r,
          generatedId: DatabaseService.generateSongId(r),
        }));
        setArtistSongs(mappedResults);
      } catch (err) {
        console.error("Error fetching artist songs:", err);
      }
    };

    fetchArtistSongs();
  }, [song?.metadata?.artist]);
  // ======================= Render Functions =======================

  const renderSuggestionItem = ({ item }: { item: TabResult }) => {
    const songId = (item as any).generatedId || DatabaseService.generateSongId(item);
    const isLiked = likedSongIds.has(songId);

    return (
      <SongListItem
        item={item}
        onPress={handleSongPress}
        onAddPress={handleAddToLikedSongs}
        onMenuPress={handleMenuPress}
        isLiked={isLiked}
      />
    );
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="small" color="#00eeFF" />
          <ThemedText style={styles.loadingText}>
            Finding similar songs...
          </ThemedText>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centerContainer}>
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        </View>
      );
    }

    if (suggestions.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <ThemedText style={styles.placeholderText}>
            No suggestions available
          </ThemedText>
        </View>
      );
    }

    return (
      <FlatList
        data={suggestions}
        renderItem={renderSuggestionItem}
        keyExtractor={(item) => `suggestion-${item.id || item.song_id}`}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false} // Disable scrolling since we're in a modal
      />
    );
  };

  const renderArtistContent = () => {
    if (artistSongs.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <ThemedText style={styles.placeholderText}>No songs found</ThemedText>
        </View>
      );
    }
    return (
      <FlatList
        data={artistSongs}
        renderItem={renderSuggestionItem}
        keyExtractor={(item, index) =>
          `artist-song-${item.id || item.song_id || "unknown"}-${index}`
        }
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      />
    );
  };

  return (
    <>
      <View style={styles.suggestionsSection}>
        <ThemedText style={styles.suggestionsSectionTitle}>
          What to play next
        </ThemedText>
        <View style={styles.pagination}>
          <View style={[styles.dot, activePage === 0 && styles.activeDot]} />
          <View style={[styles.dot, activePage === 1 && styles.activeDot]} />
        </View>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) =>
            setActivePage(Math.round(e.nativeEvent.contentOffset.x / pageWidth))
          }
          scrollEventThrottle={16}
          style={styles.pager}
        >
          <View style={{ width: pageWidth }}>
            <View style={styles.suggestionsContainer}>{renderContent()}</View>
          </View>
          <View style={{ width: pageWidth }}>
            <View style={styles.suggestionsContainer}>
              {renderArtistContent()}
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Song Options Modal */}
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
    </>
  );
};

const styles = StyleSheet.create({
  suggestionsSection: {
    marginTop: 24,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  suggestionsSectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 16,
    color: "#ff7ed2ff",
  },
  suggestionsContainer: {
    backgroundColor: "#0f0f0f",
    borderRadius: 8,
    padding: 16,
    minHeight: 100,
  },
  centerContainer: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 80,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#666",
    marginTop: 8,
  },
  errorText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#ff6b6b",
    textAlign: "center",
  },
  placeholderText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    textAlign: "center",
  },
  suggestionsPlaceholder: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#555",
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: "#00eeFF",
  },
  pager: {
    width: "100%",
  },
});
