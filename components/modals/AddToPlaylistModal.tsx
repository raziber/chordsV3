import React, { useCallback, useState, useEffect } from "react";
import {
  Modal,
  TouchableOpacity,
  View,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TextInput,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";
import DatabaseService, { Playlist } from "@/services/databaseService";
import { CreatePlaylistModal } from "./CreatePlaylistModal";

interface PlaylistItem {
  id: string;
  name: string;
  songCount: number;
  isSelected: boolean;
  coverUrl?: string;
  type: "liked" | "playlist";
}

interface AddToPlaylistModalProps {
  visible: boolean;
  onClose: () => void;
  song: TabResult | null;
  onCreateNewPlaylist?: () => void;
  onAddToPlaylists?: (playlistIds: string[], song: TabResult) => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  visible,
  onClose,
  song,
  onCreateNewPlaylist,
  onAddToPlaylists,
}) => {
  const { user } = useAuth();
  const { notifyPlaylistUpdate } = usePlaylistContext();
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const borderColor = useThemeColor({}, "tabIconDefault");

  const [searchQuery, setSearchQuery] = useState("");
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);

  const selectedCount = playlists.filter((p) => p.isSelected).length;

  // Load playlists from database when modal becomes visible
  useEffect(() => {
    if (visible && user?.id) {
      loadPlaylistsFromDatabase();
    }
  }, [visible, user?.id]);

  const loadPlaylistsFromDatabase = async () => {
    if (!user?.id) return;

    setIsLoading(true);
    setError(null);

    try {
      const userPlaylists = await DatabaseService.getUserPlaylists(user.id);

      const playlistItems: PlaylistItem[] = userPlaylists.map((playlist) => ({
        id: playlist.id,
        name: playlist.name,
        songCount: playlist.songCount || 0,
        isSelected: false,
        type: playlist.id === "liked-songs" ? "liked" : "playlist",
      }));

      setPlaylists(playlistItems);
    } catch (error) {
      console.error("❌ Error loading playlists:", error);
      setError("Failed to load playlists. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  }, [onClose]);
  const handleNewPlaylist = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsCreateModalVisible(true);
  }, []);

  const handleCloseCreateModal = useCallback(() => {
    setIsCreateModalVisible(false);
  }, []);

  const handlePlaylistCreated = useCallback(
    (playlistId: string, playlistName: string) => {
      console.log("🎵 New playlist created:", playlistName, playlistId);

      // Refresh the playlists list to include the new playlist
      loadPlaylistsFromDatabase();

      // Notify other components that playlists have been updated
      notifyPlaylistUpdate();

      // Close the create modal
      setIsCreateModalVisible(false);

      // Optionally call the original callback
      onCreateNewPlaylist?.();
    },
    [loadPlaylistsFromDatabase, notifyPlaylistUpdate, onCreateNewPlaylist]
  );

  const handleClearAll = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlaylists((prev) =>
      prev.map((playlist) => ({ ...playlist, isSelected: false }))
    );
  }, []);

  const handlePlaylistToggle = useCallback((playlistId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, isSelected: !playlist.isSelected }
          : playlist
      )
    );
  }, []);
  const handleDone = useCallback(async () => {
    if (!song || !user?.id) return;

    const selectedPlaylistIds = playlists
      .filter((p) => p.isSelected)
      .map((p) => p.id);

    if (selectedPlaylistIds.length === 0) {
      onClose();
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Add song to each selected playlist
      const addPromises = selectedPlaylistIds.map(async (playlistId) => {
        try {
          await DatabaseService.addSongToPlaylist(user.id, playlistId, song);
          return { playlistId, success: true };
        } catch (error) {
          console.error(`❌ Error adding to playlist ${playlistId}:`, error);
          return { playlistId, success: false };
        }
      });

      const results = await Promise.all(addPromises);
      const successCount = results.filter((r) => r.success).length;
      const failCount = results.length - successCount;

      if (successCount > 0) {
        console.log(
          `✅ Successfully added song to ${successCount} playlist(s)`
        );

        // Call the original callback for compatibility
        onAddToPlaylists?.(selectedPlaylistIds, song);

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      if (failCount > 0) {
        setError(
          `Added to ${successCount} playlists, but ${failCount} failed.`
        );
        setTimeout(() => setError(null), 3000);
      }
    } catch (error) {
      console.error("❌ Error in handleDone:", error);
      setError("Something went wrong. Please try again.");
      setTimeout(() => setError(null), 3000);
    } finally {
      setIsLoading(false);
      onClose();
    }
  }, [playlists, song, user?.id, onAddToPlaylists, onClose]);

  const filteredPlaylists = playlists.filter((playlist) =>
    playlist.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderPlaylistItem = ({ item }: { item: PlaylistItem }) => (
    <TouchableOpacity
      style={styles.playlistItem}
      onPress={() => handlePlaylistToggle(item.id)}
      activeOpacity={0.7}
    >
      {/* Playlist Icon/Cover */}
      <View style={styles.playlistIcon}>
        {item.type === "liked" ? (
          <View style={styles.likedIcon}>
            <Ionicons name="heart" size={24} color="#FFFFFF" />
          </View>
        ) : (
          <View style={styles.playlistCover}>
            <ThemedText style={styles.playlistCoverText}>
              {item.name.charAt(0).toUpperCase()}
            </ThemedText>
          </View>
        )}
      </View>

      {/* Playlist Info */}
      <View style={styles.playlistInfo}>
        <ThemedText style={styles.playlistName} numberOfLines={1}>
          {item.name}
        </ThemedText>
        <ThemedText style={styles.playlistCount}>
          {item.songCount} {item.songCount === 1 ? "song" : "songs"}
        </ThemedText>
      </View>

      {/* Checkbox */}
      <View style={styles.checkbox}>
        {item.isSelected ? (
          <View style={styles.checkedBox}>
            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
          </View>
        ) : (
          <View style={styles.uncheckedBox} />
        )}
      </View>
    </TouchableOpacity>
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBackPress}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color={textColor} />
            </TouchableOpacity>

            <ThemedText style={styles.headerTitle}>Add to playlist</ThemedText>

            <View style={styles.headerSpacer} />
          </View>
          {/* New Playlist Button */}
          <View style={styles.newPlaylistContainer}>
            <TouchableOpacity
              style={styles.newPlaylistButton}
              onPress={handleNewPlaylist}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.newPlaylistText}>
                New playlist
              </ThemedText>
            </TouchableOpacity>
          </View>
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={[styles.searchBar, { borderColor }]}>
              <Ionicons name="search" size={20} color="#999" />
              <TextInput
                style={[styles.searchInput, { color: textColor }]}
                placeholder="Find playlist"
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
          {/* Saved in Header */}
          <View style={styles.savedInHeader}>
            <ThemedText style={styles.savedInTitle}>Saved in</ThemedText>
            {selectedCount > 0 && (
              <TouchableOpacity onPress={handleClearAll} activeOpacity={0.7}>
                <ThemedText style={styles.clearAllText}>Clear all</ThemedText>
              </TouchableOpacity>
            )}
          </View>
          {/* Sort Options */}
          <View style={styles.sortContainer}>
            <TouchableOpacity style={styles.sortButton} activeOpacity={0.7}>
              <Ionicons name="menu" size={20} color={textColor} />
              <ThemedText style={styles.sortText}>Most relevant</ThemedText>
            </TouchableOpacity>
          </View>
          {/* Error Message */}
          {error && (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorText}>{error}</ThemedText>
            </View>
          )}
          {/* Playlists List */}
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={textColor} />
              <ThemedText style={styles.loadingText}>
                Loading playlists...
              </ThemedText>
            </View>
          ) : (
            <FlatList
              data={filteredPlaylists}
              renderItem={renderPlaylistItem}
              keyExtractor={(item) => item.id}
              style={styles.playlistsList}
              contentContainerStyle={styles.playlistsContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <ThemedText style={styles.emptyText}>
                    {searchQuery ? "No playlists found" : "No playlists yet"}
                  </ThemedText>
                </View>
              }
            />
          )}
          {/* Done Button */}
          <View style={styles.doneContainer}>
            <TouchableOpacity
              style={[
                styles.doneButton,
                (selectedCount === 0 || isLoading) && styles.doneButtonDisabled,
              ]}
              onPress={handleDone}
              activeOpacity={0.8}
              disabled={selectedCount === 0 || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <ThemedText
                  style={[
                    styles.doneButtonText,
                    selectedCount === 0 && styles.doneButtonTextDisabled,
                  ]}
                >
                  Done
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ThemedView>

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        visible={isCreateModalVisible}
        onClose={handleCloseCreateModal}
        onPlaylistCreated={handlePlaylistCreated}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1A1A1A",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-SemiBold",
    flex: 1,
    textAlign: "center",
    color: "#FFFFFF",
  },
  headerSpacer: {
    width: 40,
  },
  newPlaylistContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: "center",
  },
  newPlaylistButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 200,
    alignItems: "center",
  },
  newPlaylistText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#000000",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#333",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
  },
  savedInHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  savedInTitle: {
    fontSize: 16,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
  },
  clearAllText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#1DB954",
  },
  sortContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sortText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
  },
  playlistsList: {
    flex: 1,
  },
  playlistsContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  playlistItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  playlistIcon: {
    width: 50,
    height: 50,
    borderRadius: 4,
    overflow: "hidden",
  },
  likedIcon: {
    width: "100%",
    height: "100%",
    backgroundColor: "#8B5CF6",
    justifyContent: "center",
    alignItems: "center",
  },
  playlistCover: {
    width: "100%",
    height: "100%",
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
  },
  playlistCoverText: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    color: "#FFFFFF",
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  playlistCount: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
  },
  checkbox: {
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  checkedBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#1DB954",
    justifyContent: "center",
    alignItems: "center",
  },
  uncheckedBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#666",
    backgroundColor: "transparent",
  },
  doneContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: "#1A1A1A",
  },
  doneButton: {
    backgroundColor: "#1DB954",
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: "center",
  },
  doneButtonDisabled: {
    backgroundColor: "#333",
  },
  doneButtonText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
  },
  doneButtonTextDisabled: {
    color: "#666",
  },
  errorContainer: {
    backgroundColor: "#FF4444",
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
    marginTop: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
    textAlign: "center",
  },
});
