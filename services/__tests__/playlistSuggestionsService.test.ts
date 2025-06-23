import { getPlaylistSongSuggestions } from "../playlistSuggestionsService";
import { PlaylistSong } from "../databaseService";
import { findSimilarSongs } from "../lastfmService";
import { transformSongDataToUGResults } from "../songTransformationService";

jest.mock("../lastfmService");
jest.mock("../songTransformationService");

const mockedFindSimilarSongs = findSimilarSongs as jest.MockedFunction<typeof findSimilarSongs>;
const mockedTransform = transformSongDataToUGResults as jest.MockedFunction<typeof transformSongDataToUGResults>;

describe("getPlaylistSongSuggestions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("excludes songs already in the playlist", async () => {
    const playlistSongs: PlaylistSong[] = [
      { id: "1", song_name: "MySong", artist_name: "MyArtist", tab_url: "url1", addedAt: new Date() },
    ];

    mockedFindSimilarSongs.mockResolvedValue([
      { name: "OtherSong", artist: "OtherArtist" },
      { name: "MySong", artist: "MyArtist" },
    ] as any);

    mockedTransform.mockImplementation((name: string, artist: string) => {
      return Promise.resolve([
        {
          id: name === "OtherSong" ? 1 : 2,
          song_id: name === "OtherSong" ? "1" : "2",
          song_name: name,
          artist_name: artist,
          type: "Chords",
          tab_url: `/${name}`,
          votes: 0,
        },
      ]);
    });

    const suggestions = await getPlaylistSongSuggestions(playlistSongs, 5, 1);

    expect(suggestions).toHaveLength(1);
    expect(suggestions[0].song_name).toBe("OtherSong");
  });
});
