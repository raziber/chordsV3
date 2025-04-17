import { SubLineClassifier, SubLineKind } from '../SubLineClassifier';

describe('SubLineClassifier', () => {
  // Table-driven tests for line classification
  const testCases: Array<[string, string, SubLineKind]> = [
    // Category: TAB lines
    ['identifies standard tab line', 'E|-------0--------|', 'TAB'],
    ['identifies tab line with sharp', 'A#|---2---3-----|', 'TAB'],
    ['identifies tab line with flat', 'Bb|---3---5-----|', 'TAB'],
    
    // Category: INSTRUCTION lines
    ['identifies x2 repeat instruction', 'play this x2', 'INSTRUCTION'],
    ['identifies X3 repeat instruction', 'do this X3', 'INSTRUCTION'],
    ['identifies "repeat n times" instruction', 'repeat 4 times', 'INSTRUCTION'],
    
    // Category: CHORD and MIXED lines
    ['identifies pure chord line with tags', '[ch]Am[/ch][ch]G[/ch][ch]F[/ch]', 'CHORD'],
    ['identifies mixed line with chords and text', '[ch]Em[/ch] Here comes the sun [ch]A[/ch]', 'MIXED'],
    ['identifies mixed line with chords and punctuation', '[ch]C[/ch], [ch]G[/ch], [ch]Am[/ch]', 'MIXED'],
    
    // Category: LYRICS lines
    ['identifies standard lyrics', 'And I will always love you', 'LYRICS'],
    ['identifies lyrics with numbers', 'Love me tender 2 times', 'LYRICS'],
    ['identifies lyrics with punctuation', 'Hello, is there anybody in there?', 'LYRICS'],
    
    // Category: NOISE lines
    ['identifies line with only hyphens', '----------', 'NOISE'],
    ['identifies line with mixed punctuation', '---.....---', 'NOISE'],
    
    // Category: UNKNOWN/edge cases
    ['identifies numeric-only line', '12345', 'UNKNOWN'],
  ];

  // Run all test cases
  test.each(testCases)('%s', (_, input, expected) => {
    expect(SubLineClassifier.classify(input)).toBe(expected);
  });

  // Additional edge cases not covered by table
  test('handles empty input', () => {
    expect(SubLineClassifier.classify('')).toBe('UNKNOWN');
    expect(SubLineClassifier.classify('   ')).toBe('UNKNOWN');
  });

  test('properly handles chord tags with no text between them', () => {
    expect(SubLineClassifier.classify('[ch][/ch][ch][/ch]')).toBe('CHORD');
  });
});