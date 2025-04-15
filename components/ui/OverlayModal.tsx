import React, { useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
  Text,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useModal } from "@/context/ModalContext";

const { height } = Dimensions.get("window");

export function OverlayModal() {
  // Use the modal context instead of props
  const {
    isVisible,
    content,
    hideModal,
    slideAnim,
    isAnimating,
    setIsAnimating,
  } = useModal();
  const jsonData = content?.data;

  // Handle visibility changes and animations
  useEffect(() => {
    console.log(`[OverlayModal] Visibility changed to: ${isVisible}`);

    if (isVisible) {
      // Reset position before animating in
      slideAnim.setValue(height);
      setIsAnimating(true);

      console.log(`[OverlayModal] Starting show animation`);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(({ finished }) => {
        setIsAnimating(false);
        console.log(`[OverlayModal] Show animation finished: ${finished}`);
      });
    } else if (isAnimating) {
      console.log(`[OverlayModal] Starting hide animation`);
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start(({ finished }) => {
        setIsAnimating(false);
        console.log(`[OverlayModal] Hide animation finished: ${finished}`);
      });
    }
  }, [isVisible, slideAnim]);

  // Log data updates
  useEffect(() => {
    if (jsonData) {
      console.log(
        `[OverlayModal] Data updated, size: ${
          JSON.stringify(jsonData).length
        } bytes`
      );
    } else {
      console.log(`[OverlayModal] No data present`);
    }
  }, [jsonData]);

  // Don't render the Modal at all if not visible and not animating
  if (!isVisible && !isAnimating) {
    console.log(`[OverlayModal] Skipping render - not visible or animating`);
    return null;
  }

  console.log(`[OverlayModal] Rendering modal`);

  return (
    <Modal
      visible={isVisible || isAnimating}
      transparent={true}
      animationType="none"
      onRequestClose={() => {
        console.log(`[OverlayModal] Modal request close (back button/gesture)`);
        hideModal();
      }}
      statusBarTranslucent={true}
    >
      <View style={styles.modalOverlay}>
        {/* Background press handler - separate from content */}
        <TouchableWithoutFeedback
          onPress={() => {
            console.log(`[OverlayModal] Background pressed`);
            hideModal();
          }}
        >
          <View style={styles.backdropTouchable} />
        </TouchableWithoutFeedback>

        {/* Content container - no touchable wrapping it */}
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
                  console.log(`[OverlayModal] Close button pressed`);
                  hideModal();
                }}
                activeOpacity={0.7}
              >
                <ThemedText style={styles.closeButtonText}>Close</ThemedText>
              </TouchableOpacity>
              <ThemedText style={styles.title}>Tab Details</ThemedText>
              <View style={styles.placeholder} />
            </View>

            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentContainer}
              showsVerticalScrollIndicator={true}
              persistentScrollbar={true}
              bounces={true}
              scrollEventThrottle={16}
              decelerationRate="normal"
              keyboardShouldPersistTaps="handled"
              overScrollMode="always"
            >
              <ThemedText style={styles.jsonText}>
                {jsonData
                  ? JSON.stringify(jsonData, null, 2)
                  : "No data available"}
              </ThemedText>
            </ScrollView>
          </ThemedView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  backdropTouchable: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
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
    lineHeight: 20,
  },
  debugContainer: {
    padding: 8,
    backgroundColor: "#ffeecc",
    borderRadius: 4,
    marginTop: 8,
    marginBottom: 8,
  },
  debugText: {
    fontFamily: "monospace",
    fontSize: 12,
    color: "#663300",
  },
});
