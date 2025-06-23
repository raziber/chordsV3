import { LASTFM_API_BASE_URL, LASTFM_API_KEY } from "@/constants/lastfm";

export interface ChartTrack {
  title: string;
  artist: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function getLastfmTopTracks(limit = 50): Promise<ChartTrack[]> {
  const url = `${LASTFM_API_BASE_URL}?method=chart.gettoptracks&limit=${limit}&api_key=${LASTFM_API_KEY}&format=json`;
  const data = await fetchJson<any>(url);
  const tracks = data.tracks?.track ?? [];
  return tracks.slice(0, limit).map((t: any) => ({
    title: t.name,
    artist: t.artist?.name ?? "",
  }));
}

export async function getDeezerTopTracks(limit = 50): Promise<ChartTrack[]> {
  const url = `https://api.deezer.com/chart?limit=${limit}`;
  const data = await fetchJson<any>(url);
  const tracks = data.tracks?.data ?? [];
  return tracks.slice(0, limit).map((t: any) => ({
    title: t.title,
    artist: t.artist?.name ?? "",
  }));
}

export async function getItunesTopTracks(country = "us", limit = 50): Promise<ChartTrack[]> {
  const url = `https://rss.applemarketingtools.com/api/v2/${country}/music/most-played/${limit}/songs.json`;
  const data = await fetchJson<any>(url);
  const tracks = data.feed?.results ?? [];
  return tracks.slice(0, limit).map((t: any) => ({
    title: t.name,
    artist: t.artistName,
  }));
}

export async function getSpotifyTopTracks(limit = 50): Promise<ChartTrack[]> {
  const url = `https://charts.spotify.com/api/tracks/region/global/daily/latest?limit=${limit}`;
  const data = await fetchJson<any>(url);
  const tracks = data.tracks ?? data.items ?? [];
  return tracks.slice(0, limit).map((t: any) => ({
    title: t.track_name || t.name,
    artist: t.artist_name || (t.artists ? t.artists[0]?.name : ""),
  }));
}

export default {
  getLastfmTopTracks,
  getDeezerTopTracks,
  getItunesTopTracks,
  getSpotifyTopTracks,
};

