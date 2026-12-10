"""Vercel Python Serverless Function handling all /api/* routes for Auralis."""

from __future__ import annotations

import json
import os
import sys
import urllib.parse
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from youtube_service import (  # noqa: E402
    DEMO_TRACKS,
    YouTubeAPIError,
    get_channel_details,
    get_trending_music,
    get_yt_playlist,
    search_music,
    test_youtube_api_key,
)


def _masked_key_info(key_override: str = "") -> dict[str, Any]:
    env_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    effective = env_key or key_override.strip()
    source = "env" if env_key else ("client" if key_override.strip() else "none")
    masked = ""
    if effective:
        if len(effective) > 10:
            masked = f"{effective[:6]}••••••{effective[-4:]}"
        else:
            masked = "••••••••"
    return {"configured": bool(effective), "maskedKey": masked, "source": source}


class handler(BaseHTTPRequestHandler):
    """Vercel Serverless HTTP handler."""

    def _send_json(self, status: int, data: dict[str, Any]) -> None:
        payload = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)

    def _ok(self, data: dict[str, Any], status: int = 200) -> None:
        self._send_json(status, {"ok": True, **data})

    def _err(self, status: int, message: str) -> None:
        self._send_json(status, {"ok": False, "error": message})

    def _read_json(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw.strip() else {}

    def _key_override(self) -> str:
        return (self.headers.get("X-YouTube-Api-Key") or "").strip()

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
        key_override = self._key_override()

        if path in ("/api/health", "/api/index.py"):
            self._ok(
                {
                    "status": "healthy",
                    "storageMode": "client",
                    "youtube": _masked_key_info(key_override),
                }
            )
            return

        if path == "/api/auth/me":
            self._ok(
                {
                    "authenticated": False,
                    "storageMode": "client",
                    "user": None,
                    "youtube": _masked_key_info(key_override),
                }
            )
            return

        if path == "/api/settings/youtube":
            self._ok({"youtube": _masked_key_info(key_override)})
            return

        if path == "/api/yt/home":
            region = (qs.get("region", ["IN"])[0] or "IN").upper()[:2]
            try:
                trending = get_trending_music(
                    region=region, max_results=18, api_key_override=key_override
                )
                has_key = bool(os.environ.get("YOUTUBE_API_KEY", "").strip() or key_override)
                if has_key:
                    bollywood = search_music(
                        "latest bollywood songs official audio",
                        max_results=10,
                        region=region,
                        search_type="video",
                        api_key_override=key_override,
                    )
                    chill = search_music(
                        "lofi chill beats mix",
                        max_results=10,
                        region=region,
                        search_type="video",
                        api_key_override=key_override,
                    )
                    punjabi = search_music(
                        "top punjabi hits songs",
                        max_results=10,
                        region=region,
                        search_type="video",
                        api_key_override=key_override,
                    )
                else:
                    bollywood = {
                        "tracks": [
                            t for t in DEMO_TRACKS if t.get("genre") in ("Bollywood Hits", "Romantic")
                        ]
                    }
                    chill = {"tracks": [t for t in DEMO_TRACKS if t.get("genre") == "Lo-Fi Chill"]}
                    punjabi = {"tracks": DEMO_TRACKS[3:9]}

                self._ok(
                    {
                        "mode": trending["mode"],
                        "region": region,
                        "shelves": [
                            {"id": "trending", "title": "Trending Now", "tracks": trending["tracks"]},
                            {
                                "id": "bollywood",
                                "title": "Bollywood & Desi Hits",
                                "tracks": bollywood["tracks"],
                            },
                            {
                                "id": "chill",
                                "title": "Lo-Fi & Late Night Chill",
                                "tracks": chill["tracks"],
                            },
                            {
                                "id": "party",
                                "title": "Punjabi & Pop Anthems",
                                "tracks": punjabi["tracks"],
                            },
                        ],
                    }
                )
            except YouTubeAPIError as exc:
                self._err(exc.status_code, str(exc))
            return

        if path == "/api/yt/search":
            q = qs.get("q", [""])[0]
            search_type = qs.get("type", ["all"])[0]
            region = (qs.get("region", ["IN"])[0] or "IN").upper()[:2]
            if search_type not in ("all", "video", "channel", "playlist"):
                search_type = "all"
            try:
                res = search_music(
                    q,
                    max_results=20,
                    region=region,
                    search_type=search_type,
                    api_key_override=key_override,
                )
                self._ok(res)
            except YouTubeAPIError as exc:
                self._err(exc.status_code, str(exc))
            return

        if path == "/api/yt/trending":
            region = (qs.get("region", ["IN"])[0] or "IN").upper()[:2]
            try:
                res = get_trending_music(
                    region=region, max_results=24, api_key_override=key_override
                )
                self._ok(res)
            except YouTubeAPIError as exc:
                self._err(exc.status_code, str(exc))
            return

        if path == "/api/yt/channel":
            cid = qs.get("id", [""])[0].strip()
            name = qs.get("name", [""])[0].strip()
            if not cid:
                self._err(400, "Channel ID is required")
                return
            try:
                res = get_channel_details(
                    cid, artist_hint=name, api_key_override=key_override
                )
                self._ok(res)
            except YouTubeAPIError as exc:
                self._err(exc.status_code, str(exc))
            return

        if path == "/api/yt/playlist":
            pid = qs.get("id", [""])[0].strip()
            if not pid:
                self._err(400, "YouTube Playlist ID is required")
                return
            try:
                res = get_yt_playlist(pid, api_key_override=key_override)
                self._ok(res)
            except YouTubeAPIError as exc:
                self._err(exc.status_code, str(exc))
            return

        self._err(404, "API endpoint not found")

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        try:
            body = self._read_json()
        except Exception as exc:
            self._err(400, f"Invalid JSON: {exc}")
            return

        if path == "/api/settings/youtube":
            if bool(body.get("clear", False)):
                self._ok(
                    {
                        "youtube": _masked_key_info(""),
                        "message": "API key cleared.",
                    }
                )
                return
            api_key = str(body.get("apiKey", "")).strip()
            if not api_key:
                self._err(400, "Please paste your YouTube Data API v3 key.")
                return
            check = test_youtube_api_key(api_key)
            if not check.get("ok"):
                self._err(400, f"YouTube rejected this API key: {check.get('error')}")
                return
            self._ok(
                {
                    "youtube": _masked_key_info(api_key),
                    "message": "YouTube Data API v3 key verified and saved!",
                }
            )
            return

        self._err(404, "API endpoint not found")
