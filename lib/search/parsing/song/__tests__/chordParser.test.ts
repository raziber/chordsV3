import { parseChord } from '../chord/chordParser';

describe('Chord Parser', () => {
  describe('parseChord', () => {
    it('should parse basic chords correctly', () => {
      expect(parseChord('C')).toEqual({
        root: 'C',
        quality: '',
        bass: undefined,
      });

      expect(parseChord('Am')).toEqual({
        root: 'A',
        quality: 'm',
        bass: undefined,
      });

      expect(parseChord('G7')).toEqual({
        root: 'G',
        quality: '7',
        bass: undefined,
      });
    });

    it('should parse chord with sharp and flat', () => {
      expect(parseChord('C#')).toEqual({
        root: 'C#',
        quality: '',
        bass: undefined,
      });

      expect(parseChord('Bbm')).toEqual({
        root: 'Bb',
        quality: 'm',
        bass: undefined,
      });
    });

    it('should parse slash chords', () => {
      expect(parseChord('G/B')).toEqual({
        root: 'G',
        quality: '',
        bass: 'B',
      });

      expect(parseChord('Dm/F')).toEqual({
        root: 'D',
        quality: 'm',
        bass: 'F',
      });
    });

    it('should parse complex chords', () => {
      expect(parseChord('Cmaj7')).toEqual({
        root: 'C',
        quality: 'maj7',
        bass: undefined,
      });

      expect(parseChord('Dsus4/A')).toEqual({
        root: 'D',
        quality: 'sus4',
        bass: 'A',
      });
    });

    it('should return null for invalid input', () => {
      expect(parseChord('X')).toBeNull();
      expect(parseChord('123')).toBeNull();
      expect(parseChord('')).toBeNull();
    });
  });
});
