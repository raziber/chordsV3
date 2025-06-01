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

  // State for character positions for each line
  const [charPositions, setCharPositions] = useState<{
    [key: string]: Array<{ x: number }>;
  }>({});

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

  // Helper function to handle text layout and calculate character positions
  const handleTextLayout = (
    event: any,
    lineKey: string,
    lyricsText: string
  ) => {
    console.log("Text layout event for", lineKey, event.nativeEvent);
    const lines = event.nativeEvent.lines;
    if (lines && lines.length > 0 && lyricsText) {
      const line = lines[0]; // Use first line for now
      const lineWidth = line.width;
      const textLength = lyricsText.length;
      console.log(
        `Line width: ${lineWidth}, text length: ${textLength}, avgCharWidth: ${
          lineWidth / textLength
        }`
      );

      // Calculate character positions by distributing them evenly across the line width
      const charPositions: Array<{ x: number }> = [];
      for (let i = 0; i < textLength; i++) {
        // Position each character evenly across the line width
        const x = textLength > 1 ? (i / (textLength - 1)) * lineWidth : 0;
        charPositions.push({ x });
      }

      setCharPositions((prev) => ({ ...prev, [lineKey]: charPositions }));
      console.log(
        `Character positions calculated for ${lineKey}:`,
        charPositions.slice(0, 5).map((p) => Math.round(p.x))
      );
    }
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
  const renderLine = (line: Line, lineIndex: number, sectionIndex: number) => {
    const lineKey = `section-${sectionIndex}-line-${lineIndex}`;

    if (line.is_bar_line) {
      // Render chord-only line as horizontal bar
      return (
        <View key={lineKey} style={styles.line}>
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
      // Render line with positioned chords above lyrics
      const currentCharPositions = charPositions[lineKey] || [];

      return (
        <View key={lineKey} style={styles.line}>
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

          {/* Lyrics with positioned chords */}
          {line.lyrics && (
            <View style={styles.inlineLyricsContainer}>
              <View style={styles.lyricsWrapper}>
                {/* Render chords positioned above lyrics */}
                {line.chords.map((chord, chordIndex) => {
                  const leftIndex = Math.floor(chord.position);
                  const rightIndex = Math.ceil(chord.position);

                  // Add fallback positioning if character positions aren't available
                  let centerX = 0;
                  if (currentCharPositions.length > 0) {
                    // Use actual character positions from text layout measurement
                    const leftX = currentCharPositions[leftIndex]?.x ?? 0;
                    const rightX =
                      currentCharPositions[rightIndex]?.x ?? leftX + 8;
                    centerX =
                      leftX + (rightX - leftX) * (chord.position - leftIndex);
                    console.log(
                      `Chord ${chord.chord} positioned at ${Math.round(
                        centerX
                      )} using measured character positions`
                    );
                  } else {
                    // Fallback: estimate position based on character index and average character width
                    const avgCharWidth = 6; // Reduced from 8 - more accurate for typical fonts
                    centerX = chord.position * avgCharWidth + 16; // Reduced left margin
                    console.log(
                      `Chord ${chord.chord} positioned at ${Math.round(
                        centerX
                      )} using fallback positioning`
                    );
                  }

                  return (
                    <TouchableOpacity
                      key={`chord-${chordIndex}`}
                      style={[
                        styles.positionedChord,
                        {
                          left: centerX,
                          transform: [{ translateX: -15 }], // Half of minWidth (30)
                        },
                      ]}
                      activeOpacity={0.7}
                      onPress={() => handleChordClick(chord.chord)}
                    >
                      <ThemedText style={styles.chordText}>
                        {chord.chord}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
                {/* Lyrics text with layout measurement */}
                <ThemedText
                  style={styles.lyricsText}
                  onTextLayout={(event) =>
                    handleTextLayout(event, lineKey, line.lyrics)
                  }
                >
                  {line.lyrics}
                </ThemedText>
              </View>
            </View>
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
                      renderLine(line, lineIndex, index)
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
  tabsLayer: {
    marginBottom: 2,
  },
  modifierText: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    marginTop: 2,
  },
  inlineLyricsContainer: {
    position: "relative",
  },
  lyricsWrapper: {
    position: "relative",
  },
  textSegment: {
    alignItems: "center",
    justifyContent: "flex-end",
  },
  inlineChord: {
    backgroundColor: "#0066cc",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 2,
    minWidth: 30,
    alignItems: "center",
  },
  positionedChord: {
    position: "absolute",
    top: -20,
    zIndex: 10,
    backgroundColor: "#0066cc",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 30,
    alignItems: "center",
  },
  lyricsText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    lineHeight: 20,
    paddingTop: 20, // Add space for positioned chords above
  },
});
