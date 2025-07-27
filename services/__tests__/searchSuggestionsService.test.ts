/**
 * Tests for searchSuggestionsService handling of 404 responses
 * Author: Razi Berg
 */

import { getSearchSuggestions } from '../searchSuggestionsService';

// Mock fetch globally
(global.fetch as jest.Mock) = jest.fn();

describe('getSearchSuggestions 404 handling', () => {
  it('treats 404 as no suggestions without logging error', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 404,
      ok: false,
      json: () => Promise.resolve({}),
    });

    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const setDisplayedSuggestions = jest.fn();

    await getSearchSuggestions(
      'test',
      '',
      [],
      { setDisplayedSuggestions }
    );

    expect(spy).not.toHaveBeenCalled();
    expect(setDisplayedSuggestions).toHaveBeenCalledWith([]);

    spy.mockRestore();
  });
});
