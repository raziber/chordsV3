/**
 * Modal for displaying detailed song information including lyrics, chords, and metadata
 * Author: Razi Berg
 */

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Modal,
  View,
  ScrollView,
  StyleSheet,
  Animated,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { LyricsWithChords } from "@/components/LyricsWithChords";
import { SectionSeparator } from "@/components/ui/SectionSeparator";
import { Song, Line } from "@/types/song";
import { ChordDiagramModal } from "./ChordDiagramModal";
import { SongDetailHeader } from "./SongDetailHeader";
import { SongMetadata } from "./SongMetadata";
import { PreIntroSection } from "./PreIntroSection";
import { SuggestionsSection } from "./SuggestionsSection";
import { useSongDetailModal } from "@/hooks/useSongDetailModal";
import { convertLineToLyricsWithChords } from "@/utils/songDataTransformationUtils";
import { ROW_VERTICAL_MARGIN } from "@/constants/chordVisualizerConstants";
import SystemNavigationBar from "react-native-system-navigation-bar";

const TRANSLUCENT_COLOR = "translucent";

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
  const [currentSong, setCurrentSong] = useState<Song | null>(song);
  const scrollViewRef = useRef<ScrollView>(null);

  const {
    isChordModalVisible,
    selectedChord,
    slideAnim,
    handleChordClick,
    closeChordModal,
  } = useSongDetailModal(isVisible);

  useEffect(() => {
    if (isVisible) {
      setCurrentSong(song);
    }
  }, [isVisible, song]);

  useEffect(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    closeChordModal();
  }, [currentSong, closeChordModal]);

  useEffect(() => {
    if (isVisible) {
      SystemNavigationBar.setNavigationColor(TRANSLUCENT_COLOR);
      SystemNavigationBar.setNavigationBarDividerColor(TRANSLUCENT_COLOR);
      SystemNavigationBar.setNavigationBarContrastEnforced(false);
      SystemNavigationBar.setFitsSystemWindows(false);
    }
  }, [isVisible]);

  const handleSuggestionSongDetail = useCallback((suggestionSong: Song) => {
    setCurrentSong(suggestionSong);
  }, []);

  if (!isVisible || !currentSong) {
    return null;
  }

  const renderLine = (line: Line, lineIndex: number, sectionIndex: number) => {
    const songKey = `${currentSong.metadata.title}-${currentSong.metadata.artist}`;
    const lineKey = `${songKey}-section-${sectionIndex}-line-${lineIndex}`;
    const { lyrics, chords } = convertLineToLyricsWithChords(line);

    return (
      <View key={lineKey} style={styles.line}>
        <LyricsWithChords
          lyrics={lyrics}
          chords={chords}
          containerStyle={styles.lyricsWithChordsContainer}
          onChordPress={handleChordClick}
        />
        {line.modifiers?.repeat && (
          <ThemedText style={styles.modifierText}>
            x{line.modifiers.repeat}
          </ThemedText>
        )}
      </View>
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
              <SafeAreaView style={styles.safeArea} edges={['top']}>
                <ScrollView
                  ref={scrollViewRef}
                  style={styles.content}
                  contentContainerStyle={styles.contentContainer}
                  showsVerticalScrollIndicator={true}
                  persistentScrollbar={true}
                >
                  <SongDetailHeader
                    title={currentSong.metadata.title}
                    onClose={onClose}
                  />

                  <SongMetadata song={currentSong} />

                {currentSong.preIntro && (
                  <PreIntroSection preIntro={currentSong.preIntro} />
                )}

                {currentSong.sections.map((section, index) => {
                  const songKey = `${currentSong.metadata.title}-${currentSong.metadata.artist}`;
                  return (
                    <View
                      key={`${songKey}-section-${index}`}
                      style={styles.section}
                    >
                      <SectionSeparator title={section.name} />
                      {section.lines.map((line, lineIndex) =>
                        renderLine(line, lineIndex, index)
                      )}
                    </View>
                  );
                })}

                <SuggestionsSection
                  song={currentSong}
                  onSongDetailOpen={handleSuggestionSongDetail}
                />
              </ScrollView>
              </SafeAreaView>
            </ThemedView>
          </Animated.View>
        </View>
      </Modal>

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
    backgroundColor: "#000000ff",
  },
  safeArea: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 0,
  },
  content: {
    flex: 1,
    marginTop: 16,
  },
  contentContainer: {
    paddingBottom: 100,
    borderWidth: 0,
    borderColor: "#444",
  },
  section: {
    marginBottom: 16,
    borderWidth: 0,
    borderColor: "#444",
  },
  line: {
    marginBottom: ROW_VERTICAL_MARGIN,
    paddingHorizontal: 6,
  },
  lyricsWithChordsContainer: {
    backgroundColor: "transparent",
  },
  modifierText: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    marginTop: 2,
  },
});
