import { getArtistTopSongs } from '../artistSongsService';
import { searchTrack, getTopTracks } from '../deezerService';
import { transformSongDataToUGResults } from '../songTransformationService';
import CacheService from '../cacheService';

jest.mock('../deezerService');
jest.mock('../songTransformationService');
jest.mock('../cacheService');

const mockedSearchTrack = searchTrack as jest.MockedFunction<typeof searchTrack>;
const mockedGetTopTracks = getTopTracks as jest.MockedFunction<typeof getTopTracks>;
const mockedTransform = transformSongDataToUGResults as jest.MockedFunction<typeof transformSongDataToUGResults>;
const mockedCacheGet = CacheService.getItem as jest.MockedFunction<typeof CacheService.getItem>;
const mockedCacheSet = CacheService.setItem as jest.MockedFunction<typeof CacheService.setItem>;

describe('getArtistTopSongs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns cached results when available', async () => {
    mockedCacheGet.mockResolvedValue([{ song_name: 'A', artist_name: 'Artist' }] as any);
    const res = await getArtistTopSongs('Artist', 1);
    expect(res).toHaveLength(1);
    expect(mockedSearchTrack).not.toHaveBeenCalled();
  });

  it('fetches and transforms when cache missing', async () => {
    mockedCacheGet.mockResolvedValue(null);
    mockedSearchTrack.mockResolvedValue({
      id: 1,
      title: 'Song1',
      link: '',
      preview: '',
      artist: { id: 10, name: 'Artist', link: '', tracklist: '' },
    } as any);
    mockedGetTopTracks.mockResolvedValue([
      {
        id: 101,
        title: 'Track1',
        link: '',
        preview: '',
        artist: { id: 10, name: 'Artist', link: '', tracklist: '' },
      },
    ] as any);
    mockedTransform.mockResolvedValue([
      {
        id: 1,
        song_id: '1',
        song_name: 'Track1',
        artist_name: 'Artist',
        type: 'Chords',
        tab_url: '/track1',
        votes: 0,
      },
    ] as any);
    mockedCacheSet.mockResolvedValue();

    const res = await getArtistTopSongs('Artist', 1);
    expect(res).toHaveLength(1);
    expect(res[0].song_name).toBe('Track1');
    expect(mockedCacheSet).toHaveBeenCalled();
  });
});
