/**
 * Custom hook for chord measurement logic
 * Author: Razi Berg
 */
import { useState, useEffect, useMemo } from "react";

interface ChordMetrics {
  chordIndex: number;
  text: string;
  width: number;
  height: number;
}

interface ChordData {
  text: string;
  position: number;
}

export const useChordMeasurement = (
  preLineChords: ChordData[],
  positionedChords: ChordData[],
  overflowChords: ChordData[]
) => {
  const [chordMetrics, setChordMetrics] = useState<ChordMetrics[]>([]);
  const [chordMeasurementComplete, setChordMeasurementComplete] =
    useState(false);
  const [positionedChordMetrics, setPositionedChordMetrics] = useState<
    ChordMetrics[]
  >([]);
  const [
    positionedChordMeasurementComplete,
    setPositionedChordMeasurementComplete,
  ] = useState(false);
  const [overflowChordMetrics, setOverflowChordMetrics] = useState<
    ChordMetrics[]
  >([]);
  const [
    overflowChordMeasurementComplete,
    setOverflowChordMeasurementComplete,
  ] = useState(false);

  // Auto-complete chord measurement if no pre-line chords
  useEffect(() => {
    if (preLineChords.length === 0) {
      setChordMeasurementComplete(true);
    } else {
      setChordMeasurementComplete(false);
    }
  }, [preLineChords.length]);

  // Auto-complete positioned chord measurement if no positioned chords
  useEffect(() => {
    if (positionedChords.length === 0) {
      setPositionedChordMeasurementComplete(true);
    } else {
      setPositionedChordMeasurementComplete(false);
    }
  }, [positionedChords.length]);

  // Auto-complete overflow chord measurement if no overflow chords
  useEffect(() => {
    if (overflowChords.length === 0) {
      setOverflowChordMeasurementComplete(true);
    } else {
      setOverflowChordMeasurementComplete(false);
    }
  }, [overflowChords.length]);

  const handleChordMeasurement = (
    index: number,
    width: number,
    height: number,
    text: string
  ) => {
    setChordMetrics((prev) => {
      const newMetrics = [...prev];
      newMetrics[index] = {
        chordIndex: index,
        text,
        width,
        height,
      };

      // Check if all chords are measured
      if (
        newMetrics.length === preLineChords.length &&
        newMetrics.every((m) => m.width !== undefined)
      ) {
        setChordMeasurementComplete(true);
      }

      return newMetrics;
    });
  };

  const handlePositionedChordMeasurement = (
    index: number,
    width: number,
    height: number,
    text: string
  ) => {
    setPositionedChordMetrics((prev) => {
      const newMetrics = [...prev];
      newMetrics[index] = {
        chordIndex: index,
        text,
        width,
        height,
      };

      // Check if all positioned chords are measured
      if (
        newMetrics.length === positionedChords.length &&
        newMetrics.every((m) => m.width !== undefined)
      ) {
        setPositionedChordMeasurementComplete(true);
      }

      return newMetrics;
    });
  };

  const handleOverflowChordMeasurement = (
    index: number,
    width: number,
    height: number,
    text: string
  ) => {
    setOverflowChordMetrics((prev) => {
      const newMetrics = [...prev];
      newMetrics[index] = {
        chordIndex: index,
        text,
        width,
        height,
      };

      // Check if all overflow chords are measured
      if (
        newMetrics.length === overflowChords.length &&
        newMetrics.every((m) => m.width !== undefined)
      ) {
        setOverflowChordMeasurementComplete(true);
      }

      return newMetrics;
    });
  };

  return {
    chordMetrics,
    chordMeasurementComplete,
    positionedChordMetrics,
    positionedChordMeasurementComplete,
    overflowChordMetrics,
    overflowChordMeasurementComplete,
    handleChordMeasurement,
    handlePositionedChordMeasurement,
    handleOverflowChordMeasurement,
  };
};
