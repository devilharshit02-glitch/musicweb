# Auralis

An original dark aurora-themed personal music streaming web app powered by **YouTube Data API v3** and the **YouTube IFrame Player API**, with real user authentication and SQLite persistence.

## Quick Start

1. Double-click `start.bat` (or run in terminal):
   ```powershell
   C:\Users\Basiyakhor\AppData\Local\Python\bin\python3.exe server.py
   ```
2. Open **http://127.0.0.1:8765** in your browser.
3. **Sign Up** for your own account (or click **Continue with Demo Account**).
4. Click **Add YouTube API Key** in the top bar (or paste it into `.env` as `YOUTUBE_API_KEY=...`) to enable live YouTube Data API v3 search, trending music charts, channels, and playlists.

## Features
- **Original Auralis Aurora Dark Theme**: Deep obsidian surfaces, violet-cyan aurora accents, custom sound-prism branding, and responsive layout.
- **Authentication & Profiles**: PBKDF2 password hashing, SQLite sessions, profile display name & avatar color customization.
- **YouTube Data API v3 Integration**: Live search (Songs, Artists, Playlists), Trending Music charts by region, Channel/Artist pages, YouTube Playlist import, and 1-hour SQLite response caching to protect your API quota.
- **Full Music Player**: Play/Pause, Next/Prev, Shuffle, Repeat (Off/All/One), Seekable progress bar, Volume/Mute, Queue management, Video toggle (`Show Video` / audio-only mode), and Fullscreen Visualizer.
- **Personal Library**: Liked Songs, Create/Edit/Delete custom playlists with 2x2 mosaic covers, Follow Artists, and Play History.
