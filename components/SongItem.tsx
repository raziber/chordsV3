import React, { useState, useCallback } from "react";
import { TabResultItem } from "@/components/search/TabResultItem";
import { SongDetailModal } from "@/components/modals/SongDetailModal";
import { SongOptionsModal } from "@/components/modals/SongOptionsModal";
import { TabResult } from "@/types/search";
import { Song } from "@/types/song";
import { fetchTabData } from "@/lib/search/fetchTabData";
import DatabaseService from "@/services/databaseService";
import { useAuth } from "@/contexts/AuthContext";

interface SongItemProps {
  item: TabResult;
  isLiked?: boolean;
  onLikedChange?: (item: TabResult, isLiked: boolean) => void;
  onAddToPlaylist?: (song: TabResult) => void;
  onAddToQueue?: (song: TabResult) => void;
  onPlayNext?: (song: TabResult) => void;
  onShare?: (song: TabResult) => void;
  onDownload?: (song: TabResult) => void;
  onReport?: (song: TabResult) => void;
  onError?: (error: string) => void;
}

/**
 * A fully self-contained song item component that handles:
 * - Tab data fetching and parsing
 * - Song detail modal display
 * - Song options modal
 * - Recently played tracking
 * - All user interactions
 *
 * This component can be dropped anywhere in the app without additional setup.
 */
export const SongItem: React.FC<SongItemProps> = ({
  item,
  isLiked = false,
  onLikedChange,
  onAddToPlaylist,
  onAddToQueue,
  onPlayNext,
  onShare,
  onDownload,
  onReport,
  onError,
}) => {
  const { user } = useAuth();

  // Internal state for modals
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handle song press (fetch and show song details)
  const handleSongPress = useCallback(
    async (song: TabResult) => {
      if (!song.tab_url) {
        onError?.(
          "No tab URL available for this result. Cannot fetch details."
        );
        return;
      }

      setIsLoading(true);

      try {
        // Fetch and parse tab data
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
          onError?.("Failed to load the tab. Please try again later.");
        }
      } catch (err) {
        onError?.("An error occurred while loading the tab.");
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id, onError]
  );

  // Handle add/remove from liked songs
  const handleAddPress = useCallback(
    async (item: TabResult) => {
      if (!user?.id) {
        onError?.("Please sign in to add songs to your favorites");
        return;
      }

      try {
        const songId = DatabaseService.generateSongId(item);

        if (isLiked) {
          // Remove from liked songs
          console.log("🗑️ Removing from liked songs:", item.song_name);
          const success = await DatabaseService.removeFromLikedSongs(
            user.id,
            songId
          );
          if (success) {
            console.log("✅ Successfully removed from liked songs");
            onLikedChange?.(item, false);
          }
        } else {
          // Add to liked songs
          console.log("🎵 Adding to liked songs:", item.song_name);
          const success = await DatabaseService.addToLikedSongs(user.id, item);
          if (success) {
            console.log("✅ Successfully added to liked songs");
            onLikedChange?.(item, true);
          } else {
            console.log("ℹ️ Song was already in liked songs");
            onLikedChange?.(item, true);
          }
        }
      } catch (error: any) {
        console.error("❌ Failed to update liked songs:", error);
        onError?.("Failed to update favorites. Please try again.");
      }
    },
    [user?.id, isLiked, onLikedChange, onError]
  );

  // Handle menu press
  const handleMenuPress = useCallback((item: TabResult) => {
    setIsOptionsModalVisible(true);
  }, []);

  // Handle closing modals
  const handleCloseDetailModal = useCallback(() => {
    setIsDetailModalVisible(false);
    setSelectedSong(null);
  }, []);

  const handleCloseOptionsModal = useCallback(() => {
    setIsOptionsModalVisible(false);
  }, []);

  // Option handlers for the modal
  const handleAddToPlaylist = useCallback(
    (song: TabResult) => {
      onAddToPlaylist?.(song);
      handleCloseOptionsModal();
    },
    [onAddToPlaylist]
  );

  const handleAddToQueue = useCallback(
    (song: TabResult) => {
      onAddToQueue?.(song);
      handleCloseOptionsModal();
    },
    [onAddToQueue]
  );

  const handlePlayNext = useCallback(
    (song: TabResult) => {
      onPlayNext?.(song);
      handleCloseOptionsModal();
    },
    [onPlayNext]
  );

  const handleShare = useCallback(
    (song: TabResult) => {
      onShare?.(song);
      handleCloseOptionsModal();
    },
    [onShare]
  );

  const handleDownload = useCallback(
    (song: TabResult) => {
      onDownload?.(song);
      handleCloseOptionsModal();
    },
    [onDownload]
  );

  const handleReport = useCallback(
    (song: TabResult) => {
      onReport?.(song);
      handleCloseOptionsModal();
    },
    [onReport]
  );

  return (
    <>
      <TabResultItem
        item={item}
        onPress={handleSongPress}
        onAddPress={handleAddPress}
        onMenuPress={handleMenuPress}
        isLiked={isLiked}
      />

      {/* Song Detail Modal */}
      {selectedSong && (
        <SongDetailModal
          isVisible={isDetailModalVisible}
          song={selectedSong}
          onClose={handleCloseDetailModal}
        />
      )}

      {/* Song Options Modal */}
      <SongOptionsModal
        visible={isOptionsModalVisible}
        song={item}
        onClose={handleCloseOptionsModal}
        onAddToPlaylist={handleAddToPlaylist}
        onAddToQueue={handleAddToQueue}
        onPlayNext={handlePlayNext}
        onShare={handleShare}
        onDownload={handleDownload}
        onReport={handleReport}
      />
    </>
  );
};
