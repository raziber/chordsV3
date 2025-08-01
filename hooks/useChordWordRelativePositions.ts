import { useMemo } from "react";

interface WordWithChords {
  text: string;
  wordIndex: number;
  start: number;
  end: number;
}

interface ChordPosition {
  chordText: string;
  position: number;
}

interface RelativePosition {
  chordText: string;
  chordPosition: number;
  wordIndex: number;
  wordText: string;
  positionInWord: number;
  charStart: number;
  charEnd: number;
}

interface CharMetric {
  char: string;
  width: number;
}

interface WordMetric {
  text: string;
  width: number;
}

export function useChordWordRelativePositions(
  wordsWithChords: WordWithChords[],
  chordPositions: ChordPosition[],
  charWidthsArray: CharMetric[][],
  wordMetricsMap?: Map<string, WordMetric>
): RelativePosition[] {
  return useMemo(() => {
    // Don't process if we don't have character width data
    if (
      !charWidthsArray.length ||
      charWidthsArray.some((wordChars) =>
        wordChars.some((char) => char.width === 0)
      )
    ) {
      return [];
    }

    const results: RelativePosition[] = [];

    for (const { chordText, position: chordPosition } of chordPositions) {
      const word = wordsWithChords.find(
        (w) => chordPosition >= w.start && chordPosition <= w.end
      );

      if (!word) {
        console.log(
          `⚠️ Chord "${chordText}" at position ${chordPosition} doesn't match any word`
        );
        continue;
      }

      const charWidths =
        charWidthsArray[word.wordIndex]?.map((cm) => cm.width) || [];

      if (charWidths.length === 0) {
        console.log(`⚠️ No character widths for word "${word.text}"`);
        results.push({
          chordText,
          chordPosition,
          wordIndex: word.wordIndex,
          wordText: word.text,
          positionInWord: 0.5,
          charStart: word.start,
          charEnd: word.end,
        });
        continue;
      }

      // Check if chord is exactly at word boundaries
      if (chordPosition === word.start) {
        results.push({
          chordText,
          chordPosition,
          wordIndex: word.wordIndex,
          wordText: word.text,
          positionInWord: 0,
          charStart: word.start,
          charEnd: word.end,
        });
      } else if (chordPosition === word.end) {
        results.push({
          chordText,
          chordPosition,
          wordIndex: word.wordIndex,
          wordText: word.text,
          positionInWord: 1,
          charStart: word.start,
          charEnd: word.end,
        });
      } else {
        // CORRECT CALCULATION: Use the character width at the specific position
        // For position 0.5 in "WWWiii ": 0.5 is 50% through first character 'W'
        // So we need: (0.5 * width_of_W) / total_word_width

        const relPos = chordPosition - word.start;
        const charIndex = Math.floor(relPos);
        const fraction = relPos - charIndex;

        // Get the width of the character we're positioned within
        const charAtPosition =
          charIndex < charWidths.length ? charWidths[charIndex] : 0;

        // Calculate offset within word: sum of all complete characters + fraction of current character
        let offsetInWord = 0;
        // Add widths of all complete characters before the position
        for (let i = 0; i < charIndex && i < charWidths.length; i++) {
          offsetInWord += charWidths[i];
        }
        // Add fraction of the current character
        if (charIndex < charWidths.length) {
          offsetInWord += charWidths[charIndex] * fraction;
        }

        // Get total word width from word measurements (more reliable than summing chars)
        const wordMetric = wordMetricsMap?.get(word.text);
        const totalWordWidth =
          wordMetric?.width || charWidths.reduce((sum, w) => sum + w, 0);

        // Calculate position as percentage of total word width
        const positionInWord =
          totalWordWidth > 0 ? offsetInWord / totalWordWidth : 0.5;

        // Debug logging
        if (chordText === "Am" && word.wordIndex === 1) {
          console.log(
            `🎯 CORRECT CALCULATION for "${chordText}" in "${word.text}":`
          );
          console.log(`- relPos: ${relPos}`);
          console.log(
            `- Character at position [${charIndex}]: '${
              word.text[charIndex]
            }' = ${charAtPosition.toFixed(1)}px`
          );

          // Show the complete calculation breakdown
          let completeCharsWidth = 0;
          for (let i = 0; i < charIndex && i < charWidths.length; i++) {
            completeCharsWidth += charWidths[i];
          }
          const fractionWidth = charAtPosition * fraction;

          if (charIndex > 0) {
            console.log(
              `- Complete chars [0-${
                charIndex - 1
              }]: ${completeCharsWidth.toFixed(1)}px`
            );
            console.log(
              `- Fraction of char[${charIndex}]: ${fraction} × ${charAtPosition.toFixed(
                1
              )}px = ${fractionWidth.toFixed(1)}px`
            );
            console.log(
              `- Offset in word: ${completeCharsWidth.toFixed(
                1
              )}px + ${fractionWidth.toFixed(1)}px = ${offsetInWord.toFixed(
                1
              )}px`
            );
          } else {
            console.log(
              `- Offset in word: ${fraction} × ${charAtPosition.toFixed(
                1
              )}px = ${offsetInWord.toFixed(1)}px`
            );
          }
          console.log(`- Total word width: ${totalWordWidth.toFixed(1)}px`);
          console.log(
            `- Position: ${offsetInWord.toFixed(
              1
            )}px ÷ ${totalWordWidth.toFixed(1)}px = ${(
              positionInWord * 100
            ).toFixed(1)}%`
          );

          const expected = 12.4;
          const actual = positionInWord * 100;
          const isCorrect = Math.abs(actual - expected) < 1.0; // Within 1% tolerance
          const status = isCorrect ? "✅ CORRECT" : "❌ WRONG";
          console.log(
            `- Expected ~${expected}%, got ${actual.toFixed(1)}% ${status}`
          );
        }

        results.push({
          chordText,
          chordPosition,
          wordIndex: word.wordIndex,
          wordText: word.text,
          positionInWord: Math.max(0, Math.min(positionInWord, 1)),
          charStart: word.start,
          charEnd: word.end,
        });
      }
    }

    return results;
  }, [wordsWithChords, chordPositions, charWidthsArray, wordMetricsMap]);
}
