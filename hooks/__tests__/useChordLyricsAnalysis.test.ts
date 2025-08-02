/**
 * Tests for useChordLyricsAnalysis hook
 *        // Find separator groups (word-only groups with " -")
    const separatorGroups = groups.filter(
      (group) => group.type === "word only" && group.word === " -"
    );Find separator groups (word-only groups with " -")
    const separatorGroups = groups.filter(
      (group) => group.type === "word only" && group.word === " -"
    );or: Razi Berg
 */

import { renderHook } from "@testing-library/react";
import { useChordLyricsAnalysis } from "../useChordLyricsAnalysis";
import { ChordData } from "@/types/chordVisualizer.types";

describe("useChordLyricsAnalysis", () => {
  const mockChordMetricsMap = new Map();
  const mockWordMetricsMap = new Map();

  it("should split words with multiple chords into separate groups with separators", () => {
    const lyrics = "Hello world";
    const chordsToPosition: ChordData[] = [
      { text: "C", position: 1 }, // at 'e' in "Hello"
      { text: "G", position: 3 }, // at 'l' in "Hello"
    ];

    const { result } = renderHook(() =>
      useChordLyricsAnalysis(
        true, // chordMeasurementComplete
        true, // wordMeasurementComplete
        lyrics,
        chordsToPosition,
        mockChordMetricsMap,
        mockWordMetricsMap
      )
    );

    expect(result.current?.analysisComplete).toBe(true);
    expect(result.current?.groups).toBeDefined();

    // Should have multiple groups for the word with multiple chords
    const groups = result.current?.groups || [];

    // Find groups that are word-chord type
    const wordChordGroups = groups.filter(
      (group) => group.type === "word-chord"
    );

    // Should have at least 2 word-chord groups for the split word
    expect(wordChordGroups.length).toBeGreaterThanOrEqual(2);

    // Each group should have only one chord
    wordChordGroups.forEach((group) => {
      expect(group.chords?.length).toBe(1);
    });

    // Find separator groups (word-only groups with "-")
    const separatorGroups = groups.filter(
      (group) => group.type === "word only" && group.word === "-"
    );

    // Should have separator groups between split word parts
    // For 2 chords, there should be 1 separator
    expect(separatorGroups.length).toBe(1);
  });

  it("should handle single chord in word normally", () => {
    const lyrics = "Hello world";
    const chordsToPosition: ChordData[] = [
      { text: "C", position: 1 }, // at 'e' in "Hello"
    ];

    const { result } = renderHook(() =>
      useChordLyricsAnalysis(
        true,
        true,
        lyrics,
        chordsToPosition,
        mockChordMetricsMap,
        mockWordMetricsMap
      )
    );

    const groups = result.current?.groups || [];
    const wordChordGroups = groups.filter(
      (group) => group.type === "word-chord"
    );

    // Should have one word-chord group
    expect(wordChordGroups.length).toBe(1);
    expect(wordChordGroups[0].chords?.length).toBe(1);
    expect(wordChordGroups[0].chords?.[0]).toBe("C");
  });

  it("should handle no chords correctly", () => {
    const lyrics = "Hello world";
    const chordsToPosition: ChordData[] = [];

    const { result } = renderHook(() =>
      useChordLyricsAnalysis(
        true,
        true,
        lyrics,
        chordsToPosition,
        mockChordMetricsMap,
        mockWordMetricsMap
      )
    );

    const groups = result.current?.groups || [];

    // Should only have word-only groups
    groups.forEach((group) => {
      expect(group.type).toBe("word only");
      expect(group.chords).toBeUndefined();
    });
  });

  it("should handle multiple separators for words with 3+ chords", () => {
    const lyrics = "Testing";
    const chordsToPosition: ChordData[] = [
      { text: "C", position: 1 }, // at 'e' in "Testing"
      { text: "G", position: 3 }, // at 't' in "Testing"
      { text: "Am", position: 5 }, // at 'n' in "Testing"
    ];

    const { result } = renderHook(() =>
      useChordLyricsAnalysis(
        true,
        true,
        lyrics,
        chordsToPosition,
        mockChordMetricsMap,
        mockWordMetricsMap
      )
    );

    const groups = result.current?.groups || [];

    // Find separator groups (word-only groups with " -")
    const separatorGroups = groups.filter(
      (group) => group.type === "word only" && group.word === " -"
    );

    // For 3 chords, there should be 2 separators
    expect(separatorGroups.length).toBe(2);

    // Should have 3 word-chord groups
    const wordChordGroups = groups.filter(
      (group) => group.type === "word-chord"
    );
    expect(wordChordGroups.length).toBe(3);
  });

  it("should preserve leading spaces in words", () => {
    const lyrics = " hello world"; // Leading space before "hello"
    const chordsToPosition: ChordData[] = [
      { text: "C", position: 2 }, // at 'e' in " hello"
    ];

    const { result } = renderHook(() =>
      useChordLyricsAnalysis(
        true,
        true,
        lyrics,
        chordsToPosition,
        mockChordMetricsMap,
        mockWordMetricsMap
      )
    );

    const groups = result.current?.groups || [];

    // Find the word group that should contain the leading space
    const wordChordGroups = groups.filter(
      (group) => group.type === "word-chord" && group.word?.includes("hello")
    );

    expect(wordChordGroups.length).toBe(1);

    // The word should start with a space (leading space preserved)
    expect(wordChordGroups[0].word).toMatch(/^ /); // Should start with a space
    expect(wordChordGroups[0].word).toContain("hello");
  });
});
