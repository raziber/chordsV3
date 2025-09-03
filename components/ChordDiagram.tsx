/**
 * ChordDiagram Component - Renders a monochromatic guitar chord diagram
 *
 * Displays fretboard diagrams with optional finger numbers and barre chords.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from "react";
import { View, Text, StyleSheet } from "react-native";

// ======================= Types =======================
interface BarreProps {
  fret: number;
  start: number;
  end: number;
  finger?: number | string;
}

interface ChordDiagramProps {
  name: string;
  frets: number[]; // -1 mute, 0 open, >0 fret
  fingers?: (number | string | null)[];
  barres?: BarreProps[];
}

// ======================= Constants =======================
const STRING_COUNT = 6;
const FRET_COUNT = 4;
const DIAGRAM_WIDTH = 120;
const DIAGRAM_HEIGHT = 160;
const DOT_SIZE = 16;
const MARKER_HEIGHT = 20;
const MARKER_ADJUST = 6;
const CONTAINER_MARGIN = 8;
const NAME_FONT_SIZE = 16;
const NAME_MARGIN_BOTTOM = 4;
const FRET_LABEL_LEFT = -24;
const FRET_LABEL_TOP = 40;
const FRET_LABEL_SIZE = 12;
const LINE_COLOR = "#fff";
const TEXT_COLOR = "#000";

// ======================= Subcomponents =======================
const FingerDot = ({
  left,
  top,
  label,
}: {
  left: number;
  top: number;
  label?: number | string | null;
}) => (
  <View style={[styles.dot, { left, top }]}>
    {label ? <Text style={styles.dotLabel}>{label}</Text> : null}
  </View>
);

const BarreView = ({
  left,
  width,
  top,
  label,
}: {
  left: number;
  width: number;
  top: number;
  label?: number | string;
}) => (
  <View style={[styles.barre, { left, width, top }]}>
    {label ? <Text style={styles.barreLabel}>{label}</Text> : null}
  </View>
);

// ======================= Component =======================
export function ChordDiagram({
  name,
  frets,
  fingers = [],
  barres = [],
}: ChordDiagramProps) {
  const activeFrets = frets.filter((f) => f > 0);
  const minFret = activeFrets.length ? Math.min(...activeFrets) : 1;
  const baseFret = minFret > 1 ? minFret : 1;
  const stringSpacing = DIAGRAM_WIDTH / (STRING_COUNT - 1);
  const fretSpacing = DIAGRAM_HEIGHT / FRET_COUNT;

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{name}</Text>
      <View style={styles.markerRow}>
        {frets.map((fret, index) => {
          const left = index * stringSpacing - MARKER_ADJUST;
          if (fret === -1) {
            return (
              <Text key={`m${index}`} style={[styles.marker, { left }]}>
                x
              </Text>
            );
          }
          if (fret === 0) {
            return (
              <Text key={`o${index}`} style={[styles.marker, { left }]}>
                o
              </Text>
            );
          }
          return null;
        })}
      </View>
      <View style={styles.diagram}>
        {Array.from({ length: STRING_COUNT }, (_, i) => (
          <View
            key={`s${i}`}
            style={[styles.string, { left: i * stringSpacing }]}
          />
        ))}
        {Array.from({ length: FRET_COUNT + 1 }, (_, i) => (
          <View key={`f${i}`} style={[styles.fret, { top: i * fretSpacing }]} />
        ))}
        {frets.map((fret, index) => {
          if (fret > 0) {
            const top = (fret - baseFret + 0.5) * fretSpacing - DOT_SIZE / 2;
            const left = index * stringSpacing - DOT_SIZE / 2;
            const label = fingers[index];
            return (
              <FingerDot
                key={`d${index}`}
                left={left}
                top={top}
                label={label}
              />
            );
          }
          return null;
        })}
        {barres.map((barreItem, index) => (
          <BarreView
            key={`barre${index}`}
            left={barreItem.start * stringSpacing - DOT_SIZE / 2}
            width={(barreItem.end - barreItem.start) * stringSpacing + DOT_SIZE}
            top={(barreItem.fret - baseFret + 0.5) * fretSpacing - DOT_SIZE / 2}
            label={barreItem.finger}
          />
        ))}
        {baseFret > 1 && (
          <Text
            style={[
              styles.fretLabel,
              { position: "absolute" },
              {
                // position the label relative to the diagram's right edge
                // this places the label just to the left of the diagram without relying on a fixed left offset
                right: DIAGRAM_WIDTH + 12,
                top: fretSpacing / 2 - FRET_LABEL_SIZE / 2 - 2,
              },
            ]}
          >
            {`${baseFret}fr`}
          </Text>
        )}
      </View>
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    margin: CONTAINER_MARGIN,
  },
  name: {
    fontSize: NAME_FONT_SIZE,
    marginBottom: NAME_MARGIN_BOTTOM,
    color: LINE_COLOR,
  },
  markerRow: {
    width: DIAGRAM_WIDTH,
    height: MARKER_HEIGHT,
    position: "relative",
  },
  marker: {
    position: "absolute",
    top: 0,
    color: LINE_COLOR,
  },
  diagram: {
    width: DIAGRAM_WIDTH,
    height: DIAGRAM_HEIGHT,
    position: "relative",
  },
  string: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: LINE_COLOR,
  },
  fret: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: LINE_COLOR,
  },
  dot: {
    position: "absolute",
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: LINE_COLOR,
    justifyContent: "center",
    alignItems: "center",
  },
  dotLabel: {
    color: TEXT_COLOR,
    fontSize: 10,
    fontWeight: "bold",
  },
  barre: {
    position: "absolute",
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: LINE_COLOR,
    justifyContent: "center",
    alignItems: "center",
  },
  barreLabel: {
    color: TEXT_COLOR,
    fontSize: 10,
    fontWeight: "bold",
  },
  fretLabel: {
    color: LINE_COLOR,
    fontSize: FRET_LABEL_SIZE,
  },
});

export default ChordDiagram;
