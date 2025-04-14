import React, { useEffect, useRef, useState } from "react";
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

// Single instance counter - we should only have one instance of this component
let instanceCounter = 0;

interface OverlayModalProps {
  isVisible: boolean;
  onClose: () => void;
  jsonData: any;
}

const { height } = Dimensions.get("window");

// Track if component is mounted to avoid memory leaks
let isComponentMounted = false;

export function OverlayModal({
  isVisible,
  onClose,
  jsonData,
}: OverlayModalProps) {
  // Use a instance ID to track this specific instance
  const instanceId = useRef(`overlay-${++instanceCounter}`).current;
  const [isAnimating, setIsAnimating] = useState(false);

  // Animation value
  const slideAnim = useRef(new Animated.Value(height)).current;

  // Log when component is first created
  useEffect(() => {
    console.log(
      `[OverlayModal ${instanceId}] Component mounted, isVisible=${isVisible}`
    );

    // Set module-level mounted flag
    if (isComponentMounted) {
      console.warn(
        `WARNING: Multiple OverlayModal instances detected! This one is: ${instanceId}`
      );
    } else {
      isComponentMounted = true;
    }

    // Cleanup when component unmounts
    return () => {
      console.log(`[OverlayModal ${instanceId}] Component unmounting`);
      isComponentMounted = false;
    };
  }, [instanceId]);

  // Handle visibility changes and animations
  useEffect(() => {
    console.log(
      `[OverlayModal ${instanceId}] Visibility changed to: ${isVisible}`
    );

    if (isVisible) {
      // Reset position before animating in
      slideAnim.setValue(height);
      setIsAnimating(true);

      console.log(`[OverlayModal ${instanceId}] Starting show animation`);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(({ finished }) => {
        setIsAnimating(false);
        console.log(
          `[OverlayModal ${instanceId}] Show animation finished: ${finished}`
        );
      });
    } else if (isAnimating) {
      console.log(`[OverlayModal ${instanceId}] Starting hide animation`);
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start(({ finished }) => {
        setIsAnimating(false);
        console.log(
          `[OverlayModal ${instanceId}] Hide animation finished: ${finished}`
        );
      });
    }
  }, [isVisible, slideAnim, instanceId]);

  // Log data updates
  useEffect(() => {
    if (jsonData) {
      console.log(
        `[OverlayModal ${instanceId}] Data updated, size: ${
          JSON.stringify(jsonData).length
        } bytes`
      );
    } else {
      console.log(`[OverlayModal ${instanceId}] No data present`);
    }
  }, [jsonData, instanceId]);

  // Don't render the Modal at all if not visible and not animating
  if (!isVisible && !isAnimating) {
    console.log(
      `[OverlayModal ${instanceId}] Skipping render - not visible or animating`
    );
    return null;
  }

  console.log(`[OverlayModal ${instanceId}] Rendering modal`);

  return (
    <Modal
      visible={isVisible || isAnimating}
      transparent={true}
      animationType="none"
      onRequestClose={() => {
        console.log(
          `[OverlayModal ${instanceId}] Modal request close (back button/gesture)`
        );
        onClose();
      }}
      statusBarTranslucent={true}
    >
      <View style={styles.modalOverlay}>
        {/* Background press handler - separate from content */}
        <TouchableWithoutFeedback
          onPress={() => {
            console.log(`[OverlayModal ${instanceId}] Background pressed`);
            onClose();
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
                  console.log(
                    `[OverlayModal ${instanceId}] Close button pressed`
                  );
                  onClose();
                }}
                activeOpacity={0.7}
              >
                <ThemedText style={styles.closeButtonText}>Close</ThemedText>
              </TouchableOpacity>
              <ThemedText style={styles.title}>Tab Details</ThemedText>
              <View style={styles.placeholder} />
            </View>

            {/* Debug view - can be removed once we're confident the issue is fixed */}
            <View style={styles.debugContainer}>
              <Text style={styles.debugText}>
                Instance ID: {instanceId}
                {"\n"}
                Modal visible: {isVisible ? "Yes" : "No"}
                {"\n"}
                Data size: {jsonData ? JSON.stringify(jsonData).length : 0}{" "}
                bytes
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
