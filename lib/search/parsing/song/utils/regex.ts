/**
 * Pre-compiled regular expressions for song parsing
 */

/**
 * Matches chord tags in the format [ch]Chord[/ch]
 * Also matches empty chord tags [ch][/ch]
 */
export const RE_CHORD_TAG = /\[ch](.*?)\[\/ch]/g;

/**
 * Matches tab lines that start with a note (A-G) potentially with a sharp/flat followed by a pipe
 * and containing standard tab notation
 */
export const RE_TAB_LINE = /^[A-Ga-g](#|b)?\|[-\dA-Ga-gxhp\\/~\s]*\|?$/;

/**
 * Matches repeat indicators like "x2", "X 3", "repeat 4 times" at the end of a line
 */
export const RE_REPEAT = /((?:x|X)\s*\d+|repeat\s+\d+\s+times)$/i;
