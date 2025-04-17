import { RE_TAB_LINE } from '../utils/regex';

/**
 * Represents a single note in a tab row with its position
 */
export interface TabNote {
  /** The note text (number, 'x' for mute, etc.) */
  note: string;
  /** The horizontal position of the note in the tab line */
  position: number;
}

/**
 * Represents a row of guitar tablature for a single string
 */
export interface TabRow {
  /** The name of the string (e.g., 'E', 'A', 'D', 'G', 'B', 'e') */
  stringName: string;
  /** Collection of notes on this string */
  notes: TabNote[];
}

/**
 * Parses a tablature line into a structured TabRow object
 * 
 * @param line A line of guitar tablature (e.g., 'E|---0---2------|')
 * @returns A TabRow object containing the string name and parsed notes
 * @throws Error if the line doesn't match the expected tab format
 */
export function parseTabRow(line: string): TabRow {
  // 1. Validate that this is a tab line
  if (!RE_TAB_LINE.test(line)) {
    throw new Error(`Invalid tab line format: ${line}`);
  }

  // 2. Extract the string name (part before the first '|')
  const pipeIndex = line.indexOf('|');
  const stringName = line.substring(0, pipeIndex);

  // 3. Extract the notes part (everything after the first '|')
  const notesText = line.substring(pipeIndex + 1);
  
  // 4. Define the regex for finding tab tokens (notes)
  // This matches:
  // - hammer-ons (e.g., '2h4')
  // - pull-offs (e.g., '4p2')
  // - slides up/down (e.g., '2/4' or '4\2')
  // - sustained notes (e.g., '7~')
  // - regular notes (e.g., '0', '12')
  // - muted strings ('x')
  const tokenRegex = /\d+h\d+|\d+p\d+|\d+\\\d+|\d+\/\d+|\d+~?|x/g;
  
  const notes: TabNote[] = [];
  let match: RegExpExecArray | null;
  
  // 5. Find all tab tokens and their positions
  while ((match = tokenRegex.exec(notesText)) !== null) {
    notes.push({
      note: match[0],
      position: pipeIndex + 1 + match.index
    });
  }
  
  return {
    stringName,
    notes
  };
}