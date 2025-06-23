import { getPlaylistSongSuggestions } from "../playlistSuggestionsService";
import { PlaylistSong } from "../databaseService";
import {
  searchTrack,
  getRelatedArtists,
  getTopTrack,
} from "../deezerService";
import { transformSongDataToUGResults } from "../songTransformationService";

jest.mock("../deezerService");
jest.mock("../songTransformationService");

const mockedSearchTrack = searchTrack as jest.MockedFunction<typeof searchTrack>;
const mockedGetRelatedArtists = getRelatedArtists as jest.MockedFunction<typeof getRelatedArtists>;
const mockedGetTopTrack = getTopTrack as jest.MockedFunction<typeof getTopTrack>;
const mockedTransform = transformSongDataToUGResults as jest.MockedFunction<typeof transformSongDataToUGResults>;

describe("getPlaylistSongSuggestions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("excludes songs already in the playlist", async () => {
    const playlistSongs: PlaylistSong[] = [
      { id: "1", song_name: "MySong", artist_name: "MyArtist", tab_url: "url1", addedAt: new Date() },
    ];
    mockedSearchTrack.mockResolvedValue({
      id: 100,
      title: "MySong",
      link: "",
      preview: "",
      artist: { id: 10, name: "MyArtist", link: "", tracklist: "" },
    } as any);

    mockedGetRelatedArtists.mockResolvedValue([20, 30]);

    mockedGetTopTrack.mockImplementation((artistId: number) => {
      if (artistId === 20) {
        return Promise.resolve({
          id: 200,
          title: "OtherSong",
          link: "",
          preview: "",
          artist: { id: 20, name: "OtherArtist", link: "", tracklist: "" },
        } as any);
      }
      return Promise.resolve({
        id: 201,
        title: "MySong",
        link: "",
        preview: "",
        artist: { id: 30, name: "MyArtist", link: "", tracklist: "" },
      } as any);
    });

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
