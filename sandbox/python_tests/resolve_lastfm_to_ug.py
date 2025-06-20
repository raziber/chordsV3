import json
from songResolver import resolve_song

def process_lastfm_file(lastfm_json_file, output_file='lastfm_ug_top_results.json'):
    with open(lastfm_json_file, 'r', encoding='utf-8') as f:
        lastfm_tracks = json.load(f)

    results = []

    for track in lastfm_tracks:
        song_name = track.get('name')
        artist_name = track.get('artist', {}).get('name')
        print(f"\nProcessing: {song_name} by {artist_name}")

        try:
            top_result = resolve_song(song_name, artist_name)

            if top_result:
                results.append({
                    "lastfm_track": {
                        "name": song_name,
                        "artist": artist_name
                    },
                    "ug_top_result": top_result
                })
                print(f"✅ Found UG result for {song_name} by {artist_name}")
            else:
                print(f"⚠ No UG result for {song_name} by {artist_name}")

        except Exception as e:
            print(f"❌ Error processing {song_name} by {artist_name}: {e}")

    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2)

    print(f"\n🌟 All UG results saved to {output_file}")

if __name__ == "__main__":
    input_file = input("Enter Last.fm JSON file path: ")
    process_lastfm_file(input_file)
