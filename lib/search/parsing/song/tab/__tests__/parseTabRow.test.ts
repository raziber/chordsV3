import { parseTabRow, TabNote, TabRow } from '../parseTabRow';

describe('parseTabRow', () => {
  describe('validation', () => {
    it('should throw error for invalid tab line formats', () => {
      // Non-tab lines should throw errors
      expect(() => parseTabRow('A Am G F')).toThrow('Invalid tab line format');
      expect(() => parseTabRow('Verse 1')).toThrow('Invalid tab line format');
      expect(() => parseTabRow('--------')).toThrow('Invalid tab line format');
      expect(() => parseTabRow('H|---1---2---|')).toThrow('Invalid tab line format'); // H is not a valid string
    });
  });

  describe('basic tab parsing', () => {
    it('should parse a simple tab line with numbers', () => {
      const result = parseTabRow('E|---0---2------|');
      
      expect(result.stringName).toBe('E');
      expect(result.notes).toHaveLength(2);
      
      expect(result.notes[0]).toEqual({ note: '0', position: 5 });
      expect(result.notes[1]).toEqual({ note: '2', position: 9 });
    });

    it('should parse a tab line with double-digit fret numbers', () => {
      const result = parseTabRow('A|---12---15---|');
      
      expect(result.stringName).toBe('A');
      expect(result.notes).toHaveLength(2);
      
      expect(result.notes[0]).toEqual({ note: '12', position: 5 });
      expect(result.notes[1]).toEqual({ note: '15', position: 10 });
    });

    it('should parse a tab line with sharps and flats in string name', () => {
      const result = parseTabRow('A#|---5---7---|');
      
      expect(result.stringName).toBe('A#');
      expect(result.notes).toHaveLength(2);
      
      expect(result.notes[0]).toEqual({ note: '5', position: 6 });
      expect(result.notes[1]).toEqual({ note: '7', position: 10 });
    });

    it('should parse an empty tab line with no notes', () => {
      const result = parseTabRow('G|-------------|');
      
      expect(result.stringName).toBe('G');
      expect(result.notes).toHaveLength(0);
    });
  });

  describe('advanced tab techniques', () => {
    it('should parse hammer-ons (h)', () => {
      const result = parseTabRow('G|----0h2-------|');
      
      expect(result.stringName).toBe('G');
      expect(result.notes).toHaveLength(1);
      expect(result.notes[0]).toEqual({ note: '0h2', position: 6 });
    });

    it('should parse pull-offs (p)', () => {
      const result = parseTabRow('B|----3p0-------|');
      
      expect(result.stringName).toBe('B');
      expect(result.notes).toHaveLength(1);
      expect(result.notes[0]).toEqual({ note: '3p0', position: 6 });
    });

    it('should parse slides up (/)', () => {
      const result = parseTabRow('D|----5/7-------|');
      
      expect(result.stringName).toBe('D');
      expect(result.notes).toHaveLength(1);
      expect(result.notes[0]).toEqual({ note: '5/7', position: 6 });
    });

    it('should parse slides down (\\)', () => {
      const result = parseTabRow('E|----7\\5------|');
      
      expect(result.stringName).toBe('E');
      expect(result.notes).toHaveLength(1);
      expect(result.notes[0]).toEqual({ note: '7\\5', position: 6 });
    });

    it('should parse vibrato/sustained notes (~)', () => {
      const result = parseTabRow('B|----7~-------|');
      
      expect(result.stringName).toBe('B');
      expect(result.notes).toHaveLength(1);
      expect(result.notes[0]).toEqual({ note: '7~', position: 6 });
    });

    it('should parse muted notes (x)', () => {
      const result = parseTabRow('E|----x---x----|');
      
      expect(result.stringName).toBe('E');
      expect(result.notes).toHaveLength(2);
      expect(result.notes[0]).toEqual({ note: 'x', position: 6 });
      expect(result.notes[1]).toEqual({ note: 'x', position: 10 });
    });
  });

  describe('complex tab lines', () => {
    it('should parse a tab line with multiple techniques', () => {
      const result = parseTabRow('G|--0--2h4--4p2--2/4--|');
      
      expect(result.stringName).toBe('G');
      expect(result.notes).toHaveLength(4);
      expect(result.notes[0]).toEqual({ note: '0', position: 4 });
      expect(result.notes[1]).toEqual({ note: '2h4', position: 7 });
      expect(result.notes[2]).toEqual({ note: '4p2', position: 12 });
      expect(result.notes[3]).toEqual({ note: '2/4', position: 17 });
    });

    it('should parse a tab line with mixed notation', () => {
      const result = parseTabRow('e|--0--x--12~--3\\0--|');
      
      expect(result.stringName).toBe('e');
      expect(result.notes).toHaveLength(4);
      expect(result.notes[0]).toEqual({ note: '0', position: 4 });
      expect(result.notes[1]).toEqual({ note: 'x', position: 7 });
      expect(result.notes[2]).toEqual({ note: '12~', position: 10 });
      expect(result.notes[3]).toEqual({ note: '3\\0', position: 15 });
    });
  });
});