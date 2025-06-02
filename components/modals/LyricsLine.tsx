import React, { useState, useMemo, useEffect } from "react";
import { View, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const screenWidth = Dimensions.get("window").width;

// Constants from SongDetailModal
const CHORD_FONT_SIZE = 15;
const CHORD_PILL_PADDING = 5;
const CHORD_PILL_MIN_WIDTH = 22;
const CHORD_PILL_HEIGHT = CHORD_FONT_SIZE + CHORD_PILL_PADDING * 2;
const LYRICS_FONT_SIZE = 18;
const LYRICS_TO_CHORD_SPACING = 10;
const LYRICS_LINE_HEIGHT =
  LYRICS_FONT_SIZE + 2 * LYRICS_TO_CHORD_SPACING + CHORD_PILL_HEIGHT;

interface LyricsLineProps {
  line: any;
  lineIndex: number;
  sectionIndex: number;
  handleChordClick: (chordName: string) => void;
  charPositions: any;
  handleTextLayout: (event: any, lineKey: string, lyricsText: string) => void;
}

export default function LyricsLine({
  line,
  lineIndex,
  sectionIndex,
  handleChordClick,
  charPositions,
  handleTextLayout,
}: LyricsLineProps) {
  const [lineShift, setLineShift] = useState(0);
  const lyrics = line.lyrics;
  const chords = line.chords || [];
  const lineKey = `section-${sectionIndex}-line-${lineIndex}`;
  const currentLineData = charPositions[lineKey];

  // Memoize chord calculations to prevent re-renders
  const { visibleChords, wrappedChords, calculatedLineShift } = useMemo(() => {
    const visible: any[] = [];
    const wrapped: any[] = [];
    let newLineShift = 0;

    if (currentLineData?.lines) {
      chords.forEach((chord: any) => {
        const targetLine = currentLineData.lines.find(
          (lineInfo: any) =>
            chord.position >= lineInfo.startIndex &&
            chord.position <= lineInfo.endIndex
        );

        if (targetLine) {
          const relativePosition = chord.position - targetLine.startIndex;
          const leftIndex = Math.floor(relativePosition);
          const rightIndex = Math.ceil(relativePosition);
          const leftX = targetLine.positions[leftIndex]?.x ?? 0;
          const rightX = targetLine.positions[rightIndex]?.x ?? leftX + 8;
          const centerX =
            leftX + (rightX - leftX) * (relativePosition - leftIndex);

          const pillHalfWidth = CHORD_PILL_MIN_WIDTH / 2;
          if (centerX - pillHalfWidth < 0) {
            newLineShift = Math.max(newLineShift, pillHalfWidth - centerX);
            visible.push({ ...chord, centerX });
          } else if (centerX + pillHalfWidth > screenWidth - 32) {
            // Account for padding
            wrapped.push({ ...chord, centerX });
          } else {
            visible.push({ ...chord, centerX });
          }
        } else {
          visible.push(chord); // fallback
        }
      });
    }

    return {
      visibleChords: visible,
      wrappedChords: wrapped,
      calculatedLineShift: newLineShift,
    };
  }, [currentLineData, chords, screenWidth]);

  // Update lineShift when calculation changes
  useEffect(() => {
    setLineShift(calculatedLineShift);
  }, [calculatedLineShift]);

  return (
    <View style={styles.line}>
      {/* Tabs layer */}
      {line.tabs && line.tabs.length > 0 && (
        <View style={styles.tabsLayer}>
          {line.tabs.map((tab: any, tabIndex: number) => (
            <ThemedText key={`tab-${tabIndex}`} style={styles.tabLine}>
              {tab.string}|{tab.notes.map((note: any) => note.fret).join("")}|
            </ThemedText>
          ))}
        </View>
      )}

      {/* Lyrics with positioned chords */}
      {lyrics && (
        <View style={styles.inlineLyricsContainer}>
          <View
            style={[
              styles.lyricsWrapper,
              { transform: [{ translateX: lineShift }] },
            ]}
          >
            {/* Render visible chords */}
            {visibleChords.map((chord, index) => {
              // Calculate position for positioned chords
              let centerX = 0;
              let lineOffset = 0;

              if (currentLineData?.lines) {
                const targetLine = currentLineData.lines.find(
                  (lineInfo: any) =>
                    chord.position >= lineInfo.startIndex &&
                    chord.position <= lineInfo.endIndex
                );

                if (targetLine) {
                  const relativePosition =
                    chord.position - targetLine.startIndex;
                  const leftIndex = Math.floor(relativePosition);
                  const rightIndex = Math.ceil(relativePosition);
                  const leftX = targetLine.positions[leftIndex]?.x ?? 0;
                  const rightX =
                    targetLine.positions[rightIndex]?.x ?? leftX + 8;
                  centerX =
                    leftX + (rightX - leftX) * (relativePosition - leftIndex);

                  const visualLineIndex =
                    currentLineData.lines.indexOf(targetLine);
                  lineOffset =
                    LYRICS_FONT_SIZE +
                    CHORD_PILL_HEIGHT +
                    (currentLineData.lines.length - 1) * LYRICS_LINE_HEIGHT -
                    visualLineIndex * LYRICS_LINE_HEIGHT;
                }
              } else {
                const avgCharWidth = 6;
                centerX = chord.position * avgCharWidth + 16;
              }

              return (
                <TouchableOpacity
                  key={`chord-${index}`}
                  style={[
                    styles.positionedChord,
                    {
                      left: centerX,
                      bottom: lineOffset,
                      transform: [{ translateX: -CHORD_PILL_MIN_WIDTH / 2 }],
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
              onTextLayout={(event) => handleTextLayout(event, lineKey, lyrics)}
            >
              {lyrics}
            </ThemedText>
          </View>

          {/* Render wrapped chords above the next line */}
          {wrappedChords.map((chord, index) => (
            <TouchableOpacity
              key={`wrapped-chord-${index}`}
              style={[
                styles.positionedChord,
                {
                  top: LYRICS_LINE_HEIGHT + 4,
                  left: chord.centerX,
                  transform: [{ translateX: -CHORD_PILL_MIN_WIDTH / 2 }],
                },
              ]}
              activeOpacity={0.7}
              onPress={() => handleChordClick(chord.chord)}
            >
              <ThemedText style={styles.chordText}>{chord.chord}</ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Modifiers display */}
      {line.modifiers?.repeat && (
        <ThemedText style={styles.modifierText}>
          x{line.modifiers.repeat}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
  tabsLayer: {
    marginBottom: 2,
  },
  tabLine: {
    fontFamily: "monospace",
    fontSize: 14,
  },
  inlineLyricsContainer: {
    position: "relative",
  },
  lyricsWrapper: {
    position: "relative",
  },
  positionedChord: {
    position: "absolute",
    zIndex: 10,
    backgroundColor: "#0066cc",
    paddingHorizontal: 6,
    borderRadius: 8,
    height: CHORD_PILL_HEIGHT,
    justifyContent: "center",
    minWidth: CHORD_PILL_MIN_WIDTH,
    alignItems: "center",
  },
  chordText: {
    color: "#fff",
    fontSize: CHORD_FONT_SIZE,
    fontFamily: "Inter_18pt-Bold",
  },
  lyricsText: {
    fontSize: LYRICS_FONT_SIZE,
    fontFamily: "Inter_18pt-Regular",
    lineHeight: LYRICS_LINE_HEIGHT,
    paddingTop: 0,
  },
  modifierText: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    marginTop: 2,
  },
});
