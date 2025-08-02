/**
 * GroupVisualizationComponent - Visual representation of processed groups
 * Similar to the chord-lyrics-positioning.html visualization
 * Blue boxes repres                               <View
                  style={[
                    styles.blueBox,
                    {
                      left: group.x,
                      top: group.y + (CHORD_FONT_SIZE + BOX_PADDING_VERTICAL * 2) + VERTICAL_SPACING,
                      width: group.blueWidth,
                      // height will be determined by content + padding
                    },
                  ]}>[
                           style={[
                    styles.redBox,
                    {
                      left: group.redX,
                      top: group.y,
                      width: group.redWidth,
                      // height will be determined by content + padding
                    },
                  ]}>  styles.blueBox,
                    {
                      left: group.x,
                      top: group.y + (CHORD_FONT_SIZE + BOX_PADDING_VERTICAL * 2) + VERTICAL_SPACING,
                      width: group.blueWidth,
                      // height will be determined by content + padding
                    },
                  ]}>, red boxes represent chords
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import {
  CHORD_FONT_SIZE,
  CHORD_FONT_WEIGHT,
  LYRICS_FONT_SIZE,
  LYRICS_FONT_WEIGHT,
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

interface GroupVisualizationComponentProps {
  processedGroups: ProcessedGroup[];
  showDebug: boolean;
  containerWidth?: number;
  scale?: number; // Scale factor for everything except chords (default: 1.0)
  chordScale?: number; // Scale factor for chords only (default: 1.0)
}

// ======================= Constants =======================
const VERTICAL_SPACING = 2;
const RED_BOX_MARGIN = 4; // Margin only for red boxes to prevent overlapping
const ROW_MARGIN = 6;
const MIN_BOX_WIDTH = 20; // Minimum width for readability
const RED_BOX_PADDING_VERTICAL = 2; // Small padding for visual appeal

// ======================= Component =======================
export function GroupVisualizationComponent({
  processedGroups,
  showDebug,
  containerWidth = 350,
  scale = 1.0,
  chordScale = 1.0,
}: GroupVisualizationComponentProps) {
  // ======================= Layout Calculation =======================
  const layoutData = React.useMemo(() => {
    if (processedGroups.length === 0) return { groups: [], totalHeight: 0 };

    // Apply scale to spacing and dimensions (but not chords)
    const scaledVerticalSpacing = VERTICAL_SPACING * scale;
    const scaledRedBoxMargin = RED_BOX_MARGIN * scale;
    const scaledRowMargin = ROW_MARGIN * scale;
    const scaledMinBoxWidth = MIN_BOX_WIDTH * scale;
    const scaledRedBoxPaddingVertical = RED_BOX_PADDING_VERTICAL * scale;

    // Use a more generous width for layout calculations since we're using full available width
    const effectiveWidth = Math.max(containerWidth, 300); // Minimum reasonable width

    // Estimate heights based on font sizes plus padding
    const estimatedRedHeight =
      CHORD_FONT_SIZE * chordScale + scaledRedBoxPaddingVertical * 2;
    const estimatedBlueHeight =
      LYRICS_FONT_SIZE * scale + scaledRedBoxPaddingVertical * 2;
    const totalRowHeight =
      estimatedRedHeight + scaledVerticalSpacing + estimatedBlueHeight;

    let currentX = 0;
    let currentY = 0;
    let lastRedBoxEndOnLine = -Infinity;

    const positionedGroups = processedGroups.map((group) => {
      // Use actual measured widths - these come from the measurement components
      // Apply scale to word widths and chord scale to chord widths
      const blueWidth = Math.max(group.wordWidth * scale, scaledMinBoxWidth); // Ensure minimum readable width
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
        let redX_ideal = blueX_tentative + redOffset - redWidth / 2;
        const minRedX = Math.max(0, lastRedBoxEndOnLine + scaledRedBoxMargin);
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
          let redX_ideal = finalBlueX + redOffset - redWidth / 2;
          const minRedX = Math.max(0, lastRedBoxEndOnLine + scaledRedBoxMargin);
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

    const totalHeight = currentY + totalRowHeight;

    return {
      groups: positionedGroups,
      totalHeight,
      scaledVerticalSpacing,
      scaledRedBoxPaddingVertical,
    };
  }, [processedGroups, containerWidth, scale, chordScale]);

  // ======================= Render =======================
  if (processedGroups.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        📊 Group Visualization ({processedGroups.length} groups)
      </Text>

      <View
        style={[
          styles.visualizationContainer,
          {
            width: "100%", // Use full available width
            height: layoutData.totalHeight + 20,
          },
        ]}
      >
        {layoutData.groups.map((group) => (
          <React.Fragment key={group.id}>
            {/* Blue Box (Word) */}
            {group.isWordVisible && (
              <View
                style={[
                  styles.blueBox,
                  {
                    left: group.x,
                    top:
                      group.y +
                      (CHORD_FONT_SIZE * chordScale +
                        RED_BOX_PADDING_VERTICAL * 2) +
                      (layoutData.scaledVerticalSpacing || VERTICAL_SPACING),
                    width: group.blueWidth,
                    // height will be determined by content + padding
                  },
                ]}
              >
                <Text
                  style={[
                    styles.blueBoxText,
                    {
                      fontSize: LYRICS_FONT_SIZE * scale, // Scale lyrics font size
                      fontWeight: LYRICS_FONT_WEIGHT,
                    },
                  ]}
                >
                  {group.type === "chord only"
                    ? group.chords?.[0] || `C${group.id}`
                    : group.wordText || `W${group.id}`}
                </Text>
              </View>
            )}

            {/* Red Box (Chord) */}
            {group.chordInfo && group.chords && group.chords.length > 0 && (
              <View
                style={[
                  styles.redBox,
                  {
                    left: group.redX,
                    top: group.y,
                    width: group.redWidth,
                    paddingVertical:
                      layoutData.scaledRedBoxPaddingVertical ||
                      RED_BOX_PADDING_VERTICAL,
                    // height will be determined by content + padding
                  },
                ]}
              >
                <Text
                  style={[
                    styles.redBoxText,
                    {
                      fontSize: CHORD_FONT_SIZE * chordScale, // Chords now scale with chordScale
                      fontWeight: CHORD_FONT_WEIGHT,
                    },
                  ]}
                >
                  {group.chords[0]}
                </Text>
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
                      left: group.redX + group.redWidth / 2 - 0.5, // Center of red box minus half line width
                      top: group.y - 5, // Start slightly above red box
                      height:
                        CHORD_FONT_SIZE * chordScale +
                        RED_BOX_PADDING_VERTICAL * 2 +
                        (layoutData.scaledVerticalSpacing || VERTICAL_SPACING) +
                        (LYRICS_FONT_SIZE * scale +
                          (layoutData.scaledRedBoxPaddingVertical ||
                            RED_BOX_PADDING_VERTICAL) *
                            2) +
                        10, // Span both boxes plus extra
                    },
                  ]}
                />
              )}
          </React.Fragment>
        ))}
      </View>

      {/* Debug Info */}
      <View style={styles.debugInfo}>
        <Text style={styles.debugText}>
          Container: Full width × {layoutData.totalHeight}px | Groups:{" "}
          {layoutData.groups.length} | Layout: Dynamic heights based on font
          sizes, Gap={layoutData.scaledVerticalSpacing || VERTICAL_SPACING}px |
          Scale: {scale.toFixed(1)}x | Chord Scale: {chordScale.toFixed(1)}x
        </Text>
        <Text style={styles.debugText}>
          Sample widths:{" "}
          {layoutData.groups
            .slice(0, 3)
            .map(
              (g) =>
                `#${g.id}:${g.wordText}=${g.blueWidth.toFixed(1)}px${
                  g.chordInfo
                    ? `,${g.chords?.[0]}=${g.redWidth.toFixed(1)}px`
                    : ""
                }`
            )
            .join(" | ")}
        </Text>
      </View>
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    padding: 4,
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
    position: "relative",
    backgroundColor: "#1a222f",
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#374151",
    borderStyle: "dashed",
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
  },
  redBox: {
    position: "absolute",
    backgroundColor: "#b124248d",
    borderRadius: 2,
    borderWidth: 0,
    borderColor: "#991b1b",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: RED_BOX_PADDING_VERTICAL,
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
    color: "white",
    fontWeight: "500",
    textAlign: "center",
    fontSize: 8,
  },
  blueBoxText: {
    color: "white",
    textAlign: "center",
  },
  redBoxText: {
    color: "white",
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
});
