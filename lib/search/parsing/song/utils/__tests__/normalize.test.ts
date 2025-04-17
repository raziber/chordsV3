import { normalize } from '../normalize';

describe('normalize function', () => {
  it('should normalize Unicode characters to their canonical form', () => {
    // Various Unicode representations that should be normalized
    expect(normalize('café')).toBe('café'); // composed form
    expect(normalize('café')).toBe('café'); // decomposed form
    expect(normalize('①②③')).toBe('123'); // fullwidth numerics
  });

  it('should handle empty strings', () => {
    expect(normalize('')).toBe('');
  });

  it('should handle null and undefined', () => {
    expect(normalize(null as unknown as string)).toBe('');
    expect(normalize(undefined as unknown as string)).toBe('');
  });
});
