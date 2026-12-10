/* Auralis — Frontend SPA & YouTube IFrame Player Engine */
(() => {
  "use strict";

  const AVATAR_COLORS = [
    "#8B5CF6", "#06B6D4", "#EC4899", "#6366F1",
    "#F59E0B", "#10B981", "#3B82F6", "#A855F7",
  ];

  const BROWSE_CATEGORIES = [
    { label: "Bollywood Hits", query: "latest bollywood hit songs", color: "#E13300", icon: "🎬" },
    { label: "Punjabi Vibes", query: "top punjabi songs 2025 2026", color: "#BA5D07", icon: "🔥" },
    { label: "Pop", query: "top global pop hits music", color: "#148A08", icon: "✨" },
    { label: "Hip-Hop & Rap", query: "desi hip hop rap songs", color: "#BC5900", icon: "🎤" },
    { label: "Lo-Fi Chill", query: "lofi chill beats hindi english", color: "#1E3264", icon: "🌙" },
    { label: "Romantic", query: "romantic hindi love songs", color: "#E8115B", icon: "💜" },
    { label: "EDM / Party", query: "edm party dance music mix", color: "#0D73EC", icon: "⚡" },
    { label: "90s Retro", query: "90s bollywood classic evergreen songs", color: "#7358FF", icon: "📻" },
    { label: "Sufi & Soul", query: "sufi qawwali coke studio songs", color: "#503750", icon: "🕌" },
    { label: "Rock", query: "classic rock anthems", color: "#B02897", icon: "🎸" },
    { label: "Phonk & Gaming", query: "phonk bass gaming music mix", color: "#2D46B9", icon: "🎮" },
    { label: "Workout", query: "high energy gym workout music", color: "#E61E32", icon: "💪" },
  ];

  const SVG = {
    play: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/></svg>`,
    pause: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M2.7 1a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7H2.7zm8 0a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-2.6z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    plus: `<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M8 1.5a.75.75 0 0 1 .75.75v5h5a.75.75 0 0 1 0 1.5h-5v5a.75.75 0 0 1-1.5 0v-5h-5a.75.75 0 0 1 0-1.5h5v-5A.75.75 0 0 1 8 1.5z"/></svg>`,
    queueAdd: `<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M16 15H2v-1.5h14V15zm0-4.5H2V9h14v1.5zm-8.034-6A5.484 5.484 0 0 1 7.187 6H13.5a2.5 2.5 0 0 0 0-5H7.966c.159.474.255.978.278 1.5H13.5a1 1 0 1 1 0 2H7.966zM2 2V0h1.5v2h2v1.5h-2v2H2v-2H0V2h2z"/></svg>`,
    trash: `<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>`,
  };

  const state = {
    storageMode: "sqlite",
    user: null,
    youtube: { configured: false, maskedKey: "", source: "none" },
    region: localStorage.getItem("auralis_region") || "IN",
    library: {
      likedTracks: [],
      likedIds: [],
      playlists: [],
      recentTracks: [],
      followedArtists: [],
    },
    libFilter: "all",
    homeFilter: "all",
    homeShelves: null,
    searchQuery: "",
    searchType: "all",
    searchResult: null,
    history: [],
    historyPos: -1,
    activeRoute: { name: "home", params: {} },

    // Player state
    currentTrack: null,
    contextTracks: [],
    contextIndex: -1,
    contextLabel: "Auralis",
    manualQueue: [],
    shuffle: false,
    repeat: "off", // off | all | one
    isPlaying: false,
    videoMode: false,
    volume: Number(localStorage.getItem("auralis_volume") ?? 80),
    muted: false,
    isSeeking: false,

    // Modal state
    editingPlaylistId: null,
    pendingAddTrack: null,
    selectedAvatarColor: "#8B5CF6",
    rightTab: "now",
  };

  let ytPlayer = null;
  let ytApiReady = false;
  let pendingPlayTrack = null;
  let progressTimer = null;
  let searchDebounceTimer = null;
  const trackRegistry = new Map();

  // ---------------- DOM HELPERS ----------------
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function registerTracks(tracks) {
    if (!Array.isArray(tracks)) return;
    for (const t of tracks) {
      if (t && t.videoId) {
        trackRegistry.set(t.videoId, t);
      }
    }
  }

  function formatSeconds(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return "0:00";
    const s = Math.floor(sec);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (hrs > 0) return `${hrs}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
    return `${mins}:${String(rem).padStart(2, "0")}`;
  }

  function formatTotalDuration(tracks) {
    const total = (tracks || []).reduce((acc, t) => acc + (Number(t.durationSec) || 0), 0);
    if (!total) return "";
    const mins = Math.floor(total / 60);
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return `${hrs} hr ${rem} min`;
  }

  function formatViews(num) {
    const n = Number(num) || 0;
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B plays`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M plays`;
    if (n >= 1_000) return `${Math.round(n / 1_000)}K plays`;
    return n > 0 ? `${n} plays` : "";
  }

  function showToast(message, type = "info") {
    const container = $("toast-container");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function updateSliderFill(sliderEl, percent) {
    const p = Math.max(0, Math.min(100, percent));
    sliderEl.style.background = `linear-gradient(to right, #8B5CF6 0%, #22D3EE ${p}%, #3f3f52 ${p}%)`;
  }

  // ---------------- CLIENT-SIDE STORE FOR VERCEL SERVERLESS ----------------
  const CLIENT_STORE_KEY = "auralis_client_db_v1";
  const CLIENT_YT_KEY = "auralis_yt_api_key";

  function readClientDB() {
    try {
      const raw = localStorage.getItem(CLIENT_STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore corrupted storage
    }
    return { users: [], sessionUserId: null, libraries: {} };
  }

  function writeClientDB(db) {
    localStorage.setItem(CLIENT_STORE_KEY, JSON.stringify(db));
  }

  function ensureUserLibrary(db, userId) {
    if (!db.libraries[userId]) {
      db.libraries[userId] = {
        likedTracks: [],
        playlists: [
          {
            id: 1,
            name: "My Midnight Mix",
            description: "Your personal starter mix — add any song from search or trending.",
            coverColor: "#312E81",
            tracks: [],
            createdAt: Math.floor(Date.now() / 1000),
            updatedAt: Math.floor(Date.now() / 1000),
          },
        ],
        recentTracks: [],
        followedArtists: [],
        nextPlaylistId: 2,
      };
    }
    return db.libraries[userId];
  }

  function formatClientLibraryPayload(rawLib) {
    const playlists = (rawLib.playlists || []).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description || "",
      coverColor: p.coverColor || "#312E81",
      trackCount: (p.tracks || []).length,
      thumbnails: (p.tracks || []).slice(0, 4).map((t) => t.thumbnail).filter(Boolean),
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }));
    return {
      likedTracks: rawLib.likedTracks || [],
      likedIds: (rawLib.likedTracks || []).map((t) => t.videoId),
      playlists,
      recentTracks: rawLib.recentTracks || [],
      followedArtists: rawLib.followedArtists || [],
    };
  }

  async function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return btoa(unescape(encodeURIComponent(text)));
  }

  async function handleClientModeApi(url, options = {}) {
    const parsed = new URL(url, window.location.origin);
    const path = parsed.pathname;
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const db = readClientDB();

    if (path === "/api/auth/register" && method === "POST") {
      const username = String(body.username || "").replace(/[^a-zA-Z0-9_.-]/g, "").toLowerCase().trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const displayName = String(body.displayName || "").trim() || username;
      if (username.length < 3) throw new Error("Username must be at least 3 characters.");
      if (!email.includes("@") || !email.includes(".")) throw new Error("Please enter a valid email address.");
      if (password.length < 6) throw new Error("Password must be at least 6 characters.");
      if (db.users.some((u) => u.username === username || u.email === email)) {
        throw new Error("Username or email is already registered.");
      }
      const id = (db.users.reduce((m, u) => Math.max(m, u.id), 0) || 0) + 1;
      const pwHash = await sha256Hex(`${username}:${password}`);
      const color = AVATAR_COLORS[username.length % AVATAR_COLORS.length];
      const user = { id, username, email, displayName, avatarColor: color, pwHash };
      db.users.push(user);
      db.sessionUserId = id;
      const rawLib = ensureUserLibrary(db, id);
      writeClientDB(db);
      const { pwHash: _, ...publicUser } = user;
      return { ok: true, user: publicUser, youtube: state.youtube, library: formatClientLibraryPayload(rawLib) };
    }

    if (path === "/api/auth/login" && method === "POST") {
      const idf = String(body.identifier || "").trim().toLowerCase();
      const password = String(body.password || "");
      const user = db.users.find((u) => u.email === idf || u.username === idf);
      if (!user) throw new Error("Invalid username/email or password.");
      const pwHash = await sha256Hex(`${user.username}:${password}`);
      if (pwHash !== user.pwHash) throw new Error("Invalid username/email or password.");
      db.sessionUserId = user.id;
      const rawLib = ensureUserLibrary(db, user.id);
      writeClientDB(db);
      const { pwHash: _, ...publicUser } = user;
      return { ok: true, user: publicUser, youtube: state.youtube, library: formatClientLibraryPayload(rawLib) };
    }

    if (path === "/api/auth/demo" && method === "POST") {
      let user = db.users.find((u) => u.username === "guest_auralis");
      if (!user) {
        const id = (db.users.reduce((m, u) => Math.max(m, u.id), 0) || 0) + 1;
        user = {
          id,
          username: "guest_auralis",
          email: "demo@auralis.app",
          displayName: "Auralis Listener",
          avatarColor: "#8B5CF6",
          pwHash: "demo",
        };
        db.users.push(user);
      }
      db.sessionUserId = user.id;
      const rawLib = ensureUserLibrary(db, user.id);
      writeClientDB(db);
      const { pwHash: _, ...publicUser } = user;
      return { ok: true, user: publicUser, youtube: state.youtube, library: formatClientLibraryPayload(rawLib) };
    }

    if (path === "/api/auth/logout" && method === "POST") {
      db.sessionUserId = null;
      writeClientDB(db);
      return { ok: true, loggedOut: true };
    }

    const currentUser = db.users.find((u) => u.id === db.sessionUserId);
    if (!currentUser) throw new Error("Authentication required. Please log in.");
    const rawLib = ensureUserLibrary(db, currentUser.id);

    if (path === "/api/auth/profile" && method === "PATCH") {
      const displayName = String(body.displayName || "").trim();
      if (!displayName) throw new Error("Display name cannot be empty.");
      currentUser.displayName = displayName.slice(0, 60);
      if (AVATAR_COLORS.includes(body.avatarColor)) currentUser.avatarColor = body.avatarColor;
      writeClientDB(db);
      const { pwHash: _, ...publicUser } = currentUser;
      return { ok: true, user: publicUser };
    }

    if (path === "/api/library" && method === "GET") {
      return { ok: true, library: formatClientLibraryPayload(rawLib) };
    }

    if (path === "/api/likes/toggle" && method === "POST") {
      const track = body.track;
      if (!track || !track.videoId) throw new Error("Valid track required.");
      const idx = rawLib.likedTracks.findIndex((t) => t.videoId === track.videoId);
      let liked = false;
      if (idx >= 0) {
        rawLib.likedTracks.splice(idx, 1);
      } else {
        rawLib.likedTracks.unshift({ ...track, addedAt: Math.floor(Date.now() / 1000) });
        liked = true;
      }
      writeClientDB(db);
      return { ok: true, liked, library: formatClientLibraryPayload(rawLib) };
    }

    if (path === "/api/playlists" && method === "POST") {
      const name = String(body.name || "").trim();
      if (!name) throw new Error("Playlist name is required.");
      const now = Math.floor(Date.now() / 1000);
      const id = rawLib.nextPlaylistId || (rawLib.playlists.reduce((m, p) => Math.max(m, p.id), 0) + 1);
      rawLib.nextPlaylistId = id + 1;
      const newPl = {
        id,
        name: name.slice(0, 80),
        description: String(body.description || "").trim().slice(0, 300),
        coverColor: AVATAR_COLORS[now % AVATAR_COLORS.length],
        tracks: body.track && body.track.videoId ? [body.track] : [],
        createdAt: now,
        updatedAt: now,
      };
      rawLib.playlists.unshift(newPl);
      writeClientDB(db);
      return { ok: true, playlistId: id, library: formatClientLibraryPayload(rawLib) };
    }

    const plMatch = path.match(/^\/api\/playlists\/(\d+)$/);
    if (plMatch) {
      const plId = Number(plMatch[1]);
      const plIdx = rawLib.playlists.findIndex((p) => p.id === plId);
      if (plIdx < 0) throw new Error("Playlist not found");
      const pl = rawLib.playlists[plIdx];
      if (method === "GET") {
        return {
          ok: true,
          playlist: {
            ...pl,
            trackCount: pl.tracks.length,
            thumbnails: pl.tracks.slice(0, 4).map((t) => t.thumbnail).filter(Boolean),
          },
        };
      }
      if (method === "PATCH") {
        const name = String(body.name || "").trim();
        if (!name) throw new Error("Playlist name cannot be empty.");
        pl.name = name.slice(0, 80);
        pl.description = String(body.description || "").trim().slice(0, 300);
        pl.updatedAt = Math.floor(Date.now() / 1000);
        writeClientDB(db);
        return { ok: true, library: formatClientLibraryPayload(rawLib) };
      }
      if (method === "DELETE") {
        rawLib.playlists.splice(plIdx, 1);
        writeClientDB(db);
        return { ok: true, library: formatClientLibraryPayload(rawLib) };
      }
    }

    const addTrackMatch = path.match(/^\/api\/playlists\/(\d+)\/tracks$/);
    if (addTrackMatch && method === "POST") {
      const pl = rawLib.playlists.find((p) => p.id === Number(addTrackMatch[1]));
      if (!pl) throw new Error("Playlist not found");
      if (body.track && body.track.videoId && !pl.tracks.some((t) => t.videoId === body.track.videoId)) {
        pl.tracks.push(body.track);
        pl.updatedAt = Math.floor(Date.now() / 1000);
        writeClientDB(db);
      }
      return { ok: true, library: formatClientLibraryPayload(rawLib) };
    }

    const remTrackMatch = path.match(/^\/api\/playlists\/(\d+)\/tracks\/([^/]+)$/);
    if (remTrackMatch && method === "DELETE") {
      const pl = rawLib.playlists.find((p) => p.id === Number(remTrackMatch[1]));
      if (!pl) throw new Error("Playlist not found");
      const vid = decodeURIComponent(remTrackMatch[2]);
      pl.tracks = pl.tracks.filter((t) => t.videoId !== vid);
      pl.updatedAt = Math.floor(Date.now() / 1000);
      writeClientDB(db);
      return { ok: true, library: formatClientLibraryPayload(rawLib) };
    }

    if (path === "/api/history" && method === "POST") {
      const track = body.track;
      if (track && track.videoId) {
        rawLib.recentTracks = [
          { ...track, playedAt: Math.floor(Date.now() / 1000) },
          ...rawLib.recentTracks.filter((t) => t.videoId !== track.videoId),
        ].slice(0, 24);
        writeClientDB(db);
      }
      return { ok: true, recorded: true };
    }

    if (path === "/api/artists/follow" && method === "POST") {
      const cid = String(body.channelId || "").trim();
      const idx = rawLib.followedArtists.findIndex((a) => a.channelId === cid);
      let following = false;
      if (idx >= 0) {
        rawLib.followedArtists.splice(idx, 1);
      } else {
        rawLib.followedArtists.unshift({
          channelId: cid,
          name: body.name || "Artist",
          avatar: body.avatar || "",
          followedAt: Math.floor(Date.now() / 1000),
        });
        following = true;
      }
      writeClientDB(db);
      return { ok: true, following, library: formatClientLibraryPayload(rawLib) };
    }

    throw new Error("Unsupported client action");
  }

  async function apiFetch(url, options = {}) {
    if (state.storageMode === "client") {
      const parsed = new URL(url, window.location.origin);
      const isServerEndpoint =
        parsed.pathname === "/api/auth/me" ||
        parsed.pathname === "/api/health" ||
        parsed.pathname === "/api/settings/youtube" ||
        parsed.pathname.startsWith("/api/yt/");
      if (!isServerEndpoint) {
        return handleClientModeApi(url, options);
      }
    }

    const clientYtKey = localStorage.getItem(CLIENT_YT_KEY) || "";
    const opts = {
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(clientYtKey ? { "X-YouTube-Api-Key": clientYtKey } : {}),
        ...(options.headers || {}),
      },
      ...options,
    };
    const res = await fetch(url, opts);
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = { ok: false, error: `Server error (${res.status})` };
    }
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    if (state.storageMode === "client" && url === "/api/settings/youtube" && (options.method || "GET").toUpperCase() === "POST") {
      const body = options.body ? JSON.parse(options.body) : {};
      if (body.clear) localStorage.removeItem(CLIENT_YT_KEY);
      else if (body.apiKey) localStorage.setItem(CLIENT_YT_KEY, body.apiKey.trim());
    }
    return data;
  }

  // ---------------- AUTH FLOW ----------------
  function showAuthScreen() {
    $("auth-screen").classList.remove("hidden");
    $("app-shell").classList.add("hidden");
    syncVideoStagePosition();
  }

  function showAppShell() {
    $("auth-screen").classList.add("hidden");
    $("app-shell").classList.remove("hidden");
    renderUserBar();
    renderApiStatus();
    renderSidebarLibrary();
    updateSliderFill($("volume-slider"), state.muted ? 0 : state.volume);
    $("volume-slider").value = state.muted ? 0 : state.volume;
    updateSliderFill($("seek-slider"), 0);
  }

  function renderUserBar() {
    if (!state.user) return;
    const initials = (state.user.displayName || state.user.username || "V")
      .trim()
      .slice(0, 1)
      .toUpperCase();
    $("user-avatar").textContent = initials;
    $("user-avatar").style.background = state.user.avatarColor || "#8B5CF6";
    $("user-name-label").textContent = state.user.displayName || state.user.username;
  }

  function renderApiStatus() {
    const pill = $("api-status-pill");
    const txt = $("api-status-text");
    if (state.youtube.configured) {
      pill.classList.add("live");
      pill.classList.remove("demo");
      txt.textContent = "YouTube API Live";
    } else {
      pill.classList.remove("live");
      pill.classList.add("demo");
      txt.textContent = "Add YouTube API Key";
    }
  }

  async function bootstrapSession() {
    try {
      const data = await apiFetch("/api/auth/me");
      state.storageMode = data.storageMode || "sqlite";
      state.youtube = data.youtube || state.youtube;
      if (state.storageMode === "client") {
        const db = readClientDB();
        const existingUser = db.users.find((u) => u.id === db.sessionUserId);
        if (!existingUser) {
          showAuthScreen();
          return;
        }
        const { pwHash: _, ...publicUser } = existingUser;
        state.user = publicUser;
        applyLibrary(formatClientLibraryPayload(ensureUserLibrary(db, existingUser.id)));
        showAppShell();
        navigate("home", {}, { push: true });
        return;
      }
      if (!data.authenticated) {
        showAuthScreen();
        return;
      }
      state.user = data.user;
      applyLibrary(data.library);
      showAppShell();
      navigate("home", {}, { push: true });
    } catch (err) {
      console.error(err);
      showAuthScreen();
    }
  }

  function applyLibrary(lib) {
    if (!lib) return;
    state.library = lib;
    registerTracks(lib.likedTracks);
    registerTracks(lib.recentTracks);
  }

  function syncVideoStagePosition() {
    const wrapper = $("yt-player-wrapper");
    const stage = $("now-stage");
    const rp = $("right-panel");
    const modalOpen = !$("modal-backdrop").classList.contains("hidden");
    const fsOpen = !$("fullscreen-overlay").classList.contains("hidden");
    const stageVisible =
      state.user &&
      state.videoMode &&
      state.rightTab === "now" &&
      !rp.classList.contains("hidden") &&
      !modalOpen &&
      !fsOpen &&
      stage &&
      stage.offsetParent !== null;

    if (!stageVisible) {
      wrapper.classList.add("audio-hidden");
      return;
    }
    const rect = stage.getBoundingClientRect();
    wrapper.classList.remove("audio-hidden");
    wrapper.style.left = `${rect.left}px`;
    wrapper.style.top = `${rect.top}px`;
    wrapper.style.width = `${rect.width}px`;
    wrapper.style.height = `${rect.height}px`;
  }

  // ---------------- YOUTUBE IFRAME PLAYER ----------------
  window.onYouTubeIframeAPIReady = function () {
    ytApiReady = true;
    createYTPlayer();
  };

  function createYTPlayer() {
    if (!ytApiReady || ytPlayer || typeof YT === "undefined" || !YT.Player) return;
    ytPlayer = new YT.Player("yt-player-mount", {
      height: "100%",
      width: "100%",
      playerVars: {
        autoplay: 0,
        controls: 1,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
        origin: window.location.origin,
      },
      events: {
        onReady: () => {
          ytPlayer.setVolume(state.muted ? 0 : state.volume);
          if (pendingPlayTrack) {
            const t = pendingPlayTrack;
            pendingPlayTrack = null;
            ytPlayer.loadVideoById(t.videoId);
          }
        },
        onStateChange: handleYTStateChange,
        onError: handleYTError,
      },
    });
  }

  function handleYTStateChange(event) {
    if (typeof YT === "undefined") return;
    const st = event.data;
    if (st === YT.PlayerState.PLAYING) {
      state.isPlaying = true;
      updatePlayPauseUI();
      startProgressPolling();
      const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
      if (dur > 0 && state.currentTrack) {
        $("time-total").textContent = formatSeconds(dur);
      }
    } else if (st === YT.PlayerState.PAUSED) {
      state.isPlaying = false;
      updatePlayPauseUI();
      stopProgressPolling();
    } else if (st === YT.PlayerState.ENDED) {
      state.isPlaying = false;
      updatePlayPauseUI();
      stopProgressPolling();
      handleTrackEnded();
    }
  }

  function handleYTError(event) {
    const code = event?.data;
    const msg =
      code === 101 || code === 150
        ? "This YouTube video disables embedded playback. Skipping to next..."
        : "Unable to play this track. Skipping to next...";
    showToast(msg, "error");
    setTimeout(() => playNext(true), 700);
  }

  function startProgressPolling() {
    stopProgressPolling();
    progressTimer = setInterval(() => {
      if (!ytPlayer || !ytPlayer.getCurrentTime || state.isSeeking) return;
      const cur = ytPlayer.getCurrentTime() || 0;
      const dur = ytPlayer.getDuration() || state.currentTrack?.durationSec || 0;
      $("time-current").textContent = formatSeconds(cur);
      if (dur > 0) {
        $("time-total").textContent = formatSeconds(dur);
        const pct = (cur / dur) * 100;
        $("seek-slider").value = String(Math.round(pct));
        updateSliderFill($("seek-slider"), pct);
      }
    }, 400);
  }

  function stopProgressPolling() {
    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
  }

  function updatePlayPauseUI() {
    const playIcon = $("icon-play");
    const pauseIcon = $("icon-pause");
    const eqBars = $("fs-eq-bars");
    if (state.isPlaying) {
      playIcon.classList.add("hidden");
      pauseIcon.classList.remove("hidden");
      eqBars?.classList.remove("paused");
    } else {
      playIcon.classList.remove("hidden");
      pauseIcon.classList.add("hidden");
      eqBars?.classList.add("paused");
    }
    syncPlayingHighlights();
  }

  function syncPlayingHighlights() {
    const activeId = state.currentTrack?.videoId;
    document.querySelectorAll("[data-track-id]").forEach((el) => {
      el.classList.toggle("playing", Boolean(activeId && el.dataset.trackId === activeId));
    });
  }

  function playTrack(track, contextTracks = null, contextLabel = "Auralis") {
    if (!track || !track.videoId) return;
    registerTracks([track]);
    if (Array.isArray(contextTracks) && contextTracks.length > 0) {
      registerTracks(contextTracks);
      state.contextTracks = [...contextTracks];
      state.contextIndex = state.contextTracks.findIndex((t) => t.videoId === track.videoId);
      state.contextLabel = contextLabel;
    } else if (state.contextTracks.length === 0) {
      state.contextTracks = [track];
      state.contextIndex = 0;
      state.contextLabel = contextLabel;
    }

    state.currentTrack = track;
    updateNowPlayingUI();
    renderQueuePanel();

    if (ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      ytPlayer.loadVideoById(track.videoId);
      state.isPlaying = true;
      updatePlayPauseUI();
    } else {
      pendingPlayTrack = track;
      if (typeof YT !== "undefined" && YT.Player) {
        ytApiReady = true;
        createYTPlayer();
      }
    }

    apiFetch("/api/history", {
      method: "POST",
      body: JSON.stringify({ track }),
    })
      .then(() => refreshLibraryQuiet())
      .catch(() => {});
  }

  async function refreshLibraryQuiet() {
    try {
      const data = await apiFetch("/api/library");
      applyLibrary(data.library);
      renderSidebarLibrary();
    } catch {
      // ignore background refresh error
    }
  }

  function togglePlayPause() {
    if (!state.currentTrack) {
      const fallback = state.homeShelves?.[0]?.tracks?.[0] || state.library.likedTracks?.[0];
      if (fallback) {
        playTrack(fallback, state.homeShelves?.[0]?.tracks || state.library.likedTracks, "Trending Now");
      } else {
        showToast("Pick any song to start playing!");
      }
      return;
    }
    if (!ytPlayer || typeof ytPlayer.getPlayerState !== "function") return;
    if (state.isPlaying) {
      ytPlayer.pauseVideo();
    } else {
      ytPlayer.playVideo();
    }
  }

  function handleTrackEnded() {
    if (state.repeat === "one" && state.currentTrack) {
      ytPlayer.seekTo(0, true);
      ytPlayer.playVideo();
      return;
    }
    playNext(false);
  }

  function playNext(forceAdvance = true) {
    if (state.manualQueue.length > 0) {
      const nextQueued = state.manualQueue.shift();
      playTrack(nextQueued, state.contextTracks, state.contextLabel);
      return;
    }
    const list = state.contextTracks;
    if (!list.length) return;

    let nextIdx = state.contextIndex + 1;
    if (state.shuffle && list.length > 1) {
      let randIdx = Math.floor(Math.random() * list.length);
      if (randIdx === state.contextIndex) randIdx = (randIdx + 1) % list.length;
      nextIdx = randIdx;
    } else if (nextIdx >= list.length) {
      if (state.repeat === "all" || forceAdvance) {
        nextIdx = 0;
      } else {
        state.isPlaying = false;
        updatePlayPauseUI();
        return;
      }
    }
    state.contextIndex = nextIdx;
    playTrack(list[nextIdx], state.contextTracks, state.contextLabel);
  }

  function playPrev() {
    if (ytPlayer && ytPlayer.getCurrentTime && ytPlayer.getCurrentTime() > 4) {
      ytPlayer.seekTo(0, true);
      return;
    }
    const list = state.contextTracks;
    if (!list.length) return;
    let prevIdx = state.contextIndex - 1;
    if (prevIdx < 0) prevIdx = list.length - 1;
    state.contextIndex = prevIdx;
    playTrack(list[prevIdx], state.contextTracks, state.contextLabel);
  }

  function addToQueue(track) {
    if (!track || !track.videoId) return;
    registerTracks([track]);
    state.manualQueue.push(track);
    renderQueuePanel();
    updateNowPlayingUI();
    showToast(`Added "${track.title}" to queue`, "success");
  }

  function updateNowPlayingUI() {
    const t = state.currentTrack;
    const isLiked = t ? state.library.likedIds.includes(t.videoId) : false;

    if (!t) {
      $("player-title").textContent = "Ready to play";
      $("player-artist").textContent = "Auralis";
      $("player-thumb").classList.add("hidden");
      $("player-thumb-placeholder").classList.remove("hidden");
      $("rp-cover-img").classList.remove("visible");
      $("rp-empty-art").classList.remove("hidden");
      $("rp-track-title").textContent = "Nothing playing";
      $("rp-track-artist").textContent = "Select any track";
      $("rp-artist-card").classList.add("hidden");
      $("rp-next-card").classList.add("hidden");
      return;
    }

    $("player-title").textContent = t.title;
    $("player-artist").textContent = t.artist;
    $("player-thumb").src = t.thumbnail;
    $("player-thumb").classList.remove("hidden");
    $("player-thumb-placeholder").classList.add("hidden");
    $("time-total").textContent = t.durationText || formatSeconds(t.durationSec);

    $("player-like-btn").classList.toggle("liked", isLiked);
    $("rp-like-btn").classList.toggle("liked", isLiked);

    // Right panel
    $("rp-context-label").textContent = state.contextLabel;
    $("rp-cover-img").src = t.thumbnail;
    $("rp-cover-img").classList.toggle("visible", !state.videoMode);
    $("rp-empty-art").classList.add("hidden");
    $("rp-track-title").textContent = t.title;
    $("rp-track-artist").textContent = t.artist;

    // Artist card
    if (t.channelId) {
      $("rp-artist-card").classList.remove("hidden");
      $("rp-artist-card-name").textContent = t.artist;
      const isFollowing = state.library.followedArtists.some((a) => a.channelId === t.channelId);
      const followBtn = $("rp-follow-btn");
      followBtn.textContent = isFollowing ? "Following" : "Follow";
      followBtn.classList.toggle("active", isFollowing);
    } else {
      $("rp-artist-card").classList.add("hidden");
    }

    // Next up preview
    const upcoming = state.manualQueue[0] || state.contextTracks[state.contextIndex + 1];
    if (upcoming) {
      $("rp-next-card").classList.remove("hidden");
      $("rp-next-track-preview").innerHTML = `
        <img src="${escapeHtml(upcoming.thumbnail)}" alt="" />
        <div class="queue-item-meta">
          <div class="queue-item-title">${escapeHtml(upcoming.title)}</div>
          <div class="queue-item-sub">${escapeHtml(upcoming.artist)}</div>
        </div>
      `;
      $("rp-next-track-preview").onclick = () => playNext(true);
    } else {
      $("rp-next-card").classList.add("hidden");
    }

    // Fullscreen overlay sync
    $("fs-art-img").src = t.thumbnail;
    $("fs-bg-blur").style.backgroundImage = `url('${t.thumbnail}')`;
    $("fs-title").textContent = t.title;
    $("fs-artist").textContent = t.artist;
    syncPlayingHighlights();
  }

  function renderQueuePanel() {
    const nowSlot = $("queue-now-slot");
    const manualSlot = $("queue-manual-list");
    const contextSlot = $("queue-context-list");

    nowSlot.innerHTML = state.currentTrack
      ? `<div class="queue-item">
           <img src="${escapeHtml(state.currentTrack.thumbnail)}" alt="" />
           <div class="queue-item-meta">
             <div class="queue-item-title" style="color:var(--accent-bright)">${escapeHtml(state.currentTrack.title)}</div>
             <div class="queue-item-sub">${escapeHtml(state.currentTrack.artist)}</div>
           </div>
         </div>`
      : `<div class="muted-xs">Nothing playing right now.</div>`;

    if (state.manualQueue.length === 0) {
      manualSlot.innerHTML = `<div class="muted-xs">No songs queued. Use +Queue on any track.</div>`;
    } else {
      manualSlot.innerHTML = state.manualQueue
        .map(
          (t, i) => `
          <div class="queue-item">
            <img src="${escapeHtml(t.thumbnail)}" alt="" />
            <div class="queue-item-meta" data-play-queued="${i}" style="cursor:pointer">
              <div class="queue-item-title">${escapeHtml(t.title)}</div>
              <div class="queue-item-sub">${escapeHtml(t.artist)}</div>
            </div>
            <button class="icon-btn" data-remove-queued="${i}" title="Remove from queue">&times;</button>
          </div>`
        )
        .join("");
    }

    const rest = state.contextTracks.slice(Math.max(0, state.contextIndex + 1), state.contextIndex + 12);
    if (rest.length === 0) {
      contextSlot.innerHTML = `<div class="muted-xs">End of current list.</div>`;
    } else {
      contextSlot.innerHTML = rest
        .map(
          (t) => `
          <div class="queue-item" style="cursor:pointer" data-play-context-id="${escapeHtml(t.videoId)}">
            <img src="${escapeHtml(t.thumbnail)}" alt="" />
            <div class="queue-item-meta">
              <div class="queue-item-title">${escapeHtml(t.title)}</div>
              <div class="queue-item-sub">${escapeHtml(t.artist)}</div>
            </div>
          </div>`
        )
        .join("");
    }
  }

  // ---------------- LIBRARY ACTIONS ----------------
  async function toggleLikeTrack(track) {
    if (!track || !track.videoId) return;
    try {
      const res = await apiFetch("/api/likes/toggle", {
        method: "POST",
        body: JSON.stringify({ track }),
      });
      applyLibrary(res.library);
      renderSidebarLibrary();
      updateNowPlayingUI();
      refreshHeartButtons();
      if (state.activeRoute.name === "liked") {
        renderLikedView();
      }
      showToast(res.liked ? "Added to Liked Songs" : "Removed from Liked Songs", res.liked ? "success" : "info");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  function refreshHeartButtons() {
    document.querySelectorAll("[data-like-vid]").forEach((btn) => {
      const vid = btn.dataset.likeVid;
      btn.classList.toggle("liked", state.library.likedIds.includes(vid));
    });
  }

  async function toggleFollowArtist(artist) {
    if (!artist || !artist.channelId) return;
    try {
      const res = await apiFetch("/api/artists/follow", {
        method: "POST",
        body: JSON.stringify(artist),
      });
      applyLibrary(res.library);
      renderSidebarLibrary();
      updateNowPlayingUI();
      if (state.activeRoute.name === "artist") {
        const btn = $("artist-follow-btn");
        if (btn) {
          btn.textContent = res.following ? "Following" : "Follow";
          btn.classList.toggle("active", res.following);
        }
      }
      showToast(res.following ? `Following ${artist.name}` : `Unfollowed ${artist.name}`, "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  // ---------------- LEFT SIDEBAR ----------------
  function renderSidebarLibrary() {
    const list = $("library-list");
    const route = state.activeRoute;
    const parts = [];

    if (state.libFilter === "all" || state.libFilter === "playlists") {
      parts.push(`
        <button class="lib-item ${route.name === "liked" ? "active" : ""}" data-nav="liked">
          <div class="lib-cover liked-gradient">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          </div>
          <div class="lib-meta">
            <div class="lib-title">Liked Songs</div>
            <div class="lib-sub">Playlist · ${state.library.likedTracks.length} songs</div>
          </div>
        </button>
      `);

      for (const pl of state.library.playlists) {
        const isActive = route.name === "playlist" && Number(route.params.id) === pl.id;
        parts.push(`
          <button class="lib-item ${isActive ? "active" : ""}" data-nav="playlist" data-pl-id="${pl.id}">
            <div class="lib-cover" style="background:${escapeHtml(pl.coverColor || "#282828")}">
              ${renderCoverThumbMarkup(pl.thumbnails)}
            </div>
            <div class="lib-meta">
              <div class="lib-title">${escapeHtml(pl.name)}</div>
              <div class="lib-sub">Playlist · ${pl.trackCount} songs</div>
            </div>
          </button>
        `);
      }
    }

    if (state.libFilter === "all" || state.libFilter === "artists") {
      for (const art of state.library.followedArtists) {
        const isActive = route.name === "artist" && route.params.id === art.channelId;
        parts.push(`
          <button class="lib-item ${isActive ? "active" : ""}" data-nav="artist" data-channel-id="${escapeHtml(art.channelId)}" data-artist-name="${escapeHtml(art.name)}">
            <div class="lib-cover round">
              ${
                art.avatar
                  ? `<img src="${escapeHtml(art.avatar)}" alt="" />`
                  : `<span>${escapeHtml(art.name.slice(0, 1).toUpperCase())}</span>`
              }
            </div>
            <div class="lib-meta">
              <div class="lib-title">${escapeHtml(art.name)}</div>
              <div class="lib-sub">Artist</div>
            </div>
          </button>
        `);
      }
    }

    list.innerHTML = parts.join("") || `<div class="muted-xs" style="padding:16px">Nothing in this filter yet.</div>`;
  }

  function renderCoverThumbMarkup(thumbnails) {
    if (!thumbnails || thumbnails.length === 0) {
      return `<svg viewBox="0 0 24 24" width="22" height="22" fill="rgba(255,255,255,0.55)"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;
    }
    if (thumbnails.length >= 4) {
      return `<div class="mosaic-2x2">${thumbnails
        .slice(0, 4)
        .map((u) => `<img src="${escapeHtml(u)}" alt="" />`)
        .join("")}</div>`;
    }
    return `<img src="${escapeHtml(thumbnails[0])}" alt="" />`;
  }

  // ---------------- NAVIGATION & ROUTER ----------------
  function navigate(name, params = {}, options = { push: true }) {
    if (options.push) {
      state.history = state.history.slice(0, state.historyPos + 1);
      state.history.push({ name, params });
      state.historyPos = state.history.length - 1;
    }
    state.activeRoute = { name, params };
    updateNavButtons();
    renderSidebarLibrary();
    $("main-view").scrollTop = 0;

    // Close mobile drawers on navigation
    $("left-sidebar").classList.remove("mobile-open");

    switch (name) {
      case "home":
        renderHomeView();
        break;
      case "search":
        renderSearchView(params.q ?? state.searchQuery);
        break;
      case "liked":
        renderLikedView();
        break;
      case "playlist":
        renderPlaylistView(params.id);
        break;
      case "ytplaylist":
        renderYTPlaylistView(params.id);
        break;
      case "artist":
        renderArtistView(params.id, params.name || "");
        break;
      default:
        renderHomeView();
    }
  }

  function updateNavButtons() {
    $("nav-back-btn").disabled = state.historyPos <= 0;
    $("nav-forward-btn").disabled = state.historyPos >= state.history.length - 1;
  }

  // ---------------- VIEW RENDERERS ----------------
  function getGreeting() {
    const hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 17) return "Good afternoon";
    return "Good evening";
  }

  async function renderHomeView() {
    const ambient = $("main-ambient-bg");
    ambient.style.background = "linear-gradient(180deg, rgba(139, 92, 246, 0.28) 0%, rgba(6, 182, 212, 0.08) 45%, rgba(16, 16, 24, 0) 100%)";
    const root = $("main-content");

    if (!state.homeShelves) {
      root.innerHTML = `
        <h1 class="greeting-title">${getGreeting()}, ${escapeHtml(state.user.displayName)}</h1>
        <div class="skeleton-grid">${Array(8).fill('<div class="skeleton-card"></div>').join("")}</div>
      `;
      try {
        const res = await apiFetch(`/api/yt/home?region=${encodeURIComponent(state.region)}`);
        state.homeShelves = res.shelves || [];
        state.homeShelves.forEach((s) => registerTracks(s.tracks));
      } catch (err) {
        root.innerHTML = `<div class="empty-state"><h3>Could not load home feed</h3><p>${escapeHtml(err.message)}</p></div>`;
        return;
      }
    }

    if (state.activeRoute.name !== "home") return;

    const demoBanner = !state.youtube.configured
      ? `
        <div class="demo-callout">
          <div>
            <strong>Demo Catalog Active</strong>
            <span>Add your YouTube Data API v3 key to search millions of songs, artists, and live charts.</span>
          </div>
          <button class="btn-primary-pill" id="banner-add-key-btn" type="button">Add API Key</button>
        </div>
      `
      : "";

    const quickItems = [
      {
        title: "Liked Songs",
        nav: "liked",
        isLiked: true,
        img: "",
      },
      ...(state.library.playlists.slice(0, 2).map((p) => ({
        title: p.name,
        nav: "playlist",
        id: p.id,
        img: p.thumbnails?.[0] || "",
      }))),
      ...(state.homeShelves[0]?.tracks.slice(0, 3).map((t) => ({
        title: t.title,
        track: t,
        img: t.thumbnail,
      })) || []),
    ].slice(0, 6);

    const quickHtml = `
      <div class="quick-grid">
        ${quickItems
          .map((item) => {
            if (item.track) {
              return `
                <button class="quick-card" data-play-vid="${escapeHtml(item.track.videoId)}" data-context="Quick Picks">
                  <div class="quick-card-art"><img src="${escapeHtml(item.img)}" alt="" /></div>
                  <span class="quick-card-title">${escapeHtml(item.title)}</span>
                  <span class="quick-play-dot">${SVG.play}</span>
                </button>`;
            }
            return `
              <button class="quick-card" data-nav="${item.nav}" ${item.id ? `data-pl-id="${item.id}"` : ""}>
                <div class="quick-card-art ${item.isLiked ? "liked-gradient" : ""}" style="background:${item.isLiked ? "linear-gradient(135deg,#450af5,#c4efd9)" : "#282828"}">
                  ${
                    item.isLiked
                      ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`
                      : item.img
                      ? `<img src="${escapeHtml(item.img)}" alt="" />`
                      : `<svg viewBox="0 0 24 24" width="22" height="22" fill="#999"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`
                  }
                </div>
                <span class="quick-card-title">${escapeHtml(item.title)}</span>
                <span class="quick-play-dot">${SVG.play}</span>
              </button>`;
          })
          .join("")}
      </div>
    `;

    const recentSection =
      state.library.recentTracks.length > 0 && state.homeFilter === "all"
        ? renderShelf("Recently Played", state.library.recentTracks.slice(0, 6), "Recently Played")
        : "";

    const filteredShelves = state.homeShelves.filter((s) => {
      if (state.homeFilter === "all") return true;
      return s.id === state.homeFilter;
    });

    const shelvesHtml = filteredShelves
      .map((s) => renderShelf(s.title, s.tracks, s.title))
      .join("");

    root.innerHTML = `
      <h1 class="greeting-title">${getGreeting()}, ${escapeHtml(state.user.displayName)}</h1>
      <div class="home-filter-bar">
        <button class="chip ${state.homeFilter === "all" ? "active" : ""}" data-home-filter="all">All</button>
        <button class="chip ${state.homeFilter === "trending" ? "active" : ""}" data-home-filter="trending">Trending</button>
        <button class="chip ${state.homeFilter === "bollywood" ? "active" : ""}" data-home-filter="bollywood">Bollywood & Desi</button>
        <button class="chip ${state.homeFilter === "chill" ? "active" : ""}" data-home-filter="chill">Lo-Fi & Chill</button>
        <button class="chip ${state.homeFilter === "party" ? "active" : ""}" data-home-filter="party">Punjabi & Pop</button>
      </div>
      ${demoBanner}
      ${quickHtml}
      ${recentSection}
      ${shelvesHtml}
    `;

    const addKeyBtn = $("banner-add-key-btn");
    if (addKeyBtn) {
      addKeyBtn.onclick = () => openModal("modal-settings");
    }
    syncPlayingHighlights();
  }

  function renderShelf(title, tracks, contextLabel) {
    if (!tracks || tracks.length === 0) return "";
    return `
      <section>
        <div class="section-header">
          <h2>${escapeHtml(title)}</h2>
        </div>
        <div class="cards-grid">
          ${tracks
            .map(
              (t) => `
              <div class="music-card ${state.currentTrack?.videoId === t.videoId ? "playing" : ""}" data-track-id="${escapeHtml(t.videoId)}" data-play-vid="${escapeHtml(t.videoId)}" data-context="${escapeHtml(contextLabel)}">
                <div class="card-cover-wrap">
                  <img src="${escapeHtml(t.thumbnail)}" alt="" loading="lazy" />
                  ${t.durationText ? `<span class="card-duration-pill">${escapeHtml(t.durationText)}</span>` : ""}
                  <button class="card-play-fab" type="button" aria-label="Play ${escapeHtml(t.title)}">${SVG.play}</button>
                </div>
                <div class="card-title">${escapeHtml(t.title)}</div>
                <div class="card-sub">
                  <span class="link-subtle" data-open-artist="${escapeHtml(t.channelId)}" data-artist-name="${escapeHtml(t.artist)}">${escapeHtml(t.artist)}</span>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </section>
    `;
  }

  async function renderSearchView(query) {
    $("main-ambient-bg").style.background = "linear-gradient(180deg, rgba(65, 90, 160, 0.22) 0%, rgba(18, 18, 18, 0) 100%)";
    const root = $("main-content");
    const q = (query || "").trim();

    if (!q) {
      root.innerHTML = `
        <h2 style="margin:0 0 18px;font-size:24px;font-weight:800">Browse all genres & moods</h2>
        <div class="categories-grid">
          ${BROWSE_CATEGORIES.map(
            (cat) => `
            <button class="category-tile" style="background:${cat.color}" data-cat-query="${escapeHtml(cat.query)}">
              <h3>${escapeHtml(cat.label)}</h3>
              <span class="cat-badge">${cat.icon}</span>
            </button>`
          ).join("")}
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="home-filter-bar">
        <button class="chip ${state.searchType === "all" ? "active" : ""}" data-search-type="all">All</button>
        <button class="chip ${state.searchType === "video" ? "active" : ""}" data-search-type="video">Songs</button>
        <button class="chip ${state.searchType === "channel" ? "active" : ""}" data-search-type="channel">Artists</button>
        <button class="chip ${state.searchType === "playlist" ? "active" : ""}" data-search-type="playlist">Playlists</button>
      </div>
      <div class="skeleton-grid">${Array(8).fill('<div class="skeleton-card"></div>').join("")}</div>
    `;

    try {
      const res = await apiFetch(
        `/api/yt/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(state.searchType)}&region=${encodeURIComponent(state.region)}`
      );
      if (state.activeRoute.name !== "search" || state.searchQuery.trim() !== q) return;
      state.searchResult = res;
      registerTracks(res.tracks);
      renderSearchResultsDOM(q, res);
    } catch (err) {
      root.innerHTML = `<div class="empty-state"><h3>Search failed</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  function renderSearchResultsDOM(q, res) {
    const root = $("main-content");
    const tracks = res.tracks || [];
    const channels = res.channels || [];
    const playlists = res.playlists || [];

    const chips = `
      <div class="home-filter-bar">
        <button class="chip ${state.searchType === "all" ? "active" : ""}" data-search-type="all">All</button>
        <button class="chip ${state.searchType === "video" ? "active" : ""}" data-search-type="video">Songs</button>
        <button class="chip ${state.searchType === "channel" ? "active" : ""}" data-search-type="channel">Artists</button>
        <button class="chip ${state.searchType === "playlist" ? "active" : ""}" data-search-type="playlist">Playlists</button>
      </div>
    `;

    if (!tracks.length && !channels.length && !playlists.length) {
      root.innerHTML = `${chips}<div class="empty-state"><h3>No results found for "${escapeHtml(q)}"</h3><p>Try a different song name, artist, or keyword.</p></div>`;
      return;
    }

    let topHtml = "";
    if (state.searchType === "all" && tracks.length > 0) {
      const top = tracks[0];
      topHtml = `
        <div class="search-top-grid">
          <div>
            <h2 style="margin:0 0 14px;font-size:20px;font-weight:800">Top result</h2>
            <div class="top-result-card" data-play-vid="${escapeHtml(top.videoId)}" data-context="Search: ${escapeHtml(q)}">
              <img class="top-result-img" src="${escapeHtml(top.thumbnail)}" alt="" />
              <div class="top-result-title">${escapeHtml(top.title)}</div>
              <div class="top-result-meta">
                <span class="badge-dark">Song</span>
                <span class="link-subtle" data-open-artist="${escapeHtml(top.channelId)}" data-artist-name="${escapeHtml(top.artist)}">${escapeHtml(top.artist)}</span>
                ${top.viewCount ? `<span>· ${formatViews(top.viewCount)}</span>` : ""}
              </div>
              <button class="card-play-fab" type="button">${SVG.play}</button>
            </div>
          </div>
          <div>
            <h2 style="margin:0 0 14px;font-size:20px;font-weight:800">Songs</h2>
            ${renderTrackRows(tracks.slice(0, 5), { compact: true, contextLabel: `Search: ${q}` })}
          </div>
        </div>
      `;
    } else if (tracks.length > 0) {
      topHtml = `
        <h2 style="margin:0 0 14px;font-size:20px;font-weight:800">Songs</h2>
        ${renderTrackRows(tracks, { compact: false, contextLabel: `Search: ${q}` })}
      `;
    }

    const artistsHtml =
      channels.length > 0
        ? `
        <div class="section-header"><h2>Artists & Channels</h2></div>
        <div class="cards-grid">
          ${channels
            .map(
              (c) => `
              <div class="music-card" data-open-artist="${escapeHtml(c.channelId)}" data-artist-name="${escapeHtml(c.name)}">
                <div class="card-cover-wrap circle">
                  <img src="${escapeHtml(c.avatar || "")}" alt="" />
                </div>
                <div class="card-title">${escapeHtml(c.name)}</div>
                <div class="card-sub">Artist</div>
              </div>`
            )
            .join("")}
        </div>`
        : "";

    const playlistsHtml =
      playlists.length > 0
        ? `
        <div class="section-header"><h2>YouTube Playlists</h2></div>
        <div class="cards-grid">
          ${playlists
            .map(
              (p) => `
              <div class="music-card" data-nav="ytplaylist" data-yt-pl-id="${escapeHtml(p.ytPlaylistId)}">
                <div class="card-cover-wrap square">
                  <img src="${escapeHtml(p.thumbnail || "")}" alt="" />
                </div>
                <div class="card-title">${escapeHtml(p.title)}</div>
                <div class="card-sub">By ${escapeHtml(p.author)}</div>
              </div>`
            )
            .join("")}
        </div>`
        : "";

    root.innerHTML = `${chips}${topHtml}${artistsHtml}${playlistsHtml}`;
    syncPlayingHighlights();
  }

  function renderTrackRows(tracks, opts = {}) {
    const { compact = false, contextLabel = "Auralis", removablePlaylistId = null } = opts;
    if (!tracks || tracks.length === 0) {
      return `<div class="empty-state"><h3>No songs here yet</h3><p>Search for tracks and save or add them here.</p></div>`;
    }

    const head = compact
      ? ""
      : `<div class="track-table-head">
           <div style="text-align:center">#</div>
           <div>Title</div>
           <div class="track-channel-col">Channel</div>
           <div style="text-align:right">Time</div>
         </div>`;

    const rows = tracks
      .map((t, idx) => {
        const isLiked = state.library.likedIds.includes(t.videoId);
        const isPlaying = state.currentTrack?.videoId === t.videoId;
        return `
          <div class="track-row ${compact ? "compact" : ""} ${isPlaying ? "playing" : ""}" data-track-id="${escapeHtml(t.videoId)}" data-context="${escapeHtml(contextLabel)}">
            ${compact ? "" : `<div class="track-idx">${isPlaying && state.isPlaying ? "▶" : idx + 1}</div>`}
            <div class="track-main">
              <img class="track-thumb" src="${escapeHtml(t.thumbnail)}" alt="" loading="lazy" />
              <div class="track-titles">
                <div class="track-name" data-play-vid="${escapeHtml(t.videoId)}" data-context="${escapeHtml(contextLabel)}">${escapeHtml(t.title)}</div>
                <div class="track-artist-sub">
                  <span class="link-subtle" data-open-artist="${escapeHtml(t.channelId)}" data-artist-name="${escapeHtml(t.artist)}">${escapeHtml(t.artist)}</span>
                </div>
              </div>
            </div>
            ${
              compact
                ? ""
                : `<div class="track-channel-col">
                     <span class="link-subtle" data-open-artist="${escapeHtml(t.channelId)}" data-artist-name="${escapeHtml(t.artist)}">${escapeHtml(t.artist)}</span>
                   </div>`
            }
            <div class="track-actions-col">
              <button class="row-action-btn heart-btn ${isLiked ? "liked" : ""}" data-like-vid="${escapeHtml(t.videoId)}" title="Save to Liked Songs">${SVG.heart}</button>
              <button class="row-action-btn" data-add-pl-vid="${escapeHtml(t.videoId)}" title="Add to playlist">${SVG.plus}</button>
              <button class="row-action-btn" data-queue-vid="${escapeHtml(t.videoId)}" title="Add to queue">${SVG.queueAdd}</button>
              ${
                removablePlaylistId
                  ? `<button class="row-action-btn" data-remove-pl-id="${removablePlaylistId}" data-remove-vid="${escapeHtml(t.videoId)}" title="Remove from playlist">${SVG.trash}</button>`
                  : ""
              }
              <span class="track-duration">${escapeHtml(t.durationText || formatSeconds(t.durationSec))}</span>
            </div>
          </div>
        `;
      })
      .join("");

    return `${head}<div class="track-list">${rows}</div>`;
  }

  function renderLikedView(filterText = "") {
    $("main-ambient-bg").style.background = "linear-gradient(180deg, rgba(80, 56, 160, 0.48) 0%, rgba(18, 18, 18, 0) 100%)";
    const tracks = state.library.likedTracks;
    const filtered = filterText
      ? tracks.filter(
          (t) =>
            t.title.toLowerCase().includes(filterText.toLowerCase()) ||
            t.artist.toLowerCase().includes(filterText.toLowerCase())
        )
      : tracks;

    $("main-content").innerHTML = `
      <div class="hero-header">
        <div class="hero-cover" style="background:linear-gradient(135deg,#450af5,#8e8ee5 70%,#c4efd9)">
          <svg viewBox="0 0 24 24" width="76" height="76" fill="#fff"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        </div>
        <div class="hero-meta">
          <div class="hero-type">Playlist</div>
          <h1 class="hero-title">Liked Songs</h1>
          <div class="hero-stats">
            <strong>${escapeHtml(state.user.displayName)}</strong>
            <span>· ${tracks.length} songs</span>
            ${tracks.length ? `<span>· ${formatTotalDuration(tracks)}</span>` : ""}
          </div>
        </div>
      </div>

      <div class="action-toolbar">
        <button class="big-play-btn" id="pl-play-all-btn" title="Play Liked Songs">${SVG.play}</button>
        <button class="btn-outline-sm" id="pl-shuffle-all-btn">Shuffle</button>
        <input class="toolbar-search-input" id="in-list-filter" type="text" placeholder="Filter in Liked Songs..." value="${escapeHtml(filterText)}" />
      </div>

      ${renderTrackRows(filtered, { contextLabel: "Liked Songs" })}
    `;

    $("pl-play-all-btn").onclick = () => {
      if (tracks.length) playTrack(tracks[0], tracks, "Liked Songs");
    };
    $("pl-shuffle-all-btn").onclick = () => {
      if (!tracks.length) return;
      state.shuffle = true;
      $("btn-shuffle").classList.add("active");
      const pick = tracks[Math.floor(Math.random() * tracks.length)];
      playTrack(pick, tracks, "Liked Songs");
    };
    $("in-list-filter").oninput = (e) => renderLikedView(e.target.value);
    syncPlayingHighlights();
  }

  async function renderPlaylistView(playlistId, filterText = "") {
    $("main-ambient-bg").style.background = "linear-gradient(180deg, rgba(30, 80, 130, 0.42) 0%, rgba(18, 18, 18, 0) 100%)";
    const root = $("main-content");
    if (!filterText) {
      root.innerHTML = `<div class="skeleton-grid">${Array(4).fill('<div class="skeleton-card"></div>').join("")}</div>`;
    }

    try {
      const res = await apiFetch(`/api/playlists/${playlistId}`);
      if (state.activeRoute.name !== "playlist" || Number(state.activeRoute.params.id) !== Number(playlistId)) {
        return;
      }
      const pl = res.playlist;
      const tracks = pl.tracks || [];
      registerTracks(tracks);

      const drawList = (qText) => {
        const filtered = qText
          ? tracks.filter(
              (t) =>
                t.title.toLowerCase().includes(qText.toLowerCase()) ||
                t.artist.toLowerCase().includes(qText.toLowerCase())
            )
          : tracks;

        root.innerHTML = `
          <div class="hero-header">
            <div class="hero-cover" style="background:${escapeHtml(pl.coverColor || "#282828")}">
              ${renderCoverThumbMarkup(pl.thumbnails)}
            </div>
            <div class="hero-meta">
              <div class="hero-type">Playlist</div>
              <h1 class="hero-title">${escapeHtml(pl.name)}</h1>
              ${pl.description ? `<p class="hero-desc">${escapeHtml(pl.description)}</p>` : ""}
              <div class="hero-stats">
                <strong>${escapeHtml(state.user.displayName)}</strong>
                <span>· ${tracks.length} songs</span>
                ${tracks.length ? `<span>· ${formatTotalDuration(tracks)}</span>` : ""}
              </div>
            </div>
          </div>

          <div class="action-toolbar">
            <button class="big-play-btn" id="pl-play-all-btn" title="Play playlist">${SVG.play}</button>
            <button class="btn-outline-sm" id="pl-shuffle-all-btn">Shuffle</button>
            <button class="btn-outline-sm" id="pl-edit-btn">Edit details</button>
            <button class="btn-outline-sm danger" id="pl-delete-btn">Delete</button>
            <input class="toolbar-search-input" id="in-list-filter" type="text" placeholder="Filter in playlist..." value="${escapeHtml(qText)}" />
          </div>

          ${renderTrackRows(filtered, { contextLabel: pl.name, removablePlaylistId: pl.id })}
        `;

        $("pl-play-all-btn").onclick = () => {
          if (tracks.length) playTrack(tracks[0], tracks, pl.name);
        };
        $("pl-shuffle-all-btn").onclick = () => {
          if (!tracks.length) return;
          state.shuffle = true;
          $("btn-shuffle").classList.add("active");
          playTrack(tracks[Math.floor(Math.random() * tracks.length)], tracks, pl.name);
        };
        $("pl-edit-btn").onclick = () => openPlaylistModal(pl);
        $("pl-delete-btn").onclick = async () => {
          if (!confirm(`Delete playlist "${pl.name}"?`)) return;
          try {
            const delRes = await apiFetch(`/api/playlists/${pl.id}`, { method: "DELETE" });
            applyLibrary(delRes.library);
            showToast(`Deleted "${pl.name}"`);
            navigate("home");
          } catch (err) {
            showToast(err.message, "error");
          }
        };
        $("in-list-filter").oninput = (e) => drawList(e.target.value);
        syncPlayingHighlights();
      };

      drawList(filterText);
    } catch (err) {
      root.innerHTML = `<div class="empty-state"><h3>Playlist unavailable</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  async function renderYTPlaylistView(ytPlaylistId) {
    $("main-ambient-bg").style.background = "linear-gradient(180deg, rgba(160, 45, 70, 0.35) 0%, rgba(18, 18, 18, 0) 100%)";
    const root = $("main-content");
    root.innerHTML = `<div class="skeleton-grid">${Array(4).fill('<div class="skeleton-card"></div>').join("")}</div>`;

    try {
      const res = await apiFetch(`/api/yt/playlist?id=${encodeURIComponent(ytPlaylistId)}`);
      const pl = res.playlist || {};
      const tracks = res.tracks || [];
      registerTracks(tracks);

      root.innerHTML = `
        <div class="hero-header">
          <div class="hero-cover">
            ${pl.thumbnail ? `<img src="${escapeHtml(pl.thumbnail)}" alt="" />` : renderCoverThumbMarkup([])}
          </div>
          <div class="hero-meta">
            <div class="hero-type">YouTube Playlist</div>
            <h1 class="hero-title">${escapeHtml(pl.title || "YouTube Playlist")}</h1>
            ${pl.description ? `<p class="hero-desc">${escapeHtml(pl.description.slice(0, 180))}</p>` : ""}
            <div class="hero-stats">
              <strong>${escapeHtml(pl.author || "YouTube")}</strong>
              <span>· ${tracks.length} songs</span>
            </div>
          </div>
        </div>
        <div class="action-toolbar">
          <button class="big-play-btn" id="ytpl-play-btn">${SVG.play}</button>
          <button class="btn-outline-sm" id="ytpl-import-btn">Save as My Playlist</button>
        </div>
        ${renderTrackRows(tracks, { contextLabel: pl.title || "YouTube Playlist" })}
      `;

      $("ytpl-play-btn").onclick = () => {
        if (tracks.length) playTrack(tracks[0], tracks, pl.title || "YouTube Playlist");
      };
      $("ytpl-import-btn").onclick = async () => {
        try {
          const createRes = await apiFetch("/api/playlists", {
            method: "POST",
            body: JSON.stringify({
              name: pl.title || "Imported Mix",
              description: `Imported from ${pl.author || "YouTube"}`,
            }),
          });
          const newId = createRes.playlistId;
          for (const t of tracks.slice(0, 20)) {
            await apiFetch(`/api/playlists/${newId}/tracks`, {
              method: "POST",
              body: JSON.stringify({ track: t }),
            });
          }
          await refreshLibraryQuiet();
          showToast(`Saved "${pl.title}" to Your Library`, "success");
          navigate("playlist", { id: newId });
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      syncPlayingHighlights();
    } catch (err) {
      root.innerHTML = `<div class="empty-state"><h3>Could not load playlist</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  async function renderArtistView(channelId, artistHint = "") {
    $("main-ambient-bg").style.background = "linear-gradient(180deg, rgba(29, 140, 185, 0.35) 0%, rgba(18, 18, 18, 0) 100%)";
    const root = $("main-content");
    root.innerHTML = `<div class="skeleton-grid">${Array(4).fill('<div class="skeleton-card"></div>').join("")}</div>`;

    try {
      const res = await apiFetch(
        `/api/yt/channel?id=${encodeURIComponent(channelId)}&name=${encodeURIComponent(artistHint)}`
      );
      if (state.activeRoute.name !== "artist" || state.activeRoute.params.id !== channelId) return;

      const art = res.artist;
      const tracks = res.tracks || [];
      registerTracks(tracks);
      const isFollowing = state.library.followedArtists.some((a) => a.channelId === art.channelId);

      root.innerHTML = `
        <div class="hero-header">
          <div class="hero-cover round">
            ${art.avatar ? `<img src="${escapeHtml(art.avatar)}" alt="" />` : `<span>${escapeHtml(art.name.slice(0, 1))}</span>`}
          </div>
          <div class="hero-meta">
            <div class="hero-type">Verified Music Channel</div>
            <h1 class="hero-title">${escapeHtml(art.name)}</h1>
            <div class="hero-stats">
              ${art.subscribers ? `<strong>${Number(art.subscribers).toLocaleString()} subscribers</strong><span>·</span>` : ""}
              <span>${tracks.length} top tracks</span>
            </div>
          </div>
        </div>

        <div class="action-toolbar">
          <button class="big-play-btn" id="artist-play-btn">${SVG.play}</button>
          <button class="btn-outline-sm ${isFollowing ? "active" : ""}" id="artist-follow-btn">
            ${isFollowing ? "Following" : "Follow"}
          </button>
        </div>

        <h2 style="margin:0 0 14px;font-size:20px;font-weight:800">Popular Tracks</h2>
        ${renderTrackRows(tracks, { contextLabel: art.name })}
      `;

      $("artist-play-btn").onclick = () => {
        if (tracks.length) playTrack(tracks[0], tracks, art.name);
      };
      $("artist-follow-btn").onclick = () => toggleFollowArtist(art);
      syncPlayingHighlights();
    } catch (err) {
      root.innerHTML = `<div class="empty-state"><h3>Artist unavailable</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  // ---------------- MODALS ----------------
  function openModal(modalId) {
    $("modal-backdrop").classList.remove("hidden");
    document.querySelectorAll(".modal-card").forEach((m) => m.classList.add("hidden"));
    $(modalId).classList.remove("hidden");
    syncVideoStagePosition();

    if (modalId === "modal-settings") {
      const banner = $("settings-api-badge");
      if (state.youtube.configured) {
        banner.innerHTML = `<strong>Live Mode Active</strong> · Key configured (${escapeHtml(state.youtube.maskedKey)}) via ${state.youtube.source === "env" ? "Server Environment" : "App Settings"}.`;
      } else {
        banner.innerHTML = `<strong>Demo Mode Active</strong> · Paste your YouTube Data API v3 key below to unlock live YouTube Music search and charts.`;
      }
      $("settings-yt-key-input").value = "";
      $("settings-region-select").value = state.region;
      $("settings-msg").classList.add("hidden");
    } else if (modalId === "modal-profile") {
      $("profile-name-input").value = state.user.displayName || "";
      state.selectedAvatarColor = state.user.avatarColor || "#8B5CF6";
      renderAvatarSwatches();
      $("profile-msg").classList.add("hidden");
    }
  }

  function closeModal() {
    $("modal-backdrop").classList.add("hidden");
    document.querySelectorAll(".modal-card").forEach((m) => m.classList.add("hidden"));
    syncVideoStagePosition();
  }

  function openPlaylistModal(existing = null) {
    state.editingPlaylistId = existing ? existing.id : null;
    $("playlist-modal-title").textContent = existing ? "Edit Playlist Details" : "Create Playlist";
    $("pl-name-input").value = existing ? existing.name : "";
    $("pl-desc-input").value = existing ? existing.description || "" : "";
    openModal("modal-playlist");
    setTimeout(() => $("pl-name-input").focus(), 40);
  }

  function openAddToPlaylistModal(track) {
    if (!track) return;
    state.pendingAddTrack = track;
    $("add-pl-track-preview").innerHTML = `
      <img src="${escapeHtml(track.thumbnail)}" alt="" />
      <div class="queue-item-meta">
        <div class="queue-item-title">${escapeHtml(track.title)}</div>
        <div class="queue-item-sub">${escapeHtml(track.artist)}</div>
      </div>
    `;
    const listEl = $("add-pl-list");
    if (state.library.playlists.length === 0) {
      listEl.innerHTML = `<div class="muted-xs">You have no playlists yet. Create one below!</div>`;
    } else {
      listEl.innerHTML = state.library.playlists
        .map(
          (pl) => `
          <div class="add-pl-row">
            <div>
              <div style="font-weight:700">${escapeHtml(pl.name)}</div>
              <div class="muted-xs">${pl.trackCount} songs</div>
            </div>
            <button class="btn-outline-sm" data-confirm-add-pl="${pl.id}" type="button">Add</button>
          </div>`
        )
        .join("");
    }
    openModal("modal-add-to-pl");
  }

  function renderAvatarSwatches() {
    $("profile-color-picker").innerHTML = AVATAR_COLORS.map(
      (c) => `
      <button type="button" class="color-swatch ${state.selectedAvatarColor === c ? "selected" : ""}" style="background:${c}" data-swatch="${c}"></button>`
    ).join("");
  }

  // ---------------- EVENT WIRING ----------------
  function bindEvents() {
    // Auth Tabs
    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.authTab;
        document.querySelectorAll("[data-auth-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        $("login-form").classList.toggle("hidden", mode !== "login");
        $("register-form").classList.toggle("hidden", mode !== "register");
        $("login-error").classList.add("hidden");
        $("register-error").classList.add("hidden");
      });
    });

    // Login submit
    $("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("login-error");
      errEl.classList.add("hidden");
      try {
        const res = await apiFetch("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            identifier: $("login-identifier").value,
            password: $("login-password").value,
          }),
        });
        state.user = res.user;
        state.youtube = res.youtube;
        applyLibrary(res.library);
        showAppShell();
        navigate("home", {}, { push: true });
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
      }
    });

    // Register submit
    $("register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("register-error");
      errEl.classList.add("hidden");
      try {
        const res = await apiFetch("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            displayName: $("reg-display").value,
            username: $("reg-username").value,
            email: $("reg-email").value,
            password: $("reg-password").value,
          }),
        });
        state.user = res.user;
        state.youtube = res.youtube;
        applyLibrary(res.library);
        showAppShell();
        navigate("home", {}, { push: true });
        showToast("Welcome to Auralis!", "success");
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
      }
    });

    // Demo login
    $("demo-login-btn").addEventListener("click", async () => {
      try {
        const res = await apiFetch("/api/auth/demo", { method: "POST", body: "{}" });
        state.user = res.user;
        state.youtube = res.youtube;
        applyLibrary(res.library);
        showAppShell();
        navigate("home", {}, { push: true });
        showToast("Signed in with Demo Account", "success");
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    // Topbar navigation
    $("brand-home-link").addEventListener("click", (e) => {
      e.preventDefault();
      navigate("home");
    });
    $("home-pill-btn").addEventListener("click", () => navigate("home"));
    $("nav-back-btn").addEventListener("click", () => {
      if (state.historyPos > 0) {
        state.historyPos -= 1;
        const target = state.history[state.historyPos];
        navigate(target.name, target.params, { push: false });
      }
    });
    $("nav-forward-btn").addEventListener("click", () => {
      if (state.historyPos < state.history.length - 1) {
        state.historyPos += 1;
        const target = state.history[state.historyPos];
        navigate(target.name, target.params, { push: false });
      }
    });

    // Mobile sidebar toggle
    $("mobile-menu-btn").addEventListener("click", () => {
      $("left-sidebar").classList.toggle("mobile-open");
    });

    // Global Search
    const searchInput = $("global-search-input");
    searchInput.addEventListener("focus", () => {
      if (state.activeRoute.name !== "search") {
        navigate("search", { q: searchInput.value });
      }
    });
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      $("clear-search-btn").classList.toggle("hidden", !state.searchQuery);
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        navigate("search", { q: state.searchQuery }, { push: state.activeRoute.name !== "search" });
      }, 450);
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        clearTimeout(searchDebounceTimer);
        state.searchQuery = searchInput.value;
        navigate("search", { q: state.searchQuery }, { push: state.activeRoute.name !== "search" });
      }
    });
    $("clear-search-btn").addEventListener("click", () => {
      searchInput.value = "";
      state.searchQuery = "";
      $("clear-search-btn").classList.add("hidden");
      navigate("search", { q: "" });
      searchInput.focus();
    });

    // Settings / User Menu
    $("api-status-pill").addEventListener("click", () => openModal("modal-settings"));
    $("open-settings-btn").addEventListener("click", () => openModal("modal-settings"));
    $("user-menu-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("user-dropdown").classList.toggle("hidden");
    });
    document.addEventListener("click", () => {
      $("user-dropdown").classList.add("hidden");
    });
    $("menu-profile-btn").addEventListener("click", () => openModal("modal-profile"));
    $("menu-settings-btn").addEventListener("click", () => openModal("modal-settings"));
    $("menu-logout-btn").addEventListener("click", async () => {
      await apiFetch("/api/auth/logout", { method: "POST", body: "{}" }).catch(() => {});
      if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo();
      state.user = null;
      state.currentTrack = null;
      state.homeShelves = null;
      showAuthScreen();
    });

    // Left Sidebar filters & create
    document.querySelectorAll("[data-lib-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.libFilter = btn.dataset.libFilter;
        document.querySelectorAll("[data-lib-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderSidebarLibrary();
      });
    });
    $("create-playlist-btn").addEventListener("click", () => openPlaylistModal(null));

    // Right Panel Tabs & Video Toggle
    document.querySelectorAll("[data-rp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.rightTab = btn.dataset.rpTab;
        document.querySelectorAll("[data-rp-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        $("rp-now-body").classList.toggle("hidden", state.rightTab !== "now");
        $("rp-queue-body").classList.toggle("hidden", state.rightTab !== "queue");
        if (state.rightTab === "queue") renderQueuePanel();
        syncVideoStagePosition();
      });
    });
    $("rp-open-queue-link").addEventListener("click", () => {
      $("rp-tab-queue").click();
    });
    $("clear-queue-btn").addEventListener("click", () => {
      state.manualQueue = [];
      renderQueuePanel();
      updateNowPlayingUI();
      showToast("Queue cleared");
    });
    $("close-right-panel-btn").addEventListener("click", () => {
      $("right-panel").classList.add("hidden");
      $("right-panel").classList.remove("mobile-open");
      $("btn-toggle-now-panel").classList.remove("active");
      $("btn-toggle-queue").classList.remove("active");
      syncVideoStagePosition();
    });
    $("toggle-video-mode-btn").addEventListener("click", () => {
      state.videoMode = !state.videoMode;
      $("toggle-video-mode-btn").classList.toggle("active", state.videoMode);
      $("video-mode-label").textContent = state.videoMode ? "Hide Video" : "Show Video";
      if (state.currentTrack) {
        $("rp-cover-img").classList.toggle("visible", !state.videoMode);
      }
      syncVideoStagePosition();
    });
    window.addEventListener("resize", syncVideoStagePosition);
    $("rp-now-body").addEventListener("scroll", syncVideoStagePosition);
    $("rp-track-artist").addEventListener("click", () => {
      if (state.currentTrack?.channelId) {
        navigate("artist", { id: state.currentTrack.channelId, name: state.currentTrack.artist });
      }
    });
    $("rp-follow-btn").addEventListener("click", () => {
      if (state.currentTrack?.channelId) {
        toggleFollowArtist({
          channelId: state.currentTrack.channelId,
          name: state.currentTrack.artist,
          avatar: state.currentTrack.thumbnail,
        });
      }
    });

    // Bottom Player Controls
    $("btn-play-pause").addEventListener("click", togglePlayPause);
    $("btn-next").addEventListener("click", () => playNext(true));
    $("btn-prev").addEventListener("click", playPrev);
    $("btn-shuffle").addEventListener("click", () => {
      state.shuffle = !state.shuffle;
      $("btn-shuffle").classList.toggle("active", state.shuffle);
      showToast(state.shuffle ? "Shuffle on" : "Shuffle off");
    });
    $("btn-repeat").addEventListener("click", () => {
      const modes = ["off", "all", "one"];
      state.repeat = modes[(modes.indexOf(state.repeat) + 1) % modes.length];
      $("btn-repeat").classList.toggle("active", state.repeat !== "off");
      $("repeat-one-badge").classList.toggle("hidden", state.repeat !== "one");
    });
    $("player-like-btn").addEventListener("click", () => toggleLikeTrack(state.currentTrack));
    $("rp-like-btn").addEventListener("click", () => toggleLikeTrack(state.currentTrack));
    $("player-artist").addEventListener("click", () => {
      if (state.currentTrack?.channelId) {
        navigate("artist", { id: state.currentTrack.channelId, name: state.currentTrack.artist });
      }
    });

    // Seek bar
    const seekSlider = $("seek-slider");
    seekSlider.addEventListener("input", () => {
      state.isSeeking = true;
      updateSliderFill(seekSlider, Number(seekSlider.value));
    });
    seekSlider.addEventListener("change", () => {
      state.isSeeking = false;
      if (ytPlayer && ytPlayer.getDuration) {
        const dur = ytPlayer.getDuration() || state.currentTrack?.durationSec || 0;
        if (dur > 0) {
          ytPlayer.seekTo((Number(seekSlider.value) / 100) * dur, true);
        }
      }
    });

    // Volume bar
    const volSlider = $("volume-slider");
    volSlider.addEventListener("input", () => {
      state.volume = Number(volSlider.value);
      state.muted = state.volume === 0;
      localStorage.setItem("auralis_volume", String(state.volume));
      updateSliderFill(volSlider, state.volume);
      $("icon-vol-on").classList.toggle("hidden", state.muted);
      $("icon-vol-off").classList.toggle("hidden", !state.muted);
      if (ytPlayer && ytPlayer.setVolume) ytPlayer.setVolume(state.volume);
    });
    $("btn-mute").addEventListener("click", () => {
      state.muted = !state.muted;
      const targetVol = state.muted ? 0 : state.volume || 70;
      volSlider.value = String(targetVol);
      updateSliderFill(volSlider, targetVol);
      $("icon-vol-on").classList.toggle("hidden", state.muted);
      $("icon-vol-off").classList.toggle("hidden", !state.muted);
      if (ytPlayer && ytPlayer.setVolume) ytPlayer.setVolume(targetVol);
    });

    // Right panel toggles from player bar
    $("btn-toggle-now-panel").addEventListener("click", () => {
      const rp = $("right-panel");
      const isHidden = rp.classList.contains("hidden") && !rp.classList.contains("mobile-open");
      if (isHidden || state.rightTab !== "now") {
        rp.classList.remove("hidden");
        if (window.innerWidth <= 1120) rp.classList.add("mobile-open");
        $("rp-tab-now").click();
        $("btn-toggle-now-panel").classList.add("active");
      } else {
        rp.classList.add("hidden");
        rp.classList.remove("mobile-open");
        $("btn-toggle-now-panel").classList.remove("active");
      }
      syncVideoStagePosition();
    });
    $("btn-toggle-queue").addEventListener("click", () => {
      const rp = $("right-panel");
      const isHidden = rp.classList.contains("hidden") && !rp.classList.contains("mobile-open");
      if (isHidden || state.rightTab !== "queue") {
        rp.classList.remove("hidden");
        if (window.innerWidth <= 1120) rp.classList.add("mobile-open");
        $("rp-tab-queue").click();
        $("btn-toggle-queue").classList.add("active");
      } else {
        rp.classList.add("hidden");
        rp.classList.remove("mobile-open");
        $("btn-toggle-queue").classList.remove("active");
      }
      syncVideoStagePosition();
    });

    // Fullscreen overlay
    $("btn-fullscreen-player").addEventListener("click", () => {
      $("fullscreen-overlay").classList.remove("hidden");
      syncVideoStagePosition();
    });
    $("fs-close-btn").addEventListener("click", () => {
      $("fullscreen-overlay").classList.add("hidden");
      syncVideoStagePosition();
    });

    // Modal closing
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });
    $("modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("modal-backdrop")) closeModal();
    });

    // Settings Modal Save & Remove Key
    $("settings-save-btn").addEventListener("click", async () => {
      const key = $("settings-yt-key-input").value.trim();
      const newRegion = $("settings-region-select").value;
      const msgEl = $("settings-msg");
      msgEl.classList.add("hidden");

      state.region = newRegion;
      localStorage.setItem("auralis_region", newRegion);
      state.homeShelves = null;

      if (!key) {
        closeModal();
        if (state.activeRoute.name === "home") renderHomeView();
        showToast(`Region updated to ${newRegion}`, "success");
        return;
      }

      const btn = $("settings-save-btn");
      btn.disabled = true;
      btn.textContent = "Verifying...";
      try {
        const res = await apiFetch("/api/settings/youtube", {
          method: "POST",
          body: JSON.stringify({ apiKey: key }),
        });
        state.youtube = res.youtube;
        renderApiStatus();
        msgEl.textContent = res.message;
        msgEl.className = "form-msg success";
        msgEl.classList.remove("hidden");
        showToast("YouTube Data API v3 connected!", "success");
        if (state.activeRoute.name === "home") renderHomeView();
        setTimeout(closeModal, 900);
      } catch (err) {
        msgEl.textContent = err.message;
        msgEl.className = "form-msg error";
        msgEl.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Save & Verify Key";
      }
    });

    $("settings-remove-key-btn").addEventListener("click", async () => {
      try {
        const res = await apiFetch("/api/settings/youtube", {
          method: "POST",
          body: JSON.stringify({ clear: true }),
        });
        state.youtube = res.youtube;
        state.homeShelves = null;
        renderApiStatus();
        closeModal();
        if (state.activeRoute.name === "home") renderHomeView();
        showToast("API key removed — switched to Demo Mode");
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    // Save Playlist Modal
    $("pl-save-btn").addEventListener("click", async () => {
      const name = $("pl-name-input").value.trim();
      const description = $("pl-desc-input").value.trim();
      if (!name) {
        showToast("Please enter a playlist name", "error");
        return;
      }
      try {
        if (state.editingPlaylistId) {
          const res = await apiFetch(`/api/playlists/${state.editingPlaylistId}`, {
            method: "PATCH",
            body: JSON.stringify({ name, description }),
          });
          applyLibrary(res.library);
          renderSidebarLibrary();
          closeModal();
          if (state.activeRoute.name === "playlist") renderPlaylistView(state.editingPlaylistId);
          showToast("Playlist updated", "success");
        } else {
          const res = await apiFetch("/api/playlists", {
            method: "POST",
            body: JSON.stringify({
              name,
              description,
              track: state.pendingAddTrack || null,
            }),
          });
          state.pendingAddTrack = null;
          applyLibrary(res.library);
          renderSidebarLibrary();
          closeModal();
          navigate("playlist", { id: res.playlistId });
          showToast(`Created "${name}"`, "success");
        }
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    $("add-pl-create-new-btn").addEventListener("click", () => {
      openPlaylistModal(null);
    });

    $("add-pl-list").addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-confirm-add-pl]");
      if (!btn || !state.pendingAddTrack) return;
      const plId = btn.dataset.confirmAddPl;
      try {
        const res = await apiFetch(`/api/playlists/${plId}/tracks`, {
          method: "POST",
          body: JSON.stringify({ track: state.pendingAddTrack }),
        });
        applyLibrary(res.library);
        renderSidebarLibrary();
        btn.textContent = "Added ✓";
        btn.disabled = true;
        showToast("Added to playlist", "success");
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    // Profile Modal
    $("profile-color-picker").addEventListener("click", (e) => {
      const sw = e.target.closest("[data-swatch]");
      if (!sw) return;
      state.selectedAvatarColor = sw.dataset.swatch;
      renderAvatarSwatches();
    });
    $("profile-save-btn").addEventListener("click", async () => {
      const displayName = $("profile-name-input").value.trim();
      if (!displayName) return;
      try {
        const res = await apiFetch("/api/auth/profile", {
          method: "PATCH",
          body: JSON.stringify({ displayName, avatarColor: state.selectedAvatarColor }),
        });
        state.user = res.user;
        renderUserBar();
        closeModal();
        showToast("Profile updated", "success");
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    // Delegated clicks inside Main Content, Sidebar & Queue
    document.addEventListener("click", async (e) => {
      // Open artist
      const artistTarget = e.target.closest("[data-open-artist]");
      if (artistTarget) {
        e.stopPropagation();
        const cid = artistTarget.dataset.openArtist;
        const name = artistTarget.dataset.artistName || "";
        if (cid) navigate("artist", { id: cid, name });
        return;
      }

      // Like button in track rows
      const likeTarget = e.target.closest("[data-like-vid]");
      if (likeTarget) {
        e.stopPropagation();
        const t = trackRegistry.get(likeTarget.dataset.likeVid);
        if (t) toggleLikeTrack(t);
        return;
      }

      // Add to playlist button
      const addPlTarget = e.target.closest("[data-add-pl-vid]");
      if (addPlTarget) {
        e.stopPropagation();
        const t = trackRegistry.get(addPlTarget.dataset.addPlVid);
        if (t) openAddToPlaylistModal(t);
        return;
      }

      // Add to queue button
      const queueTarget = e.target.closest("[data-queue-vid]");
      if (queueTarget) {
        e.stopPropagation();
        const t = trackRegistry.get(queueTarget.dataset.queueVid);
        if (t) addToQueue(t);
        return;
      }

      // Remove from playlist
      const remTarget = e.target.closest("[data-remove-pl-id]");
      if (remTarget) {
        e.stopPropagation();
        const plId = remTarget.dataset.removePlId;
        const vid = remTarget.dataset.removeVid;
        try {
          const res = await apiFetch(`/api/playlists/${plId}/tracks/${encodeURIComponent(vid)}`, {
            method: "DELETE",
          });
          applyLibrary(res.library);
          renderSidebarLibrary();
          renderPlaylistView(plId);
          showToast("Removed from playlist");
        } catch (err) {
          showToast(err.message, "error");
        }
        return;
      }

      // Play track from card or row
      const playTarget = e.target.closest("[data-play-vid]");
      if (playTarget) {
        const vid = playTarget.dataset.playVid;
        const ctxName = playTarget.dataset.context || "Auralis";
        const track = trackRegistry.get(vid);
        if (track) {
          const siblingTracks = collectContextTracksForElement(playTarget);
          playTrack(track, siblingTracks.length ? siblingTracks : [track], ctxName);
        }
        return;
      }

      // Navigation targets
      const navTarget = e.target.closest("[data-nav]");
      if (navTarget) {
        const dest = navTarget.dataset.nav;
        if (dest === "liked") navigate("liked");
        else if (dest === "playlist") navigate("playlist", { id: Number(navTarget.dataset.plId) });
        else if (dest === "ytplaylist") navigate("ytplaylist", { id: navTarget.dataset.ytPlId });
        else if (dest === "artist")
          navigate("artist", { id: navTarget.dataset.channelId, name: navTarget.dataset.artistName });
        return;
      }

      // Home filter pills
      const homeFilterBtn = e.target.closest("[data-home-filter]");
      if (homeFilterBtn) {
        state.homeFilter = homeFilterBtn.dataset.homeFilter;
        renderHomeView();
        return;
      }

      // Search type filter pills
      const searchTypeBtn = e.target.closest("[data-search-type]");
      if (searchTypeBtn) {
        state.searchType = searchTypeBtn.dataset.searchType;
        renderSearchView(state.searchQuery);
        return;
      }

      // Category tile click
      const catTile = e.target.closest("[data-cat-query]");
      if (catTile) {
        const q = catTile.dataset.catQuery;
        $("global-search-input").value = q;
        state.searchQuery = q;
        $("clear-search-btn").classList.remove("hidden");
        navigate("search", { q });
        return;
      }

      // Queue item actions
      const qPlay = e.target.closest("[data-play-queued]");
      if (qPlay) {
        const idx = Number(qPlay.dataset.playQueued);
        const [picked] = state.manualQueue.splice(idx, 1);
        if (picked) playTrack(picked, state.contextTracks, state.contextLabel);
        return;
      }
      const qRem = e.target.closest("[data-remove-queued]");
      if (qRem) {
        const idx = Number(qRem.dataset.removeQueued);
        state.manualQueue.splice(idx, 1);
        renderQueuePanel();
        updateNowPlayingUI();
        return;
      }
      const ctxPlay = e.target.closest("[data-play-context-id]");
      if (ctxPlay) {
        const t = trackRegistry.get(ctxPlay.dataset.playContextId);
        if (t) playTrack(t, state.contextTracks, state.contextLabel);
      }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.key === "Escape") {
        closeModal();
        $("fullscreen-overlay").classList.add("hidden");
        return;
      }
      if (inInput) return;
      if (e.key === "/") {
        e.preventDefault();
        $("global-search-input").focus();
      } else if (e.code === "Space" && state.user) {
        e.preventDefault();
        togglePlayPause();
      }
    });
  }

  function collectContextTracksForElement(el) {
    const container = el.closest(".track-list, .cards-grid, .quick-grid");
    if (!container) return [];
    const list = [];
    const seen = new Set();
    container.querySelectorAll("[data-play-vid]").forEach((node) => {
      const id = node.dataset.playVid;
      if (id && !seen.has(id) && trackRegistry.has(id)) {
        seen.add(id);
        list.push(trackRegistry.get(id));
      }
    });
    return list;
  }

  // ---------------- INIT ----------------
  bindEvents();
  bootstrapSession();
})();
