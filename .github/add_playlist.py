"""Append one public Spotify playlist. Run from the repository root."""
import json
import os
import re
from pathlib import Path
from urllib.request import urlopen

match = re.fullmatch(
    r"https://open\.spotify\.com/(?:intl-[a-zA-Z-]+/)?playlist/([A-Za-z0-9]{22})/?(?:[?#].*)?",
    os.environ["PLAYLIST_URL"].strip(),
)
if not match:
    raise SystemExit("Use the full https://open.spotify.com/playlist/... link.")

playlist_id = match[1]
genre = os.environ["GENRE"].strip()
if not genre or not genre.isprintable() or len(genre) > 60:
    raise SystemExit("Enter a single genre label of 1–60 characters.")

path = Path("playlists.json")
entries = json.loads(path.read_text(encoding="utf-8"))
for entry in entries:
    if entry["id"] == playlist_id:
        if entry["genre"] != genre:
            raise SystemExit("Already listed with a different genre. Edit playlists.json to change it.")
        print("Already listed. Retrying deployment without a duplicate.")
        raise SystemExit(0)

url = f"https://open.spotify.com/playlist/{playlist_id}"
with urlopen(f"https://open.spotify.com/oembed?url={url}", timeout=20) as response:
    title = json.load(response)["title"].strip().removesuffix(" - Trust Squad").strip()
if not title:
    raise SystemExit("Spotify returned no playlist title.")

entries.append({"title": title, "genre": genre, "id": playlist_id})
path.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
