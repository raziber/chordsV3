/**
 * Simplified Playlist Detail Screen using SongItem
 *
 * This shows how much simpler the playlist detail page becomes
 * when using the SongItem component instead of managing all
 * the complex logic manually.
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

// Components
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { SongItem } from "@/components/SongItem";

// Utilities and hooks
import { useThemeColor } from "@/hooks/useThemeColor";
import DatabaseService, { type PlaylistSong } from "@/services/databaseService";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";
import { TabResult } from "@/types/search";

export default function SimplifiedPlaylistDetailScreen() {
  // Get route parameters
  const { playlistId, playlistName } = useLocalSearchParams<{
    playlistId: string;
    playlistName: string;
  }>();

  // Get the current user from auth context
  const { user } = useAuth();

  // Get playlist update notifications
  const { refreshTrigger, notifyPlaylistUpdate } = usePlaylistContext();

  // Simplified state - no modal management needed!
  const [songs, setSongs] = useState<PlaylistSong[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const accentColor = useThemeColor({}, "tint");

  // Convert PlaylistSong to TabResult for compatibility with SongItem
  const convertToTabResult = useCallback((song: PlaylistSong): TabResult => {
    return {
      song_id: song.id || "",
      song_name: song.song_name || "",
      artist_name: song.artist_name || "",
      tab_url: song.tab_url || "",
      votes: song.votes || 0,
      preview: song.preview,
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
        playlistSongs = await DatabaseService.getLikedSongs(user.id);
      } else {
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

  // Simple liked change handler
  const handleLikedChange = useCallback(
    (song: TabResult, isLiked: boolean) => {
      const songId = DatabaseService.generateSongId(song);

      if (isLiked) {
        setLikedSongIds((prev) => new Set(prev).add(songId));
      } else {
        setLikedSongIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(songId);
          return newSet;
        });
      }

      notifyPlaylistUpdate();
    },
    [notifyPlaylistUpdate]
  );

  // Simple error handler
  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage);
    setTimeout(() => setError(null), 3000);
  }, []);

  // Handle back button
  const handleBack = useCallback(() => {
    router.back();
  }, []);

  const renderSongItem = ({ item }: { item: PlaylistSong }) => {
    if (!item || !item.id) {
      console.warn("Invalid playlist song item:", item);
      return null;
    }

    const tabResult = convertToTabResult(item);
    const songId = item.id;
    const isLiked = likedSongIds.has(songId);

    // This is SO much simpler than the original implementation!
    return (
      <SongItem
        item={tabResult}
        isLiked={isLiked}
        onLikedChange={handleLikedChange}
        onError={handleError}
        onAddToPlaylist={(song) => {
          console.log("🎵 Add to playlist:", song.song_name);
          // TODO: Implement add to playlist functionality
        }}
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

      {/* No modals needed - SongItem handles everything! */}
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

/*
COMPARISON:
- Original playlist-detail.tsx: 480+ lines with complex modal management
- This simplified version: ~300 lines with no modal management needed
- All the complex logic is now handled inside SongItem component
- Much easier to understand and maintain
- SongItem can be reused anywhere in the app with the same functionality
*/
