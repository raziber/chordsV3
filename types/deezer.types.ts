/**
 * Types for Deezer API responses
 */

export interface DeezerAlbum {
  cover?: string;
  cover_small?: string;
}

export interface DeezerArtist {
  id: number;
  name: string;
  link: string;
  tracklist: string;
  picture?: string;
  picture_small?: string;
}

export interface DeezerTrack {
  id: number;
  title: string;
  link: string;
  preview: string;
  artist: DeezerArtist;
  album?: DeezerAlbum;
}

export interface DeezerSearchResponse {
  data: DeezerTrack[];
}

export interface DeezerRelatedArtistsResponse {
  data: DeezerArtist[];
}

export interface DeezerTopTracksResponse {
  data: DeezerTrack[];
}
