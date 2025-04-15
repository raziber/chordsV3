import React, { useEffect, useRef, memo, useDebugValue } from "react";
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
  Text,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

// Debug counter to track component render instances
let renderCounter = 0;

interface OverlayModalProps {
  isVisible: boolean;
  onClose: () => void;
  jsonData: any;
}

const { height } = Dimensions.get("window");

// Using memo to prevent unnecessary re-renders
export const OverlayModal = memo<OverlayModalProps>(
  ({ isVisible, onClose, jsonData }) => {
    const componentId = useRef(`overlay-${++renderCounter}`).current;
    const renderCount = useRef(0);

    // Log render count for debugging
    console.log(
      `[DEBUG][${componentId}] Rendering OverlayModal (count: ${++renderCount.current})`
    );
    console.log(
      `[DEBUG][${componentId}] isVisible: ${isVisible}, hasJsonData: ${!!jsonData}`
    );

    // Initialize with height when not visible, 0 when visible (no initial offscreen position)
    const slideAnim = useRef(
      new Animated.Value(isVisible ? 0 : height)
    ).current;
    const previousVisibility = useRef(isVisible);

    // Run animation when visibility changes
    useEffect(() => {
      console.log(
        `[DEBUG][${componentId}] useEffect triggered, isVisible: ${isVisible}, previous: ${previousVisibility.current}`
      );

      if (isVisible !== previousVisibility.current) {
        console.log(
          `[DEBUG][${componentId}] Visibility changed from ${previousVisibility.current} to ${isVisible}`
        );
        previousVisibility.current = isVisible;

        if (isVisible) {
          // Reset value to height before animating if needed
          slideAnim.setValue(height);
          console.log(`[DEBUG][${componentId}] Starting slide UP animation`);

          // Slide up from bottom - fast animation (200ms)
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(({ finished }) => {
            console.log(
              `[DEBUG][${componentId}] Slide UP animation finished: ${finished}`
            );
          });
        } else {
          console.log(`[DEBUG][${componentId}] Starting slide DOWN animation`);

          // Slide back down - also fast
          Animated.timing(slideAnim, {
            toValue: height,
            duration: 200,
            useNativeDriver: true,
          }).start(({ finished }) => {
            console.log(
              `[DEBUG][${componentId}] Slide DOWN animation finished: ${finished}`
            );
          });
        }
      }
    }, [isVisible, slideAnim, componentId]);

    // Don't render anything if modal isn't visible
    if (!isVisible) {
      console.log(`[DEBUG][${componentId}] Not rendering - isVisible is false`);
      return null;
    }

    console.log(`[DEBUG][${componentId}] Rendering modal content`);

    return (
      <Modal
        visible={true}
        transparent={true}
        animationType="none"
        onRequestClose={() => {
          console.log(`[DEBUG][${componentId}] Modal onRequestClose triggered`);
          onClose();
        }}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          {/* Background press handler - separate from content */}
          <TouchableWithoutFeedback onPress={onClose}>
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
                    console.log(`[DEBUG][${componentId}] Close button pressed`);
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  <ThemedText style={styles.closeButtonText}>Close</ThemedText>
                </TouchableOpacity>
                <ThemedText style={styles.title}>Tab Details</ThemedText>
                <View style={styles.placeholder} />
              </View>

              {/* Debug view */}
              <View style={styles.debugContainer}>
                <Text style={styles.debugText}>
                  Component ID: {componentId}
                  {"\n"}
                  Render count: {renderCount.current}
                  {"\n"}
                  Modal visible: {isVisible ? "Yes" : "No"}
                  {"\n"}
                  Data size: {jsonData
                    ? JSON.stringify(jsonData).length
                    : 0}{" "}
                  chars
                </Text>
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
);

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
