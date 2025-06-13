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

// Components
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { TabResultItem } from "@/components/search/TabResultItem";
import { SongOptionsModal } from "@/components/modals/SongOptionsModal";
import { SongDetailModal } from "@/components/modals/SongDetailModal";

// Utilities and hooks
import { useThemeColor } from "@/hooks/useThemeColor";
import DatabaseService, { type PlaylistSong } from "@/services/databaseService";
import { PlaylistService } from "@/services/playlistService"; // Keep for fallback compatibility
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";
import { TabResult } from "@/types/search";
import { Song } from "@/types/song";
import { fetchTabData } from "@/lib/search/fetchTabData";

export default function PlaylistDetailScreen() {
  // Get route parameters
  const { playlistId, playlistName } = useLocalSearchParams<{
    playlistId: string;
    playlistName: string;
  }>();

  // Get the current user from auth context
  const { user } = useAuth();

  // Get playlist update notifications
  const { refreshTrigger, notifyPlaylistUpdate } = usePlaylistContext();

  // State  // State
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
  useState<TabResult | null>(null);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const accentColor = useThemeColor({}, "tint"); // Convert PlaylistSong to TabResult for compatibility with TabResultItem
  const convertToTabResult = useCallback((song: PlaylistSong): TabResult => {
    return {
      song_id: song.id || "",
      song_name: song.song_name || "",
      artist_name: song.artist_name || "",
      tab_url: song.tab_url || "",
      votes: song.votes || 0,
    };
  }, []);

  // Load playlist songs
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

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadPlaylistSongs();
    setIsRefreshing(false);
  }, [loadPlaylistSongs]);
  // Handle song press (play song)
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
  // Handle add/remove from liked songs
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
        setTimeout(() => setError(null), 1000);
      }
    },
    [user?.id, likedSongIds, notifyPlaylistUpdate]
  );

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

  // Option handlers for the modal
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

  // Handle back button
  const handleBack = useCallback(() => {
    router.back();
  }, []);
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
      <TabResultItem
        item={tabResult}
        onPress={handleSongPress}
        onAddPress={handleAddToLikedSongs}
        onMenuPress={handleMenuPress}
        isLiked={isLiked}
      />
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.titleRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <ThemedText style={styles.playlistTitle} numberOfLines={2}>
            {playlistName}
          </ThemedText>
          <ThemedText style={styles.songCount}>
            {songs.length} {songs.length === 1 ? "song" : "songs"}
          </ThemedText>
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <ThemedView style={styles.centerContent}>
      <Ionicons name="musical-notes-outline" size={64} color="#666" />
      <ThemedText style={styles.emptyText}>This playlist is empty</ThemedText>
      <ThemedText style={styles.emptySubtext}>
        Add some songs to get started!
      </ThemedText>
    </ThemedView>
  );

  const renderLoadingState = () => (
    <ThemedView style={styles.centerContent}>
      <ActivityIndicator size="large" color={accentColor} />
      <ThemedText style={styles.loadingText}>Loading playlist...</ThemedText>
    </ThemedView>
  );

  const renderErrorState = () => (
    <ThemedView style={styles.centerContent}>
      <Ionicons name="alert-circle-outline" size={64} color="#FF4444" />
      <ThemedText style={styles.errorText}>{error}</ThemedText>
    </ThemedView>
  );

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  headerContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  titleContainer: {
    flex: 1,
    paddingTop: 8,
  },
  playlistTitle: {
    fontSize: 28,
    fontFamily: "Inter_18pt-Bold",
    color: "#FFFFFF",
    lineHeight: 34,
    marginBottom: 4,
  },
  songCount: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
    lineHeight: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  emptyText: {
    fontSize: 18,
    textAlign: "center",
    color: "#999",
    fontFamily: "Inter_18pt-SemiBold",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    fontFamily: "Inter_18pt-Regular",
  },
  loadingText: {
    fontSize: 16,
    marginTop: 12,
    color: "#999",
    fontFamily: "Inter_18pt-Regular",
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
    color: "#FF4444",
    fontFamily: "Inter_18pt-Regular",
    marginTop: 16,
  },
});
