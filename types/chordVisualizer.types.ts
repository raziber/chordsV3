/**
 * Type definitions for chord visualizer
 * Author: Razi Berg
 */

export interface WordMetrics {
  wordIndex: number;
  charStartIndex: number;
  charEndIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RelativeCharacterMetrics {
  charIndex: number;
  wordIndex: number;
  relativeX: number;
  width: number;
}

export interface LineBreakInfo {
  lineIndex: number;
  wordStartIndex: number;
  wordEndIndex: number;
  charStartIndex: number;
  charEndIndex: number;
  y: number;
  height: number;
}

export interface LineCharacterMetrics {
  charIndex: number;
  lineIndex: number;
  positionInLine: number;
  x: number;
  y: number;
  width: number;
}

export interface PositionedChord {
  text: string;
  lineIndex: number;
  x: number;
}

export interface ChordMetrics {
  chordIndex: number;
  text: string;
  width: number;
  height: number;
}

export interface ChordData {
  text: string;
  position: number;
}

export interface WordWithSpaces {
  word: string;
  charStart: number;
  charEnd: number;
}

export interface LineEndPosition {
  lineIndex: number;
  endX: number;
}

export interface ChordVisualizerState {
  wordMetrics: WordMetrics[];
  relativeCharMetrics: Map<number, RelativeCharacterMetrics>;
  lineBreaks: LineBreakInfo[];
  lineCharMetrics: LineCharacterMetrics[];
  measurementComplete: boolean;
  showDebug: boolean;
  startTime: number | null;
  completionTime: number | null;
}
