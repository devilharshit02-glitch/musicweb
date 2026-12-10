"""YouTube Data API v3 client, response normalizer, caching, and demo fallback."""

from __future__ import annotations

import html
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

YT_API_BASE = "https://www.googleapis.com/youtube/v3"
_MEM_CACHE: dict[str, tuple[int, Any]] = {}
_IS_VERCEL = bool(os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV"))


def _resolve_key(api_key_override: str = "") -> str:
    """Resolve YouTube Data API v3 key from explicit override, env, or local DB."""
    if api_key_override and api_key_override.strip():
        return api_key_override.strip()
    env_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    if env_key:
        return env_key
    if not _IS_VERCEL:
        try:
            from db import get_effective_youtube_key

            return get_effective_youtube_key()
        except Exception:
            pass
    return ""


def _cache_get(cache_key: str) -> Any | None:
    """Read cached YouTube payload from memory or local SQLite."""
    now = int(time.time())
    mem_hit = _MEM_CACHE.get(cache_key)
    if mem_hit:
        exp, data = mem_hit
        if exp >= now:
            return data
        _MEM_CACHE.pop(cache_key, None)
    if not _IS_VERCEL:
        try:
            from db import get_cached_yt

            return get_cached_yt(cache_key)
        except Exception:
            pass
    return None


def _cache_set(cache_key: str, data: Any, ttl_seconds: int = 3600) -> None:
    """Store cached YouTube payload in memory and optionally local SQLite."""
    _MEM_CACHE[cache_key] = (int(time.time()) + ttl_seconds, data)
    if not _IS_VERCEL:
        try:
            from db import set_cached_yt

            set_cached_yt(cache_key, data, ttl_seconds=ttl_seconds)
        except Exception:
            pass

# Curated fallback tracks (real public music videos) used only when no API key is configured yet.
DEMO_TRACKS: list[dict[str, Any]] = [
    {
        "videoId": "jfKfPfyJRdk",
        "title": "lofi hip hop radio - beats to relax/study to",
        "artist": "Lofi Girl",
        "channelId": "UCSJ4gkVC6NrvII8umztf0Ow",
        "thumbnail": "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg",
        "durationSec": 215,
        "durationText": "LIVE",
        "viewCount": 52000000,
        "genre": "Lo-Fi Chill",
    },
    {
        "videoId": "5qap5aO4i9A",
        "title": "Midnight Synthwave & Chillwave Mix",
        "artist": "Lofi Girl Synth",
        "channelId": "UCSJ4gkVC6NrvII8umztf0Ow",
        "thumbnail": "https://i.ytimg.com/vi/4xDzrJKXOOY/hqdefault.jpg",
        "durationSec": 240,
        "durationText": "4:00",
        "viewCount": 14500000,
        "genre": "Lo-Fi Chill",
    },
    {
        "videoId": "JGwWNGJdvx8",
        "title": "Ed Sheeran - Shape of You",
        "artist": "Ed Sheeran",
        "channelId": "UC0C-w0YjGpqDXGB8IHb662A",
        "thumbnail": "https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg",
        "durationSec": 263,
        "durationText": "4:23",
        "viewCount": 6300000000,
        "genre": "Pop",
    },
    {
        "videoId": "kJQP7kiw5Fk",
        "title": "Luis Fonsi - Despacito ft. Daddy Yankee",
        "artist": "Luis Fonsi",
        "channelId": "UCxoq-PAQeAdk_zyg8YS0JqA",
        "thumbnail": "https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg",
        "durationSec": 281,
        "durationText": "4:41",
        "viewCount": 8500000000,
        "genre": "Pop",
    },
    {
        "videoId": "60ItHLz5WEA",
        "title": "Alan Walker - Faded",
        "artist": "Alan Walker",
        "channelId": "UCJrOgz3a-4h2K4z8n6qG6g",
        "thumbnail": "https://i.ytimg.com/vi/60ItHLz5WEA/hqdefault.jpg",
        "durationSec": 212,
        "durationText": "3:32",
        "viewCount": 3700000000,
        "genre": "EDM / Party",
    },
    {
        "videoId": "SlPhMPnQ58k",
        "title": "Maroon 5 - Memories",
        "artist": "Maroon 5",
        "channelId": "UCBVjMGOIkavEAhyqpxJ73Dw",
        "thumbnail": "https://i.ytimg.com/vi/SlPhMPnQ58k/hqdefault.jpg",
        "durationSec": 195,
        "durationText": "3:15",
        "viewCount": 1100000000,
        "genre": "Pop",
    },
    {
        "videoId": "4NRXx6U8ABQ",
        "title": "The Weeknd - Blinding Lights",
        "artist": "The Weeknd",
        "channelId": "UC0WP5P-ufpRfjbNrmOWwLBQ",
        "thumbnail": "https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg",
        "durationSec": 262,
        "durationText": "4:22",
        "viewCount": 870000000,
        "genre": "Pop",
    },
    {
        "videoId": "BddP6PYo2gs",
        "title": "Kesariya - Brahmastra | Arijit Singh",
        "artist": "Sony Music India",
        "channelId": "UC56gTxNs4f9xZ7Pa2i5xNzg",
        "thumbnail": "https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg",
        "durationSec": 173,
        "durationText": "2:53",
        "viewCount": 620000000,
        "genre": "Bollywood Hits",
    },
    {
        "videoId": "Umqb9KENgmk",
        "title": "Tum Hi Ho - Aashiqui 2 | Arijit Singh",
        "artist": "T-Series",
        "channelId": "UCq-Fj5jknLsUf-MWSy4_brA",
        "thumbnail": "https://i.ytimg.com/vi/Umqb9KENgmk/hqdefault.jpg",
        "durationSec": 267,
        "durationText": "4:27",
        "viewCount": 410000000,
        "genre": "Romantic",
    },
    {
        "videoId": "K4DyBUG242c",
        "title": "Cartoon, Jéja - On & On (feat. Daniel Levi)",
        "artist": "NoCopyrightSounds",
        "channelId": "UC_aEa8K-EOJ3D6gOs7HcyNg",
        "thumbnail": "https://i.ytimg.com/vi/K4DyBUG242c/hqdefault.jpg",
        "durationSec": 208,
        "durationText": "3:28",
        "viewCount": 540000000,
        "genre": "EDM / Party",
    },
    {
        "videoId": "3JZ_D3ELwOQ",
        "title": "Mark Ronson - Uptown Funk ft. Bruno Mars",
        "artist": "Mark Ronson",
        "channelId": "UCj-M5Z9g6xN8rY3tM5d6tSg",
        "thumbnail": "https://i.ytimg.com/vi/OPf0YbXqDm0/hqdefault.jpg",
        "durationSec": 270,
        "durationText": "4:30",
        "viewCount": 5300000000,
        "genre": "Workout",
    },
    {
        "videoId": "7wtfhZwyrcc",
        "title": "Imagine Dragons - Believer",
        "artist": "Imagine Dragons",
        "channelId": "UCT9zcQNlyht7fRlcxbs5TkQ",
        "thumbnail": "https://i.ytimg.com/vi/7wtfhZwyrcc/hqdefault.jpg",
        "durationSec": 216,
        "durationText": "3:36",
        "viewCount": 2700000000,
        "genre": "Workout",
    },
]


class YouTubeAPIError(Exception):
    """Raised when YouTube Data API v3 returns an error or network failure."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.status_code = status_code


def parse_iso_duration(iso_str: str) -> tuple[int, str]:
    """Parse ISO 8601 duration (e.g. PT3M45S) into (seconds, formatted_text)."""
    if not iso_str:
        return 0, "0:00"
    if iso_str == "P0D":
        return 0, "LIVE"
    match = re.match(r"^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$", iso_str)
    if not match:
        return 0, "0:00"
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    total = hours * 3600 + minutes * 60 + seconds
    if hours > 0:
        return total, f"{hours}:{minutes:02d}:{seconds:02d}"
    return total, f"{minutes}:{seconds:02d}"


def clean_artist_name(channel_title: str) -> str:
    """Strip common YouTube Music suffixes like ' - Topic' or 'VEVO'."""
    name = html.unescape(channel_title or "Unknown Artist").strip()
    if name.endswith(" - Topic"):
        name = name[: -len(" - Topic")].strip()
    return name


def pick_best_thumbnail(thumbnails: dict[str, Any]) -> str:
    """Pick the highest-resolution standard thumbnail URL from YouTube snippet."""
    for key in ("maxres", "standard", "high", "medium", "default"):
        item = thumbnails.get(key)
        if item and item.get("url"):
            return item["url"]
    return ""


def _yt_get(endpoint: str, params: dict[str, Any], api_key: str) -> dict[str, Any]:
    """Perform a GET request against YouTube Data API v3."""
    query = dict(params)
    query["key"] = api_key
    url = f"{YT_API_BASE}/{endpoint}?{urllib.parse.urlencode(query)}"
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raw_body = exc.read().decode("utf-8", errors="replace")
        detail = f"YouTube API HTTP {exc.code}"
        try:
            err_json = json.loads(raw_body)
            err_msg = err_json.get("error", {}).get("message")
            if err_msg:
                detail = err_msg
        except Exception:
            pass
        raise YouTubeAPIError(detail, status_code=exc.code) from exc
    except urllib.error.URLError as exc:
        raise YouTubeAPIError(f"Network error contacting YouTube: {exc.reason}", status_code=503) from exc


def _normalize_video_item(item: dict[str, Any]) -> dict[str, Any]:
    """Normalize a YouTube `videos` resource into a VibeWave track object."""
    snippet = item.get("snippet") or {}
    content = item.get("contentDetails") or {}
    stats = item.get("statistics") or {}
    status = item.get("status") or {}
    duration_sec, duration_text = parse_iso_duration(content.get("duration", ""))
    vid = item.get("id")
    if isinstance(vid, dict):
        vid = vid.get("videoId", "")
    return {
        "videoId": vid or "",
        "title": html.unescape(snippet.get("title") or "Untitled"),
        "artist": clean_artist_name(snippet.get("channelTitle") or ""),
        "channelId": snippet.get("channelId") or "",
        "thumbnail": pick_best_thumbnail(snippet.get("thumbnails") or {}),
        "durationSec": duration_sec,
        "durationText": duration_text,
        "viewCount": int(stats.get("viewCount") or 0),
        "publishedAt": snippet.get("publishedAt") or "",
        "embeddable": status.get("embeddable", True),
    }


def _enrich_video_ids(video_ids: list[str], api_key: str) -> list[dict[str, Any]]:
    """Fetch full video metadata (duration, stats, embeddable) for up to 50 video IDs."""
    clean_ids = [vid for vid in video_ids if vid][:50]
    if not clean_ids:
        return []
    data = _yt_get(
        "videos",
        {
            "part": "snippet,contentDetails,statistics,status",
            "id": ",".join(clean_ids),
        },
        api_key,
    )
    tracks: list[dict[str, Any]] = []
    for item in data.get("items", []):
        track = _normalize_video_item(item)
        if track["videoId"] and track.get("embeddable", True):
            tracks.append(track)
    return tracks


def search_music(
    query: str,
    max_results: int = 20,
    region: str = "IN",
    search_type: str = "video",
    api_key_override: str = "",
) -> dict[str, Any]:
    """Search YouTube Data API v3 (or Demo Catalog if no key configured)."""
    api_key = _resolve_key(api_key_override)
    clean_q = query.strip()
    if not clean_q:
        return {"mode": "live" if api_key else "demo", "tracks": [], "channels": [], "playlists": []}

    if not api_key:
        lower_q = clean_q.lower()
        matches = [
            t
            for t in DEMO_TRACKS
            if lower_q in t["title"].lower()
            or lower_q in t["artist"].lower()
            or lower_q in t.get("genre", "").lower()
        ]
        if not matches:
            matches = DEMO_TRACKS[:8]
        return {
            "mode": "demo",
            "tracks": matches[:max_results],
            "channels": [],
            "playlists": [],
        }

    cache_key = f"search:{search_type}:{region}:{max_results}:{clean_q.lower()}"
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    tracks: list[dict[str, Any]] = []
    channels: list[dict[str, Any]] = []
    playlists: list[dict[str, Any]] = []

    if search_type in ("all", "video"):
        params: dict[str, Any] = {
            "part": "snippet",
            "q": clean_q,
            "type": "video",
            "videoCategoryId": "10",
            "videoEmbeddable": "true",
            "maxResults": min(max_results, 25),
            "regionCode": region,
        }
        res = _yt_get("search", params, api_key)
        video_ids = [
            item.get("id", {}).get("videoId", "")
            for item in res.get("items", [])
            if item.get("id", {}).get("videoId")
        ]
        # Retry without strict music category filter if a specific song returns zero hits
        if not video_ids:
            params.pop("videoCategoryId", None)
            res = _yt_get("search", params, api_key)
            video_ids = [
                item.get("id", {}).get("videoId", "")
                for item in res.get("items", [])
                if item.get("id", {}).get("videoId")
            ]
        tracks = _enrich_video_ids(video_ids, api_key)

    if search_type in ("all", "channel"):
        ch_res = _yt_get(
            "search",
            {
                "part": "snippet",
                "q": f"{clean_q} music",
                "type": "channel",
                "maxResults": 8 if search_type == "all" else 16,
            },
            api_key,
        )
        for item in ch_res.get("items", []):
            sn = item.get("snippet") or {}
            cid = (item.get("id") or {}).get("channelId") or sn.get("channelId") or ""
            if cid:
                channels.append(
                    {
                        "channelId": cid,
                        "name": clean_artist_name(sn.get("title") or sn.get("channelTitle") or ""),
                        "description": html.unescape(sn.get("description") or ""),
                        "avatar": pick_best_thumbnail(sn.get("thumbnails") or {}),
                    }
                )

    if search_type in ("all", "playlist"):
        pl_res = _yt_get(
            "search",
            {
                "part": "snippet",
                "q": f"{clean_q} playlist",
                "type": "playlist",
                "maxResults": 8 if search_type == "all" else 16,
            },
            api_key,
        )
        for item in pl_res.get("items", []):
            sn = item.get("snippet") or {}
            pid = (item.get("id") or {}).get("playlistId") or ""
            if pid:
                playlists.append(
                    {
                        "ytPlaylistId": pid,
                        "title": html.unescape(sn.get("title") or "Untitled Playlist"),
                        "author": clean_artist_name(sn.get("channelTitle") or ""),
                        "thumbnail": pick_best_thumbnail(sn.get("thumbnails") or {}),
                    }
                )

    payload = {
        "mode": "live",
        "tracks": tracks,
        "channels": channels,
        "playlists": playlists,
    }
    _cache_set(cache_key, payload, ttl_seconds=3600)
    return payload


def get_trending_music(
    region: str = "IN",
    max_results: int = 20,
    api_key_override: str = "",
) -> dict[str, Any]:
    """Fetch trending Music category videos from YouTube Data API v3."""
    api_key = _resolve_key(api_key_override)
    if not api_key:
        return {"mode": "demo", "tracks": DEMO_TRACKS[:max_results]}

    cache_key = f"trending:{region}:{max_results}"
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    data = _yt_get(
        "videos",
        {
            "part": "snippet,contentDetails,statistics,status",
            "chart": "mostPopular",
            "videoCategoryId": "10",
            "regionCode": region,
            "maxResults": min(max_results, 30),
        },
        api_key,
    )
    tracks = [
        _normalize_video_item(item)
        for item in data.get("items", [])
        if (item.get("status") or {}).get("embeddable", True)
    ]
    payload = {"mode": "live", "tracks": tracks}
    _cache_set(cache_key, payload, ttl_seconds=1800)
    return payload


def get_channel_details(
    channel_id: str,
    artist_hint: str = "",
    api_key_override: str = "",
) -> dict[str, Any]:
    """Fetch artist/channel profile and popular music tracks."""
    api_key = _resolve_key(api_key_override)
    if not api_key:
        matching = [
            t
            for t in DEMO_TRACKS
            if t.get("channelId") == channel_id
            or (artist_hint and artist_hint.lower() in t["artist"].lower())
        ]
        if not matching:
            matching = DEMO_TRACKS[:6]
        return {
            "mode": "demo",
            "artist": {
                "channelId": channel_id,
                "name": artist_hint or matching[0]["artist"],
                "avatar": matching[0]["thumbnail"],
                "subscribers": 0,
                "description": "Demo artist profile. Add your YouTube Data API v3 key in Settings for live channel stats.",
            },
            "tracks": matching,
        }

    cache_key = f"channel:{channel_id}"
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    ch_data = _yt_get(
        "channels",
        {
            "part": "snippet,statistics",
            "id": channel_id,
        },
        api_key,
    )
    items = ch_data.get("items", [])
    artist_info = {
        "channelId": channel_id,
        "name": artist_hint or "Artist",
        "avatar": "",
        "subscribers": 0,
        "description": "",
    }
    if items:
        sn = items[0].get("snippet") or {}
        st = items[0].get("statistics") or {}
        artist_info = {
            "channelId": channel_id,
            "name": clean_artist_name(sn.get("title") or artist_hint or "Artist"),
            "avatar": pick_best_thumbnail(sn.get("thumbnails") or {}),
            "subscribers": int(st.get("subscriberCount") or 0),
            "description": html.unescape(sn.get("description") or ""),
        }

    vid_search = _yt_get(
        "search",
        {
            "part": "snippet",
            "channelId": channel_id,
            "type": "video",
            "order": "viewCount",
            "videoEmbeddable": "true",
            "maxResults": 15,
        },
        api_key,
    )
    vids = [
        item.get("id", {}).get("videoId", "")
        for item in vid_search.get("items", [])
        if item.get("id", {}).get("videoId")
    ]
    tracks = _enrich_video_ids(vids, api_key)
    payload = {"mode": "live", "artist": artist_info, "tracks": tracks}
    _cache_set(cache_key, payload, ttl_seconds=3600)
    return payload


def get_yt_playlist(playlist_id: str, api_key_override: str = "") -> dict[str, Any]:
    """Fetch a public YouTube playlist and its playable tracks."""
    api_key = _resolve_key(api_key_override)
    if not api_key:
        return {
            "mode": "demo",
            "playlist": {"ytPlaylistId": playlist_id, "title": "Demo Mix", "author": "Auralis"},
            "tracks": DEMO_TRACKS[:8],
        }

    cache_key = f"ytplaylist:{playlist_id}"
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    pl_meta = _yt_get("playlists", {"part": "snippet", "id": playlist_id}, api_key)
    pl_item = (pl_meta.get("items") or [{}])[0]
    sn = pl_item.get("snippet") or {}
    items_res = _yt_get(
        "playlistItems",
        {"part": "snippet,contentDetails", "playlistId": playlist_id, "maxResults": 25},
        api_key,
    )
    video_ids = [
        (item.get("contentDetails") or {}).get("videoId")
        or (item.get("snippet") or {}).get("resourceId", {}).get("videoId", "")
        for item in items_res.get("items", [])
    ]
    tracks = _enrich_video_ids([v for v in video_ids if v], api_key)
    payload = {
        "mode": "live",
        "playlist": {
            "ytPlaylistId": playlist_id,
            "title": html.unescape(sn.get("title") or "YouTube Playlist"),
            "author": clean_artist_name(sn.get("channelTitle") or "YouTube"),
            "description": html.unescape(sn.get("description") or ""),
            "thumbnail": pick_best_thumbnail(sn.get("thumbnails") or {}),
        },
        "tracks": tracks,
    }
    _cache_set(cache_key, payload, ttl_seconds=3600)
    return payload


def test_youtube_api_key(api_key: str) -> dict[str, Any]:
    """Verify a YouTube Data API v3 key with a minimal request."""
    trimmed = api_key.strip()
    if not trimmed:
        return {"ok": False, "error": "API key cannot be empty."}
    try:
        res = _yt_get(
            "videos",
            {
                "part": "snippet",
                "chart": "mostPopular",
                "videoCategoryId": "10",
                "regionCode": "IN",
                "maxResults": 1,
            },
            trimmed,
        )
        count = len(res.get("items", []))
        return {"ok": True, "sampleCount": count}
    except YouTubeAPIError as exc:
        return {"ok": False, "error": str(exc)}
