import { SubLineClassifier, SubLineKind } from './SubLineClassifier';
import { parseChord, ParsedChord } from './chord/parseChord';
import { parseTabRow, TabRow } from './tab/parseTabRow';
import { rStripUnlessTab } from './utils/strip';
import { RE_REPEAT } from './utils/regex';
import { aiFallback } from '../../../ai/fallback';
import { ENV } from '../../../../utils/env';

/**
 * Represents a parsed line from a song with its various components
 */
export interface ParsedSongLine {
  /** The lyrics text, if present */
  lyrics?: string;
  /** Array of chord objects with position information */
  chords?: ParsedChord[];
  /** Array of guitar tab rows */
  tabs?: TabRow[];
  /** Array of chord arrays, representing chord bars */
  bars?: ParsedChord[][];
  /** Instructions like repeat markers */
  instructions?: { repeat: number };
  /** Miscellaneous text elements */
  misc?: string[];
  /** Parsing errors */
  errors?: { reason: string }[];
}

/**
 * Helper function to get the error message from any error
 */
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

/**
 * Parses a song line into its components (chords, lyrics, tabs, etc.)
 * 
 * Algorithm:
 * 1. Split on '\n' → sub-lines
 * 2. Classify via SubLineClassifier
 * 3. Right-trim (rStripUnlessTab)
 * 4. Route to appropriate parser based on classification
 *    - TAB → parseTabRow
 *    - CHORD → extract chords
 *    - MIXED → chords + lyrics (lyrics = raw - [ch]…[/ch])
 *    - INSTRUCTION → {repeat:n}
 * 5. Check for bars pattern
 *    - If every sub-line is CHORD or NOISE
 *      - If '|' present, use explicit bars
 *      - Else use implicit 1-bar-per-sub-line
 * 6. Unknown lines → errors[]
 * 7. If parsing errors and USE_AI=true, call aiFallback
 * 
 * @param songLine A multi-line string containing song elements
 * @returns A ParsedSongLine object
 */
export async function parseSongLine(songLine: string): Promise<ParsedSongLine> {
  // If empty, return an empty result
  if (!songLine.trim()) {
    return {};
  }

  // 1. Split into sub-lines
  const subLines = songLine.split('\n');
  
  // Result object
  const result: ParsedSongLine = {};
  
  // Track errors
  const errors: { reason: string }[] = [];
  
  // Track sub-line kinds for bar detection
  const subLineKinds: SubLineKind[] = [];
  
  // Process each sub-line
  for (const subLine of subLines) {
    try {
      // Special case for explicit bars notation (| Em G | D | D | C |)
      if (subLine.trim().startsWith('|') && subLine.trim().endsWith('|')) {
        // Process explicit bars (format: | Em G | D | C |)
        const bars: ParsedChord[][] = [];
        
        // Split by pipe character, remove empty entries
        const barSegments = subLine.split('|').filter(segment => segment.trim());
        
        for (const barSegment of barSegments) {
          const chordTexts = barSegment.trim().split(/\s+/);
          const barChords: ParsedChord[] = [];
          
          let position = 0;
          for (const chordText of chordTexts) {
            try {
              if (chordText) {
                const chord = parseChord(chordText, position);
                barChords.push(chord);
                position += chordText.length + 1; // +1 for space
              }
            } catch (error) {
              errors.push({ reason: `Invalid chord in bar: ${chordText}` });
            }
          }
          
          if (barChords.length > 0) {
            bars.push(barChords);
          }
        }
        
        if (bars.length > 0) {
          result.bars = bars;
        }
        continue; // Skip the regular processing for this line
      }
      
      const kind = SubLineClassifier.classify(subLine);
      subLineKinds.push(kind);
      
      // 3. Right-trim (unless it's TAB)
      const trimmedLine = rStripUnlessTab(subLine);
      
      // 4. Route based on classification
      switch (kind) {
        case 'TAB':
          try {
            const tabRow = parseTabRow(trimmedLine);
            if (!result.tabs) result.tabs = [];
            result.tabs.push(tabRow);
          } catch (error) {
            errors.push({ reason: `Failed to parse tab line: ${getErrorMessage(error)}` });
          }
          break;
          
        case 'CHORD':
          try {
            // Extract chords wrapped in [ch][/ch] tags
            const chordTagRegex = /\[ch](.*?)\[\/ch]/g;
            let match;
            let lastIndex = 0;
            const chords: ParsedChord[] = [];
            
            while ((match = chordTagRegex.exec(trimmedLine)) !== null) {
              const chordText = match[1];
              const spacesLeft = match.index; // Position before the [ch] tag
              
              try {
                const chord = parseChord(chordText, spacesLeft);
                chords.push(chord);
              } catch (error) {
                errors.push({ reason: `Invalid chord format: ${chordText}` });
              }
              
              lastIndex = match.index + match[0].length;
            }
            
            if (chords.length > 0) {
              if (!result.chords) result.chords = [];
              result.chords.push(...chords);
            }
          } catch (error) {
            errors.push({ reason: `Failed to process chord line: ${getErrorMessage(error)}` });
          }
          break;
          
        case 'MIXED':
          try {
            // Extract chords with position
            const chordTagRegex = /\[ch](.*?)\[\/ch]/g;
            let match;
            const chords: ParsedChord[] = [];
            
            while ((match = chordTagRegex.exec(trimmedLine)) !== null) {
              const chordText = match[1];
              const spacesLeft = match.index; // Position before the [ch] tag
              
              try {
                const chord = parseChord(chordText, spacesLeft);
                chords.push(chord);
              } catch (error) {
                errors.push({ reason: `Invalid chord format in mixed line: ${chordText}` });
              }
            }
            
            if (chords.length > 0) {
              if (!result.chords) result.chords = [];
              result.chords.push(...chords);
            }
            
            // Extract lyrics (raw text minus chord tags)
            const lyrics = trimmedLine.replace(/\[ch].*?\[\/ch]/g, '');
            if (lyrics.trim()) {
              result.lyrics = lyrics;
            }
          } catch (error) {
            errors.push({ reason: `Failed to process mixed line: ${getErrorMessage(error)}` });
          }
          break;
          
        case 'INSTRUCTION':
          try {
            // Extract repeat instructions
            const repeatMatch = trimmedLine.match(RE_REPEAT);
            if (repeatMatch) {
              // Extract the number from 'x2', 'X 3', 'repeat 4 times', etc.
              const repeatText = repeatMatch[0];
              let repeatCount = 2; // Default
              
              const numberMatch = repeatText.match(/\d+/);
              if (numberMatch) {
                repeatCount = parseInt(numberMatch[0], 10);
              }
              
              result.instructions = { repeat: repeatCount };
            } else {
              // Other instructions go to misc
              if (!result.misc) result.misc = [];
              result.misc.push(trimmedLine);
            }
          } catch (error) {
            errors.push({ reason: `Failed to process instruction: ${getErrorMessage(error)}` });
          }
          break;
          
        case 'LYRICS':
          result.lyrics = trimmedLine;
          break;
          
        case 'NOISE':
          // Noise is processed when checking for bars
          break;
          
        case 'UNKNOWN':
        default:
          // For UNKNOWN lines, we add them as errors instead of treating them as lyrics
          errors.push({ reason: `Unknown line format: ${trimmedLine}` });
          break;
      }
    } catch (error) {
      errors.push({ reason: `Failed to classify line: ${getErrorMessage(error)}` });
    }
  }
  
  // 5. Check for bars pattern for regular chord lines (not the explicit bar format)
  if (!result.bars && subLineKinds.every(kind => kind === 'CHORD' || kind === 'NOISE')) {
    // Handle implicit bars (1 bar per sub-line)
    if (result.chords && result.chords.length > 0) {
      result.bars = [result.chords];
    }
  }
  
  // Add errors if any
  if (errors.length > 0) {
    result.errors = errors;
    
    // 7. If enabled, use AI fallback for lines with parsing errors
    if (ENV.useAi) {
      try {
        // Call AI to parse the content
        const aiResult = await aiFallback(songLine);
        
        // Merge AI result with our partial result (keeping our successful parsing)
        return mergeResults(result, aiResult);
      } catch (error) {
        console.error('Error using AI fallback:', getErrorMessage(error));
        // Even if AI fails, return the original result
      }
    }
  }
  
  return result;
}

/**
 * Merges two ParsedSongLine objects, preferring non-empty values from the primary result
 * 
 * @param primary The primary parsing result (from regular parser)
 * @param secondary The secondary parsing result (from AI)
 * @returns A merged ParsedSongLine object
 */
function mergeResults(primary: ParsedSongLine, secondary: ParsedSongLine): ParsedSongLine {
  const result: ParsedSongLine = { ...primary };
  
  // Only use secondary values when primary doesn't have them
  if (!result.lyrics && secondary.lyrics) result.lyrics = secondary.lyrics;
  if (!result.chords && secondary.chords) result.chords = secondary.chords;
  if (!result.tabs && secondary.tabs) result.tabs = secondary.tabs;
  if (!result.bars && secondary.bars) result.bars = secondary.bars;
  if (!result.instructions && secondary.instructions) result.instructions = secondary.instructions;
  
  // For arrays, concatenate unique values
  if (secondary.misc && secondary.misc.length > 0) {
    if (!result.misc) result.misc = [];
    secondary.misc.forEach(item => {
      if (!result.misc!.includes(item)) {
        result.misc!.push(item);
      }
    });
  }
  
  return result;
}