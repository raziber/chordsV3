import { parseSongLine } from '../SongLineParser';
import { aiFallback } from '../../../../ai/fallback';

// Mock the aiFallback function
jest.mock('../../../../ai/fallback', () => ({
  aiFallback: jest.fn()
}));

// Store the original environment
const originalEnv = process.env;

describe('SongLineParser with AI Fallback', () => {
  // Reset mocks and environment before each test
  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
  });

  // Restore original environment after all tests
  afterAll(() => {
    process.env = originalEnv;
  });

  it('should not call aiFallback when USE_AI is not set', async () => {
    delete process.env.USE_AI;
    
    // Use content that will definitely cause parsing errors
    const result = await parseSongLine('123&*% INVALID CONTENT @#$');
    
    // We expect errors since this is invalid content
    expect(result.errors).toBeDefined();
    expect(result.errors?.length).toBeGreaterThan(0);
    // But aiFallback should not be called when USE_AI isn't set
    expect(aiFallback).not.toHaveBeenCalled();
  });

  it('should not call aiFallback when USE_AI=false', async () => {
    process.env.USE_AI = 'false';
    
    // Use content that will definitely cause parsing errors
    const result = await parseSongLine('123&*% INVALID CONTENT @#$');
    
    // We expect errors since this is invalid content
    expect(result.errors).toBeDefined();
    expect(result.errors?.length).toBeGreaterThan(0);
    // But aiFallback should not be called when USE_AI=false
    expect(aiFallback).not.toHaveBeenCalled();
  });

  it('should call aiFallback when USE_AI=true and there are errors', async () => {
    // Set up environment and mock
    process.env.USE_AI = 'true';
    const mockAiResult = { lyrics: 'AI parsed content' };
    (aiFallback as jest.Mock).mockResolvedValue(mockAiResult);
    
    // Call parser with content that will cause errors
    const result = await parseSongLine('123&*% INVALID CONTENT @#$');
    
    // Verify aiFallback was called with the right content
    expect(aiFallback).toHaveBeenCalledWith('123&*% INVALID CONTENT @#$');
    
    // Verify the results were merged
    expect(result.lyrics).toBe('AI parsed content');
    expect(result.errors).toBeDefined(); // Original errors are still present
  });

  it('should merge AI results with parser results', async () => {
    // Set up environment and mock
    process.env.USE_AI = 'true';
    const mockAiResult = { 
      lyrics: 'AI lyrics',
      misc: ['AI misc item'] 
    };
    (aiFallback as jest.Mock).mockResolvedValue(mockAiResult);
    
    // Create content that will be partially parsed but also have errors
    // Use invalid content in the second line to ensure errors are triggered
    const mixedContent = 'Normal lyrics\n@#$%^&* INVALID';
    
    // Call parser
    const result = await parseSongLine(mixedContent);
    
    // Verify AI was called due to errors
    expect(aiFallback).toHaveBeenCalled();
    
    // Verify proper merging: original lyrics should be preserved, but AI misc should be added
    expect(result.lyrics).toBe('Normal lyrics');
    expect(result.misc).toContain('AI misc item');
  });

  it('should handle aiFallback errors gracefully', async () => {
    // Set up environment and mock
    process.env.USE_AI = 'true';
    (aiFallback as jest.Mock).mockRejectedValue(new Error('AI service unavailable'));
    
    // Call parser with content that will cause errors
    const result = await parseSongLine('123&*% INVALID CONTENT @#$');
    
    // Verify aiFallback was called
    expect(aiFallback).toHaveBeenCalled();
    
    // Verify we still get a result with the original errors
    expect(result.errors).toBeDefined();
    expect(result.errors?.length).toBeGreaterThan(0);
    // No AI-provided content available
    expect(result.lyrics).toBeUndefined();
  });
});