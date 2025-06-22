/**
 * Modal component for displaying detailed song information including lyrics, chords, and metadata
 * Author: Razi Berg
 */

import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Animated,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Song, Line } from "@/types/song";
import { ChordDiagramModal } from "./ChordDiagramModal";
import { SongDetailHeader } from "./SongDetailHeader";
import { SongMetadata } from "./SongMetadata";
import { PreIntroSection } from "./PreIntroSection";
import { ChordBar } from "./ChordBar";
import { SuggestionsSection } from "./SuggestionsSection";
import LyricsLine from "./LyricsLine";
import { useSongDetailModal } from "@/hooks/useSongDetailModal";
import {
  LYRICS_FONT_SIZE,
  LYRICS_TO_CHORD_SPACING,
  CHORD_PILL_HEIGHT,
  LYRICS_LINE_HEIGHT,
} from "@/constants/songDetailConstants";

interface SongDetailModalProps {
  isVisible: boolean;
  onClose: () => void;
  song: Song | null;
}

export const SongDetailModal: React.FC<SongDetailModalProps> = ({
  isVisible,
  onClose,
  song,
}) => {
  // Keep track of the song being displayed. When a suggestion is selected we
  // simply replace this with the new song so only a single modal is ever
  // visible.
  const [currentSong, setCurrentSong] = useState<Song | null>(song);

  // Whenever the modal is (re)opened with a different song, sync the internal
  // state.
  useEffect(() => {
    if (isVisible) {
      setCurrentSong(song);
    }
  }, [isVisible, song]);

  const {
    isPreIntroExpanded,
    setIsPreIntroExpanded,
    isChordModalVisible,
    selectedChord,
    charPositions,
    slideAnim,
    handleTextLayout,
    handleChordClick,
    closeChordModal,
  } = useSongDetailModal(isVisible);

  // When a suggestion is tapped, simply replace the current song with the
  // selected one. This keeps a single modal instance on screen.
  const handleSuggestionSongDetail = useCallback((suggestionSong: Song) => {
    setCurrentSong(suggestionSong);
  }, []);

  // Don't render anything if modal isn't visible or if no song data
  if (!isVisible || !currentSong) {
    return null;
  }

  const renderLine = (line: Line, lineIndex: number, sectionIndex: number) => {
    const lineKey = `section-${sectionIndex}-line-${lineIndex}`;

    if (line.is_bar_line) {
      return (
        <View key={lineKey} style={styles.line}>
          <ChordBar line={line} onChordPress={handleChordClick} />
        </View>
      );
    }

    return (
      <LyricsLine
        key={lineKey}
        line={line}
        lineIndex={lineIndex}
        sectionIndex={sectionIndex}
        handleChordClick={handleChordClick}
        charPositions={charPositions}
        handleTextLayout={handleTextLayout}
      />
    );
  };
  return (
    <>
      <Modal
        visible={isVisible}
        transparent={true}
        animationType="none"
        onRequestClose={onClose}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={onClose}>
            <View style={styles.backdropTouchable} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.modalContainer,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <ThemedView style={styles.container}>
              <SongDetailHeader title={currentSong.metadata.title} onClose={onClose} />

              <ScrollView
                style={styles.content}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={true}
                persistentScrollbar={true}
              >
                <SongMetadata song={currentSong} />

                {currentSong.preIntro && (
                  <PreIntroSection
                    preIntro={currentSong.preIntro}
                    isExpanded={isPreIntroExpanded}
                    onToggle={() => setIsPreIntroExpanded(!isPreIntroExpanded)}
                  />
                )}

                {currentSong.sections.map((section, index) => (
                  <View key={`section-${index}`} style={styles.section}>
                    <ThemedText style={styles.sectionName}>
                      {section.name}
                    </ThemedText>
                    {section.lines.map((line, lineIndex) =>
                      renderLine(line, lineIndex, index)
                    )}
                  </View>
                ))}

                <SuggestionsSection
                  song={currentSong}
                  onSongDetailOpen={handleSuggestionSongDetail}
                />
              </ScrollView>
            </ThemedView>
          </Animated.View>
        </View>
      </Modal>{" "}
      <ChordDiagramModal
        isVisible={isChordModalVisible}
        onClose={closeChordModal}
        chordName={selectedChord || ""}
        chordShapes={
          selectedChord && currentSong?.chordShapes?.[selectedChord]
            ? currentSong.chordShapes[selectedChord]
            : []
        }
      />
      {/* No nested modal - the current song is replaced in place */}
    </>
  );
};

const styles = StyleSheet.create({
  // =============================================================================
  // MODAL LAYOUT & CONTAINER STYLES
  // =============================================================================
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
    paddingVertical: 16,
    paddingHorizontal: 0,
  },

  // =============================================================================
  // CONTENT AREA STYLES
  // =============================================================================
  content: {
    flex: 1,
    marginTop: 16,
  },
  contentContainer: {
    paddingBottom: 20,
  },

  // =============================================================================
  // SONG SECTIONS STYLES
  // =============================================================================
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
    marginHorizontal: 8,
    borderRadius: 4,
    marginBottom: 20,
    color: "#fff",
  },

  // =============================================================================
  // LINE & TEXT CONTENT STYLES
  // =============================================================================
  line: {
    marginBottom: -(
      LYRICS_LINE_HEIGHT -
      LYRICS_FONT_SIZE -
      LYRICS_TO_CHORD_SPACING -
      CHORD_PILL_HEIGHT
    ),
    marginTop: 0,
    paddingHorizontal: 6,
  },
});
