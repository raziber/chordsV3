/**
 * Playlist detail screen displaying songs in a specific playlist
 * Handles playlist viewing, song interaction, and playlist management
 * Author: Razi Berg
 */
import React, { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// ======================= Components =======================
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { SongListItem } from "@/components/SongListItem";
import { SongOptionsModal } from "@/components/modals/SongOptionsModal";
import { SongDetailModal } from "@/components/modals/SongDetailModal";
import { PlaylistSuggestionsSection } from "@/components/library/PlaylistSuggestionsSection";

// ======================= Hooks & Services =======================
import { useThemeColor } from "@/hooks/useThemeColor";
import DatabaseService, { type PlaylistSong } from "@/services/databaseService";
import { PlaylistService } from "@/services/playlistService"; // Keep for fallback compatibility
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";

// ======================= Types =======================
import { TabResult } from "@/types/search";
import { Song } from "@/types/song";

// ======================= Utils =======================
import { fetchTabData } from "@/lib/search/fetchTabData";

// ======================= Constants =======================
import {
  ERROR_DISPLAY_TIMEOUT,
  BACK_BUTTON_SIZE,
  BACK_BUTTON_ICON_SIZE,
  ICON_SIZE_LARGE,
  HEADER_PADDING,
  HEADER_PADDING_BOTTOM,
  BACK_BUTTON_MARGIN_RIGHT,
  TITLE_CONTAINER_PADDING_TOP,
  CENTER_CONTENT_HORIZONTAL_PADDING,
  CENTER_CONTENT_TOP_PADDING,
  PLAYLIST_TITLE_FONT_SIZE,
  PLAYLIST_TITLE_LINE_HEIGHT,
  PLAYLIST_TITLE_MARGIN_BOTTOM,
  SONG_COUNT_FONT_SIZE,
  SONG_COUNT_LINE_HEIGHT,
  EMPTY_TEXT_FONT_SIZE,
  EMPTY_TEXT_MARGIN_TOP,
  EMPTY_TEXT_MARGIN_BOTTOM,
  EMPTY_SUBTEXT_FONT_SIZE,
  LOADING_TEXT_FONT_SIZE,
  LOADING_TEXT_MARGIN_TOP,
  ERROR_TEXT_FONT_SIZE,
  ERROR_TEXT_MARGIN_TOP,
  TOUCH_OPACITY,
  TITLE_MAX_LINES,
  COLORS,
} from "@/constants/playlistDetailConstants";

export default function PlaylistDetailScreen() {
  // ======================= Route Parameters =======================
  const { playlistId, playlistName } = useLocalSearchParams<{
    playlistId: string;
    playlistName: string;
  }>();

  // ======================= Context Hooks =======================
  const { user } = useAuth();
  const { refreshTrigger, notifyPlaylistUpdate } = usePlaylistContext();

  // ======================= State =======================
  const [songs, setSongs] = useState<PlaylistSong[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());

  // Song detail modal state
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);

  // Song options modal state
  const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
  const [selectedSongForOptions, setSelectedSongForOptions] =
    useState<TabResult | null>(null);
  // ======================= Theme Colors =======================
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const accentColor = useThemeColor({}, "tint");

  // ======================= Helper Functions =======================
  /**
   * Converts PlaylistSong to TabResult for compatibility with SongListItem
   */
  const convertToTabResult = useCallback((song: PlaylistSong): TabResult => {
    return {
      song_id: song.id || "",
      song_name: song.song_name || "",
      artist_name: song.artist_name || "",
      tab_url: song.tab_url || "",
      album_cover: song.album_cover,
      artist_cover: song.artist_cover,
      votes: song.votes || 0,
      preview: song.preview,
    };
  }, []);

  // ======================= Data Loading =======================
  /**
   * Loads playlist songs from database and updates local state
   */
  const loadPlaylistSongs = useCallback(async () => {
    if (!user?.id || !playlistId) {
      setSongs([]);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      console.log("📋 Loading playlist songs for:", playlistName);

      let playlistSongs: PlaylistSong[] = [];

      if (playlistId === "liked-songs") {
        // Use DatabaseService for better performance
        playlistSongs = await DatabaseService.getLikedSongs(user.id);
      } else {
        // Use DatabaseService for custom playlists
        playlistSongs = await DatabaseService.getPlaylistSongs(
          user.id,
          playlistId
        );
      }

      setSongs(playlistSongs);
      console.log(
        "✅ Successfully loaded playlist songs:",
        playlistSongs.length
      );

      // Also load liked songs IDs for heart indicator
      const likedIds = await DatabaseService.getLikedSongIds(user.id);
      setLikedSongIds(likedIds);
    } catch (error) {
      console.error("❌ Error loading playlist songs:", error);
      setError("Failed to load playlist. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, playlistId, playlistName]);
  useEffect(() => {
    loadPlaylistSongs();
  }, [loadPlaylistSongs, refreshTrigger]);

  /**
   * Handles pull-to-refresh functionality
   */
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadPlaylistSongs();
    setIsRefreshing(false);
  }, [loadPlaylistSongs]);

  // ======================= Song Interaction Handlers =======================
  /**
   * Handles song press to open song detail modal
   */
  const handleSongPress = useCallback(
    async (song: TabResult) => {
      if (!song.tab_url) {
        setError("No tab URL available for this result. Cannot fetch details.");
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Call the new function to fetch and parse tab data
        const songData = await fetchTabData(song.tab_url);

        if (songData) {
          setSelectedSong(songData);
          setIsDetailModalVisible(true);

          // Add to recently played for logged-in users
          if (user?.id) {
            try {
              const songId = DatabaseService.generateSongId(song);
              await DatabaseService.addRecentlyPlayed(user.id, {
                songId,
                song_name: song.song_name || "Unknown Song",
                artist_name: song.artist_name || "Unknown Artist",
                tab_url: song.tab_url,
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
        setIsLoading(false);
      }
    },
    [user?.id]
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
        const songId = DatabaseService.generateSongId(item);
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
        setTimeout(() => setError(null), ERROR_DISPLAY_TIMEOUT);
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

  const handleAddToPlaylist = useCallback((song: TabResult) => {
    console.log("🎵 Add to playlist:", song.song_name);
  }, []);

  const handleAddToQueue = useCallback((song: TabResult) => {
    console.log("⏭️ Add to queue:", song.song_name);
  }, []);

  const handlePlayNext = useCallback((song: TabResult) => {
    console.log("▶️ Play next:", song.song_name);
  }, []);

  const handleShare = useCallback((song: TabResult) => {
    console.log("📤 Share:", song.song_name);
  }, []);

  const handleDownload = useCallback((song: TabResult) => {
    console.log("💾 Download:", song.song_name);
  }, []);

  const handleReport = useCallback((song: TabResult) => {
    console.log("🚨 Report:", song.song_name);
  }, []);

  // ======================= Navigation Handlers =======================
  /**
   * Handles back navigation
   */
  const handleBack = useCallback(() => {
    router.back();
  }, []);
  // ======================= Render Functions =======================
  /**
   * Renders individual song item in the playlist
   */
  const renderSongItem = ({ item }: { item: PlaylistSong }) => {
    // Add safety checks for the item
    if (!item || !item.id) {
      console.warn("Invalid playlist song item:", item);
      return null;
    }

    const tabResult = convertToTabResult(item);
    const songId = item.id;
    const isLiked = likedSongIds.has(songId);

    return (
      <SongListItem
        item={tabResult}
        onPress={handleSongPress}
        onAddPress={handleAddToLikedSongs}
        onMenuPress={handleMenuPress}
        isLiked={isLiked}
      />
    );
  };

  /**
   * Renders the playlist header with title and song count
   */
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.titleRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={TOUCH_OPACITY}
        >
          <Ionicons
            name="chevron-back"
            size={BACK_BUTTON_ICON_SIZE}
            color={COLORS.WHITE}
          />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <ThemedText
            style={styles.playlistTitle}
            numberOfLines={TITLE_MAX_LINES}
          >
            {playlistName}
          </ThemedText>
          <ThemedText style={styles.songCount}>
            {songs.length} {songs.length === 1 ? "song" : "songs"}
          </ThemedText>
        </View>
      </View>
    </View>
  );

  /**
   * Renders empty state when playlist has no songs
   */
  const renderEmptyState = () => (
    <ThemedView style={styles.centerContent}>
      <Ionicons
        name="musical-notes-outline"
        size={ICON_SIZE_LARGE}
        color={COLORS.GRAY_MEDIUM}
      />
      <ThemedText style={styles.emptyText}>This playlist is empty</ThemedText>
      <ThemedText style={styles.emptySubtext}>
        Add some songs to get started!
      </ThemedText>
    </ThemedView>
  );

  /**
   * Renders loading state with spinner
   */
  const renderLoadingState = () => (
    <ThemedView style={styles.centerContent}>
      <ActivityIndicator size="large" color={accentColor} />
      <ThemedText style={styles.loadingText}>Loading playlist...</ThemedText>
    </ThemedView>
  );

  /**
   * Renders error state with error message
   */
  const renderErrorState = () => (
    <ThemedView style={styles.centerContent}>
      <Ionicons
        name="alert-circle-outline"
        size={ICON_SIZE_LARGE}
        color={COLORS.ERROR}
      />
      <ThemedText style={styles.errorText}>{error}</ThemedText>
    </ThemedView>
  );

  // ======================= Main Render =======================
  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        {renderHeader()}
        {renderLoadingState()}
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        {renderHeader()}
        {renderErrorState()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ThemedView style={styles.content}>
        <FlatList
          data={songs}
          renderItem={renderSongItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          ListFooterComponent={
            <PlaylistSuggestionsSection
              songs={songs}
              playlistId={playlistId}
              onSongDetailOpen={(song) => {
                setSelectedSong(song);
                setIsDetailModalVisible(true);
              }}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={accentColor}
              colors={[accentColor]}
            />
          }
          showsVerticalScrollIndicator={true}
          contentContainerStyle={
            songs.length === 0 ? styles.emptyContainer : undefined
          }
        />
      </ThemedView>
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
      {/* Song Detail Modal */}
      {selectedSong && (
        <SongDetailModal
          isVisible={isDetailModalVisible}
          song={selectedSong}
          onClose={() => setIsDetailModalVisible(false)}
        />
      )}
    </SafeAreaView>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    marginHorizontal: 16,
  },
  // Header styles
  headerContainer: {
    padding: HEADER_PADDING,
    paddingBottom: HEADER_PADDING_BOTTOM,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  backButton: {
    width: BACK_BUTTON_SIZE,
    height: BACK_BUTTON_SIZE,
    justifyContent: "center",
    alignItems: "center",
    marginRight: BACK_BUTTON_MARGIN_RIGHT,
  },
  titleContainer: {
    flex: 1,
    paddingTop: TITLE_CONTAINER_PADDING_TOP,
  },
  playlistTitle: {
    fontSize: PLAYLIST_TITLE_FONT_SIZE,
    fontFamily: "Inter_18pt-Bold",
    color: COLORS.WHITE,
    lineHeight: PLAYLIST_TITLE_LINE_HEIGHT,
    marginBottom: PLAYLIST_TITLE_MARGIN_BOTTOM,
  },
  songCount: {
    fontSize: SONG_COUNT_FONT_SIZE,
    fontFamily: "Inter_18pt-Regular",
    color: COLORS.GRAY_LIGHT,
    lineHeight: SONG_COUNT_LINE_HEIGHT,
  },

  // State styles
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: CENTER_CONTENT_HORIZONTAL_PADDING,
    paddingTop: CENTER_CONTENT_TOP_PADDING,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  // Text styles
  emptyText: {
    fontSize: EMPTY_TEXT_FONT_SIZE,
    textAlign: "center",
    color: COLORS.GRAY_LIGHT,
    fontFamily: "Inter_18pt-SemiBold",
    marginTop: EMPTY_TEXT_MARGIN_TOP,
    marginBottom: EMPTY_TEXT_MARGIN_BOTTOM,
  },
  emptySubtext: {
    fontSize: EMPTY_SUBTEXT_FONT_SIZE,
    textAlign: "center",
    color: COLORS.GRAY_MEDIUM,
    fontFamily: "Inter_18pt-Regular",
  },
  loadingText: {
    fontSize: LOADING_TEXT_FONT_SIZE,
    marginTop: LOADING_TEXT_MARGIN_TOP,
    color: COLORS.GRAY_LIGHT,
    fontFamily: "Inter_18pt-Regular",
  },
  errorText: {
    fontSize: ERROR_TEXT_FONT_SIZE,
    textAlign: "center",
    color: COLORS.ERROR,
    fontFamily: "Inter_18pt-Regular",
    marginTop: ERROR_TEXT_MARGIN_TOP,
  },
});
