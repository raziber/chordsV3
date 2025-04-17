import { isTabLine, parseTabLine } from '../tab/tabParser';

describe('Tab Parser', () => {
  describe('isTabLine', () => {
    it('should identify tab lines correctly', () => {
      expect(isTabLine('e|---0---3------|')).toBe(true);
      expect(isTabLine('B|-------0---3--|')).toBe(true);
      expect(isTabLine('G|--------------|')).toBe(true);
    });

    it('should reject non-tab lines', () => {
      expect(isTabLine('Lyrics go here')).toBe(false);
      expect(isTabLine('C Am G F')).toBe(false);
    });
  });

  describe('parseTabLine', () => {
    it('should parse valid tab lines', () => {
      const parsed = parseTabLine('e|---0---3------|');
      expect(parsed).not.toBeNull();
      expect(parsed?.string).toBe(1); // High E string
      expect(parsed?.notes.length).toBe(2);
      expect(parsed?.notes[0].fret).toBe(0);
      expect(parsed?.notes[1].fret).toBe(3);
    });

    it('should return null for invalid lines', () => {
      expect(parseTabLine('Not a tab line')).toBeNull();
    });
  });
});
