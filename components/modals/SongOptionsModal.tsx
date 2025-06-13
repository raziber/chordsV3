import React, { useCallback, useState } from "react";
import {
  Modal,
  TouchableOpacity,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";
import { useThemeColor } from "@/hooks/useThemeColor";
import { AddToPlaylistModal } from "./AddToPlaylistModal";

interface SongOption {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  destructive?: boolean;
}

interface SongOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  song: TabResult | null;
  onAddToPlaylist?: (song: TabResult) => void;
  onAddToQueue?: (song: TabResult) => void;
  onPlayNext?: (song: TabResult) => void;
  onReport?: (song: TabResult) => void;
  onShare?: (song: TabResult) => void;
  onDownload?: (song: TabResult) => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export const SongOptionsModal: React.FC<SongOptionsModalProps> = ({
  visible,
  onClose,
  song,
  onAddToPlaylist,
  onAddToQueue,
  onPlayNext,
  onReport,
  onShare,
  onDownload,
}) => {
  const backgroundColor = useThemeColor({}, "background");
  const borderColor = useThemeColor({}, "tabIconDefault");

  const [isAddToPlaylistModalVisible, setIsAddToPlaylistModalVisible] =
    useState(false);

  const handleOptionPress = useCallback(
    (optionId: string, onPress: () => void) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
      if (optionId !== "add-to-playlist") {
        onClose();
      }
    },
    [onClose]
  );
  const handleBackdropPress = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleOpenAddToPlaylist = useCallback(() => {
    setIsAddToPlaylistModalVisible(true);
  }, []);

  const handleCloseAddToPlaylist = useCallback(() => {
    setIsAddToPlaylistModalVisible(false);
    onClose(); // Also close the options modal
  }, [onClose]);

  const handleAddToPlaylists = useCallback(
    (playlistIds: string[], song: TabResult) => {
      // Call the original onAddToPlaylist callback if provided
      onAddToPlaylist?.(song);
      setIsAddToPlaylistModalVisible(false);
      onClose();
    },
    [onAddToPlaylist, onClose]
  );

  if (!song) return null;
  const options: SongOption[] = [
    {
      id: "add-to-playlist",
      label: "Add to playlist",
      icon: "add-circle-outline",
      onPress: handleOpenAddToPlaylist,
    },
    {
      id: "add-to-queue",
      label: "Add to queue",
      icon: "list-outline",
      onPress: () => onAddToQueue?.(song),
    },
    {
      id: "play-next",
      label: "Play next",
      icon: "play-skip-forward-outline",
      onPress: () => onPlayNext?.(song),
    },
    {
      id: "share",
      label: "Share",
      icon: "share-outline",
      onPress: () => onShare?.(song),
    },
    {
      id: "download",
      label: "Download",
      icon: "download-outline",
      onPress: () => onDownload?.(song),
    },
    {
      id: "report",
      label: "Report",
      icon: "flag-outline",
      onPress: () => onReport?.(song),
      destructive: true,
    },
  ];

  const renderOption = (option: SongOption) => (
    <TouchableOpacity
      key={option.id}
      style={styles.optionItem}
      onPress={() => handleOptionPress(option.id, option.onPress)}
      activeOpacity={0.7}
    >
      <Ionicons
        name={option.icon}
        size={24}
        color={option.destructive ? "#FF4444" : "#FFFFFF"}
      />
      <ThemedText
        style={[styles.optionText, option.destructive && { color: "#FF4444" }]}
      >
        {option.label}
      </ThemedText>
    </TouchableOpacity>
  );
  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <ThemedView
                style={[
                  styles.container,
                  {
                    backgroundColor: backgroundColor,
                    borderColor: borderColor,
                  },
                ]}
              >
                {/* Header with song info */}
                <View style={styles.header}>
                  <View style={styles.songInfo}>
                    <ThemedText style={styles.songTitle} numberOfLines={2}>
                      {song.song_name}
                    </ThemedText>
                    <ThemedText style={styles.artistName} numberOfLines={1}>
                      {song.artist_name}
                    </ThemedText>
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={onClose}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close" size={24} color="#999" />
                  </TouchableOpacity>
                </View>
                {/* Separator */}
                <View
                  style={[styles.separator, { backgroundColor: borderColor }]}
                />
                {/* Options */}
                <View style={styles.optionsContainer}>
                  {options.map(renderOption)}
                </View>
              </ThemedView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Add to Playlist Modal */}
      <AddToPlaylistModal
        visible={isAddToPlaylistModalVisible}
        onClose={handleCloseAddToPlaylist}
        song={song}
        onAddToPlaylists={handleAddToPlaylists}
      />
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "85%",
    maxWidth: 320,
    maxHeight: SCREEN_HEIGHT * 0.8,
    borderRadius: 10,
    backgroundColor: "#1E1E1E",
    padding: 0,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 20,
    paddingBottom: 16,
  },
  songInfo: {
    flex: 1,
    marginRight: 12,
  },
  songTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
    marginBottom: 4,
    lineHeight: 24,
  },
  artistName: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
    lineHeight: 18,
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
  },
  separator: {
    height: 1,
    marginHorizontal: 20,
  },
  optionsContainer: {
    padding: 8,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  optionText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
    marginLeft: 16,
    lineHeight: 20,
  },
});
