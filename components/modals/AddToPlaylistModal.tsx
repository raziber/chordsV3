import React, { useCallback, useState } from "react";
import {
  Modal,
  TouchableOpacity,
  View,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TextInput,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";
import { useThemeColor } from "@/hooks/useThemeColor";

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
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const borderColor = useThemeColor({}, "tabIconDefault");

  const [searchQuery, setSearchQuery] = useState("");
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([
    {
      id: "liked",
      name: "Liked Songs",
      songCount: 0,
      isSelected: false,
      type: "liked",
    },
    {
      id: "1",
      name: "Evening+ grilanda + good speakers",
      songCount: 2,
      isSelected: true,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/8B5CF6/FFFFFF?text=EG",
    },
    {
      id: "2",
      name: "טוב טוב",
      songCount: 48,
      isSelected: true,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/10B981/FFFFFF?text=טט",
    },
    {
      id: "3",
      name: "אהבות תל אביב",
      songCount: 4,
      isSelected: false,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/F59E0B/FFFFFF?text=את",
    },
    {
      id: "4",
      name: "להכין לג'אם",
      songCount: 4,
      isSelected: false,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/EF4444/FFFFFF?text=לל",
    },
    {
      id: "5",
      name: "שירים לנין לבד",
      songCount: 1,
      isSelected: false,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/8B5CF6/FFFFFF?text=של",
    },
    {
      id: "6",
      name: "Best of 2022",
      songCount: 5,
      isSelected: false,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/06B6D4/FFFFFF?text=B2",
    },
    {
      id: "7",
      name: "Lullabies",
      songCount: 3,
      isSelected: false,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/F59E0B/FFFFFF?text=L",
    },
    {
      id: "8",
      name: "Italy 2019",
      songCount: 7,
      isSelected: false,
      type: "playlist",
      coverUrl: "https://via.placeholder.com/50x50/EF4444/FFFFFF?text=IT",
    },
  ]);

  const selectedCount = playlists.filter((p) => p.isSelected).length;

  const handleBackPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  }, [onClose]);

  const handleNewPlaylist = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCreateNewPlaylist?.();
  }, [onCreateNewPlaylist]);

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

  const handleDone = useCallback(() => {
    if (!song) return;

    const selectedPlaylistIds = playlists
      .filter((p) => p.isSelected)
      .map((p) => p.id);

    if (selectedPlaylistIds.length > 0) {
      onAddToPlaylists?.(selectedPlaylistIds, song);
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onClose();
  }, [playlists, song, onAddToPlaylists, onClose]);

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

          {/* Playlists List */}
          <FlatList
            data={filteredPlaylists}
            renderItem={renderPlaylistItem}
            keyExtractor={(item) => item.id}
            style={styles.playlistsList}
            contentContainerStyle={styles.playlistsContent}
            showsVerticalScrollIndicator={false}
          />

          {/* Done Button */}
          <View style={styles.doneContainer}>
            <TouchableOpacity
              style={[
                styles.doneButton,
                selectedCount === 0 && styles.doneButtonDisabled,
              ]}
              onPress={handleDone}
              activeOpacity={0.8}
              disabled={selectedCount === 0}
            >
              <ThemedText
                style={[
                  styles.doneButtonText,
                  selectedCount === 0 && styles.doneButtonTextDisabled,
                ]}
              >
                Done
              </ThemedText>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ThemedView>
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
});
