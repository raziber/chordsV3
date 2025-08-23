import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  Modal,
  TouchableOpacity,
  View,
  StyleSheet,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useAuth } from "@/contexts/AuthContext";
import DatabaseService from "@/services/databaseService";

interface CreatePlaylistModalProps {
  visible: boolean;
  onClose: () => void;
  onPlaylistCreated?: (playlistId: string, playlistName: string) => void;
}

export const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({
  visible,
  onClose,
  onPlaylistCreated,
}) => {
  const { user } = useAuth();
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");

  const [playlistName, setPlaylistName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const textInputRef = useRef<TextInput>(null);

  // Generate default playlist name
  const generateDefaultName = useCallback(() => {
    const timestamp = Date.now();
    const number = Math.floor(timestamp / 1000) % 100; // Get last 2 digits for variety
    return `My playlist #${number}`;
  }, []);

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      const defaultName = generateDefaultName();
      setPlaylistName(defaultName);
      setIsCreating(false);

      // Focus text input after a short delay to ensure modal is fully rendered
      setTimeout(() => {
        textInputRef.current?.focus();
        // Select all text so user can easily replace it
        textInputRef.current?.setSelection(0, defaultName.length);
      }, 300);
    }
  }, [visible, generateDefaultName]);

  const handleCancel = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlaylistName("");
    onClose();
  }, [onClose]);

  const handleCreate = useCallback(async () => {
    if (!user?.id) {
      Alert.alert("Error", "Please sign in to create playlists");
      return;
    }

    const trimmedName = playlistName.trim();
    if (!trimmedName) {
      Alert.alert("Error", "Please enter a playlist name");
      return;
    }

    setIsCreating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      console.log("🎵 Creating new playlist:", trimmedName);

      const playlistId = await DatabaseService.createPlaylist(
        user.id,
        trimmedName
      );

      if (playlistId) {
        console.log("✅ Successfully created playlist:", playlistId);

        // Call the callback to notify parent components
        onPlaylistCreated?.(playlistId, trimmedName);

        // Reset state and close modal
        setPlaylistName("");
        onClose();

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else {
        throw new Error("Failed to create playlist");
      }
    } catch (error) {
      console.error("❌ Error creating playlist:", error);
      Alert.alert("Error", "Failed to create playlist. Please try again.");
    } finally {
      setIsCreating(false);
    }
  }, [user?.id, playlistName, onPlaylistCreated, onClose]);

  const handleTextChange = useCallback((text: string) => {
    setPlaylistName(text);
  }, []);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          {/* Header */}
          <View style={styles.header}>
            <ThemedText style={styles.headerTitle}>
              Give your playlist a name
            </ThemedText>
          </View>

          {/* Input Section */}
          <View style={styles.inputContainer}>
            <TextInput
              ref={textInputRef}
              style={[styles.textInput, { color: textColor }]}
              value={playlistName}
              onChangeText={handleTextChange}
              placeholder="My playlist #37"
              placeholderTextColor="#999"
              autoFocus={false} // We handle focus manually
              selectTextOnFocus={true}
              maxLength={100}
              returnKeyType="done"
              onSubmitEditing={handleCreate}
              editable={!isCreating}
            />
            <View style={styles.underline} />
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              activeOpacity={0.8}
              disabled={isCreating}
            >
              <ThemedText style={styles.cancelButtonText}>Cancel</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.createButton,
                isCreating && styles.createButtonDisabled,
              ]}
              onPress={handleCreate}
              activeOpacity={0.8}
              disabled={isCreating || !playlistName.trim()}
            >
              <ThemedText
                style={[
                  styles.createButtonText,
                  isCreating && styles.createButtonTextDisabled,
                ]}
              >
                {isCreating ? "Creating..." : "Create"}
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
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  header: {
    alignItems: "center",
    marginBottom: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 32,
  },
  inputContainer: {
    marginBottom: 80,
  },
  textInput: {
    fontSize: 20,
    fontFamily: "Inter_18pt-Regular",
    color: "#FFFFFF",
    textAlign: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  underline: {
    height: 1,
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#666",
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
  },
  createButton: {
    flex: 1,
    backgroundColor: "#1DB954",
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: "center",
  },
  createButtonDisabled: {
    backgroundColor: "#333",
  },
  createButtonText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#FFFFFF",
  },
  createButtonTextDisabled: {
    color: "#666",
  },
});
