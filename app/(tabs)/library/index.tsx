import React, { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

// Components
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import {
  PlaylistResultItem,
  PlaylistItemData,
} from "@/components/library/PlaylistResultItem";

// Utilities and hooks
import { useThemeColor } from "@/hooks/useThemeColor";
import { PlaylistService } from "@/services/playlistService";
import DatabaseService from "@/services/databaseService";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";
import PlaylistOptionsModal from "@/components/modals/PlaylistOptionsModal";

export default function LibraryScreen() {
  // Get the current user from auth context
  const { user } = useAuth();

  // Get playlist update notifications
  const { refreshTrigger } = usePlaylistContext();

  // State
  const [playlists, setPlaylists] = useState<PlaylistItemData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistItemData | null>(null);
  const [isOptionsVisible, setIsOptionsVisible] = useState(false);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const accentColor = useThemeColor({}, "tint");

  // Load playlists when user changes
  const loadPlaylists = useCallback(async () => {
    if (!user?.id) {
      setPlaylists([]);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      console.log("📚 Loading playlists for user:", user.name);

      // Get all user playlists from database
      const userPlaylists = await DatabaseService.getUserPlaylists(user.id);

      // Convert to PlaylistItemData format
      const playlistItems: PlaylistItemData[] = userPlaylists.map(
        (playlist) => ({
          id: playlist.id,
          name: playlist.name,
          songCount: playlist.songCount || playlist.songs?.length || 0,
          isDefault: playlist.isDefault,
        })
      );

      setPlaylists(playlistItems);
      console.log("✅ Successfully loaded playlists:", playlistItems.length);
    } catch (error) {
      console.error("❌ Error loading playlists:", error);
      setError("Failed to load playlists. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);
  useEffect(() => {
    loadPlaylists();
  }, [loadPlaylists, refreshTrigger]); // Add refreshTrigger as dependency

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadPlaylists();
    setIsRefreshing(false);
  }, [loadPlaylists]); // Handle playlist press
  const handlePlaylistPress = useCallback((playlist: PlaylistItemData) => {
    console.log("📋 Selected playlist:", playlist.name);
    router.push({
      pathname: "/library/playlist-detail",
      params: {
        playlistId: playlist.id,
        playlistName: playlist.name,
      },
    });
  }, []);

  // Handle playlist menu press
  const handlePlaylistMenuPress = useCallback((playlist: PlaylistItemData) => {
    console.log("⚙️ Menu pressed for playlist:", playlist.name);
    setSelectedPlaylist(playlist);
    setIsOptionsVisible(true);
  }, []);

  const handleCloseOptions = useCallback(() => {
    setIsOptionsVisible(false);
    setSelectedPlaylist(null);
  }, []);

  const handlePlaylistDeleted = useCallback((playlistId: string) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
  }, []);

  const renderPlaylistItem = ({ item }: { item: PlaylistItemData }) => (
    <PlaylistResultItem
      item={item}
      onPress={handlePlaylistPress}
      onMenuPress={handlePlaylistMenuPress}
    />
  );

  const renderHeader = () => (
    <ThemedText style={styles.sectionTitle}>Your Library</ThemedText>
  );

  const renderEmptyState = () => (
    <ThemedView style={styles.centerContent}>
      <ThemedText style={styles.emptyText}>
        No playlists yet. Start by liking some songs!
      </ThemedText>
    </ThemedView>
  );

  const renderLoadingState = () => (
    <ThemedView style={styles.centerContent}>
      <ActivityIndicator size="large" color={accentColor} />
      <ThemedText style={styles.loadingText}>
        Loading your library...
      </ThemedText>
    </ThemedView>
  );

  const renderErrorState = () => (
    <ThemedView style={styles.centerContent}>
      <ThemedText style={styles.errorText}>{error}</ThemedText>
    </ThemedView>
  );

  if (isLoading) {
    return (
      <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor }]}>
        {renderLoadingState()}
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor }]}>
        {renderErrorState()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor }]}>
      <ThemedView style={styles.content}>
        <FlatList
          data={playlists}
          renderItem={renderPlaylistItem}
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
            playlists.length === 0 ? styles.emptyContainer : undefined
          }
        />
      </ThemedView>
      <PlaylistOptionsModal
        visible={isOptionsVisible}
        playlist={selectedPlaylist}
        onClose={handleCloseOptions}
        onDeleted={handlePlaylistDeleted}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 20,
    color: "#FFFFFF",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    color: "#999",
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
  },
});
