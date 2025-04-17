import { parseSongLine } from '../SongLineParser';

// Mock the utils/env module
jest.mock('../../../../../utils/env');

// Mock the aiFallback to prevent actual API calls
jest.mock('../../../../ai/fallback', () => ({
  aiFallback: jest.fn().mockResolvedValue({ misc: ['Fallback content'] })
}));

describe('SongLineParser', () => {
  it('should parse an empty line', async () => {
    const result = await parseSongLine('');
    expect(result).toEqual({});
  });

  it('should parse a line with only lyrics', async () => {
    const result = await parseSongLine('Well I found a love for me');
    expect(result).toHaveProperty('lyrics', 'Well I found a love for me');
    expect(result).not.toHaveProperty('chords');
    expect(result).not.toHaveProperty('tabs');
    expect(result).not.toHaveProperty('bars');
  });

  it('should parse a line with only chords', async () => {
    const result = await parseSongLine('[ch]G[/ch] [ch]D[/ch] [ch]Em[/ch] [ch]C[/ch]');
    expect(result).toHaveProperty('chords');
    expect(result.chords).toHaveLength(4);
    expect(result.chords?.[0].root).toBe('G');
    expect(result.chords?.[1].root).toBe('D');
    // Em is parsed as root='E', quality='m' by the parseChord function
    expect(result.chords?.[2].root).toBe('E');
    expect(result.chords?.[2].quality).toBe('m');
    expect(result.chords?.[3].root).toBe('C');
  });

  it('should parse mixed chord and lyric line', async () => {
    const line = '[ch]G[/ch]Well, I [ch]D[/ch]found a [ch]Em[/ch]love for [ch]C[/ch]me';
    const result = await parseSongLine(line);
    
    expect(result).toHaveProperty('lyrics', 'Well, I found a love for me');
    expect(result).toHaveProperty('chords');
    expect(result.chords).toHaveLength(4);
  });

  it('should parse tab lines', async () => {
    const tabLine = 'E|---0---2---|\nB|---3---0---|';
    const result = await parseSongLine(tabLine);
    
    expect(result).toHaveProperty('tabs');
    expect(result.tabs).toHaveLength(2);
    expect(result.tabs?.[0].stringName).toBe('E');
    expect(result.tabs?.[1].stringName).toBe('B');
  });

  it('should parse instruction lines', async () => {
    const result = await parseSongLine('Play chorus x4');
    expect(result).toHaveProperty('instructions');
    expect(result.instructions).toEqual({ repeat: 4 });
  });

  it('should handle unknown/invalid lines', async () => {
    const result = await parseSongLine('123 456 789');
    expect(result).toHaveProperty('errors');
    expect(result.errors).toHaveLength(1);
  });

  it('should parse explicit bars', async () => {
    const line = '| Em G | D | D | C |';
    const result = await parseSongLine(line);
    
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
    it('should correctly parse Ed Sheeran lyrics block', async () => {
      const edSheeranBlock = `[ch]G[/ch]Well, I [ch]D[/ch]found a [ch]Em[/ch]love for [ch]C[/ch]me
[ch]G[/ch]Darling, [ch]D[/ch]just dive [ch]Em[/ch]right in and [ch]C[/ch]follow my lead
[ch]G[/ch]Well, I [ch]D[/ch]found a [ch]Em[/ch]girl, beauti[ch]C[/ch]ful and sweet
[ch]G[/ch]Oh, I [ch]D[/ch]never [ch]Em[/ch]knew you were the [ch]C[/ch]someone waiting for [ch]G[/ch]me`;
      
      const result = await parseSongLine(edSheeranBlock);
      expect(result).toMatchSnapshot();
    });

    it('should correctly parse chord bars', async () => {
      const barExample = '| Em G | D | D | C |';
      const result = await parseSongLine(barExample);
      expect(result).toMatchSnapshot();
    });
  });
});