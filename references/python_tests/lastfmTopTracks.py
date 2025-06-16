import requests
import json

API_KEY = '5205bd2c5eb99aad864d249300d9810c'  # Replace with your actual API key
API_URL = 'http://ws.audioscrobbler.com/2.0/'

def get_global_top_tracks(limit=10):
    params = {
        'method': 'chart.gettoptracks',
        'api_key': API_KEY,
        'format': 'json',
        'limit': limit
    }

    response = requests.get(API_URL, params=params)

    if response.status_code != 200:
        raise Exception(f"API request failed with status code {response.status_code}")

    data = response.json()

    if 'tracks' not in data or 'track' not in data['tracks']:
        raise Exception("Unexpected API response format")

    return data['tracks']['track']

def save_top_tracks_to_file(tracks, filename='lastfm_global_top_tracks.json'):
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(tracks, f, indent=2)
    print(f"Top tracks saved to {filename}")

def main():
    try:
        limit = int(input("How many top tracks do you want to fetch? (default 10): ") or 10)
        tracks = get_global_top_tracks(limit=limit)

        valid_tracks = []
        for idx, track in enumerate(tracks, 1):
            song_name = track.get('name')
            artist_info = track.get('artist')
            artist_name = artist_info.get('name') if isinstance(artist_info, dict) else str(artist_info)

            if not song_name or not artist_name:
                print(f"{idx}. ⚠ Skipping invalid track data: {track}")
                continue

            print(f"{idx}. {song_name} by {artist_name} (Playcount: {track.get('playcount', 'N/A')})")
            valid_tracks.append(track)

        save_top_tracks_to_file(valid_tracks)

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
