import React, { useEffect, useRef } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

interface OverlayModalProps {
  isVisible: boolean;
  onClose: () => void;
  jsonData: any;
}

const { height } = Dimensions.get("window");

export const OverlayModal: React.FC<OverlayModalProps> = ({
  isVisible,
  onClose,
  jsonData,
}) => {
  const slideAnim = useRef(new Animated.Value(height)).current;

  console.log("[OverlayModal] Rendering with isVisible:", isVisible);
  console.log("[OverlayModal] Has jsonData:", jsonData ? "true" : "false");

  useEffect(() => {
    console.log(
      "[OverlayModal] useEffect triggered with isVisible:",
      isVisible
    );

    if (isVisible) {
      console.log("[OverlayModal] Starting slide up animation");
      // Slide up from bottom - fast animation (200ms)
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200, // Fast animation as requested
        useNativeDriver: true,
      }).start(() => {
        console.log("[OverlayModal] Slide up animation completed");
      });
    } else {
      console.log("[OverlayModal] Starting slide down animation");
      // Slide back down - also fast
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        console.log("[OverlayModal] Slide down animation completed");
      });
    }
  }, [isVisible, slideAnim]);

  if (!isVisible) {
    console.log("[OverlayModal] Not rendering because isVisible is false");
    return null;
  }

  console.log("[OverlayModal] Rendering modal content");

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="none"
      onRequestClose={() => {
        console.log("[OverlayModal] Modal onRequestClose triggered");
        onClose();
      }}
    >
      <TouchableWithoutFeedback
        onPress={() => {
          console.log("[OverlayModal] Overlay background pressed");
          onClose();
        }}
      >
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.modalContainer,
                { transform: [{ translateY: slideAnim }] },
              ]}
            >
              <ThemedView style={styles.container}>
                <View style={styles.header}>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => {
                      console.log("[OverlayModal] Close button pressed");
                      onClose();
                    }}
                  >
                    <ThemedText style={styles.closeButtonText}>
                      Close
                    </ThemedText>
                  </TouchableOpacity>
                  <ThemedText style={styles.title}>Tab Details</ThemedText>
                  <View style={styles.placeholder} />
                </View>

                <ScrollView style={styles.content}>
                  <ThemedText style={styles.jsonText}>
                    {jsonData
                      ? JSON.stringify(jsonData, null, 2)
                      : "No data available"}
                  </ThemedText>
                </ScrollView>
              </ThemedView>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#fff",
    height: "100%",
    width: "100%",
  },
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Medium",
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter_18pt-SemiBold",
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    marginTop: 16,
  },
  jsonText: {
    fontFamily: "Inter_18pt-Regular",
    fontSize: 14,
  },
});
