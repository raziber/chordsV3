import requests
import json
import os
from pathlib import Path

# Load API key from environment or .env.local file
def load_api_key():
    # First try environment variable
    api_key = os.getenv('EXPO_PUBLIC_LASTFM_API_KEY')
    
    if not api_key:
        # Try to load from .env.local file (two levels up from this script)
        env_file = Path(__file__).parent.parent.parent / '.env.local'
        if env_file.exists():
            with open(env_file, 'r') as f:
                for line in f:
                    if line.startswith('EXPO_PUBLIC_LASTFM_API_KEY='):
                        api_key = line.split('=', 1)[1].strip()
                        break
    
    if not api_key:
        raise ValueError("EXPO_PUBLIC_LASTFM_API_KEY not found in environment or .env.local file")
    
    return api_key

API_KEY = load_api_key()
API_URL = 'http://ws.audioscrobbler.com/2.0/'

def build_api_params(limit=10):
    """Build parameters for the Last.fm API request."""
    return {
        'method': 'chart.gettoptracks',
        'api_key': API_KEY,
        'format': 'json',
        'limit': limit
    }

def make_api_request(params):
    """Make a request to the Last.fm API and return the response."""
    response = requests.get(API_URL, params=params)
    
    if response.status_code != 200:
        raise Exception(f"API request failed with status code {response.status_code}")
    
    return response.json()

def extract_tracks_from_response(data):
    """Extract tracks from the API response data."""
    if 'tracks' not in data or 'track' not in data['tracks']:
        raise Exception("Unexpected API response format")
    
    return data['tracks']['track']

def get_global_top_tracks(limit=10):
    """Fetch global top tracks from Last.fm API."""
    params = build_api_params(limit)
    data = make_api_request(params)
    return extract_tracks_from_response(data)

def extract_artist_name(artist_info):
    """Extract artist name from artist info object."""
    if isinstance(artist_info, dict):
        return artist_info.get('name')
    return str(artist_info)

def is_valid_track(track):
    """Check if a track has valid song name and artist name."""
    song_name = track.get('name')
    artist_info = track.get('artist')
    artist_name = extract_artist_name(artist_info)
    
    return bool(song_name and artist_name)

def format_track_display(idx, track):
    """Format track information for display."""
    song_name = track.get('name')
    artist_info = track.get('artist')
    artist_name = extract_artist_name(artist_info)
    playcount = track.get('playcount', 'N/A')
    
    return f"{idx}. {song_name} by {artist_name} (Playcount: {playcount})"

def print_track_info(idx, track):
    """Print track information to console."""
    if is_valid_track(track):
        print(format_track_display(idx, track))
        return True
    else:
        print(f"{idx}. ⚠ Skipping invalid track data: {track}")
        return False

def filter_and_display_tracks(tracks):
    """Filter valid tracks and display them to console."""
    valid_tracks = []
    
    for idx, track in enumerate(tracks, 1):
        if print_track_info(idx, track):
            valid_tracks.append(track)
    
    return valid_tracks

def save_tracks_to_file(tracks, filename='lastfm_global_top_tracks.json'):
    """Save tracks data to a JSON file."""
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(tracks, f, indent=2)
    print(f"Top tracks saved to {filename}")

def get_user_input():
    """Get the number of tracks to fetch from user input."""
    user_input = input("How many top tracks do you want to fetch? (default 10): ")
    return int(user_input or 10)

def main():
    """Main function to orchestrate the top tracks fetching process."""
    try:
        limit = get_user_input()
        tracks = get_global_top_tracks(limit=limit)
        valid_tracks = filter_and_display_tracks(tracks)
        save_tracks_to_file(valid_tracks)
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
