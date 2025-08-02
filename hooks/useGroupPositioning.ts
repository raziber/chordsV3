/**
 * Hook: useGroupPositioning
 * Processes all groups and fills in missing positioning information.
 * Based on the chord-lyrics-positioning.html logic.
 * Author: Razi Berg
 */
import { useState, useEffect, useRef } from "react";
import { isChordWithinWordRange } from "@/utils/chordVisualizerUtils";

export interface ProcessedGroup {
  id: number;
  type: "word only" | "chord only" | "word-chord" | "multi-chord";
  // Word properties (blue box equivalent)
  wordWidth: number;
  wordText?: string;
  isWordVisible: boolean;
  // Chord properties (red box equivalent)
  chordInfo?: {
    width: number;
    centerOffset: number; // Position relative to word start where chord center should be
  };
  chords?: string[];
  // Original analysis data
  start: number;
  end: number;
  // Positioning results (will be calculated later)
  calculatedPos?: {
    x: number;
    y: number;
    chordX: number;
  };
}

/**
 * @param analysisComplete - true if useChordLyricsAnalysis is complete
 * @param analysisResult - result object from useChordLyricsAnalysis with groups array
 * @param chordsToPosition - array of chord objects with position data
 * @param chordMetricsMap - map of chord text to chord measurements
 * @param wordMetricsMap - map of word text to word measurements
 * @param relativeCharMetrics - map of character metrics for width calculations
 * @param chordWordRelativePositions - corrected word-relative positions from useChordWordRelativePositions
 * @returns Array of processed groups with positioning information
 */
export function useGroupPositioning(
  analysisComplete: boolean | null,
  analysisResult: {
    groups?: Array<{
      type: string;
      start: number;
      end: number;
      word?: string;
      chords?: string[];
    }>;
  } | null,
  chordsToPosition: Array<{ text: string; position: number }>,
  chordMetricsMap: Map<string, { width: number }>,
  wordMetricsMap: Map<string, { width: number }>,
  relativeCharMetrics: Map<number, { width: number }>,
  chordWordRelativePositions: Array<{
    chordText: string;
    positionInWord: number;
    wordIndex: number;
    charStart: number;
    charEnd: number;
  }>,
  preLineChords?: Array<{ text: string; position: number }>,
  overflowChords?: Array<{ text: string; position: number }>
): ProcessedGroup[] {
  const [processedGroups, setProcessedGroups] = useState<ProcessedGroup[]>([]);

  // Track the last processed state to prevent re-processing with same data
  const lastProcessedKey = useRef<string>("");

  useEffect(() => {
    // Create a stable key for the current state
    const currentKey = `${analysisComplete}-${
      analysisResult?.groups?.length || 0
    }-${chordWordRelativePositions.length}-${chordMetricsMap.size}-${
      wordMetricsMap.size
    }-${relativeCharMetrics.size}`;

    // Only process if conditions are met and we haven't processed this exact state before
    if (
      !analysisComplete ||
      !analysisResult?.groups ||
      currentKey === lastProcessedKey.current
    ) {
      return;
    }

    // If we have positioned chords but no relative positions yet, skip processing
    const hasPositionedChords = analysisResult.groups.some(
      (group) =>
        group.type === "word-chord" && group.chords && group.chords.length > 0
    );

    if (hasPositionedChords && chordWordRelativePositions.length === 0) {
      return;
    }

    // Debug log the input data - only log when actually processing
    console.log(
      `🔧 useGroupPositioning: Processing ${analysisResult.groups.length} groups`
    );
    console.log(
      `🔧 chordWordRelativePositions available:`,
      chordWordRelativePositions.length
    );

    const processedGroupsArray: ProcessedGroup[] = [];
    let currentId = 0;

    // Combine all chords in original order: pre-line + positioned + overflow
    const allChords = [
      ...(preLineChords || []),
      ...chordsToPosition,
      ...(overflowChords || []),
    ].sort((a, b) => a.position - b.position); // Sort chords by position

    // Create a set of CHORD OBJECTS that are covered by analysis groups
    // We need to check the actual chord object, not just position
    const analysisGroupChords = new Set<object>();
    analysisResult.groups.forEach((group) => {
      if (group.chords) {
        group.chords.forEach((chordText) => {
          const chord = chordsToPosition.find(
            (c) =>
              c.text === chordText &&
              isChordWithinWordRange(c.position, group.start, group.end)
          );
          if (chord) {
            analysisGroupChords.add(chord);
          }
        });
      }
    });

    // First, process standalone chords (pre-line and overflow) as "chord only" groups
    allChords.forEach((chord) => {
      if (!analysisGroupChords.has(chord)) {
        // This is a standalone chord (pre-line or overflow)
        const chordMetrics = chordMetricsMap.get(chord.text);
        const chordWidth = chordMetrics?.width || 50; // fallback width

        const processed: ProcessedGroup = {
          id: currentId++,
          type: "chord only",
          wordWidth: chordWidth, // Match blue width to red width for layout calculation
          wordText: chord.text, // Just use the chord name, no distinction
          isWordVisible: false, // Flag to not render the word (blue box)
          start: chord.position,
          end: chord.position,
          chords: [chord.text],
          chordInfo: {
            width: chordWidth,
            centerOffset: chordWidth / 2, // Center it perfectly
          },
        };

        processedGroupsArray.push(processed);
      }
    });

    // Then process the analysis groups (words with chords)
    analysisResult.groups.forEach((group, index) => {
      const processed: ProcessedGroup = {
        id: currentId++,
        type: group.type as any,
        wordWidth: 0,
        wordText: group.word,
        isWordVisible: true,
        start: group.start,
        end: group.end,
        chords: group.chords,
      };

      // Process based on group type following HTML logic
      switch (group.type) {
        case "chord only":
          // Rule 1: If chord only group then the width of the "word" should be set to the same width of the chord
          if (group.chords && group.chords.length > 0) {
            const chordText = group.chords[0];
            const chordMetrics = chordMetricsMap.get(chordText);
            const chordWidth = chordMetrics?.width || 50; // fallback width

            processed.wordWidth = chordWidth; // Match blue width to red width for layout calculation
            processed.chordInfo = {
              width: chordWidth,
              centerOffset: chordWidth / 2, // Center it perfectly
            };
            processed.isWordVisible = false; // Flag to not render the word (blue box)
          }
          break;

        case "word only":
          // Rule 3: If word only group then don't care about chord width (will be ignored)
          if (group.word) {
            const wordMetrics = wordMetricsMap.get(group.word);
            processed.wordWidth =
              wordMetrics?.width ||
              calculateWordWidthFromChars(group, relativeCharMetrics);
          }
          // No chord info needed
          break;

        case "word-chord":
          // Rule 2: If chord and word group then update position to word-relative chord position
          if (group.word) {
            const wordMetrics = wordMetricsMap.get(group.word);
            processed.wordWidth =
              wordMetrics?.width ||
              calculateWordWidthFromChars(group, relativeCharMetrics);
          }

          if (group.chords && group.chords.length > 0) {
            const chordText = group.chords[0];
            const chordMetrics = chordMetricsMap.get(chordText);
            const chordWidth = chordMetrics?.width || 30; // fallback width

            // Look for corrected word-relative position from useChordWordRelativePositions
            const wordRelativePosition = chordWordRelativePositions.find(
              (pos) =>
                pos.chordText === chordText &&
                pos.charStart === group.start &&
                pos.charEnd === group.end
            );

            let centerOffset = processed.wordWidth / 2; // default to center
            if (wordRelativePosition) {
              // Use corrected relative position: positionInWord is 0-1, multiply by word width
              centerOffset =
                wordRelativePosition.positionInWord * processed.wordWidth;
            } else {
              console.warn(
                `⚠️ No word-relative position found for chord "${chordText}" in range ${group.start}-${group.end}, using center position`
              );
              console.log(
                `   Available positions:`,
                chordWordRelativePositions
                  .map((p) => `${p.chordText}[${p.charStart}-${p.charEnd}]`)
                  .join(", ")
              );
            }

            processed.chordInfo = {
              width: chordWidth,
              centerOffset: centerOffset,
            };
          }
          break;

        case "multi-chord":
          // Rule 4: Multi-chord group - for now just do something else (will be split later)
          if (group.word) {
            const wordMetrics = wordMetricsMap.get(group.word);
            processed.wordWidth =
              wordMetrics?.width ||
              calculateWordWidthFromChars(group, relativeCharMetrics);
          }

          if (group.chords && group.chords.length > 0) {
            // For now, just use the first chord and position it in the center
            const chordText = group.chords[0];
            const chordMetrics = chordMetricsMap.get(chordText);
            const chordWidth = chordMetrics?.width || 30; // fallback width

            processed.chordInfo = {
              width: chordWidth,
              centerOffset: processed.wordWidth / 2, // Center for now
            };
          }
          break;

        default:
          // Unknown type, treat as word only
          if (group.word) {
            const wordMetrics = wordMetricsMap.get(group.word);
            processed.wordWidth =
              wordMetrics?.width ||
              calculateWordWidthFromChars(group, relativeCharMetrics);
          }
          break;
      }

      processedGroupsArray.push(processed);
    });

    // Sort groups by their start position to ensure proper order
    const sortedGroups = processedGroupsArray.sort((a, b) => a.start - b.start);
    setProcessedGroups(sortedGroups);

    // Mark this state as processed
    lastProcessedKey.current = currentKey;
  }, [
    analysisComplete,
    analysisResult?.groups?.length,
    chordWordRelativePositions.length,
    chordMetricsMap.size,
    wordMetricsMap.size,
    relativeCharMetrics.size,
  ]);

  // Only log when processing is complete for the first time
  const [hasLoggedProcessing, setHasLoggedProcessing] = useState(false);
  useEffect(() => {
    if (
      analysisComplete &&
      processedGroups.length > 0 &&
      !hasLoggedProcessing
    ) {
      const allChords = [
        ...(preLineChords || []),
        ...chordsToPosition,
        ...(overflowChords || []),
      ];
      console.log(
        `🔧 Processing ${allChords.length} chords: ${
          preLineChords?.length || 0
        } pre-line, ${chordsToPosition.length} positioned, ${
          overflowChords?.length || 0
        } overflow`
      );
      setHasLoggedProcessing(true);
    }
  }, [
    analysisComplete,
    processedGroups.length,
    hasLoggedProcessing,
    preLineChords?.length,
    chordsToPosition.length,
    overflowChords?.length,
  ]);

  return processedGroups;
}

/**
 * Calculate word width from character metrics when word metrics are not available
 */
function calculateWordWidthFromChars(
  group: { start: number; end: number },
  relativeCharMetrics: Map<number, { width: number }>
): number {
  let totalWidth = 0;
  for (let charIdx = group.start; charIdx <= group.end; charIdx++) {
    const charMetric = relativeCharMetrics.get(charIdx);
    if (charMetric) {
      totalWidth += charMetric.width;
    }
  }
  return totalWidth || 50; // fallback width
}

/**
 * Calculate the cumulative character width up to a specific position within a group
 */
function calculateCharWidthUpToPosition(
  groupStart: number,
  relativePosition: number,
  relativeCharMetrics: Map<number, { width: number }>
): number {
  let totalWidth = 0;
  const targetPosition = groupStart + relativePosition;

  for (let charIdx = groupStart; charIdx < targetPosition; charIdx++) {
    const charMetric = relativeCharMetrics.get(charIdx);
    if (charMetric) {
      totalWidth += charMetric.width;
    }
  }

  // Add fractional part if position is not integer
  const fractionalPart = relativePosition % 1;
  if (fractionalPart > 0) {
    const charAtPosition = relativeCharMetrics.get(Math.floor(targetPosition));
    if (charAtPosition) {
      totalWidth += charAtPosition.width * fractionalPart;
    }
  }

  return totalWidth;
}
