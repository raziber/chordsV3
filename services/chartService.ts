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

export default {
  getLastfmTopTracks,
};

