import { parseSongLine } from '../SongLineParser';

describe('SongLineParser', () => {
  it('should parse an empty line', () => {
    const result = parseSongLine('');
    expect(result).toEqual({});
  });

  it('should parse a line with only lyrics', () => {
    const result = parseSongLine('Well I found a love for me');
    expect(result).toHaveProperty('lyrics', 'Well I found a love for me');
    expect(result).not.toHaveProperty('chords');
    expect(result).not.toHaveProperty('tabs');
    expect(result).not.toHaveProperty('bars');
  });

  it('should parse a line with only chords', () => {
    const result = parseSongLine('[ch]G[/ch] [ch]D[/ch] [ch]Em[/ch] [ch]C[/ch]');
    expect(result).toHaveProperty('chords');
    expect(result.chords).toHaveLength(4);
    expect(result.chords?.[0].root).toBe('G');
    expect(result.chords?.[1].root).toBe('D');
    // Em is parsed as root='E', quality='m' by the parseChord function
    expect(result.chords?.[2].root).toBe('E');
    expect(result.chords?.[2].quality).toBe('m');
    expect(result.chords?.[3].root).toBe('C');
  });

  it('should parse mixed chord and lyric line', () => {
    const line = '[ch]G[/ch]Well, I [ch]D[/ch]found a [ch]Em[/ch]love for [ch]C[/ch]me';
    const result = parseSongLine(line);
    
    expect(result).toHaveProperty('lyrics', 'Well, I found a love for me');
    expect(result).toHaveProperty('chords');
    expect(result.chords).toHaveLength(4);
  });

  it('should parse tab lines', () => {
    const tabLine = 'E|---0---2---|\nB|---3---0---|';
    const result = parseSongLine(tabLine);
    
    expect(result).toHaveProperty('tabs');
    expect(result.tabs).toHaveLength(2);
    expect(result.tabs?.[0].stringName).toBe('E');
    expect(result.tabs?.[1].stringName).toBe('B');
  });

  it('should parse instruction lines', () => {
    const result = parseSongLine('Play chorus x4');
    expect(result).toHaveProperty('instructions');
    expect(result.instructions).toEqual({ repeat: 4 });
  });

  it('should handle unknown/invalid lines', () => {
    const result = parseSongLine('123 456 789');
    expect(result).toHaveProperty('errors');
    expect(result.errors).toHaveLength(1);
  });

  it('should parse explicit bars', () => {
    const line = '| Em G | D | D | C |';
    const result = parseSongLine(line);
    
    expect(result).toHaveProperty('bars');
    expect(result.bars).toHaveLength(4);
    // First bar has 2 chords (Em, G)
    expect(result.bars?.[0]).toHaveLength(2);
    // Others have 1 chord each
    expect(result.bars?.[1]).toHaveLength(1);
    expect(result.bars?.[2]).toHaveLength(1);
    expect(result.bars?.[3]).toHaveLength(1);
  });

  // Snapshot tests
  describe('snapshot tests', () => {
    it('should correctly parse Ed Sheeran lyrics block', () => {
      const edSheeranBlock = `[ch]G[/ch]Well, I [ch]D[/ch]found a [ch]Em[/ch]love for [ch]C[/ch]me
[ch]G[/ch]Darling, [ch]D[/ch]just dive [ch]Em[/ch]right in and [ch]C[/ch]follow my lead
[ch]G[/ch]Well, I [ch]D[/ch]found a [ch]Em[/ch]girl, beauti[ch]C[/ch]ful and sweet
[ch]G[/ch]Oh, I [ch]D[/ch]never [ch]Em[/ch]knew you were the [ch]C[/ch]someone waiting for [ch]G[/ch]me`;
      
      const result = parseSongLine(edSheeranBlock);
      expect(result).toMatchSnapshot();
    });

    it('should correctly parse chord bars', () => {
      const barExample = '| Em G | D | D | C |';
      const result = parseSongLine(barExample);
      expect(result).toMatchSnapshot();
    });
  });
});