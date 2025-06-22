/**
 * Last.fm API data types
 * Author: Razi Berg
 *
 * Type definitions for Last.fm API responses and data structures.
 */

// ======================= Core Types =======================

export interface LastfmArtist {
  name: string;
  mbid?: string;
  url?: string;
}

export interface LastfmTrack {
  name: string;
  artist: LastfmArtist;
  mbid?: string;
  url?: string;
  match?: number; // Similarity score (0-100)
  playcount?: string;
  listeners?: string;
  streamable?: {
    fulltrack: string;
    "#text": string;
  };
  images?: LastfmImage[];
}

export interface LastfmImage {
  size: "small" | "medium" | "large" | "extralarge";
  "#text": string;
}

// ======================= API Request Types =======================

export interface GetSimilarTracksParams {
  artist: string;
  track: string;
  limit?: number;
  autocorrect?: boolean;
  mbid?: string;
}

export interface SearchTracksParams {
  track: string;
  artist?: string;
  limit?: number;
  page?: number;
}

export interface GetTrackInfoParams {
  artist: string;
  track: string;
  autocorrect?: boolean;
  mbid?: string;
  username?: string;
}

// ======================= API Response Types =======================

export interface LastfmApiResponse<T> {
  error?: number;
  message?: string;
  links?: any;
  [key: string]: T | number | string | any;
}

export interface GetSimilarTracksResponse {
  similartracks: {
    track: LastfmTrack[];
    "@attr": {
      artist: string;
      track: string;
    };
  };
}

export interface SearchTracksResponse {
  results: {
    "opensearch:Query": {
      "#text": string;
      role: string;
      searchTerms: string;
      startPage: string;
    };
    "opensearch:totalResults": string;
    "opensearch:startIndex": string;
    "opensearch:itemsPerPage": string;
    trackmatches: {
      track: LastfmTrack[];
    };
    "@attr": any;
  };
}

export interface GetTrackInfoResponse {
  track: LastfmTrack & {
    duration?: string;
    album?: {
      artist: string;
      title: string;
      mbid?: string;
      url?: string;
      image?: LastfmImage[];
    };
    toptags?: {
      tag: Array<{
        name: string;
        count: number;
        url: string;
      }>;
    };
    wiki?: {
      published: string;
      summary: string;
      content: string;
    };
  };
}

// ======================= Service Types =======================

export interface LastfmServiceError {
  code: number;
  message: string;
  details?: any;
}

export interface SimilarTrack {
  name: string;
  artist: string;
  match: number;
  url?: string;
  mbid?: string;
  images?: LastfmImage[];
}

export interface TrackSearchResult {
  name: string;
  artist: string;
  url?: string;
  mbid?: string;
  listeners?: string;
  images?: LastfmImage[];
}
