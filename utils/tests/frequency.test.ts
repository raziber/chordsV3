// Tests for frequency utilities
// Author: Razi Berg

import { getNoteData } from '../frequency';

describe('getNoteData', () => {
  it('returns A for 440Hz', () => {
    const { note, cents } = getNoteData(440);
    expect(note).toBe('A');
    expect(Math.abs(cents)).toBeLessThan(1);
  });
});
