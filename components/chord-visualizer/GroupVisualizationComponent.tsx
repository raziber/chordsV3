/**
 * GroupVisualizationComponent - Visual representation of processed groups
 * Uses row-based layout with hybrid positioning for efficient vertical space usage
 * Blue boxes represent lyrics, red boxes represent chords
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from "react-native";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { hexToRgba } from "@/utils/hexToRgba";
import {
  CHORD_FONT_SIZE,
  CHORD_FONT_WEIGHT,
  LYRICS_FONT_SIZE,
  LYRICS_FONT_WEIGHT,
  ROW_VERTICAL_MARGIN,
} from "@/constants/chordVisualizerConstants";

// ======================= Types =======================
interface ProcessedGroup {
  id: number;
  type: "word only" | "chord only" | "word-chord" | "multi-chord";
  wordWidth: number;
  wordText?: string;
  isWordVisible: boolean;
  start: number;
  end: number;
  chords?: string[];
  chordInfo?: {
    width: number;
    centerOffset: number;
  };
}

interface PositionedGroup extends ProcessedGroup {
  x: number;
  y: number;
  redX: number;
  blueWidth: number;
  redWidth: number;
}

interface RowData {
  yPosition: number;
  groups: PositionedGroup[];
  height: number;
  hasVisibleLyrics: boolean;
  hasChords: boolean;
}

interface GroupVisualizationComponentProps {
  processedGroups: ProcessedGroup[];
  showDebug: boolean;
  scale?: number; // Scale factor for everything except chords (default: 1.0)
  chordScale?: number; // Scale factor for chords only (default: 1.0)
  hideContainer?: boolean; // Hide the container wrapper and title (default: false)
  onChordPress?: (chordName: string) => void; // Optional chord click handler
}

// ======================= Constants =======================
// Basic layout constants
const VERTICAL_SPACING = 1;
const CHORD_BOX_HORIZONTAL_MARGIN = 4; // Margin only for chord boxes to prevent overlapping
const MIN_BOX_WIDTH = 20; // Minimum width for readability
const CHORD_BOX_PADDING_VERTICAL = 3; // Small padding for visual appeal
const CONTAINER_PADDING = 4; // Container padding - should match styles.container.padding

// Text rendering constants
const TEXT_LINE_HEIGHT_FACTOR = 1.1; // React Native text line height factor
const ROW_HEIGHT_BUFFER = 2; // Small buffer to prevent overflow

// Layout positioning constants
const CHORD_CENTER_DIVISOR = 2; // For calculating center position of chords

// Debug constants
const DEBUG_TEXT_SIZE = 10;
const DEBUG_LINE_OFFSET = 0.5; // Half line width offset for center line marker
const DEBUG_BORDER_WIDTH = 1; // Debug border width
const DEBUG_TEXT_PADDING = 2; // Debug text horizontal padding
const DEBUG_Z_INDEX = 10; // Z-index for debug elements

// ======================= Component =======================
export function GroupVisualizationComponent({
  processedGroups,
  showDebug,
  scale = 1.0,
  chordScale = 1.0,
  hideContainer = false,
  onChordPress,
}: GroupVisualizationComponentProps) {
  // ======================= Layout Calculation =======================
  const [containerWidth, setContainerWidth] = React.useState(0);
  const { accentColor } = useAccentColor();

  // Modal state for showing chord details when a chord box is tapped
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedChord, setSelectedChord] = React.useState<string | null>(null);

  const handleOpenChordModal = (chordName: string) => {
    setSelectedChord(chordName);
    setModalVisible(true);
  };

  const handleCloseChordModal = () => {
    setModalVisible(false);
    setSelectedChord(null);
  };

  const layoutData = React.useMemo(() => {
    if (processedGroups.length === 0 || containerWidth === 0)
      return { rows: [], totalHeight: 0 };

    // Apply scale to spacing and dimensions (but not chords)
    const scaledVerticalSpacing = VERTICAL_SPACING * scale;
    const scaledChordBoxMargin = CHORD_BOX_HORIZONTAL_MARGIN * scale;
    const scaledRowMargin = ROW_VERTICAL_MARGIN * scale;
    const scaledMinBoxWidth = MIN_BOX_WIDTH * scale;
    const scaledChordBoxPaddingVertical = CHORD_BOX_PADDING_VERTICAL * scale;

    // Use the actual container width measured from the parent, minus padding
    const effectiveWidth = containerWidth - CONTAINER_PADDING * 2; // Subtract left and right padding

    // Estimate heights based on font sizes plus padding
    const estimatedRedHeight =
      CHORD_FONT_SIZE * chordScale + scaledChordBoxPaddingVertical * 2;
    const estimatedBlueHeight =
      LYRICS_FONT_SIZE * scale + scaledChordBoxPaddingVertical * 2;
    const totalRowHeight =
      estimatedRedHeight + scaledVerticalSpacing + estimatedBlueHeight;

    let currentX = 0;
    let currentY = 0;
    let lastRedBoxEndOnLine = -Infinity;

    const positionedGroups = processedGroups.map((group) => {
      // Use actual measured widths - these come from the measurement components
      // Apply scale to word widths and chord scale to chord widths
      const blueWidth = group.wordWidth * scale;
      const redWidth = group.chordInfo?.width
        ? Math.max(
            group.chordInfo.width * chordScale,
            MIN_BOX_WIDTH * chordScale
          ) // Chords now scale with chordScale
        : 0;
      const redOffset = (group.chordInfo?.centerOffset || 0) * scale; // Scale the offset though

      let blueX_tentative = currentX;
      let finalBlueX = blueX_tentative;
      let finalRedX = 0;
      let groupEndPosition;

      if (group.chordInfo && group.chords && group.chords.length > 0) {
        // Has red box
        let redX_ideal =
          blueX_tentative + redOffset - redWidth / CHORD_CENTER_DIVISOR;
        const minRedX = Math.max(0, lastRedBoxEndOnLine + scaledChordBoxMargin);
        const shift = Math.max(0, minRedX - redX_ideal);
        finalBlueX = blueX_tentative + shift;
        finalRedX = redX_ideal + shift;
        groupEndPosition = Math.max(
          finalBlueX + blueWidth,
          finalRedX + redWidth
        );
      } else {
        // Blue only
        groupEndPosition = finalBlueX + blueWidth;
      }

      // Check if we need to wrap to next line
      if (groupEndPosition > effectiveWidth && finalBlueX > 0) {
        currentY += totalRowHeight + scaledRowMargin;
        currentX = 0;
        lastRedBoxEndOnLine = -Infinity;
        finalBlueX = currentX;

        if (group.chordInfo && group.chords && group.chords.length > 0) {
          let redX_ideal =
            finalBlueX + redOffset - redWidth / CHORD_CENTER_DIVISOR;
          const minRedX = Math.max(
            0,
            lastRedBoxEndOnLine + scaledChordBoxMargin
          );
          const shift = Math.max(0, minRedX - redX_ideal);
          finalBlueX = finalBlueX + shift;
          finalRedX = redX_ideal + shift;
          groupEndPosition = Math.max(
            finalBlueX + blueWidth,
            finalRedX + redWidth
          );
        } else {
          groupEndPosition = finalBlueX + blueWidth;
        }
      }

      const positionedGroup = {
        ...group,
        x: finalBlueX,
        y: currentY,
        redX: finalRedX,
        blueWidth,
        redWidth,
      };

      if (group.chordInfo && group.chords && group.chords.length > 0) {
        lastRedBoxEndOnLine = finalRedX + redWidth;
      }
      // Blue boxes have no margin - position next blue box immediately after current one
      currentX = finalBlueX + blueWidth;

      return positionedGroup;
    });

    // ======================= Organize groups into rows =======================
    const rowsMap = new Map<number, PositionedGroup[]>();
    positionedGroups.forEach((group) => {
      if (!rowsMap.has(group.y)) {
        rowsMap.set(group.y, []);
      }
      rowsMap.get(group.y)!.push(group);
    });

    // Convert to array and calculate row heights
    const rows: RowData[] = Array.from(rowsMap.entries())
      .sort(([a], [b]) => a - b) // Sort by y position
      .map(([yPosition, rowGroups]) => {
        // Check what content exists in this row
        const hasVisibleLyricsInRow = rowGroups.some(
          (group) => group.isWordVisible
        );
        const hasChordsInRow = rowGroups.some(
          (group) => group.chordInfo && group.chords && group.chords.length > 0
        );

        // Calculate height based on content
        let rowHeight = 0;
        if (hasChordsInRow) {
          // Chord height includes font size + padding
          // Add line height factor to account for React Native text rendering
          const chordFontHeight =
            CHORD_FONT_SIZE * chordScale * TEXT_LINE_HEIGHT_FACTOR;
          const chordHeight =
            chordFontHeight + scaledChordBoxPaddingVertical * 2; // Use scaled padding
          rowHeight = chordHeight; // Start with chord height

          if (hasVisibleLyricsInRow) {
            // Add spacing between chords and lyrics
            const spacing = scaledVerticalSpacing * 2; // Use scaled spacing for consistency
            // Lyrics height (add line height factor)
            const lyricsFontHeight =
              LYRICS_FONT_SIZE * scale * TEXT_LINE_HEIGHT_FACTOR;
            // Total row height = chord height + spacing + lyrics height
            rowHeight = chordHeight + spacing + lyricsFontHeight;
          }
        } else if (hasVisibleLyricsInRow) {
          // Only lyrics, no chords - font size with line height
          rowHeight = LYRICS_FONT_SIZE * scale * TEXT_LINE_HEIGHT_FACTOR;
        }

        // Add a small buffer to prevent overflow
        rowHeight += ROW_HEIGHT_BUFFER;

        return {
          yPosition,
          groups: rowGroups,
          height: rowHeight,
          hasVisibleLyrics: hasVisibleLyricsInRow,
          hasChords: hasChordsInRow,
        };
      });

    return {
      rows,
      totalHeight: 0, // Will be calculated naturally by React Native
      scaledVerticalSpacing,
      scaledChordBoxPaddingVertical,
      scaledRowMargin,
    };
  }, [processedGroups, containerWidth, scale, chordScale]);

  // ======================= Container Measurement =======================
  const handleLayout = (event: any) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  // ======================= Render =======================
  if (processedGroups.length === 0) {
    return null;
  }

  return (
    <View
      style={hideContainer ? undefined : styles.container}
      onLayout={handleLayout}
    >
      {!hideContainer && (
        <Text style={styles.title}>
          📊 Group Visualization ({processedGroups.length} groups)
        </Text>
      )}

      {containerWidth > 0 && (
        <View style={styles.visualizationContainer}>
          {layoutData.rows.map((row, rowIndex) => (
            <View
              key={`row-${row.yPosition}`}
              style={[
                styles.rowContainer,
                {
                  minHeight: row.height,
                  marginBottom:
                    rowIndex < layoutData.rows.length - 1
                      ? layoutData.scaledRowMargin || ROW_VERTICAL_MARGIN
                      : 0,
                  // Debug: Add border to see actual row boundaries
                  ...(showDebug && {
                    borderWidth: DEBUG_BORDER_WIDTH,
                    borderColor: "#ff0000",
                    backgroundColor: "rgba(255, 0, 0, 0.1)",
                  }),
                },
              ]}
            >
              {/* Debug: Show calculated row height and borders */}
              {showDebug && (
                <Text
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 0,
                    fontSize: DEBUG_TEXT_SIZE,
                    color: "#ff0000",
                    backgroundColor: "rgba(255,255,255,0.8)",
                    paddingHorizontal: DEBUG_TEXT_PADDING,
                    zIndex: DEBUG_Z_INDEX,
                  }}
                >
                  {row.height.toFixed(1)}px
                </Text>
              )}
              {row.groups.map((group) => (
                <React.Fragment key={group.id}>
                  {/* Blue Box (Word) - anchored to bottom of row */}
                  {group.isWordVisible && (
                    <View
                      style={[
                        styles.blueBox,
                        {
                          left: group.x,
                          bottom: 0, // Anchor to bottom of row
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.blueBoxText,
                          {
                            fontSize: LYRICS_FONT_SIZE * scale,
                            fontWeight: LYRICS_FONT_WEIGHT,
                            lineHeight:
                              LYRICS_FONT_SIZE *
                              scale *
                              TEXT_LINE_HEIGHT_FACTOR,
                          },
                        ]}
                      >
                        {group.type === "chord only"
                          ? group.chords?.[0] || `C${group.id}`
                          : group.wordText || `W${group.id}`}
                      </Text>
                    </View>
                  )}

                  {/* Red Box (Chord) - anchored to top of row */}
                  {group.chordInfo &&
                    group.chords &&
                    group.chords.length > 0 && (
                      <View
                        style={[
                          styles.redBox,
                          {
                            left: group.redX,
                            top: 0, // Anchor to top of row
                            width: group.redWidth,
                            paddingVertical:
                              layoutData.scaledChordBoxPaddingVertical,
                            backgroundColor: hexToRgba(accentColor, 0.2),
                            borderColor: accentColor,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          onPress={() => {
                            const chordName = group.chords?.[0];
                            if (!chordName) return;
                            // Call external handler if provided
                            onChordPress && onChordPress(chordName);
                            // Always open the local modal for quick details
                            handleOpenChordModal(chordName);
                          }}
                          activeOpacity={0.75}
                          style={{
                            flex: 1,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={[
                              styles.redBoxText,
                              {
                                fontSize: CHORD_FONT_SIZE * chordScale,
                                fontWeight: CHORD_FONT_WEIGHT,
                                lineHeight:
                                  CHORD_FONT_SIZE *
                                  chordScale *
                                  TEXT_LINE_HEIGHT_FACTOR,
                              },
                            ]}
                          >
                            {group.chords?.[0] || "C"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}

                  {/* Debug: Center line marker for chords */}
                  {showDebug &&
                    group.chordInfo &&
                    group.chords &&
                    group.chords.length > 0 && (
                      <View
                        style={[
                          styles.centerLineMarker,
                          {
                            left:
                              group.redX +
                              group.redWidth / CHORD_CENTER_DIVISOR -
                              DEBUG_LINE_OFFSET,
                            top: 0, // Start at the top of the red box
                            height: row.height, // Span the entire row height plus extra
                          },
                        ]}
                      />
                    )}
                </React.Fragment>
              ))}
            </View>
          ))}
        </View>
      )}

      {/* Modal for chord details */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseChordModal}
      >
        <Pressable style={styles.modalOverlay} onPress={handleCloseChordModal}>
          <View style={[styles.modalContent, { borderColor: accentColor }]}>
            <Text style={styles.modalTitle}>Chord</Text>
            <Text style={styles.modalChordName}>{selectedChord}</Text>
            <TouchableOpacity
              onPress={handleCloseChordModal}
              style={[styles.modalCloseButton, { borderColor: accentColor }]}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
} // ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    padding: CONTAINER_PADDING, // Use the constant to keep it in sync
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#f59e0b",
    marginBottom: 8,
  },
  visualizationContainer: {
    borderColor: "#ced4deff",
    borderWidth: 0,
  },
  rowContainer: {
    position: "relative",
    width: "100%",
    borderWidth: 0,
    borderColor: "#e9eef5ff",
  },
  blueBox: {
    position: "absolute",
    borderRadius: 0,
    borderWidth: 0,
    borderColor: "#edeef3ff",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingVertical: 0,
    paddingHorizontal: 0,
    zIndex: 1,
    overflow: "visible",
  },
  redBox: {
    position: "absolute",
    borderRadius: 3,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    zIndex: 2,
  },
  centerLineMarker: {
    position: "absolute",
    width: 1,
    backgroundColor: "#f59e0b", // Orange color to stand out
    opacity: 0.8,
    zIndex: 3, // Above both boxes
  },
  boxText: {
    fontWeight: "500",
    textAlign: "center",
    fontSize: 8,
  },
  blueBoxText: {
    color: "#cccccc",
    textAlign: "left",
    flexWrap: "nowrap",
    overflow: "visible",
  },
  redBoxText: {
    color: "#eeeeee",
    textAlign: "center",
  },
  debugInfo: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#111827",
    borderRadius: 4,
  },
  debugText: {
    fontSize: 10,
    color: "#9ca3af",
    fontFamily: "monospace",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#000",
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
  },
  modalTitle: {
    color: "#f59e0b",
    fontWeight: "700",
    fontSize: 14,
    marginBottom: 8,
  },
  modalChordName: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  modalCloseButton: {
    alignSelf: "flex-end",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  modalCloseText: {
    color: "#f59e0b",
    fontWeight: "600",
  },
});
