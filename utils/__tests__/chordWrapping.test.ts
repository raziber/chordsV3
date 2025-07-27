import { wrapChords, calculateDynamicFirstLineInset } from '../chordVisualizerUtils';
import { GAP_BETWEEN_CHORDS, EXTERNAL_CHORDS_HORIZONTAL_MARGIN } from '@/constants/chordVisualizerConstants';

/**
 * Tests for chord wrapping utilities
 * Author: Razi Berg
 */

describe('wrapChords', () => {
  const metrics = [
    { text: 'C', width: 20, height: 10 },
    { text: 'G', width: 20, height: 10 },
    { text: 'F', width: 20, height: 10 },
  ];
  const chords = [
    { text: 'C', position: 0 },
    { text: 'G', position: 0 },
    { text: 'F', position: 0 },
  ];

  it('wraps into three lines when width is small', () => {
    const lines = wrapChords(chords, metrics, 40, GAP_BETWEEN_CHORDS);
    expect(lines).toHaveLength(3);
    expect(lines[0].chords[0].xPosition).toBe(0);
    expect(lines[1].chords[0].xPosition).toBe(0);
    expect(lines[2].chords[0].xPosition).toBe(0);
  });

  it('wraps into two lines when width allows two chords', () => {
    const lines = wrapChords(chords, metrics, 60, GAP_BETWEEN_CHORDS);
    expect(lines).toHaveLength(2);
    expect(lines[0].chords[0].xPosition).toBe(0);
    expect(lines[0].chords[1].xPosition).toBe(metrics[0].width + GAP_BETWEEN_CHORDS);
  });
});

describe('calculateDynamicFirstLineInset', () => {
  it('computes inset from chord widths and margin', () => {
    const preLineChords = [
      { text: 'C', position: 0 },
      { text: 'G', position: 1 },
    ];
    const metrics = [
      { text: 'C', width: 20 },
      { text: 'G', width: 25 },
    ];
    const inset = calculateDynamicFirstLineInset(
      preLineChords,
      metrics,
      GAP_BETWEEN_CHORDS,
      EXTERNAL_CHORDS_HORIZONTAL_MARGIN,
    );
    expect(inset).toBe(20 + GAP_BETWEEN_CHORDS + 25 + EXTERNAL_CHORDS_HORIZONTAL_MARGIN);
  });
});
