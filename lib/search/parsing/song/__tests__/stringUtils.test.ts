import { normalizeWhitespace, containsChords } from '../utils/stringUtils';

describe('String Utilities', () => {
  describe('normalizeWhitespace', () => {
    it('should remove extra spaces', () => {
      expect(normalizeWhitespace('  hello   world  ')).toBe('hello world');
    });

    it('should handle empty strings', () => {
      expect(normalizeWhitespace('')).toBe('');
    });
  });

  describe('containsChords', () => {
    it('should identify basic chords', () => {
      expect(containsChords('Am G F')).toBe(true);
      expect(containsChords('C#m Bb D')).toBe(true);
    });

    it('should reject non-chord text', () => {
      expect(containsChords('Lyrics here')).toBe(false);
      expect(containsChords('123 456')).toBe(false);
    });
  });
});
