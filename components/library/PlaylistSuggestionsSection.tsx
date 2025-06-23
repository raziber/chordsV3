import React, { useCallback, useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator, FlatList } from "react-native";
import { PlaylistSong } from "@/services/databaseService";
import { TabResult } from "@/types/search";
import { Song } from "@/types/song";
import { ThemedText } from "@/components/ThemedText";
import { TabResultItem } from "@/components/search/TabResultItem";
import { SongOptionsModal } from "@/components/modals/SongOptionsModal";
import { fetchTabData } from "@/lib/search/fetchTabData";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";
import DatabaseService from "@/services/databaseService";
import { getPlaylistSongSuggestions } from "@/services/playlistSuggestionsService";

interface PlaylistSuggestionsSectionProps {
  songs: PlaylistSong[];
  playlistId?: string;
  onSongDetailOpen?: (song: Song) => void;
}

export const PlaylistSuggestionsSection: React.FC<PlaylistSuggestionsSectionProps> = ({
  songs,
  playlistId,
  onSongDetailOpen,
}) => {
  const [suggestions, setSuggestions] = useState<TabResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());
  const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
  const [selectedSongForOptions, setSelectedSongForOptions] = useState<TabResult | null>(null);

  const { user } = useAuth();
  const { notifyPlaylistUpdate } = usePlaylistContext();

  const loadLikedSongs = useCallback(async () => {
    if (!user?.id) return;
    try {
      const likedIds = await DatabaseService.getLikedSongIds(user.id);
      setLikedSongIds(likedIds);
    } catch (err) {
      console.error("Failed to load liked songs", err);
    }
  }, [user?.id]);

  const handleSongPress = useCallback(async (item: TabResult) => {
    if (!item.tab_url) return;
    setIsLoading(true);
    setError(null);
    try {
      const songData = await fetchTabData(item.tab_url);
      if (songData) {
        onSongDetailOpen?.(songData);
        if (user?.id) {
          try {
            const songId = DatabaseService.generateSongId(item);
            await DatabaseService.addRecentlyPlayed(user.id, {
              songId,
              song_name: item.song_name || "Unknown Song",
              artist_name: item.artist_name || "Unknown Artist",
              tab_url: item.tab_url,
            });
          } catch (err) {
            console.error("Error adding to recently played", err);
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
  }, [user?.id, onSongDetailOpen]);

  const handleAddToLikedSongs = useCallback(async (item: TabResult) => {
    if (!user?.id) {
      setError("Please sign in to add songs to your favorites");
      return;
    }
    try {
      const songId = DatabaseService.generateSongId(item);
      const isLiked = likedSongIds.has(songId);
      if (isLiked) {
        const success = await DatabaseService.removeFromLikedSongs(user.id, songId);
        if (success) {
          setLikedSongIds(prev => { const ns = new Set(prev); ns.delete(songId); return ns; });
          notifyPlaylistUpdate();
        }
      } else {
        const success = await DatabaseService.addToLikedSongs(user.id, item);
        if (success) {
          // nothing
        }
        setLikedSongIds(prev => new Set(prev).add(songId));
        notifyPlaylistUpdate();
      }
    } catch (err) {
      console.error("Failed to update liked songs", err);
      setError("Failed to update favorites. Please try again.");
      setTimeout(() => setError(null), 3000);
    }
  }, [user?.id, likedSongIds, notifyPlaylistUpdate]);

  const handleMenuPress = useCallback((item: TabResult) => {
    setSelectedSongForOptions(item);
    setIsOptionsModalVisible(true);
  }, []);

  const handleCloseOptionsModal = useCallback(() => {
    setIsOptionsModalVisible(false);
    setSelectedSongForOptions(null);
  }, []);

  const handleAddToPlaylist = useCallback((songItem: TabResult) => {
    console.log("Add to playlist", songItem.song_name);
  }, []);
  const handleAddToQueue = useCallback((songItem: TabResult) => {
    console.log("Add to queue", songItem.song_name);
  }, []);
  const handlePlayNext = useCallback((songItem: TabResult) => {
    console.log("Play next", songItem.song_name);
  }, []);
  const handleShare = useCallback((songItem: TabResult) => {
    console.log("Share", songItem.song_name);
  }, []);
  const handleDownload = useCallback((songItem: TabResult) => {
    console.log("Download", songItem.song_name);
  }, []);
  const handleReport = useCallback((songItem: TabResult) => {
    console.log("Report", songItem.song_name);
  }, []);

  useEffect(() => {
    loadLikedSongs();
  }, [loadLikedSongs]);

  const hasFetchedRef = React.useRef(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (hasFetchedRef.current || !songs.length) return;
      hasFetchedRef.current = true;
      setIsLoading(true);
      setError(null);
      try {
        const results = await getPlaylistSongSuggestions(songs, 10, 1, playlistId);
        setSuggestions(results);
      } catch (err) {
        console.error("Error fetching playlist suggestions", err);
        setError("Failed to load suggestions");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSuggestions();
  }, [songs, playlistId]);

  const renderSuggestionItem = ({ item }: { item: TabResult }) => {
    const songId = DatabaseService.generateSongId(item);
    const isLiked = likedSongIds.has(songId);
    return (
      <TabResultItem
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
          <ThemedText style={styles.loadingText}>Finding songs...</ThemedText>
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
          <ThemedText style={styles.placeholderText}>No suggestions available</ThemedText>
        </View>
      );
    }
    return (
      <FlatList
        data={suggestions}
        renderItem={renderSuggestionItem}
        keyExtractor={(item) => `playlist-suggestion-${item.id || item.song_id}`}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      />
    );
  };

  if (!songs.length) {
    return null;
  }

  return (
    <>
      <View style={styles.suggestionsSection}>
        <ThemedText style={styles.suggestionsSectionTitle}>Suggested for this playlist</ThemedText>
        <View style={styles.suggestionsContainer}>{renderContent()}</View>
      </View>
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
    color: "#00eeFF",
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
});

