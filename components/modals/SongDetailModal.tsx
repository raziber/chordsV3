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
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Song, Section, Line } from "@/types/song";

// Debug counter to track component render instances
let renderCounter = 0;

interface SongDetailModalProps {
  isVisible: boolean;
  onClose: () => void;
  song: Song | null;
}

const { height } = Dimensions.get("window");

export const SongDetailModal: React.FC<SongDetailModalProps> = ({
  isVisible,
  onClose,
  song,
}) => {
  const componentId = useRef(`song-modal-${++renderCounter}`).current;
  const renderCount = useRef(0);

  // State for pre-intro expansion
  const [isPreIntroExpanded, setIsPreIntroExpanded] = useState(false);

  // Initialize with height when not visible, 0 when visible
  const slideAnim = useRef(new Animated.Value(isVisible ? 0 : height)).current;
  const previousVisibility = useRef(isVisible);

  // Run animation when visibility changes
  useEffect(() => {
    if (isVisible !== previousVisibility.current) {
      previousVisibility.current = isVisible;

      if (isVisible) {
        // Reset expansion state when modal becomes visible
        setIsPreIntroExpanded(false);
        // Reset value to height before animating
        slideAnim.setValue(height);

        // Slide up from bottom
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      } else {
        // Slide back down
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    }
  }, [isVisible, slideAnim]);

  // Don't render anything if modal isn't visible or if no song data
  if (!isVisible || !song) {
    return null;
  }

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.modalOverlay}>
        {/* Background press handler - separate from content */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdropTouchable} />
        </TouchableWithoutFeedback>

        {/* Content container */}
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
                <ThemedText style={styles.closeButtonText}>Close</ThemedText>
              </TouchableOpacity>
              <ThemedText style={styles.title}>
                {song.metadata.title}
              </ThemedText>
              <View style={styles.placeholder} />
            </View>

            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentContainer}
              showsVerticalScrollIndicator={true}
              persistentScrollbar={true}
            >
              {/* Song Metadata */}
              <View style={styles.metadataContainer}>
                <ThemedText style={styles.artist}>
                  {song.metadata.artist}
                </ThemedText>

                <View style={styles.metadataDetails}>
                  {song.metadata.type && (
                    <View style={styles.metadataItem}>
                      <ThemedText style={styles.metadataLabel}>
                        Type:
                      </ThemedText>
                      <ThemedText style={styles.metadataValue}>
                        {song.metadata.type}
                      </ThemedText>
                    </View>
                  )}

                  {song.metadata.capo !== undefined && (
                    <View style={styles.metadataItem}>
                      <ThemedText style={styles.metadataLabel}>
                        Capo:
                      </ThemedText>
                      <ThemedText style={styles.metadataValue}>
                        {song.metadata.capo}
                      </ThemedText>
                    </View>
                  )}

                  {song.metadata.tuning && (
                    <View style={styles.metadataItem}>
                      <ThemedText style={styles.metadataLabel}>
                        Tuning:
                      </ThemedText>
                      <ThemedText style={styles.metadataValue}>
                        {song.metadata.tuning.name ||
                          song.metadata.tuning.value}
                      </ThemedText>
                    </View>
                  )}

                  {song.metadata.key && (
                    <View style={styles.metadataItem}>
                      <ThemedText style={styles.metadataLabel}>Key:</ThemedText>
                      <ThemedText style={styles.metadataValue}>
                        {song.metadata.key}
                      </ThemedText>
                    </View>
                  )}
                </View>
              </View>

              {/* Pre-intro content if available */}
              {song.preIntro && (
                <View style={styles.section}>
                  <TouchableOpacity
                    onPress={() => setIsPreIntroExpanded(!isPreIntroExpanded)}
                    style={styles.expandButton}
                    activeOpacity={0.7}
                  >
                    <ThemedText style={styles.sectionName}>
                      {isPreIntroExpanded ? "Hide Pre-Intro" : "Show Pre-Intro"}
                    </ThemedText>
                  </TouchableOpacity>
                  {isPreIntroExpanded && (
                    <ThemedText style={styles.lineContent}>
                      {song.preIntro}
                    </ThemedText>
                  )}
                </View>
              )}

              {/* Song Sections */}
              {song.sections.map((section, index) => (
                <View key={`section-${index}`} style={styles.section}>
                  <ThemedText style={styles.sectionName}>
                    {section.name}
                  </ThemedText>
                  {section.lines.map((line, lineIndex) => (
                    <View key={`line-${lineIndex}`} style={styles.line}>
                      <ThemedText
                        style={[
                          styles.lineContent,
                          line.type === "chords" && styles.chordLine,
                          line.type === "tabs" && styles.tabLine,
                          line.type === "instruction" && styles.instructionLine,
                        ]}
                      >
                        {line.content}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          </ThemedView>
        </Animated.View>
      </View>
    </Modal>
  );
};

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
    fontSize: 20,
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
  metadataContainer: {
    marginBottom: 20,
  },
  artist: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Medium",
    marginBottom: 8,
  },
  metadataDetails: {
    backgroundColor: "#3e3e3e",
    borderRadius: 8,
    padding: 12,
  },
  metadataItem: {
    flexDirection: "row",
    marginVertical: 4,
  },
  metadataLabel: {
    fontSize: 14,
    fontFamily: "Inter_18pt-SemiBold",
    marginRight: 8,
  },
  metadataValue: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
  },
  section: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 12,
  },
  sectionName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
    backgroundColor: "#3e3e3e",
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
    color: "#fff", // Ensure text is visible on dark background
  },
  expandButton: {
    // Style for the expand button itself if needed, or rely on sectionName's touchable area
    // marginBottom: 8, // If you want space between button and content when expanded
  },
  line: {
    marginBottom: 4,
  },
  lineContent: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
  },
  chordLine: {
    fontFamily: "Inter_18pt-Bold",
    color: "#0066cc",
  },
  tabLine: {
    fontFamily: "monospace",
    fontSize: 14,
  },
  instructionLine: {
    fontStyle: "italic",
    color: "#666",
  },
});
