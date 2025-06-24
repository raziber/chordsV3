// Displays chord diagrams in a modal
// Author: Razi Berg
import React, { useEffect, useRef } from "react";
import {
  View,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

interface ChordShape {
  id: string;
  frets: number[];
  fingers: number[];
  type: string;
  baseDisplayNote?: string;
  fret?: number;
}

interface ChordDiagramModalProps {
  isVisible: boolean;
  onClose: () => void;
  chordName: string;
  chordShapes?: ChordShape[];
}

const { width, height } = Dimensions.get("window");

export const ChordDiagramModal: React.FC<ChordDiagramModalProps> = ({
  isVisible,
  onClose,
  chordName,
  chordShapes = [],
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, fadeAnim, scaleAnim]);

  const renderChordDiagram = (chordShape: ChordShape, index: number) => {
    const strings = ["E", "A", "D", "G", "B", "E"];
    const frets = chordShape.frets;
    const fingers = chordShape.fingers;

    // Calculate the fret range to display
    const minFret = Math.max(1, Math.min(...frets.filter((f) => f > 0)));
    const maxFret = Math.max(...frets.filter((f) => f > 0));
    const fretRange = Math.max(4, maxFret - minFret + 1);
    const startFret = minFret > 1 ? minFret : 1;

    return (
      <View key={index} style={styles.diagramContainer}>
        <ThemedText style={styles.chordTitle}>
          {chordName}{" "}
          {chordShape.type !== "MAJOR"
            ? `(${chordShape.type.toLowerCase()})`
            : ""}
        </ThemedText>

        <View style={styles.diagram}>
          {/* Fret numbers on the left */}
          <View style={styles.fretNumbers}>
            {startFret > 1 && (
              <ThemedText style={styles.fretNumber}>{startFret}fr</ThemedText>
            )}
            {Array.from({ length: fretRange }, (_, i) => (
              <ThemedText key={i} style={styles.fretNumber}>
                {startFret + i}
              </ThemedText>
            ))}
          </View>

          {/* Guitar neck diagram */}
          <View style={styles.neck}>
            {/* Strings (vertical lines) */}
            {strings.map((string, stringIndex) => (
              <View key={stringIndex} style={styles.stringContainer}>
                {/* String name */}
                <ThemedText style={styles.stringName}>{string}</ThemedText>

                {/* String line */}
                <View style={styles.string} />

                {/* Open/muted indicator */}
                <View style={styles.openIndicator}>
                  {frets[stringIndex] === 0 ? (
                    <View style={styles.openCircle} />
                  ) : frets[stringIndex] === -1 ? (
                    <ThemedText style={styles.mutedX}>×</ThemedText>
                  ) : null}
                </View>

                {/* Fret positions */}
                {Array.from({ length: fretRange }, (_, fretIndex) => {
                  const currentFret = startFret + fretIndex;
                  const isPressed = frets[stringIndex] === currentFret;
                  const fingerNumber = isPressed ? fingers[stringIndex] : 0;

                  return (
                    <View key={fretIndex} style={styles.fretPosition}>
                      {isPressed && (
                        <View style={styles.fingerDot}>
                          {fingerNumber > 0 && (
                            <ThemedText style={styles.fingerNumber}>
                              {fingerNumber}
                            </ThemedText>
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            ))}

            {/* Fret lines (horizontal) */}
            {Array.from({ length: fretRange + 1 }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.fretLine,
                  { top: 40 + i * 35 },
                  i === 0 && startFret === 1 ? styles.nutLine : {},
                ]}
              />
            ))}
          </View>
        </View>

        {/* Fingering pattern */}
        <View style={styles.fingeringInfo}>
          <ThemedText style={styles.fingeringTitle}>Fingering:</ThemedText>
          <View style={styles.fingeringPattern}>
            {strings.map((string, stringIndex) => (
              <View key={stringIndex} style={styles.fingeringItem}>
                <ThemedText style={styles.fingeringString}>{string}</ThemedText>
                <ThemedText style={styles.fingeringFret}>
                  {frets[stringIndex] === -1
                    ? "×"
                    : frets[stringIndex] === 0
                      ? "0"
                      : frets[stringIndex]}
                </ThemedText>
                <ThemedText style={styles.fingeringFinger}>
                  {fingers[stringIndex] === 0 ? "-" : fingers[stringIndex]}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  if (!isVisible) {
    return null;
  }

  // Use the first chord shape if available, or show a placeholder
  const primaryShape = chordShapes.length > 0 ? chordShapes[0] : null;

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdropTouchable} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            styles.modalContainer,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.header}>
            <ThemedText style={styles.modalTitle}>{chordName} Chord</ThemedText>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            {primaryShape ? (
              renderChordDiagram(primaryShape, 0)
            ) : (
              <View style={styles.noDataContainer}>
                <ThemedText style={styles.noDataText}>
                  Chord diagram not available for {chordName}
                </ThemedText>
                <ThemedText style={styles.noDataSubtext}>
                  This chord may be a complex or uncommon variation.
                </ThemedText>
              </View>
            )}

            {/* Alternative shapes indicator */}
            {chordShapes.length > 1 && (
              <View style={styles.alternativesInfo}>
                <ThemedText style={styles.alternativesText}>
                  +{chordShapes.length - 1} alternative fingering
                  {chordShapes.length > 2 ? "s" : ""} available
                </ThemedText>
              </View>
            )}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  backdropTouchable: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    maxWidth: width * 0.9,
    maxHeight: height * 0.8,
    minWidth: 320,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "Inter_18pt-Bold",
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: 20,
  },
  diagramContainer: {
    alignItems: "center",
  },
  chordTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-SemiBold",
    marginBottom: 20,
    textAlign: "center",
  },
  diagram: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  fretNumbers: {
    marginRight: 8,
    paddingTop: 40,
  },
  fretNumber: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    height: 35,
    textAlign: "center",
    color: "#666",
  },
  neck: {
    position: "relative",
    width: 200,
    height: 180,
  },
  stringContainer: {
    position: "absolute",
    width: 2,
    height: "100%",
    alignItems: "center",
  },
  stringName: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 4,
    height: 16,
  },
  string: {
    width: 2,
    flex: 1,
    backgroundColor: "#333",
    position: "absolute",
    top: 20,
    bottom: 0,
  },
  openIndicator: {
    position: "absolute",
    top: 2,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  openCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#333",
    backgroundColor: "transparent",
  },
  mutedX: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Bold",
    color: "#666",
  },
  fretPosition: {
    position: "absolute",
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  fingerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#0066cc",
    justifyContent: "center",
    alignItems: "center",
  },
  fingerNumber: {
    fontSize: 10,
    fontFamily: "Inter_18pt-Bold",
    color: "#fff",
  },
  fretLine: {
    position: "absolute",
    left: -10,
    right: -10,
    height: 1,
    backgroundColor: "#666",
  },
  nutLine: {
    height: 3,
    backgroundColor: "#333",
  },
  fingeringInfo: {
    marginTop: 20,
    width: "100%",
  },
  fingeringTitle: {
    fontSize: 14,
    fontFamily: "Inter_18pt-SemiBold",
    marginBottom: 8,
  },
  fingeringPattern: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  fingeringItem: {
    alignItems: "center",
  },
  fingeringString: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 2,
  },
  fingeringFret: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    marginBottom: 2,
  },
  fingeringFinger: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#666",
  },
  noDataContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  noDataText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Medium",
    textAlign: "center",
    marginBottom: 8,
  },
  noDataSubtext: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#666",
    textAlign: "center",
  },
  alternativesInfo: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    alignItems: "center",
  },
  alternativesText: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#666",
  },
});
