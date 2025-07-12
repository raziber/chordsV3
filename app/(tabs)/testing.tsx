/**
 * Testing Screen - Chord Visualizer for testing chord positioning and lyrics
 * Author: Razi Berg
 */
import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  Platform,
} from "react-native";

// ======================= Types =======================
interface Chord {
  id: number;
  base: string;
  aug: string;
  bass: string;
  pos: string;
}

interface ChordWithText extends Chord {
  text: string;
  posNum: number;
}

interface ChordInputProps {
  chord: Chord;
  onUpdate: (chord: Chord) => void;
  onRemove: () => void;
}

interface ChordPosition {
  chord: string;
  position: number; // character index
}

interface CharacterMetrics {
  index: number;
  x: number;
  width: number;
  character: string;
}

interface MeasuredChordPosition {
  chord: string;
  x: number;
  width: number;
  characterIndex: number;
}

interface LineData {
  chars: string[];
  y: number;
  charStartIndex: number;
  charEndIndex: number;
  marginTop?: number;
  chords?: ChordWithText[];
}

interface PositionedChord extends ChordWithText {
  left: number;
  top: number;
}

interface VisualizationData {
  lines: LineData[];
  positionedChords: PositionedChord[];
  preLyricWidth: number;
}

// ======================= Helper Components =======================
const ChordInput = ({ chord, onUpdate, onRemove }: ChordInputProps) => (
  <View style={styles.chordInputGroup}>
    <View style={styles.chordInputsRow}>
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Base</Text>
        <TextInput
          style={styles.input}
          placeholder="G"
          placeholderTextColor="#6B7280"
          value={chord.base}
          onChangeText={(text) => onUpdate({ ...chord, base: text })}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Aug.</Text>
        <TextInput
          style={styles.input}
          placeholder="maj7"
          placeholderTextColor="#6B7280"
          value={chord.aug}
          onChangeText={(text) => onUpdate({ ...chord, aug: text })}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Bass</Text>
        <TextInput
          style={styles.input}
          placeholder="B"
          placeholderTextColor="#6B7280"
          value={chord.bass}
          onChangeText={(text) => onUpdate({ ...chord, bass: text })}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Position</Text>
        <TextInput
          style={styles.input}
          placeholder="0.5"
          placeholderTextColor="#6B7280"
          value={chord.pos}
          onChangeText={(text) => onUpdate({ ...chord, pos: text })}
          keyboardType="numeric"
        />
      </View>
    </View>
    <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
      <Text style={styles.removeBtnText}>&times;</Text>
    </TouchableOpacity>
  </View>
);

// ======================= Main Visualizer Component =======================

const ChordVisualizer = () => {
  const [lyrics, setLyrics] = useState("Hello World");
  const [chords, setChords] = useState<Chord[]>([
    { id: 1, base: "C", aug: "", bass: "", pos: "0.5" },
    { id: 2, base: "G", aug: "", bass: "", pos: "1" },
    { id: 3, base: "Am", aug: "", bass: "", pos: "8" },
  ]);
  const [showDebug, setShowDebug] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [characterMetrics, setCharacterMetrics] = useState<CharacterMetrics[]>(
    []
  );
  const [isAccurateMeasured, setIsAccurateMeasured] = useState(false);
  const [measurementComplete, setMeasurementComplete] = useState(false);

  // ======================= Accurate Text Measurement =======================

  const measureTextAccurately = useCallback((text: string) => {
    // This will be populated by onLayout callbacks from individual character measurements
    return new Promise<CharacterMetrics[]>((resolve) => {
      const metrics: CharacterMetrics[] = [];
      let measuredCount = 0;

      // Set up a callback system for when all measurements are complete
      const checkComplete = () => {
        if (measuredCount === text.length) {
          // Sort by index to ensure correct order
          metrics.sort((a, b) => a.index - b.index);
          resolve(metrics);
        }
      };

      // Return measurement handlers for each character
      const handlers = text.split("").map((char, index) => ({
        character: char,
        index,
        onLayout: (event: any) => {
          const { x, width } = event.nativeEvent.layout;
          metrics[index] = {
            index,
            x,
            width,
            character: char,
          };
          measuredCount++;
          checkComplete();
        },
      }));

      // Store handlers for the render phase
      (measureTextAccurately as any).currentHandlers = handlers;
    });
  }, []);

  // Reset measurements when lyrics change
  useEffect(() => {
    setCharacterMetrics([]);
    setMeasurementComplete(false);
    setIsAccurateMeasured(false);
  }, [lyrics]);

  // ======================= State & Memoization =======================

  const handleSetChords = (newChords: Chord[]) => {
    setChords(newChords);
  };

  const handleSetLyrics = (newLyrics: string) => {
    setLyrics(newLyrics);
  };

  const addChordInput = () => {
    const newChord: Chord = {
      id: Date.now(),
      base: "",
      aug: "",
      bass: "",
      pos: "",
    };
    handleSetChords([...chords, newChord]);
  };

  const updateChord = (index: number, updatedChord: Chord) => {
    const newChords = [...chords];
    newChords[index] = updatedChord;
    handleSetChords(newChords);
  };

  const removeChord = (index: number) => {
    handleSetChords(chords.filter((_, i) => i !== index));
  };

  // ======================= Positioning Logic =======================

  // Process chord data
  const validChordData = useMemo(() => {
    const validChords: ChordWithText[] = chords
      .map((c) => ({
        ...c,
        text: `${c.base || ""}${c.aug || ""}${c.bass ? "/" + c.bass : ""}`,
        posNum: parseFloat(c.pos),
      }))
      .filter((c) => c.base && !isNaN(c.posNum))
      .sort((a, b) => a.posNum - b.posNum);

    return validChords;
  }, [chords]);

  // Calculate positioned chords based on Skia measurements
  const positionedChords = useMemo(() => {
    if (characterMetrics.length === 0) {
      return [];
    }

    const positioned: MeasuredChordPosition[] = [];

    validChordData.forEach((chord) => {
      const pos = chord.posNum;

      // Handle fractional positions (e.g., 0.5 = center of character 0)
      if (pos % 1 === 0.5) {
        const charIndex = Math.floor(pos);
        if (charIndex >= 0 && charIndex < characterMetrics.length) {
          const charMetric = characterMetrics[charIndex];
          positioned.push({
            chord: chord.text,
            x: charMetric.x + charMetric.width / 2,
            width: charMetric.width,
            characterIndex: charIndex,
          });
        }
      }
      // Handle whole number positions (e.g., 1 = start of character 1)
      else if (pos % 1 === 0) {
        const charIndex = Math.floor(pos);
        if (charIndex >= 0 && charIndex < characterMetrics.length) {
          const charMetric = characterMetrics[charIndex];
          positioned.push({
            chord: chord.text,
            x: charMetric.x,
            width: charMetric.width,
            characterIndex: charIndex,
          });
        }
      }
      // Handle positions beyond the lyrics
      else if (pos >= lyrics.length) {
        const lastChar = characterMetrics[characterMetrics.length - 1];
        if (lastChar) {
          positioned.push({
            chord: chord.text,
            x: lastChar.x + lastChar.width + 20,
            width: 0,
            characterIndex: characterMetrics.length,
          });
        }
      }
    });

    return positioned;
  }, [validChordData, characterMetrics, lyrics.length]);

  // ======================= Render ======================

  // ======================= Render =======================

  // ======================= Render =======================

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.mainContainer}>
          <Text style={styles.title}>🎵 Chord Visualizer</Text>

          <View style={styles.inputSection}>
            <Text style={styles.label}>1. Enter Lyrics Line</Text>
            <TextInput
              style={styles.lyricsInput}
              value={lyrics}
              onChangeText={handleSetLyrics}
              placeholder="e.g., Yesterday, all my troubles..."
              placeholderTextColor="#6B7280"
            />
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.label}>2. Add Chords</Text>
            {chords.map((chord, index) => (
              <ChordInput
                key={chord.id}
                chord={chord}
                onUpdate={(updatedChord) => updateChord(index, updatedChord)}
                onRemove={() => removeChord(index)}
              />
            ))}
            <View style={styles.controlsGroup}>
              <View style={styles.debugToggleContainer}>
                <Switch
                  trackColor={{ false: "#4B5563", true: "#3B82F6" }}
                  thumbColor={showDebug ? "#FFFFFF" : "#D1D5DB"}
                  onValueChange={setShowDebug}
                  value={showDebug}
                />
                <Text style={styles.debugLabel}>Show Debug Lines</Text>
              </View>
              <View style={styles.debugToggleContainer}>
                <Switch
                  trackColor={{ false: "#4B5563", true: "#3B82F6" }}
                  thumbColor={showMarkers ? "#FFFFFF" : "#D1D5DB"}
                  onValueChange={setShowMarkers}
                  value={showMarkers}
                />
                <Text style={styles.debugLabel}>Show Markers</Text>
              </View>
              <TouchableOpacity onPress={addChordInput} style={styles.addBtn}>
                <Text style={styles.addBtnText}>Add Chord</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.vizTitle}>✨ Visualization</Text>
          <View style={styles.visualizingSection}>
            {/* Debug info */}
            {showDebug && (
              <View style={styles.debugInfoContainer}>
                <Text style={styles.debugInfoText}>
                  Debug Info: {validChordData.length} valid chords,{" "}
                  {isAccurateMeasured
                    ? "Accurately measured"
                    : "Using fallback"}{" "}
                  ({characterMetrics.length} chars)
                </Text>
                <Text style={styles.debugInfoText}>Lyrics: "{lyrics}"</Text>
                {validChordData.map((chord, i) => (
                  <Text key={i} style={styles.debugInfoText}>
                    Chord {i}: "{chord.text}" at position {chord.posNum}
                  </Text>
                ))}
                {positionedChords.map((chord, i) => (
                  <Text key={`pos-${i}`} style={styles.debugInfoText}>
                    Positioned {i}: "{chord.chord}" at x={chord.x.toFixed(1)}
                  </Text>
                ))}
              </View>
            )}

            {/* Step 1: Simple visualization (fallback) */}
            <View style={styles.simpleVisualization}>
              <Text style={styles.stepTitle}>Step 1: Simple Layout</Text>
              <View style={styles.chordsRow}>
                {validChordData.map((chord, index) => (
                  <View key={index} style={styles.simpleChord}>
                    <Text style={styles.chordText}>{chord.text}</Text>
                    <Text style={styles.positionText}>pos: {chord.posNum}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.lyricsRow}>
                <Text style={styles.lyricsText}>{lyrics}</Text>
              </View>
            </View>

            {/* Step 2: Skia-measured positioned visualization */}
            <View style={styles.positionedVisualization}>
              <Text style={styles.stepTitle}>
                Step 2: Accurate Measurement{" "}
                {isAccurateMeasured ? "✅" : "⚠️ Fallback"}
              </Text>

              {/* Show character measurement layer */}
              <View style={styles.visibleMeasurementLayer}>
                <Text style={styles.measurementLabel}>
                  Character measurements ({lyrics.length} characters):
                </Text>

                {/* Measurement layer - individual Text components for accurate measurement */}
                <View style={styles.measurementContainer}>
                  {/* Visible lyrics for reference */}
                  <Text style={styles.lyricsText}>{lyrics}</Text>

                  {/* Individual character measurement overlay - flex row for correct positioning */}
                  <View style={styles.measurementOverlay}>
                    <View style={{ flexDirection: "row" }}>
                      {lyrics.split("").map((char, index) => (
                        <Text
                          key={index}
                          style={styles.invisibleMeasureChar}
                          onLayout={(event) => {
                            const { x, width } = event.nativeEvent.layout;
                            setCharacterMetrics((prev) => {
                              const newMetrics = [...prev];
                              newMetrics[index] = {
                                index,
                                x,
                                width,
                                character: char,
                              };

                              // Check if measurement is complete
                              const isComplete =
                                newMetrics.length === lyrics.length &&
                                newMetrics.every((m) => m && m.x !== undefined);
                              if (isComplete && !measurementComplete) {
                                setMeasurementComplete(true);
                                setIsAccurateMeasured(true);
                              }

                              return newMetrics;
                            });
                          }}
                        >
                          {char}
                        </Text>
                      ))}
                    </View>
                  </View>
                </View>

                <Text style={styles.debugText}>
                  Progress:{" "}
                  {
                    characterMetrics.filter((m) => m && m.x !== undefined)
                      .length
                  }
                  /{lyrics.length} characters measured
                </Text>

                {/* Debug: Show measured character widths */}
                {showDebug && characterMetrics.length > 0 && (
                  <View style={styles.widthDebugContainer}>
                    <Text style={styles.debugText}>Character metrics:</Text>
                    <Text style={styles.debugText}>
                      {characterMetrics
                        .map((metric, i) =>
                          metric
                            ? `"${metric.character}":${metric.width.toFixed(1)}`
                            : `"${lyrics[i]}":?`
                        )
                        .join(", ")}
                    </Text>
                  </View>
                )}
              </View>

              {/* Show positioned result */}
              {measurementComplete && characterMetrics.length > 0 && (
                <View style={styles.positionedResult}>
                  <Text style={styles.measurementLabel}>
                    Positioned result:
                  </Text>
                  <View style={styles.positionedLayer}>
                    {/* Container for both chords and lyrics with same coordinate system */}
                    <View style={styles.charMeasurementRow}>
                      {/* Positioned chords */}
                      {positionedChords.map((chord, index) => (
                        <View
                          key={index}
                          style={[
                            styles.positionedChord,
                            {
                              left: chord.x,
                              top: -25,
                            },
                          ]}
                        >
                          {showDebug && <View style={styles.debugLine} />}
                          <Text style={styles.chordText}>{chord.chord}</Text>
                        </View>
                      ))}

                      {/* Lyrics with individual character measurement for debug markers */}
                      <View
                        style={{ flexDirection: "row", position: "relative" }}
                      >
                        {lyrics.split("").map((char, index) => (
                          <View key={index} style={{ position: "relative" }}>
                            <Text
                              style={styles.lyricsText}
                              onLayout={(event) => {
                                // This measures the actual visible character positions
                                if (showDebug) {
                                  const { x, width } = event.nativeEvent.layout;
                                  // Update a separate state for visible character positions if needed
                                  // For now, we'll use the layout directly for marker positioning
                                }
                              }}
                            >
                              {char}
                            </Text>
                            {/* Debug markers positioned relative to each visible character */}
                            {showMarkers && characterMetrics[index] && (
                              <React.Fragment>
                                {/* Start marker */}
                                <View
                                  style={[
                                    styles.debugMarker,
                                    styles.startMarker,
                                    { left: 0 },
                                  ]}
                                >
                                  <Text style={styles.markerText}>
                                    S{index}
                                  </Text>
                                </View>
                                {/* Center marker - positioned at 50% of character width */}
                                <View
                                  style={[
                                    styles.debugMarker,
                                    styles.centerMarker,
                                    {
                                      left: "50%",
                                      transform: [{ translateX: -1 }],
                                    },
                                  ]}
                                >
                                  <Text style={styles.markerText}>
                                    C{index}
                                  </Text>
                                </View>
                                {/* End marker - positioned at 100% of character width */}
                                <View
                                  style={[
                                    styles.debugMarker,
                                    styles.endMarker,
                                    {
                                      left: "100%",
                                      transform: [{ translateX: -2 }],
                                    },
                                  ]}
                                >
                                  <Text style={styles.markerText}>
                                    E{index}
                                  </Text>
                                </View>
                              </React.Fragment>
                            )}
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ======================= Styles =======================

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#111827" },
  scrollContainer: {
    padding: Platform.OS === "web" ? 32 : 16,
    alignItems: "center",
  },
  mainContainer: {
    width: "100%",
    maxWidth: 800,
    backgroundColor: "#1F2937",
    borderRadius: 12,
    padding: Platform.OS === "web" ? 32 : 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#F9FAFB",
    borderBottomWidth: 2,
    borderColor: "#3B82F6",
    paddingBottom: 8,
    marginBottom: 24,
  },
  inputSection: {
    marginBottom: 24,
    gap: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#9CA3AF",
    marginBottom: -4,
  },
  lyricsInput: {
    padding: 12,
    backgroundColor: "#374151",
    borderWidth: 1,
    borderColor: "#4B5563",
    borderRadius: 8,
    color: "#F3F4F6",
    fontSize: 16,
  },
  chordInputGroup: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    backgroundColor: "rgba(55, 65, 81, 0.5)",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#4B5563",
  },
  chordInputsRow: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
  },
  inputContainer: {
    flex: 1,
    gap: 4,
  },
  inputLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  input: {
    width: "100%",
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: "#4B5563",
    borderWidth: 1,
    borderColor: "#6B7280",
    borderRadius: 6,
    color: "#F3F4F6",
  },
  removeBtn: {
    height: 38,
    width: 38,
    backgroundColor: "#4B5563",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  removeBtnText: {
    color: "#D1D5DB",
    fontSize: 24,
    fontWeight: "bold",
    lineHeight: 28,
  },
  controlsGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  debugToggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  debugLabel: {
    color: "#9CA3AF",
    userSelect: "none",
  },
  addBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#2563EB",
    borderRadius: 8,
  },
  addBtnText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "#374151",
    marginVertical: 16,
  },
  vizTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#F9FAFB",
    marginBottom: 16,
  },
  visualizingSection: {
    marginTop: 16,
    paddingBottom: 16,
    minHeight: 150, // Ensure there's space to render
  },
  simpleLyricsContainer: {
    padding: 20,
    backgroundColor: "rgba(55, 65, 81, 0.3)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#4B5563",
    marginBottom: 16,
  },
  debugText: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic",
    marginTop: 8,
    textAlign: "center",
  },
  measurementContainer: {
    position: "relative",
  },
  measurementOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    pointerEvents: "none", // Don't interfere with touch events
  },
  invisibleMeasureChar: {
    color: "transparent", // Invisible text but preserves layout
    fontSize: 22,
    letterSpacing: 1,
    lineHeight: 34,
    // Match the exact styling of lyricsText for accurate measurement
  },
  visualizationContainer: {
    paddingTop: 40,
  },
  lyricsText: {
    color: "#F3F4F6",
    fontSize: 22,
    letterSpacing: 1,
    lineHeight: 34,
    flexWrap: "wrap",
  },
  chord: {
    position: "absolute",
    alignItems: "center",
    backgroundColor: "rgba(248, 113, 113, 0.1)", // Add background for visibility
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3,
    // The transform centers the chord on its 'left' coordinate
    transform: [{ translateX: -50 }],
  },
  chordText: {
    color: "#F87171",
    fontWeight: "bold",
    fontSize: 15,
  },
  debugLine: {
    position: "absolute",
    width: 1,
    backgroundColor: "#60A5FA",
    // Extends above and below the chord text
    height: "200%",
    top: "-50%",
    zIndex: -1,
  },
  debugInfoContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    padding: 12,
    borderRadius: 6,
    marginBottom: 16,
  },
  debugInfoText: {
    color: "#60A5FA",
    fontSize: 12,
    fontFamily: "monospace",
    marginBottom: 2,
  },
  simpleVisualization: {
    backgroundColor: "rgba(55, 65, 81, 0.3)",
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#4B5563",
  },
  chordsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
    minHeight: 50,
  },
  simpleChord: {
    backgroundColor: "rgba(248, 113, 113, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignItems: "center",
  },
  positionText: {
    color: "#9CA3AF",
    fontSize: 10,
    marginTop: 2,
  },
  lyricsRow: {
    backgroundColor: "rgba(243, 244, 246, 0.1)",
    padding: 12,
    borderRadius: 4,
  },
  stepTitle: {
    color: "#9CA3AF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  positionedVisualization: {
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#22C55E",
    marginTop: 16,
    minHeight: 100,
  },
  measurementLayer: {
    position: "absolute",
    opacity: 0,
    top: 40,
    left: 20,
    right: 20,
  },
  positionedLayer: {
    position: "relative",
    paddingTop: 40,
  },
  positionedChord: {
    position: "absolute",
    alignItems: "center",
    backgroundColor: "rgba(34, 197, 94, 0.2)",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    transform: [{ translateX: "-50%" }],
  },
  visibleMeasurementLayer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  measurementLabel: {
    color: "#9CA3AF",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  measuredChar: {
    padding: 1,
  },
  measuredCharComplete: {
    backgroundColor: "rgba(34, 197, 94, 0.3)",
  },
  measuredCharPending: {
    backgroundColor: "rgba(239, 68, 68, 0.3)",
  },
  positionedResult: {
    padding: 12,
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#22C55E",
  },
  lyricsContainer: {
    flexDirection: "row",
  },
  charMeasurementRow: {
    flexDirection: "row",
    flexWrap: "nowrap", // Keep characters on same line
  },
  charMeasurementBox: {
    borderWidth: 1,
    borderColor: "#6B7280",
    minWidth: 20,
    minHeight: 30,
    alignItems: "center",
    justifyContent: "center",
    margin: 1,
  },
  charText: {
    color: "#F3F4F6",
    fontSize: 18,
    fontWeight: "600",
  },
  charIndex: {
    color: "#9CA3AF",
    fontSize: 10,
    position: "absolute",
    bottom: 1,
    right: 1,
  },
  positionGrid: {
    marginBottom: 8,
    padding: 8,
    backgroundColor: "rgba(156, 163, 175, 0.1)",
    borderRadius: 4,
  },
  gridLabel: {
    color: "#9CA3AF",
    fontSize: 10,
    marginBottom: 4,
  },
  gridRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  gridMarker: {
    borderWidth: 1,
    borderColor: "#9CA3AF",
    minWidth: 20,
    minHeight: 20,
    alignItems: "center",
    justifyContent: "center",
    margin: 1,
    backgroundColor: "rgba(156, 163, 175, 0.2)",
  },
  gridNumber: {
    color: "#9CA3AF",
    fontSize: 10,
    fontWeight: "bold",
  },
  // Debug marker styles
  debugMarker: {
    position: "absolute",
    top: -50,
    width: 2,
    height: 60,
    alignItems: "center",
    justifyContent: "flex-start",
    zIndex: 10,
  },
  startMarker: {
    backgroundColor: "#10B981", // Green for start
  },
  centerMarker: {
    backgroundColor: "#3B82F6", // Blue for center
  },
  endMarker: {
    backgroundColor: "#EF4444", // Red for end
  },
  markerText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "bold",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: 2,
    borderRadius: 2,
  },
  widthDebugContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 4,
  },
});

export default ChordVisualizer;
