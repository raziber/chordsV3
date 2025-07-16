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
  const lyrics = "MMMiii";
  const chordData = [{ text: "C", position: 1 }];

  const [characterMetrics, setCharacterMetrics] = useState<CharacterMetrics[]>(
    []
  );
  const [measurementComplete, setMeasurementComplete] = useState(false);
  const [showDebug, setShowDebug] = useState(false);

  // ======================= Positioned Chords =======================
  const positionedChords = useMemo(() => {
    if (characterMetrics.length === 0) return [];

    return chordData.map((chord) => {
      const charIndex = Math.floor(chord.position);
      if (charIndex >= 0 && charIndex < characterMetrics.length) {
        const charMetric = characterMetrics[charIndex];
        return {
          text: chord.text,
          x: charMetric.x,
        };
      }
      return { text: chord.text, x: 0 };
    });
  }, [characterMetrics]);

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
                  {/* Debug: Vertical line at chord center */}
                  {showDebug && <View style={styles.debugLine} />}
                </View>
              ))}

            {/* Lyrics with individual character measurement */}
            <View style={styles.lyricsContainer}>
              {lyrics.split("").map((char, index) => (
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
                        newMetrics.length === lyrics.length &&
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

            {/* Debug: Show character metrics as text */}
            {showDebug && measurementComplete && (
              <View style={styles.debugInfo}>
                <Text style={styles.debugText}>
                  Character positions:{" "}
                  {characterMetrics
                    .map((m, i) => `${i}:${m.x.toFixed(1)}`)
                    .join(", ")}
                </Text>
              </View>
            )}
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
  },
  chordText: {
    color: "#F87171",
    fontWeight: "bold",
    fontSize: 14,
  },
  debugLine: {
    position: "absolute",
    left: "50%",
    top: -10,
    width: 1,
    height: 50,
    backgroundColor: "#60A5FA",
    transform: [{ translateX: -0.5 }],
  },
  charMarker: {
    position: "absolute",
    top: -5,
    width: 0.5,
    height: 40,
    backgroundColor: "#10B981",
    opacity: 0.7,
  },
  debugInfo: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    padding: 8,
    borderRadius: 4,
  },
  debugText: {
    color: "#60A5FA",
    fontSize: 10,
    fontFamily: "monospace",
  },
});

export default ChordVisualizer;
