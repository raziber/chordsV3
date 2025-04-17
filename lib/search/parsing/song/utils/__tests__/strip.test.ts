import { rStripUnlessTab } from '../strip';

describe('rStripUnlessTab function', () => {
  it('should remove trailing whitespace from normal text', () => {
    expect(rStripUnlessTab('Hello world   ')).toBe('Hello world');
    expect(rStripUnlessTab('  Leading and trailing spaces   ')).toBe(
      '  Leading and trailing spaces'
    );
    expect(rStripUnlessTab('No trailing spaces')).toBe('No trailing spaces');
  });

  it('should not modify tab lines starting with note and pipe', () => {
    expect(rStripUnlessTab('E|-------0--------|   ')).toBe(
      'E|-------0--------|   '
    );
    expect(rStripUnlessTab('A#|---2---3-----|')).toBe('A#|---2---3-----|');
    expect(rStripUnlessTab('Bb|---2---3-----| ')).toBe('Bb|---2---3-----| ');
    expect(rStripUnlessTab('g|---7-----5---3-|  ')).toBe(
      'g|---7-----5---3-|  '
    );
  });

  it('should strip spaces from lines that look like chords or lyrics', () => {
    expect(rStripUnlessTab('Am G F   ')).toBe('Am G F');
    expect(rStripUnlessTab('And I will always love you   ')).toBe(
      'And I will always love you'
    );
  });

  it('should handle empty strings', () => {
    expect(rStripUnlessTab('')).toBe('');
  });
});
