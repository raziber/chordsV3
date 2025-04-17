/**
 * Collection of utility functions for string manipulation related to song parsing
 */

/**
 * Normalizes whitespace in a string, removing extra spaces and trimming
 * @param text The text to normalize
 * @returns The normalized text
 */
export function normalizeWhitespace(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Checks if a string contains chord notation
 * @param text The text to check
 * @returns True if the text contains chord notation
 */
export function containsChords(text: string): boolean {
  const chordPattern = /^[A-G][#b]?m?(aj)?[0-9]?(\s+[A-G][#b]?m?(aj)?[0-9]?)*$/;
  return chordPattern.test(text);
}
