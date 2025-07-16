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
  const chordData = [{ text: "iiii", position: 1.5 }];

  const [characterMetrics, setCharacterMetrics] = useState<CharacterMetrics[]>(
    []
  );
  const [measurementComplete, setMeasurementComplete] = useState(false);
  const [showDebug, setShowDebug] = useState(false);

  // ======================= Positioned Chords =======================
  const positionedChords = useMemo(() => {
    if (characterMetrics.length === 0) return [];

    return chordData.map((chord) => {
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
});

export default ChordVisualizer;
