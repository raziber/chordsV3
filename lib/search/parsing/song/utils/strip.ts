/**
 * Removes trailing whitespace from a line unless it appears to be a tab line
 * Tab lines are preserved exactly as they are since spacing is significant
 *
 * @param line The line of text to process
 * @returns Line with trailing whitespace removed (unless it's a tab line)
 */
export const rStripUnlessTab = (line: string) =>
  /^[A-Ga-g](#|b)?\|/.test(line) ? line : line.replace(/\s+$/, '');
