import requests
import re
import json
import html
from collections import OrderedDict

def fetch_search_html(song_name, artist_name):
    query = f"{song_name} by {artist_name}"
    url = f"https://www.ultimate-guitar.com/search.php?search_type=title&value={requests.utils.quote(query)}"
    print(f"Fetching: {url}")
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Connection': 'keep-alive'
    }
    response = requests.get(url, headers=headers)
    if response.status_code != 200:
        raise Exception(f"Failed to fetch page: {response.status_code}")
    return response.text

def extract_results_from_html(html_content):
    match = re.search(r'<div class="js-store" data-content="(.*?)"></div>', html_content, re.DOTALL)
    if not match:
        raise Exception("No matching js-store div found in the HTML.")
    
    data_content = match.group(1)
    decoded_content = html.unescape(data_content)
    
    try:
        json_data = json.loads(decoded_content)
    except json.JSONDecodeError as e:
        raise Exception(f"Failed to parse JSON: {e}")

    try:
        results = json_data['store']['page']['data']['results']
    except (KeyError, TypeError):
        raise Exception("No results found in the JSON data structure.")
    
    return results

def filter_data(data):
    return [
        item for item in data
        if 'marketing_type' not in item
        and item.get('type') not in ['Pro', 'Power', 'Drum Tabs', 'Video']
    ]

def sort_by_song_id_preserve_order(data):
    grouped = OrderedDict()
    
    for item in data:
        song_id = item.get('song_id', None)
        if song_id is None:
            continue
        if song_id not in grouped:
            grouped[song_id] = []
        grouped[song_id].append(item)

    # Sort each group by votes
    final_sorted = []
    for group in grouped.values():
        group_sorted = sorted(group, key=lambda x: x.get('votes', 0), reverse=True)
        final_sorted.extend(group_sorted)

    return final_sorted

def get_top_result(data):
    if data:
        return data[0]
    else:
        raise Exception("No results available after filtering.")
    
def resolve_song(song_name, artist_name):
    """
    Your logic: fetch UG, extract, filter, sort, return top result
    """
    # For example:
    html_content = fetch_search_html(song_name, artist_name)
    results = extract_results_from_html(html_content)
    filtered = filter_data(results)
    sorted_preserved = sort_by_song_id_preserve_order(filtered)
    top_result = get_top_result(sorted_preserved)
    return top_result


def main():
    song = input("Enter song name: ")
    artist = input("Enter artist name: ")

    try:
        html_content = fetch_search_html(song, artist)
        results = extract_results_from_html(html_content)
        filtered = filter_data(results)
        sorted_preserved = sort_by_song_id_preserve_order(filtered)
        top_result = get_top_result(sorted_preserved)

        output_file = f"{artist}_{song}_top_result.json".replace(" ", "_").lower()
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(top_result, f, indent=2)
        
        print(f"Top result saved to {output_file}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
