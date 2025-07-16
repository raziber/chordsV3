/**
 * Testing Screen - Simple chord visualizer with lyrics
 * Author: Razi Berg
 */
import React, { useState, useMemo, useEffect } from "react";
import { SafeAreaView, StyleSheet, View, Text, Switch } from "react-native";

// ======================= Types =======================
interface WordMetrics {
  wordIndex: number;
  charStartIndex: number;
  charEndIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CharacterMetrics {
  charIndex: number;
  x: number;
  y: number;
  width: number;
}

interface PositionedChord {
  text: string;
  x: number;
}

// ======================= Component =======================
const ChordVisualizer = () => {
  // ======================= State =======================
  const originalLyrics =
    "MMMMMMMMMMMMMMM MMMMMMMMMMMMM MMMMMMMM iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii";
  const chordData = [
    { text: "Gm", position: 0 },
    { text: "C", position: 79 },
    { text: "A", position: 3 },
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

  // Split lyrics into words while preserving spaces
  const wordsWithSpaces = useMemo(() => {
    const words: { word: string; charStart: number; charEnd: number }[] = [];
    let charIndex = 0;

    // Split by spaces but keep track of character positions
    const parts = finalLyrics.split(/(\s+)/);

    // Group words with their trailing spaces
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (part.length > 0 && !/^\s+$/.test(part)) {
        // This is a word (not just whitespace)
        let wordWithSpace = part;

        // Check if next part is whitespace and add it to this word
        if (i + 1 < parts.length && /^\s+$/.test(parts[i + 1])) {
          wordWithSpace += parts[i + 1];
          i++; // Skip the next iteration since we consumed the space
        }

        words.push({
          word: wordWithSpace,
          charStart: charIndex,
          charEnd: charIndex + wordWithSpace.length - 1,
        });

        charIndex += wordWithSpace.length;
      }
    }

    return words;
  }, [finalLyrics]);

  const [wordMetrics, setWordMetrics] = useState<WordMetrics[]>([]);
  const [characterMetrics, setCharacterMetrics] = useState<CharacterMetrics[]>(
    []
  );
  const [measurementComplete, setMeasurementComplete] = useState(false);
  const [showDebug, setShowDebug] = useState(false);

  // Update character positions when word metrics change
  useEffect(() => {
    if (wordMetrics.length > 0 && characterMetrics.length > 0) {
      setCharacterMetrics((prev) =>
        prev.map((charMetric) => {
          // Find which word this character belongs to
          const wordIndex = wordsWithSpaces.findIndex(
            (word) =>
              charMetric.charIndex >= word.charStart &&
              charMetric.charIndex <= word.charEnd
          );

          if (wordIndex >= 0 && wordMetrics[wordIndex]) {
            const wordMetric = wordMetrics[wordIndex];
            const charRelativeX =
              charMetric.x - (wordMetrics[wordIndex]?.x || 0);

            return {
              ...charMetric,
              x: wordMetric.x + charRelativeX,
              y: wordMetric.y,
            };
          }

          return charMetric;
        })
      );
    }
  }, [wordMetrics, wordsWithSpaces]);

  // Update measurement completion based on both word and character metrics
  useEffect(() => {
    const wordsComplete =
      wordMetrics.length === wordsWithSpaces.length &&
      wordMetrics.every((w) => w.x !== undefined);

    const expectedCharCount = wordsWithSpaces.reduce(
      (total, word) => total + word.word.length,
      0
    );
    const charsComplete = characterMetrics.length >= expectedCharCount;

    console.log("Measurement status:", {
      wordsComplete,
      charsComplete,
      wordMetricsLength: wordMetrics.length,
      expectedWords: wordsWithSpaces.length,
      charMetricsLength: characterMetrics.length,
      expectedCharCount,
      measurementComplete,
    });

    if (wordsComplete && charsComplete && !measurementComplete) {
      console.log("Setting measurement complete to true");
      setMeasurementComplete(true);
    }
  }, [wordMetrics, characterMetrics, wordsWithSpaces, measurementComplete]);

  // ======================= Positioned Chords =======================
  const positionedChords = useMemo(() => {
    if (characterMetrics.length === 0) return [];

    return chordsToPosition.map((chord) => {
      const pos = chord.position;
      const charIndex = Math.floor(pos);

      // Find the character metric for this position
      const charMetric = characterMetrics.find(
        (char) => char.charIndex === charIndex
      );

      if (charMetric) {
        // Calculate position within the character if needed
        const fractionInChar = pos % 1;

        return {
          text: chord.text,
          x: charMetric.x + fractionInChar * charMetric.width,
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
          <Text style={styles.debugLabel}>
            Debug Mode {showDebug ? "ON" : "OFF"} - Words: {wordMetrics.length},
            Chars: {characterMetrics.length}, Complete:{" "}
            {measurementComplete ? "YES" : "NO"}
          </Text>
        </View>

        <View style={styles.visualization}>
          {/* Main visualization */}
          <View style={styles.displayContainer}>
            {/* Positioned chords */}
            {positionedChords.map((chord, index) => (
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

            {/* Lyrics with individual word and character measurement */}
            <View style={styles.lyricsContainer}>
              {wordsWithSpaces.map((wordData, index) => (
                <View
                  key={index}
                  style={styles.wordContainer}
                  onLayout={(event) => {
                    const { x, y, width, height } = event.nativeEvent.layout;
                    setWordMetrics((prev) => {
                      const newMetrics = [...prev];
                      newMetrics[index] = {
                        wordIndex: index,
                        charStartIndex: wordData.charStart,
                        charEndIndex: wordData.charEnd,
                        x,
                        y,
                        width,
                        height,
                      };

                      return newMetrics;
                    });
                  }}
                >
                  {/* Individual character measurement within word */}
                  <View style={styles.characterContainer}>
                    {wordData.word.split("").map((char, charIndex) => (
                      <Text
                        key={`${index}-${charIndex}`}
                        style={styles.lyricsChar}
                        onLayout={(event) => {
                          const { x, width } = event.nativeEvent.layout;
                          const absoluteCharIndex =
                            wordData.charStart + charIndex;

                          setCharacterMetrics((prev) => {
                            const newMetrics = [...prev];
                            const existingIndex = newMetrics.findIndex(
                              (m) => m.charIndex === absoluteCharIndex
                            );

                            // Get word metrics - we'll update later when word metrics are available
                            const wordMetric = wordMetrics[index];
                            const absoluteX = wordMetric ? wordMetric.x + x : x;
                            const absoluteY = wordMetric ? wordMetric.y : 0;

                            const charMetric = {
                              charIndex: absoluteCharIndex,
                              x: absoluteX,
                              y: absoluteY,
                              width,
                            };

                            if (existingIndex >= 0) {
                              newMetrics[existingIndex] = charMetric;
                            } else {
                              newMetrics.push(charMetric);
                            }

                            console.log(
                              `Character ${absoluteCharIndex} (${char}) measured at x:${absoluteX}, y:${absoluteY}`
                            );

                            return newMetrics;
                          });
                        }}
                      >
                        {char}
                      </Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>

            {/* Debug: Show chord position markers */}
            {showDebug &&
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

            {/* Debug: Word start position markers */}
            {showDebug &&
              wordMetrics.map((metric, index) => (
                <View
                  key={`word-marker-${index}`}
                  style={[
                    styles.wordMarker,
                    {
                      left: metric.x,
                      top: metric.y - 5, // Position marker relative to the word's line
                    },
                  ]}
                />
              ))}

            {/* Debug: Character start position markers */}
            {showDebug &&
              characterMetrics.map((charMetric) => (
                <View
                  key={`char-marker-${charMetric.charIndex}`}
                  style={[
                    styles.charMarker,
                    {
                      left: charMetric.x,
                      top: charMetric.y - 5, // Position marker relative to the character's line
                    },
                  ]}
                />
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
                  <View key={`overflow-${index}`} style={styles.overflowChord}>
                    <Text style={styles.overflowChordText}>{chord.text}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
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
    borderWidth: 1,
    borderColor: "#00ff6eff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#F9FAFB",
    marginBottom: 48,
    textAlign: "center",
    borderWidth: 1,
    borderColor: "#00ff6eff",
  },
  debugToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#00ff6eff",
  },
  debugLabel: {
    color: "#9CA3AF",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#00ff6eff",
  },
  visualization: {
    position: "relative",
    paddingTop: 40,
    borderWidth: 1,
    borderColor: "#ffffffff",
  },
  displayContainer: {
    position: "relative",
    borderColor: "#eeff00ff",
    borderWidth: 1,
  },
  lyricsContainer: {
    flexDirection: "row",
    position: "relative",
    flexWrap: "wrap",
  },
  wordContainer: {
    // Container for each word - no extra styling needed, just for layout measurement
  },
  characterContainer: {
    flexDirection: "row",
    // Container for individual characters within a word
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
  wordMarker: {
    position: "absolute",
    top: -5,
    width: 1,
    height: 40,
    backgroundColor: "#10B981",
    opacity: 0.7,
    transform: [{ translateX: -0.5 }],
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
