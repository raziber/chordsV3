/**
 * Tests for chordVisualizerUtils
 * Author: Razi Berg
 */

import { calculatePositionInWord } from '../chordVisualizerUtils';

// ======================= calculatePositionInWord Tests =======================

describe('calculatePositionInWord', () => {
  it('computes middle position regardless of scale', () => {
    const base = calculatePositionInWord(1, 0, [10, 10], 20);
    const scaled = calculatePositionInWord(1, 0, [20, 20], 40);
    expect(base).toBeCloseTo(0.5);
    expect(scaled).toBeCloseTo(0.5);
  });

  it('handles fractional positions within a character', () => {
    const pos = calculatePositionInWord(0.5, 0, [10, 10], 20);
    expect(pos).toBeCloseTo(0.25);
  });
});
