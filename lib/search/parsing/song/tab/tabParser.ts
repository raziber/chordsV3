/**
 * Functions for parsing guitar tablature notation
 */

/**
 * Represents a parsed guitar tab line
 */
export interface TabLine {
  string: number;
  notes: TabNote[];
}

/**
 * Represents a note in a tab
 */
export interface TabNote {
  fret: number;
  position: number;
}

/**
 * Determines if a line of text is a guitar tab line
 * @param line The line of text to analyze
 * @returns True if the line appears to be a tab notation line
 */
export function isTabLine(line: string): boolean {
  // Check if line starts with string indicator and contains fret numbers or dashes
  const tabLinePattern = /^[eADGBE|][-|]*(\d+[-|]*)*$/;
  return tabLinePattern.test(line);
}

/**
 * Parses a tab line into structured data
 * @param line The tab line to parse
 * @returns Parsed tab line data or null if invalid
 */
export function parseTabLine(line: string): TabLine | null {
  // Simple placeholder implementation
  if (!isTabLine(line)) {
    return null;
  }

  // Determine which string this line represents
  const stringMap: Record<string, number> = {
    e: 1, // High E
    B: 2,
    G: 3,
    D: 4,
    A: 5,
    E: 6, // Low E
  };

  const stringIndicator = line[0];
  const stringNumber = stringMap[stringIndicator] || 0;

  // Simple parsing of fret numbers (placeholder)
  const notes: TabNote[] = [];
  const fretMatches = line.match(/\d+/g) || [];

  fretMatches.forEach((fret, index) => {
    notes.push({
      fret: parseInt(fret, 10),
      position: index, // Simplified position tracking
    });
  });

  return {
    string: stringNumber,
    notes,
  };
}
