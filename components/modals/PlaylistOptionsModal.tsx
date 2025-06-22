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
import { useThemeColor } from "@/hooks/useThemeColor";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaylistContext } from "@/contexts/PlaylistContext";
import DatabaseService from "@/services/databaseService";
import { PlaylistItemData } from "@/components/library/PlaylistResultItem";

interface PlaylistOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  playlist: PlaylistItemData | null;
  onDeleted?: (playlistId: string) => void;
}

export const PlaylistOptionsModal: React.FC<PlaylistOptionsModalProps> = ({
  visible,
  onClose,
  playlist,
  onDeleted,
}) => {
  const { user } = useAuth();
  const { notifyPlaylistUpdate } = usePlaylistContext();
  const backgroundColor = useThemeColor({}, "background");
  const borderColor = useThemeColor({}, "tabIconDefault");

  const handleBackdropPress = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleDelete = useCallback(async () => {
    if (!playlist || !user?.id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const success = await DatabaseService.deletePlaylist(user.id, playlist.id);
      if (success) {
        onDeleted?.(playlist.id);
        notifyPlaylistUpdate();
      }
    } catch (error) {
      console.error("❌ Error deleting playlist:", error);
    } finally {
      onClose();
    }
  }, [playlist, user?.id, onDeleted, onClose, notifyPlaylistUpdate]);

  if (!visible || !playlist) return null;

  const allowDelete = !(playlist.isDefault && playlist.id === "liked-songs");

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
              <View style={styles.header}>
                <ThemedText style={styles.playlistName} numberOfLines={2}>
                  {playlist.name}
                </ThemedText>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={24} color="#999" />
                </TouchableOpacity>
              </View>
              <View style={[styles.separator, { backgroundColor: borderColor }]} />
              <View style={styles.optionsContainer}>
                {allowDelete && (
                  <TouchableOpacity
                    style={styles.optionItem}
                    onPress={handleDelete}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash-outline" size={24} color="#FF4444" />
                    <ThemedText style={[styles.optionText, { color: "#FF4444" }]}>Delete playlist</ThemedText>
                  </TouchableOpacity>
                )}
                {!allowDelete && (
                  <View style={styles.optionItemDisabled}>
                    <Ionicons name="trash-outline" size={24} color="#555" />
                    <ThemedText style={[styles.optionText, { color: "#555" }]}>Cannot delete</ThemedText>
                  </View>
                )}
              </View>
            </ThemedView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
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
    width: "80%",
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
    shadowRadius: 16,
    elevation: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    paddingBottom: 16,
  },
  playlistName: {
    flex: 1,
    fontSize: 18,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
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
  optionItemDisabled: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    opacity: 0.5,
  },
  optionText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
    marginLeft: 16,
    lineHeight: 20,
  },
});

export default PlaylistOptionsModal;
