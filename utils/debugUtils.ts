/**
 * Debug Utilities for Chord Visualizer
 *
 * This utility provides debugging functions for logging and analyzing
 * chord visualization data.
 *
 * Author: Razi Berg
 */

/**
 * Logs detailed information about processed groups and chord-word positions
 *
 * @param processedGroups - Array of processed groups to log
 * @param finalChordWordRelativePositions - Array of chord-word relative positions
 */
export const logGroupsDebugInfo = (
  processedGroups: any[],
  finalChordWordRelativePositions: any[]
) => {
  // Random comment for testing purposes
  console.log("=== GROUPS LOG ===");
  console.log(`Total groups: ${processedGroups.length}`);
  console.log(
    `Chord-word positions: ${(finalChordWordRelativePositions || []).length}`
  );

  processedGroups.forEach((group, index) => {
    // Find chord-word relative position for this group's chords
    const groupChordPositions = group.chords
      ?.map((chordText: string) => {
        const relativePos = (finalChordWordRelativePositions || []).find(
          (pos: any) => {
            return (
              pos.chordText === chordText &&
              pos.charStart === group.start &&
              pos.charEnd === group.end
            );
          }
        );
        return relativePos;
      })
      .filter(Boolean);

    console.log(`\nGroup #${group.id} [${group.type}]:`);
    console.log(
      `  Word: "${group.wordText}" (w:${group.wordWidth.toFixed(1)}, visible:${
        group.isWordVisible ? "Y" : "N"
      })`
    );
    console.log(`  Range: ${group.start}-${group.end}`);
    if (group.calculatedPos) {
      console.log(
        `  Position: x=${group.calculatedPos.x.toFixed(
          1
        )}, y=${group.calculatedPos.y.toFixed(
          1
        )}, chordX=${group.calculatedPos.chordX.toFixed(1)}`
      );
    } else {
      console.log(`  Position: not calculated`);
    }

    if (group.chordInfo && group.chords && group.chords.length > 0) {
      console.log(
        `  Chord: "${group.chords[0]}" w:${group.chordInfo.width.toFixed(
          1
        )}, offset:${group.chordInfo.centerOffset.toFixed(1)}`
      );

      if (
        groupChordPositions &&
        groupChordPositions.length > 0 &&
        groupChordPositions[0]
      ) {
        console.log(
          `  Word-relative position: ${(
            (groupChordPositions[0] as any)?.positionInWord * 100
          ).toFixed(1)}%`
        );
        console.log(
          `  Char range in word: ${
            (groupChordPositions[0] as any)?.charStart
          }-${(groupChordPositions[0] as any)?.charEnd}`
        );
      } else {
        console.log(`  ❌ No relative position data found`);
      }
    }
  });

  console.log("\n=== CHORD-WORD POSITIONS RAW ===");
  (finalChordWordRelativePositions || []).forEach((pos: any, index: any) => {
    console.log(
      `${index}: ${pos.chordText} @word${pos.wordIndex}[${pos.charStart}-${
        pos.charEnd
      }] ${(pos.positionInWord * 100).toFixed(1)}%`
    );
  });

  console.log("=== END GROUPS LOG ===");
};
