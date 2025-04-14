// Types for search functionality
export interface Suggestion {
  id: string;
  text: string;
}

export interface ParsedSearchResult {
  id: string;
  song_name: string;
  artist_name: string;
  type: string;
  rating?: number;
  votes?: number;
  url?: string;
  [key: string]: any; // For any additional fields in the JSON
}

export interface SearchResult {
  id?: string | number;
  song_id?: string | number;
  song_name?: string;
  artist_id?: string | number;
  artist_name?: string;
  type?: string;
  tab_url?: string;
  marketing_type?: string;
  votes?: number;
  duration?: string;
  [key: string]: any; // For other properties that may exist
}

export interface TabResult {
  song_id?: string | number;
  tab_url?: string;
  votes?: number;
  song_name?: string;
  artist_name?: string;
  type?: string;
  difficulty?: string;
  rating?: number;
  album_cover?: {
    has_album_cover?: boolean;
    web_album_cover?: string | { small?: string; [key: string]: any };
  };
  artist_cover?: {
    has_artist_cover?: boolean;
    web_artist_cover?: string | { small?: string; [key: string]: any };
  };
  [key: string]: any; // For other properties
}
