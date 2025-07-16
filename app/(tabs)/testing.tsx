/**
 * Testing Screen - Simple chord visualizer with lyrics
 * Author: Razi Berg
 */
import React, { useState, useMemo } from "react";
import { SafeAreaView, StyleSheet, View, Text, Switch } from "react-native";

// ======================= Types =======================
interface CharacterMetrics {
  index: number;
  x: number;
  width: number;
}

interface PositionedChord {
  text: string;
  x: number;
}

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= State =======================
  const originalLyrics = "  23456  ";
  const chordData = [
    { text: "Gm", position: 0 },
    { text: "C", position: 7 },
  ];

  // Process lyrics and chords before measurement
  const trimmedLyrics = originalLyrics.trimEnd();

  // Find leading whitespace
  const leadingWhitespaceMatch = originalLyrics.match(/^(\s*)/);
  const leadingWhitespaceCount = leadingWhitespaceMatch
    ? leadingWhitespaceMatch[1].length
    : 0;

  // Separate chords into pre-line, positioned, and overflow
  const {
    preLineChords,
    positionedChords: chordsToPosition,
    overflowChords,
  } = useMemo(() => {
    const preLine: typeof chordData = [];
    const positioned: typeof chordData = [];
    const overflow: typeof chordData = [];

    chordData.forEach((chord) => {
      if (chord.position < leadingWhitespaceCount) {
        // Chord is above leading whitespace
        preLine.push(chord);
      } else {
        // Adjust position by removing leading whitespace offset
        const adjustedChord = {
          ...chord,
          position: chord.position - leadingWhitespaceCount,
        };

        const trimmedLength = trimmedLyrics.length - leadingWhitespaceCount;
        if (adjustedChord.position < trimmedLength) {
          positioned.push(adjustedChord);
        } else {
          overflow.push(adjustedChord);
        }
      }
    });

    // Sort all arrays by position
    preLine.sort((a, b) => a.position - b.position);
    positioned.sort((a, b) => a.position - b.position);
    overflow.sort((a, b) => a.position - b.position);

    return {
      preLineChords: preLine,
      positionedChords: positioned,
      overflowChords: overflow,
    };
  }, [leadingWhitespaceCount, trimmedLyrics.length]);

  // Final lyrics after trimming both leading and trailing whitespace
  const finalLyrics = trimmedLyrics.trim();

  const [characterMetrics, setCharacterMetrics] = useState<CharacterMetrics[]>(
    []
  );
  const [measurementComplete, setMeasurementComplete] = useState(false);
  const [showDebug, setShowDebug] = useState(false);

  // ======================= Positioned Chords =======================
  const positionedChords = useMemo(() => {
    if (characterMetrics.length === 0) return [];

    return chordsToPosition.map((chord) => {
      const pos = chord.position;
      const charIndex = Math.floor(pos);

      if (charIndex >= 0 && charIndex < characterMetrics.length) {
        const charMetric = characterMetrics[charIndex];

        return {
          text: chord.text,
          x: charMetric.x + charMetric.width * (pos % 1),
        };
      }
      return { text: chord.text, x: 0 };
    });
  }, [characterMetrics, chordsToPosition]);

  // ======================= Render =======================
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>🎵 Chord Visualizer</Text>

        {/* Debug Toggle */}
        <View style={styles.debugToggle}>
          <Switch
            trackColor={{ false: "#4B5563", true: "#3B82F6" }}
            thumbColor={showDebug ? "#FFFFFF" : "#D1D5DB"}
            onValueChange={setShowDebug}
            value={showDebug}
          />
          <Text style={styles.debugLabel}>Debug Mode</Text>
        </View>

        <View style={styles.visualization}>
          {/* Main visualization */}
          <View style={styles.displayContainer}>
            {/* Positioned chords */}
            {measurementComplete &&
              positionedChords.map((chord, index) => (
                <View
                  key={index}
                  style={[
                    styles.chord,
                    {
                      left: chord.x,
                    },
                  ]}
                >
                  <Text style={styles.chordText}>{chord.text}</Text>
                </View>
              ))}

            {/* Lyrics with individual character measurement */}
            <View style={styles.lyricsContainer}>
              {finalLyrics.split("").map((char, index) => (
                <Text
                  key={index}
                  style={styles.lyricsChar}
                  onLayout={(event) => {
                    const { x, width } = event.nativeEvent.layout;
                    setCharacterMetrics((prev) => {
                      const newMetrics = [...prev];
                      newMetrics[index] = { index, x, width };

                      // Check if measurement is complete
                      const isComplete =
                        newMetrics.length === finalLyrics.length &&
                        newMetrics.every((m) => m && m.x !== undefined);
                      if (isComplete && !measurementComplete) {
                        setMeasurementComplete(true);
                      }

                      return newMetrics;
                    });
                  }}
                >
                  {char}
                </Text>
              ))}
            </View>

            {/* Pre-line chords displayed as sequence */}
            {preLineChords.length > 0 && (
              <View style={styles.preLineContainer}>
                <Text style={styles.preLineLabel}>Pre-line chords:</Text>
                <View style={styles.preLineChords}>
                  {preLineChords.map((chord, index) => (
                    <View key={`preline-${index}`} style={styles.preLineChord}>
                      <Text style={styles.preLineChordText}>{chord.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Overflow chords displayed as sequence */}
            {overflowChords.length > 0 && (
              <View style={styles.overflowContainer}>
                <Text style={styles.overflowLabel}>Overflow chords:</Text>
                <View style={styles.overflowChords}>
                  {overflowChords.map((chord, index) => (
                    <View
                      key={`overflow-${index}`}
                      style={styles.overflowChord}
                    >
                      <Text style={styles.overflowChordText}>{chord.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Debug: Show chord position markers */}
            {showDebug &&
              measurementComplete &&
              positionedChords.map((chord, index) => (
                <View
                  key={`chord-marker-${index}`}
                  style={[
                    styles.chordPositionMarker,
                    {
                      left: chord.x,
                    },
                  ]}
                />
              ))}

            {/* Debug: Character start position markers */}
            {showDebug &&
              measurementComplete &&
              characterMetrics.map((metric, index) => (
                <View
                  key={`char-marker-${index}`}
                  style={[
                    styles.charMarker,
                    {
                      left: metric.x,
                    },
                  ]}
                />
              ))}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  content: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#F9FAFB",
    marginBottom: 48,
    textAlign: "center",
  },
  debugToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  debugLabel: {
    color: "#9CA3AF",
    fontSize: 16,
  },
  visualization: {
    position: "relative",
    paddingTop: 40,
  },
  displayContainer: {
    position: "relative",
  },
  lyricsContainer: {
    flexDirection: "row",
    position: "relative",
  },
  lyricsChar: {
    color: "#F3F4F6",
    fontSize: 22,
    letterSpacing: 1,
    lineHeight: 34,
  },
  chord: {
    position: "absolute",
    top: -30,
    backgroundColor: "rgba(248, 113, 113, 0.2)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignItems: "center",
    transform: [{ translateX: "-50%" }],
  },
  chordText: {
    color: "#F87171",
    fontWeight: "bold",
    fontSize: 14,
  },
  charMarker: {
    position: "absolute",
    top: -5,
    width: 0.5,
    height: 40,
    backgroundColor: "#10B981",
    opacity: 0.7,
    transform: [{ translateX: -0.25 }],
  },
  chordPositionMarker: {
    position: "absolute",
    top: -10,
    width: 2,
    height: 50,
    backgroundColor: "#FF6B6B",
    opacity: 0.8,
    zIndex: 5,
    transform: [{ translateX: -1 }],
  },
  overflowContainer: {
    marginTop: 20,
    padding: 12,
    backgroundColor: "rgba(156, 163, 175, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#6B7280",
  },
  overflowLabel: {
    color: "#9CA3AF",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  overflowChords: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  overflowChord: {
    backgroundColor: "rgba(156, 163, 175, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#9CA3AF",
  },
  overflowChordText: {
    color: "#D1D5DB",
    fontSize: 12,
    fontWeight: "600",
  },
  preLineContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  preLineLabel: {
    color: "#60A5FA",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  preLineChords: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  preLineChord: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#60A5FA",
  },
  preLineChordText: {
    color: "#93C5FD",
    fontSize: 12,
    fontWeight: "600",
  },
});

export default ChordVisualizer;
