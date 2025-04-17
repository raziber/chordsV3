import { RE_CHORD_TAG, RE_TAB_LINE, RE_REPEAT } from '../regex';

describe('Regex patterns for song parsing', () => {
  describe('RE_CHORD_TAG', () => {
    it('should match chord tags in the format [ch]Chord[/ch]', () => {
      expect('[ch]Am[/ch]'.match(RE_CHORD_TAG)).toBeTruthy();
      expect('[ch]F#m7[/ch]'.match(RE_CHORD_TAG)).toBeTruthy();
      expect('[ch]Bb[/ch]'.match(RE_CHORD_TAG)).toBeTruthy();
      expect('[ch]Cmaj7[/ch]'.match(RE_CHORD_TAG)).toBeTruthy();
    });

    it('should extract the chord name from the tag', () => {
      const result = '[ch]Am[/ch] [ch]G[/ch] [ch]F[/ch]'.match(RE_CHORD_TAG);
      expect(result).toHaveLength(3);

      // Reset the regex to test capture groups
      RE_CHORD_TAG.lastIndex = 0;
      const matches = '[ch]Am[/ch] text'.matchAll(RE_CHORD_TAG);
      const match = Array.from(matches)[0];
      expect(match[1]).toBe('Am');
    });

    it('should not match malformed chord tags', () => {
      expect('[ch]Am[ch]'.match(RE_CHORD_TAG)).toBeNull();
      expect('[ch][/ch]'.match(RE_CHORD_TAG)).toBeTruthy(); // Matches empty chord
      expect('ch]Am[/ch]'.match(RE_CHORD_TAG)).toBeNull();
      expect('[ch]Am[/'.match(RE_CHORD_TAG)).toBeNull();
    });
  });

  describe('RE_TAB_LINE', () => {
    it('should match tab lines that start with note and pipe', () => {
      expect(RE_TAB_LINE.test('E|-------0--------|')).toBeTruthy();
      expect(RE_TAB_LINE.test('A#|---2---3-----|')).toBeTruthy();
      expect(RE_TAB_LINE.test('Bb|---2---3-----|')).toBeTruthy();
      expect(RE_TAB_LINE.test('g|---7-----5---3-|')).toBeTruthy();
    });

    it('should match tab lines with various tab notations', () => {
      expect(RE_TAB_LINE.test('E|-------0h2p0-----|')).toBeTruthy();
      expect(RE_TAB_LINE.test('A|-----3/5\\3-------|')).toBeTruthy();
      expect(RE_TAB_LINE.test('G|----7~-----------|')).toBeTruthy();
      expect(RE_TAB_LINE.test('B|----x--x--x-----|')).toBeTruthy();
    });

    it('should not match non-tab lines', () => {
      expect(RE_TAB_LINE.test('Am G F')).toBeFalsy();
      expect(RE_TAB_LINE.test('Verse 1:')).toBeFalsy();
      expect(RE_TAB_LINE.test('|-------0--------|')).toBeFalsy();
      expect(RE_TAB_LINE.test('H|-------0--------|')).toBeFalsy(); // H is not a valid note
    });
  });

  describe('RE_REPEAT', () => {
    it('should match "x" followed by a number at end of line', () => {
      expect(RE_REPEAT.test('play this part x2')).toBeTruthy();
      expect(RE_REPEAT.test('chord progression x 4')).toBeTruthy();
      expect(RE_REPEAT.test('do this X3')).toBeTruthy();
      expect(RE_REPEAT.test('strum X 5')).toBeTruthy();
    });

    it('should match "repeat" followed by a number and "times" at end of line', () => {
      expect(RE_REPEAT.test('play this part repeat 2 times')).toBeTruthy();
      expect(RE_REPEAT.test('chord progression repeat 4 times')).toBeTruthy();
    });

    it('should extract the repeat indicator from the line', () => {
      const match1 = 'play this part x2'.match(RE_REPEAT);
      expect(match1?.[0]).toBe('x2');

      const match2 = 'play this part repeat 4 times'.match(RE_REPEAT);
      expect(match2?.[0]).toBe('repeat 4 times');
    });

    it('should not match if the pattern is not at the end of the line', () => {
      expect(RE_REPEAT.test('x2 play this part')).toBeFalsy();
      expect(RE_REPEAT.test('repeat 3 times and then continue')).toBeFalsy();
    });

    it('should be case insensitive', () => {
      expect(RE_REPEAT.test('play this part X2')).toBeTruthy();
      expect(RE_REPEAT.test('play this part REPEAT 3 TIMES')).toBeTruthy();
    });
  });
});
