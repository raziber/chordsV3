import { parseChord, ParsedChord } from '../parseChord';

describe('parseChord', () => {
  it('should parse a simple chord', () => {
    const result = parseChord('G', 3);
    const expected: ParsedChord = {
      root: 'G',
      quality: '',
      extensions: [],
      bass: null,
      position: 3.5    // 3 + ('G'.length / 2) = 3 + 0.5 = 3.5
    };
    expect(result).toEqual(expected);
  });

  it('should parse a minor chord', () => {
    const result = parseChord('Gm', 5);
    const expected: ParsedChord = {
      root: 'G',
      quality: 'm',
      extensions: [],
      bass: null,
      position: 6    // 5 + ('Gm'.length / 2) = 5 + 1 = 6
    };
    expect(result).toEqual(expected);
  });

  it('should parse a chord with bass note', () => {
    const result = parseChord('A7b5/G', 0);
    const expected: ParsedChord = {
      root: 'A',
      quality: '7b5',
      extensions: [],
      bass: 'G',
      position: 3    // 0 + ('A7b5/G'.length / 2) = 0 + 3 = 3
    };
    expect(result).toEqual(expected);
  });

  it('should parse a chord with sharp and extensions', () => {
    const result = parseChord('F#13', 2);
    const expected: ParsedChord = {
      root: 'F#',
      quality: '13',
      extensions: [],
      bass: null,
      position: 4    // 2 + ('F#13'.length / 2) = 2 + 2 = 4
    };
    expect(result).toEqual(expected);
  });

  it('should throw an error for invalid chord format', () => {
    expect(() => parseChord('X', 0)).toThrow('Invalid chord format');
    expect(() => parseChord('123', 0)).toThrow('Invalid chord format');
    expect(() => parseChord('', 0)).toThrow('Invalid chord format');
  });
});