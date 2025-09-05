/**
 * Context menu for SongDetailModal providing song-specific actions
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React, { useCallback } from "react";
import {
  Modal,
  TouchableOpacity,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Song } from "@/types/song";
import { useThemeColor } from "@/hooks/useThemeColor";

// ======================= Types =======================
interface SongDetailContextMenuProps {
  visible: boolean;
  onClose: () => void;
  song: Song | null;
  onAddToPlaylist?: () => void;
  onDesignSettings?: () => void;
  onShare?: () => void;
  onDownload?: () => void;
  onReport?: () => void;
}

interface MenuOption {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  destructive?: boolean;
}

// ======================= Component =======================
export const SongDetailContextMenu: React.FC<SongDetailContextMenuProps> = ({
  visible,
  onClose,
  song,
  onAddToPlaylist,
  onDesignSettings,
  onShare,
  onDownload,
  onReport,
}) => {
  // ======================= Hooks =======================
  const backgroundColor = useThemeColor({}, "background");
  const borderColor = useThemeColor({}, "tabIconDefault");

  // ======================= Handlers =======================
  const handleOptionPress = useCallback(
    (optionId: string, onPress: () => void) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
      // Don't close for add-to-playlist and design-settings as they open their own modals
      if (optionId !== "add-to-playlist" && optionId !== "design-settings") {
        onClose();
      }
    },
    [onClose]
  );

  const handleBackdropPress = useCallback(() => {
    onClose();
  }, [onClose]);

  // ======================= Options =======================
  const options: MenuOption[] = [
    {
      id: "add-to-playlist",
      label: "Add to playlist",
      icon: "add-circle-outline",
      onPress: () => onAddToPlaylist?.(),
    },
    {
      id: "design-settings",
      label: "Design settings",
      icon: "color-palette-outline",
      onPress: () => onDesignSettings?.(),
    },
    {
      id: "share",
      label: "Share",
      icon: "share-outline",
      onPress: () => onShare?.(),
    },
    {
      id: "download",
      label: "Download",
      icon: "download-outline",
      onPress: () => onDownload?.(),
    },
    {
      id: "report",
      label: "Report",
      icon: "flag-outline",
      onPress: () => onReport?.(),
      destructive: true,
    },
  ];

  const renderOption = (option: MenuOption) => (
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

  // ======================= Render =======================
  if (!song) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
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
                    {song.metadata.title}
                  </ThemedText>
                  <ThemedText style={styles.artistName} numberOfLines={1}>
                    {song.metadata.artist}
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
  );
};

// ======================= Styles =======================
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
    shadowRadius: 10,
    elevation: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  songInfo: {
    flex: 1,
    marginRight: 12,
  },
  songTitle: {
    fontSize: 16,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  artistName: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#BBBBBB",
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
    backgroundColor: "#333",
    marginHorizontal: 20,
  },
  optionsContainer: {
    paddingVertical: 12,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  optionText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
    marginLeft: 16,
  },
});
