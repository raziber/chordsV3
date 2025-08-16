/**
 * Character width utilities
 * Author: Razi Berg
 */
import { LYRICS_CHAR_WIDTHS } from '@/constants/lyricCharWidths';

// ======================= Builders =======================
export const buildScaledCharWidthMap = (scale: number) => {
  const map = new Map<number, number>();
  for (const [code, width] of Object.entries(LYRICS_CHAR_WIDTHS)) {
    map.set(Number(code), width * scale);
  }
  return map;
};
