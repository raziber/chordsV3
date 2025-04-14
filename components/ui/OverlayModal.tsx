import React, { useEffect, useRef, memo } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
  Platform,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

interface OverlayModalProps {
  isVisible: boolean;
  onClose: () => void;
  jsonData: any;
}

const { height } = Dimensions.get("window");

// Using memo to prevent unnecessary re-renders
export const OverlayModal = memo<OverlayModalProps>(
  ({ isVisible, onClose, jsonData }) => {
    // Initialize with height when not visible, 0 when visible (no initial offscreen position)
    const slideAnim = useRef(
      new Animated.Value(isVisible ? 0 : height)
    ).current;

    // Run animation when visibility changes
    useEffect(() => {
      if (isVisible) {
        // Reset value to height before animating if needed
        slideAnim.setValue(height);

        // Slide up from bottom - fast animation (200ms)
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      } else {
        // Slide back down - also fast
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    }, [isVisible, slideAnim]);

    // Don't render anything if modal isn't visible
    if (!isVisible) {
      return null;
    }

    return (
      <Modal
        visible={true} // Always true here because we're already checking isVisible above
        transparent={true}
        animationType="none"
        onRequestClose={onClose}
        statusBarTranslucent={true}
      >
        <TouchableWithoutFeedback onPress={onClose}>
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
                      onPress={onClose}
                      activeOpacity={0.7}
                    >
                      <ThemedText style={styles.closeButtonText}>
                        Close
                      </ThemedText>
                    </TouchableOpacity>
                    <ThemedText style={styles.title}>Tab Details</ThemedText>
                    <View style={styles.placeholder} />
                  </View>

                  <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={true}
                    persistentScrollbar={true}
                    bounces={false}
                  >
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
  }
);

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
  contentContainer: {
    paddingBottom: 20,
  },
  jsonText: {
    fontFamily: "Inter_18pt-Regular",
    fontSize: 14,
  },
});
