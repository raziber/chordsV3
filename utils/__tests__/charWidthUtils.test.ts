/**
 * Tests for charWidthUtils
 * Author: Razi Berg
 */

import { buildScaledCharWidthMap } from '../charWidthUtils';
import { LYRICS_CHAR_WIDTHS } from '@/constants/lyricCharWidths';

// ======================= buildScaledCharWidthMap Tests =======================

describe('buildScaledCharWidthMap', () => {
  it('should scale widths based on provided factor', () => {
    const map = buildScaledCharWidthMap(1.5);
    const baseWidth = LYRICS_CHAR_WIDTHS[65]; // 'A'
    expect(map.get(65)).toBeCloseTo(baseWidth * 1.5);
  });

  it('should include all base characters', () => {
    const map = buildScaledCharWidthMap(1);
    expect(map.size).toBe(Object.keys(LYRICS_CHAR_WIDTHS).length);
  });

  it('should include extended Latin characters', () => {
    const map = buildScaledCharWidthMap(1);
    const code = 'ñ'.charCodeAt(0);
    expect(map.get(code)).toBeCloseTo(LYRICS_CHAR_WIDTHS[code]);
  });
});
