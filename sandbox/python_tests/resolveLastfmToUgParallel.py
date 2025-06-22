import json
from songResolver import resolve_song
from concurrent.futures import ThreadPoolExecutor, as_completed

def process_track(index, track):
    song_name = track.get('name')
    artist_name = track.get('artist', {}).get('name')
    print(f"⏳ Processing: {song_name} by {artist_name}")

    try:
        top_result = resolve_song(song_name, artist_name)
        if top_result:
            print(f"✅ UG result for {song_name} by {artist_name}")
            return (index, {
                "lastfm_track": {
                    "name": song_name,
                    "artist": artist_name
                },
                "ug_top_result": top_result
            })
        else:
            print(f"⚠ No UG result for {song_name} by {artist_name}")
            return (index, None)
    except Exception as e:
        print(f"❌ Error for {song_name} by {artist_name}: {e}")
        return (index, None)

def filter_to_just_title_and_artist(ug_results):
    filtered_results = []
    for i, result in enumerate(ug_results):
        try:
            if "ug_top_result" in result and result["ug_top_result"]:
                ug_result = result["ug_top_result"]
                
                # Use the correct field names from Ultimate Guitar API
                if isinstance(ug_result, dict) and "song_name" in ug_result:
                    filtered_results.append({
                        "title": ug_result["song_name"],
                        "artist": ug_result["artist_name"],
                    })
                else:
                    print(f"⚠ Unexpected ug_result structure for result {i}")
            
        except Exception as e:
            print(f"❌ Error processing result {i}: {e}")
    
    return filtered_results

def process_lastfm_file(lastfm_json_file, output_file='lastfm_ug_top_results.json', max_workers=3):
    with open(lastfm_json_file, 'r', encoding='utf-8') as f:
        lastfm_tracks = json.load(f)

    results_map = {}

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = [
            executor.submit(process_track, idx, track)
            for idx, track in enumerate(lastfm_tracks)
        ]

        for future in as_completed(futures):
            index, result = future.result()
            results_map[index] = result    # Collect results in original order
    ordered_results = [
        results_map[i] for i in range(len(lastfm_tracks)) if results_map.get(i) is not None
    ]

    print(f"\n📊 Processing summary:")
    print(f"   Input tracks: {len(lastfm_tracks)}")
    print(f"   Successful results: {len(ordered_results)}")
    
    # Debug: Check what we have before filtering
    for i, result in enumerate(ordered_results):
        if result and "lastfm_track" in result:
            track_info = result["lastfm_track"]
            has_ug_result = "ug_top_result" in result and result["ug_top_result"] is not None
            print(f"   {i+1}. {track_info['name']} by {track_info['artist']} - UG Result: {has_ug_result}")

    ordered_results = filter_to_just_title_and_artist(ordered_results)
    
    print(f"   Final filtered results: {len(ordered_results)}")
    for i, result in enumerate(ordered_results):
        print(f"   {i+1}. {result['title']} by {result['artist']}")

    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(ordered_results, f, indent=2)

    print(f"\n🌟 All UG results saved to {output_file}")

if __name__ == "__main__":
    input_file = "lastfm_global_top_tracks.json"
    process_lastfm_file(input_file, max_workers=3)
