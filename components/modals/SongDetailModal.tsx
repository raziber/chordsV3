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
import { Song, Section, Line, ChordShape } from "@/types/song";
import { ChordDiagramModal } from "./ChordDiagramModal";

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

  // State for chord diagram modal
  const [isChordModalVisible, setIsChordModalVisible] = useState(false);
  const [selectedChord, setSelectedChord] = useState<string | null>(null);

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
  // Helper function to calculate more accurate chord positioning
  const calculateChordPosition = (chord: any, lyricsText: string = "") => {
    // Font metrics for Inter font family
    const lyricsFontSize = 14; // From lyricsLine style
    const chordFontSize = 12; // From chordText style

    // Character width ratios for Inter font
    const lyricsCharWidth = lyricsFontSize * 0.55; // Regular Inter
    const chordCharWidth = chordFontSize * 0.6; // Bold Inter (slightly wider)

    // Calculate target position in lyrics
    const targetCharPosition = Math.min(
      chord.position,
      Math.max(0, lyricsText.length - 1)
    );
    const targetPixelPosition = targetCharPosition * lyricsCharWidth;

    // Calculate chord text width with more accurate character width estimation
    // Account for different character widths (e.g., 'm' vs 'i')
    let chordTextWidth = 0;
    for (const char of chord.chord) {
      // Wide characters like 'M', 'W', 'm', 'w'
      if ("MWmw".includes(char)) {
        chordTextWidth += chordCharWidth * 1.2;
      }
      // Narrow characters like 'I', 'l', 'i', 'j', 't'
      else if ("Ilijt".includes(char)) {
        chordTextWidth += chordCharWidth * 0.7;
      }
      // Regular characters
      else {
        chordTextWidth += chordCharWidth;
      }
    }

    // Add padding for the chord background
    const chordPadding = 12; // paddingHorizontal: 6 * 2
    chordTextWidth += chordPadding;

    // Center chord over target position
    const leftPosition = targetPixelPosition - chordTextWidth / 2;

    // Apply bounds checking
    const minPosition = 2; // Small left padding
    const maxLineWidth = Math.max(300, lyricsText.length * lyricsCharWidth);
    const maxPosition = maxLineWidth - chordTextWidth - 2;

    return Math.max(minPosition, Math.min(maxPosition, leftPosition));
  };

  // Function to handle chord clicks
  const handleChordClick = (chordName: string) => {
    setSelectedChord(chordName);
    setIsChordModalVisible(true);
  };

  // Don't render anything if modal isn't visible or if no song data
  if (!isVisible || !song) {
    return null;
  }

  const renderLine = (line: Line, lineIndex: number) => {
    if (line.is_bar_line) {
      // Render chord-only line as horizontal bar
      return (
        <View key={`line-${lineIndex}`} style={styles.line}>
          <View style={styles.chordBar}>
            {line.chords.map((chord, chordIndex) => (
              <TouchableOpacity
                key={`chord-${chordIndex}`}
                style={styles.chordPill}
                activeOpacity={0.7}
                onPress={() => {
                  handleChordClick(chord.chord);
                }}
              >
                <ThemedText style={styles.chordText}>{chord.chord}</ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      );
    } else {
      // Render layered line with chords, tabs, and lyrics
      return (
        <View key={`line-${lineIndex}`} style={styles.line}>
          {/* Chords layer */}
          {line.chords.length > 0 && (
            <View style={styles.chordsLayer}>
              {line.chords.map((chord, chordIndex) => {
                // Use the helper function for more accurate positioning
                const leftPosition = calculateChordPosition(
                  chord,
                  line.lyrics || ""
                );

                return (
                  <TouchableOpacity
                    key={`chord-${chordIndex}`}
                    style={[styles.positionedChord, { left: leftPosition }]}
                    activeOpacity={0.7}
                    onPress={() => {
                      handleChordClick(chord.chord);
                    }}
                  >
                    <ThemedText style={styles.chordText}>
                      {chord.chord}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
          {/* Tabs layer */}
          {line.tabs.length > 0 && (
            <View style={styles.tabsLayer}>
              {line.tabs.map((tab, tabIndex) => (
                <ThemedText key={`tab-${tabIndex}`} style={styles.tabLine}>
                  {tab.string}|{tab.notes.map((note) => note.fret).join("")}|
                </ThemedText>
              ))}
            </View>
          )}
          {/* Lyrics layer */}
          {line.lyrics && (
            <ThemedText style={styles.lyricsLine}>{line.lyrics}</ThemedText>
          )}
          {/* Modifiers display */}
          {line.modifiers.repeat && (
            <ThemedText style={styles.modifierText}>
              x{line.modifiers.repeat}
            </ThemedText>
          )}
        </View>
      );
    }
  };
  return (
    <>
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
                        <ThemedText style={styles.metadataLabel}>
                          Key:
                        </ThemedText>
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
                        {isPreIntroExpanded
                          ? "Hide Pre-Intro"
                          : "Show Pre-Intro"}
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
                    {section.lines.map((line, lineIndex) =>
                      renderLine(line, lineIndex)
                    )}
                  </View>
                ))}
              </ScrollView>
            </ThemedView>
          </Animated.View>
        </View>
      </Modal>

      {/* Chord Diagram Modal */}
      <ChordDiagramModal
        isVisible={isChordModalVisible}
        onClose={() => setIsChordModalVisible(false)}
        chordName={selectedChord || ""}
        chordShapes={
          selectedChord && song?.chordShapes?.[selectedChord]
            ? song.chordShapes[selectedChord]
            : []
        }
      />
    </>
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
  chordBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 4,
  },
  chordPill: {
    backgroundColor: "#0066cc",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 40,
    alignItems: "center",
  },
  chordText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_18pt-Bold",
  },
  chordsLayer: {
    position: "relative",
    height: 20,
    marginBottom: 2,
  },
  positionedChord: {
    position: "absolute",
    backgroundColor: "#0066cc",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 30,
    alignItems: "center",
  },
  tabsLayer: {
    marginBottom: 2,
  },
  lyricsLine: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    lineHeight: 20,
  },
  modifierText: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    marginTop: 2,
  },
});
