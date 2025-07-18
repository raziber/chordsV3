/**
 * Custom hook for line break detection and character metrics
 * Author: Razi Berg
 */
import { useState, useEffect, useMemo } from "react";

interface WordMetrics {
  wordIndex: number;
  charStartIndex: number;
  charEndIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RelativeCharacterMetrics {
  charIndex: number;
  wordIndex: number;
  relativeX: number;
  width: number;
}

interface LineBreakInfo {
  lineIndex: number;
  wordStartIndex: number;
  wordEndIndex: number;
  charStartIndex: number;
  charEndIndex: number;
  y: number;
  height: number;
}

interface LineCharacterMetrics {
  charIndex: number;
  lineIndex: number;
  positionInLine: number;
  x: number;
  y: number;
  width: number;
}

export const useLineProcessing = (
  wordMetrics: WordMetrics[],
  relativeCharMetrics: Map<number, RelativeCharacterMetrics>,
  dynamicFirstLineInset: number
) => {
  const [lineBreaks, setLineBreaks] = useState<LineBreakInfo[]>([]);
  const [lineCharMetrics, setLineCharMetrics] = useState<
    LineCharacterMetrics[]
  >([]);

  // ======================= Line Break Detection =======================
  const detectedLines = useMemo(() => {
    if (wordMetrics.length === 0) return [];

    const lines: LineBreakInfo[] = [];
    let currentLineWords: WordMetrics[] = [];
    let currentY = -1;

    wordMetrics.forEach((word, index) => {
      // Check if this word is on a new line
      if (currentY === -1 || Math.abs(word.y - currentY) > 5) {
        // Start new line
        if (currentLineWords.length > 0) {
          // Finalize previous line
          const firstWord = currentLineWords[0];
          const lastWord = currentLineWords[currentLineWords.length - 1];
          lines.push({
            lineIndex: lines.length,
            wordStartIndex: firstWord.wordIndex,
            wordEndIndex: lastWord.wordIndex,
            charStartIndex: firstWord.charStartIndex,
            charEndIndex: lastWord.charEndIndex,
            y: currentY,
            height: firstWord.height,
          });
        }

        currentLineWords = [word];
        currentY = word.y;
      } else {
        // Same line
        currentLineWords.push(word);
      }
    });

    // Don't forget the last line
    if (currentLineWords.length > 0) {
      const firstWord = currentLineWords[0];
      const lastWord = currentLineWords[currentLineWords.length - 1];
      lines.push({
        lineIndex: lines.length,
        wordStartIndex: firstWord.wordIndex,
        wordEndIndex: lastWord.wordIndex,
        charStartIndex: firstWord.charStartIndex,
        charEndIndex: lastWord.charEndIndex,
        y: currentY,
        height: firstWord.height,
      });
    }

    return lines;
  }, [wordMetrics]);

  // Update line breaks when detected lines change
  useEffect(() => {
    setLineBreaks(detectedLines);
  }, [detectedLines]);

  // ======================= Line-based Character Metrics =======================
  useEffect(() => {
    if (
      wordMetrics.length > 0 &&
      relativeCharMetrics.size > 0 &&
      lineBreaks.length > 0
    ) {
      const lineBasedCharMetrics: LineCharacterMetrics[] = [];

      relativeCharMetrics.forEach((relativeMetric) => {
        const wordMetric = wordMetrics[relativeMetric.wordIndex];
        if (!wordMetric) return;

        // Find which line this character belongs to
        const line = lineBreaks.find(
          (line) =>
            relativeMetric.charIndex >= line.charStartIndex &&
            relativeMetric.charIndex <= line.charEndIndex
        );

        if (line) {
          // Calculate position relative to line start
          const positionInLine = relativeMetric.charIndex - line.charStartIndex;

          // Find the first word of this line to get the line's starting X offset
          const firstWordOfLine = wordMetrics.find(
            (w) => w.wordIndex === line.wordStartIndex
          );
          const lineStartX = firstWordOfLine ? firstWordOfLine.x : 0;

          // Calculate character X position relative to the line start
          const absoluteCharX = wordMetric.x + relativeMetric.relativeX;

          // Adjust for the spacer: subtract the spacer width from lineStartX for the first line
          const adjustedLineStartX =
            line.lineIndex === 0
              ? lineStartX - dynamicFirstLineInset
              : lineStartX;
          const lineRelativeCharX = absoluteCharX - adjustedLineStartX;

          lineBasedCharMetrics.push({
            charIndex: relativeMetric.charIndex,
            lineIndex: line.lineIndex,
            positionInLine,
            x: lineRelativeCharX,
            y: wordMetric.y,
            width: relativeMetric.width,
          });
        }
      });

      setLineCharMetrics(lineBasedCharMetrics);
    }
  }, [wordMetrics, relativeCharMetrics, lineBreaks, dynamicFirstLineInset]);

  return {
    lineBreaks,
    lineCharMetrics,
  };
};
