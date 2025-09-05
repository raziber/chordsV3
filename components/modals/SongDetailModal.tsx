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
  TouchableOpacity,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { LyricsWithChords } from "@/components/LyricsWithChords";
import { SectionSeparator } from "@/components/ui/SectionSeparator";
import { Song, Line } from "@/types/song";
import { TabResult } from "@/types/search";
import { ChordDiagramModal } from "./ChordDiagramModal";
import { SongDetailHeader } from "./SongDetailHeader";
import { SongMetadata } from "./SongMetadata";
import { PreIntroSection } from "./PreIntroSection";
import { SuggestionsSection } from "./SuggestionsSection";
import { useSongDetailModal } from "@/hooks/useSongDetailModal";
import { convertLineToLyricsWithChords } from "@/utils/songDataTransformationUtils";
import { ROW_VERTICAL_MARGIN } from "@/constants/chordVisualizerConstants";
import { DotsThreeVertical } from "phosphor-react-native";
import { SongDetailContextMenu } from "./SongDetailContextMenu";
import { AddToPlaylistModal } from "./AddToPlaylistModal";
import DesignSettingsModal from "./DesignSettingsModal";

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
  const [isContextMenuVisible, setIsContextMenuVisible] = useState(false);
  const [isAddToPlaylistModalVisible, setIsAddToPlaylistModalVisible] =
    useState(false);
  const [isDesignSettingsModalVisible, setIsDesignSettingsModalVisible] =
    useState(false);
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

  const handleSuggestionSongDetail = useCallback((suggestionSong: Song) => {
    setCurrentSong(suggestionSong);
  }, []);

  // ======================= Context Menu Handlers =======================
  const handleMenuPress = useCallback(() => {
    setIsContextMenuVisible(true);
  }, []);

  const handleCloseContextMenu = useCallback(() => {
    setIsContextMenuVisible(false);
  }, []);

  const handleAddToPlaylist = useCallback(() => {
    console.log("🎵 Add to playlist:", currentSong?.metadata.title);
    setIsAddToPlaylistModalVisible(true);
  }, [currentSong]);

  const handleCloseAddToPlaylistModal = useCallback(() => {
    setIsAddToPlaylistModalVisible(false);
    setIsContextMenuVisible(false); // Also close context menu
  }, []);

  const handleDesignSettings = useCallback(() => {
    console.log("🎨 Design settings:", currentSong?.metadata.title);
    setIsDesignSettingsModalVisible(true);
  }, [currentSong]);

  const handleCloseDesignSettingsModal = useCallback(() => {
    setIsDesignSettingsModalVisible(false);
    setIsContextMenuVisible(false); // Also close context menu
  }, []);

  // ======================= Helper Functions =======================
  const convertSongToTabResult = useCallback((song: Song): TabResult => {
    return {
      id: song.metadata.songId || Math.random().toString(),
      song_id: song.metadata.songId,
      song_name: song.metadata.title,
      artist_name: song.metadata.artist,
      tab_url: song.metadata.sourceUrl,
      type: song.metadata.type || "tab",
      difficulty: song.metadata.difficulty,
      rating: song.metadata.rating,
      votes: song.metadata.votes,
    };
  }, []);

  const handleShare = useCallback(() => {
    console.log("📤 Share:", currentSong?.metadata.title);
    // TODO: Implement share functionality
  }, [currentSong]);

  const handleDownload = useCallback(() => {
    console.log("💾 Download:", currentSong?.metadata.title);
    // TODO: Implement download functionality
  }, [currentSong]);

  const handleReport = useCallback(() => {
    console.log("🚨 Report:", currentSong?.metadata.title);
    // TODO: Implement report functionality
  }, [currentSong]);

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
              {/* Fixed Menu Button */}
              <TouchableOpacity
                style={styles.menuButton}
                onPress={handleMenuPress}
                activeOpacity={0.7}
              >
                <DotsThreeVertical {...menuIconStyle} />
              </TouchableOpacity>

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

      <SongDetailContextMenu
        visible={isContextMenuVisible}
        onClose={handleCloseContextMenu}
        song={currentSong}
        onAddToPlaylist={handleAddToPlaylist}
        onDesignSettings={handleDesignSettings}
        onShare={handleShare}
        onDownload={handleDownload}
        onReport={handleReport}
      />

      <AddToPlaylistModal
        visible={isAddToPlaylistModalVisible}
        onClose={handleCloseAddToPlaylistModal}
        song={currentSong ? convertSongToTabResult(currentSong) : null}
      />

      <DesignSettingsModal
        visible={isDesignSettingsModalVisible}
        onClose={handleCloseDesignSettingsModal}
      />
    </>
  );
};

// ======================= Icon Styles =======================
const menuIconStyle = {
  size: 28,
  color: "#EBEBEB",
  weight: "bold" as const,
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
    paddingTop: 10,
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
    paddingTop: 16,
    paddingHorizontal: 0,
  },
  menuButton: {
    position: "absolute",
    top: 35,
    right: 16,
    zIndex: 1000,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 22,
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
