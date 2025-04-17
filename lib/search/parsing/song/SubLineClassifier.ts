import { RE_TAB_LINE, RE_REPEAT, RE_CHORD_TAG } from './utils/regex';

/**
 * Types of lines found in guitar tab/chord content
 */
export type SubLineKind =
  | 'TAB' | 'INSTRUCTION' | 'MIXED' | 'CHORD'
  | 'LYRICS' | 'NOISE' | 'UNKNOWN';

/**
 * Classifies lines of text in guitar tab/chord content based on their content
 * using a specific decision order
 */
export class SubLineClassifier {
  /**
   * Classifies a line of text based on its content
   * 
   * Decision order:
   * 1. TAB_LINE -> 'TAB'
   * 2. REPEAT -> 'INSTRUCTION'
   * 3. contains '[ch]' -> strip tags & check for letters
   *    - letters present -> 'MIXED'
   *    - none -> 'CHORD'
   * 4. High percentage of special characters -> 'UNKNOWN'
   * 5. letters present -> 'LYRICS'
   * 6. only punctuation/- -> 'NOISE'
   * 7. else -> 'UNKNOWN'
   * 
   * @param raw The raw text line to classify
   * @returns A SubLineKind classification
   */
  static classify(raw: string): SubLineKind {
    // Trim input for consistent analysis
    const line = raw.trim();
    
    if (!line) {
      return 'UNKNOWN';
    }

    // 1. Check if it's a tab line
    if (RE_TAB_LINE.test(line)) {
      return 'TAB';
    }

    // 2. Check if it's a repeat instruction
    if (RE_REPEAT.test(line)) {
      return 'INSTRUCTION';
    }

    // 3. Check for chord tags [ch]
    if (line.includes('[ch]')) {
      // Reset lastIndex to ensure reliable testing for multiple uses
      RE_CHORD_TAG.lastIndex = 0;
      
      // Remove chord tags to check if there are letters or punctuation outside them
      const strippedChords = line.replace(RE_CHORD_TAG, '').trim();
      
      // If there's anything left after removing chords, it's MIXED
      if (strippedChords.length > 0) {
        return 'MIXED';
      } else {
        return 'CHORD';
      }
    }

    // 4. Check for high percentage of special characters (likely not valid lyrics)
    const specialChars = line.match(/[^a-zA-Z0-9\s.,;:!?'"()-]/g);
    if (specialChars && specialChars.length > line.length * 0.15) {
      return 'UNKNOWN';
    }

    // 5. Check for lyrics (presence of letters)
    if (/[a-zA-Z]/.test(line)) {
      return 'LYRICS';
    }

    // 6. Check if it's just noise (punctuation or hyphens)
    if (/^[-.,;:!?'"()\s]+$/.test(line)) {
      return 'NOISE';
    }

    // 7. Default case
    return 'UNKNOWN';
  }
}