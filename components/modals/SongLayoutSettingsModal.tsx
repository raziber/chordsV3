/**
 * SongLayoutSettingsModal - Modal for adjusting song layout and scale settings
 *
 * Provides access to ScaleControls for adjusting text and chord scales.
 * Modal design follows app conventions with backdrop, close button, and themed styling.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import {
  Modal,
  TouchableOpacity,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ScaleControls } from "@/components/ScaleControls";
import { useThemeColor } from "@/hooks/useThemeColor";
import { ExampleSong } from "@/components/ExampleSong";
import { ScrollView } from "react-native-gesture-handler";
import { useScaleSettings } from "@/hooks/useScaleSettings";

// ======================= Types =======================
interface SongLayoutSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

// ======================= Component =======================
export function SongLayoutSettingsModal({
  visible,
  onClose,
}: SongLayoutSettingsModalProps) {
  // ======================= Hooks =======================
  const backgroundColor = useThemeColor({}, "background");
  const borderColor = useThemeColor({}, "tabIconDefault");
  const scaleSettings = useScaleSettings();

  // ======================= Handlers =======================
  const handleBackdropPress = () => {
    onClose();
  };

  // ======================= Render =======================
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
              style={[styles.container, { backgroundColor, borderColor }]}
            >
              <View>
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                  <ThemedText style={styles.closeButtonText}>✕</ThemedText>
                </TouchableOpacity>
              </View>

              <View style={styles.content}>
                <ScaleControls
                  title="Display Scale"
                  showTextScale={true}
                  showChordScale={true}
                  showPresets={true}
                  containerStyle={styles.scaleControlsContainer}
                  scaleSettings={scaleSettings}
                />

                <ExampleSong
                  containerStyle={{ marginVertical: 16 }}
                  lineStyle={{ marginBottom: 6 }}
                  showTitle={true}
                  scaleSettings={scaleSettings}
                />
              </View>
            </ThemedView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "90%",
    maxWidth: 400,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  content: {
    padding: 0,
  },
  scaleControlsContainer: {
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    margin: 0,
  },
});

export default SongLayoutSettingsModal;
