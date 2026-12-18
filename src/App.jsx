import React, { useMemo, useRef, useState } from "react";
import { useAudio } from "./AudioContext.jsx";
import { findTrack, playlists, tracks } from "./tracks.js";
import soulIcon from "./assets/soul-icon.png";

const iconPaths = {
  home: (
    <>
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9M9 20v-6h6v6" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </>
  ),
  library: (
    <>
      <path d="M4 4v16M9 4v16M15 5l4 14" />
    </>
  ),
  play: <path d="m8 5 12 7-12 7z" />,
  pause: (
    <>
      <path d="M8 5h3v14H8zM15 5h3v14h-3z" />
    </>
  ),
  next: (
    <>
      <path d="m5 5 10 7-10 7zM19 5v14" />
    </>
  ),
  previous: (
    <>
      <path d="m19 5-10 7 10 7zM5 5v14" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  close: (
    <>
      <path d="m18 6-12 12M6 6l12 12" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>
  ),
  shuffle: (
    <>
      <path d="M16 3h5v5M4 18h3l10-12h4M16 21h5v-5M4 6h3l3 4" />
    </>
  ),
  repeat: (
    <>
      <path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />
    </>
  ),
  volume: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4zM15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12" />
    </>
  ),
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
};

function Icon({ name, size = 20, fill = "none", className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function BrandMark() {
  return (
    <div className="brand-lockup">
      <img className="brand-badge" src={soulIcon} alt="" width="32" height="32" />
      <span className="brand-name">Soul</span>
    </div>
  );
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function Sidebar({
  activeView,
  onNavigate,
  activePlaylistId,
  onSelectPlaylist,
  likedCount,
}) {
  return (
    <aside className="sidebar" aria-label="Sidebar">
      <div className="sidebar-nav-card">
        <BrandMark />
        <nav className="primary-nav" aria-label="Primary">
          <button
            className={`nav-link ${activeView === "home" && !activePlaylistId ? "active" : ""}`}
            onClick={() => onNavigate("home")}
          >
            <Icon name="home" size={22} />
            <span>Home</span>
          </button>
          <button
            className={`nav-link ${activeView === "search" ? "active" : ""}`}
            onClick={() => onNavigate("search")}
          >
            <Icon name="search" size={22} />
            <span>Search</span>
          </button>
        </nav>
      </div>

      <div className="sidebar-library-card">
        <div className="library-heading">
          <button
            className={`nav-link library-link ${activeView === "library" ? "active" : ""}`}
            onClick={() => onNavigate("library")}
          >
            <Icon name="library" size={22} />
            <span>Your Library</span>
          </button>
        </div>

        <div className="sidebar-playlists">
          <button
            className={`sidebar-playlist liked-songs-item ${activeView === "liked" ? "selected" : ""}`}
            onClick={() => onNavigate("liked")}
          >
            <span className="liked-songs-cover">
              <Icon name="heart" size={22} fill="currentColor" />
            </span>
            <span className="sidebar-playlist-copy">
              <strong>Liked Songs</strong>
              <small>Playlist · {likedCount} tracks</small>
            </span>
          </button>
          {playlists.map((playlist) => (
            <button
              key={playlist.id}
              className={`sidebar-playlist ${activePlaylistId === playlist.id ? "selected" : ""}`}
              onClick={() => onSelectPlaylist(playlist.id)}
            >
              <img src={playlist.image} alt="" />
              <span className="sidebar-playlist-copy">
                <strong>{playlist.name}</strong>
                <small>Playlist · {playlist.trackIds.length} tracks</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

function TopBar({
  query,
  onQueryChange,
  onSearchFocus,
  onToggleMenu,
  isMenuOpen,
  searchInputRef,
}) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <header className="topbar">
      <button
        className="menu-toggle"
        onClick={onToggleMenu}
        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        aria-expanded={isMenuOpen}
      >
        <Icon name="menu" size={19} />
      </button>
      <label className="search-field" htmlFor="track-search-input">
        <Icon name="search" size={18} />
        <input
          id="track-search-input"
          ref={searchInputRef}
          value={query}
          onFocus={onSearchFocus}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="What do you want to play?"
          aria-label="Search tracks"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onQueryChange("")}
            aria-label="Clear search"
          >
            <Icon name="close" size={15} />
          </button>
        )}
      </label>
      <button
        className={`profile-button ${isProfileOpen ? "active" : ""}`}
        onClick={() => setIsProfileOpen((open) => !open)}
        aria-label="Open demo profile"
        aria-expanded={isProfileOpen}
      >
        <Icon name="user" size={17} />
      </button>
      {isProfileOpen && (
        <div className="profile-menu">
          <div className="profile-menu-avatar">
            <Icon name="user" size={22} />
          </div>
          <div className="profile-menu-copy">
            <strong>Alex</strong>
            <span>Demo Profile</span>
            <small>Music Lover</small>
          </div>
        </div>
      )}
    </header>
  );
}

function SectionHeading({ title, action, onAction }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {action && (
        <button className="text-action" onClick={onAction}>
          {action}
          <Icon name="chevron" size={15} />
        </button>
      )}
    </div>
  );
}

function PlaylistCard({ playlist, onClick, onPlay }) {
  return (
    <article className="playlist-card">
      <button
        className="playlist-card-main"
        onClick={onClick}
        aria-label={`Open ${playlist.name}`}
      >
        <span className="playlist-cover" style={{ backgroundColor: playlist.color }}>
          <img src={playlist.image} alt="" loading="lazy" />
        </span>
        <strong>{playlist.name}</strong>
        <span>{playlist.description}</span>
      </button>
      <button
        className="card-play-button"
        onClick={onPlay}
        aria-label={`Play ${playlist.name}`}
      >
        <Icon name="play" size={20} fill="currentColor" />
      </button>
    </article>
  );
}

function TrackRow({
  track,
  index,
  isCurrent,
  isPlaying,
  onPlay,
  isLiked,
  onToggleLiked,
}) {
  return (
    <div
      className={`track-row ${isCurrent ? "current" : ""}`}
      onClick={onPlay}
    >
      <button
        className="track-index"
        onClick={(event) => {
          event.stopPropagation();
          onPlay();
        }}
        aria-label={`Play ${track.title}`}
      >
        {isCurrent && isPlaying ? (
          <span className="playing-bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : (
          <>
            <span className="index-number">{index + 1}</span>
            <Icon className="row-play-icon" name="play" size={14} fill="currentColor" />
          </>
        )}
      </button>
      <div className="track-main">
        <button
          className="track-cover-button"
          onClick={(event) => {
            event.stopPropagation();
            onPlay();
          }}
          aria-label={`Play ${track.title}`}
        >
          <img src={track.image} alt="" loading="lazy" />
        </button>
        <span className="track-main-copy">
          <button
            className="track-main-title"
            onClick={(event) => {
              event.stopPropagation();
              onPlay();
            }}
          >
            {track.title}
          </button>
          <small>{track.artist}</small>
        </span>
      </div>
      <span className="track-album">{track.album}</span>
      <span className="track-duration">{track.duration}</span>
      <button
        className={`track-heart ${isLiked ? "liked" : ""}`}
        onClick={(event) => {
          event.stopPropagation();
          onToggleLiked(track.id);
        }}
        aria-label={isLiked ? `Remove ${track.title} from Liked Songs` : `Add ${track.title} to Liked Songs`}
        aria-pressed={isLiked}
      >
        <Icon name="heart" size={17} fill={isLiked ? "currentColor" : "none"} />
      </button>
    </div>
  );
}

function TrackList({
  list,
  emptyTitle = "No tracks found",
  emptyDescription = "Try a different search query.",
  likedIds = new Set(),
  onToggleLiked = () => {},
}) {
  const { currentTrack, isPlaying, playTrack } = useAudio();
  if (!list.length) {
    return (
      <div className="empty-state">
        <strong>{emptyTitle}</strong>
        <span>{emptyDescription}</span>
      </div>
    );
  }
  return (
    <div className="track-list">
      <div className="track-header">
        <span>#</span>
        <span>Title</span>
        <span>Album</span>
        <span>
          <Icon name="clock" size={15} />
        </span>
        <span />
      </div>
      {list.map((track, index) => (
        <TrackRow
          key={track.id}
          track={track}
          index={index}
          isCurrent={currentTrack?.id === track.id}
          isPlaying={isPlaying}
          onPlay={() => playTrack(track, list)}
          isLiked={likedIds.has(track.id)}
          onToggleLiked={onToggleLiked}
        />
      ))}
    </div>
  );
}

function HomeView({ onSelectPlaylist, onShowAll, likedIds, onToggleLiked }) {
  const { playTrack } = useAudio();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="page-content home-content">
      <div className="home-hero-header">
        <span className="home-kicker">Made for your mood</span>
        <h1>{greeting}</h1>
        <p className="home-slogan">Music that hits your soul</p>
      </div>

      <div className="quick-grid">
        {playlists.map((playlist) => (
          <div className="quick-card" key={playlist.id}>
            <button
              className="quick-card-main"
              onClick={() => onSelectPlaylist(playlist.id)}
              aria-label={`Open ${playlist.name}`}
            >
              <span className="quick-image" style={{ backgroundColor: playlist.color }}>
                <img src={playlist.image} alt="" />
              </span>
              <strong className="quick-title">{playlist.name}</strong>
            </button>
            <button
              className="quick-play"
              onClick={() => {
                const list = playlist.trackIds.map(findTrack).filter(Boolean);
                if (list.length) playTrack(list[0], list);
              }}
              aria-label={`Play ${playlist.name}`}
            >
              <Icon name="play" size={18} fill="currentColor" />
            </button>
          </div>
        ))}
      </div>

      <section className="content-section">
        <SectionHeading
          title="Playlists"
          action="Show all"
          onAction={onShowAll}
        />
        <div className="playlist-grid">
          {playlists.map((playlist) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              onClick={() => onSelectPlaylist(playlist.id)}
              onPlay={() => {
                const list = playlist.trackIds.map(findTrack).filter(Boolean);
                if (list.length) playTrack(list[0], list);
              }}
            />
          ))}
        </div>
      </section>

      <section className="content-section tracks-section">
        <SectionHeading title="Tracks" />
        <TrackList
          list={tracks}
          likedIds={likedIds}
          onToggleLiked={onToggleLiked}
        />
      </section>
    </div>
  );
}

function SearchView({ query, onSelectPlaylist, likedIds, onToggleLiked }) {
  const { playTrack } = useAudio();

  const filteredTracks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return tracks;
    return tracks.filter((track) =>
      `${track.title} ${track.artist} ${track.album}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [query]);

  const matchingPlaylists = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return playlists.filter((playlist) =>
      `${playlist.name} ${playlist.description}`.toLowerCase().includes(normalized),
    );
  }, [query]);

  return (
    <div className="page-content search-view">
      <h1>Search</h1>

      <section className="content-section">
        <SectionHeading title={`Songs (${filteredTracks.length})`} />
        <TrackList
          list={filteredTracks}
          likedIds={likedIds}
          onToggleLiked={onToggleLiked}
          emptyTitle="No results found"
          emptyDescription="Please make sure your words are spelled correctly, or use fewer or different keywords."
        />
      </section>

      {matchingPlaylists.length > 0 && (
        <section className="content-section">
          <SectionHeading title="Playlists" />
          <div className="playlist-grid">
            {matchingPlaylists.map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                onClick={() => onSelectPlaylist(playlist.id)}
                onPlay={() => {
                  const list = playlist.trackIds.map(findTrack).filter(Boolean);
                  if (list.length) playTrack(list[0], list);
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PlayerBar({ likedIds, onToggleLiked }) {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    nextTrack,
    previousTrack,
    currentTime,
    duration,
    seek,
    error,
    clearError,
    isShuffle,
    repeatMode,
    toggleShuffle,
    toggleRepeat,
  } = useAudio();

  const progress = duration ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <footer
      className={`player-bar ${isPlaying ? "is-playing" : ""}`}
      aria-label="Now Playing"
    >
      <div className="now-playing">
        {currentTrack ? (
          <>
            <img className="now-cover" src={currentTrack.image} alt="" />
            <div className="now-copy">
              <strong>{currentTrack.title}</strong>
              <span>{currentTrack.artist}</span>
            </div>
            <button
              className={`now-heart ${likedIds.has(currentTrack.id) ? "liked" : ""}`}
              onClick={() => onToggleLiked(currentTrack.id)}
              aria-label={
                likedIds.has(currentTrack.id)
                  ? "Remove from Liked Songs"
                  : "Add to Liked Songs"
              }
              aria-pressed={likedIds.has(currentTrack.id)}
            >
              <Icon
                name="heart"
                size={17}
                fill={likedIds.has(currentTrack.id) ? "currentColor" : "none"}
              />
            </button>
          </>
        ) : (
          <div className="nothing-playing">
            <span>
              <strong>Now Playing</strong>
              <small>Select a track to play</small>
            </span>
          </div>
        )}
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button
            className={`control-button mode-button ${isShuffle ? "active" : ""}`}
            onClick={toggleShuffle}
            aria-label={isShuffle ? "Disable shuffle" : "Enable shuffle"}
            aria-pressed={isShuffle}
          >
            <Icon name="shuffle" size={15} />
          </button>
          <button
            className="control-button"
            onClick={previousTrack}
            aria-label="Previous"
          >
            <Icon name="previous" size={16} fill="currentColor" />
          </button>
          <button
            className="main-play-button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            <Icon
              name={isPlaying ? "pause" : "play"}
              size={16}
              fill="currentColor"
            />
          </button>
          <button
            className="control-button"
            onClick={nextTrack}
            aria-label="Next"
          >
            <Icon name="next" size={16} fill="currentColor" />
          </button>
          <button
            className={`control-button mode-button ${repeatMode !== "off" ? "active" : ""}`}
            onClick={toggleRepeat}
            aria-label={`Repeat: ${repeatMode}`}
            aria-pressed={repeatMode !== "off"}
          >
            <Icon name="repeat" size={15} />
            {repeatMode === "one" && <span className="repeat-one">1</span>}
          </button>
        </div>
        <div className="progress-row">
          <span className="time-label">{formatTime(currentTime)}</span>
          <input
            className="progress-slider"
            type="range"
            min="0"
            max={duration || 100}
            value={duration ? currentTime : 0}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Track progress"
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            style={{ "--range-progress": `${progress}%` }}
            disabled={!currentTrack || !duration}
          />
          <span className="time-label">
            {duration ? formatTime(duration) : "0:00"}
          </span>
        </div>
        {error && (
          <button className="player-error" onClick={clearError} role="alert">
            {error}
            <Icon name="close" size={13} />
          </button>
        )}
      </div>
    </footer>
  );
}

export default function App() {
  const { playTrack } = useAudio();
  const [activeView, setActiveView] = useState("home");
  const [activePlaylistId, setActivePlaylistId] = useState(null);
  const [query, setQuery] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("soul-liked-songs") || "[]");
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  });
  const searchInputRef = useRef(null);

  const toggleLiked = (trackId) => {
    setLikedIds((current) => {
      const next = new Set(current);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      localStorage.setItem("soul-liked-songs", JSON.stringify([...next]));
      return next;
    });
  };

  const activePlaylist = playlists.find(
    (playlist) => playlist.id === activePlaylistId,
  );

  const navigate = (view) => {
    setActivePlaylistId(null);
    setActiveView(view);
    setIsMobileMenuOpen(false);
    if (view === "search") {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  };

  const selectPlaylist = (id) => {
    setActivePlaylistId(id);
    setActiveView("home");
    setQuery("");
    setIsMobileMenuOpen(false);
  };

  const toggleMenu = () => {
    if (window.matchMedia("(max-width: 600px)").matches) {
      setIsMobileMenuOpen((isOpen) => !isOpen);
    } else {
      setIsSidebarCollapsed((isCollapsed) => !isCollapsed);
    }
  };

  return (
    <div
      className={`app-shell ${isSidebarCollapsed ? "sidebar-collapsed" : ""} ${
        isMobileMenuOpen ? "mobile-menu-open" : ""
      }`}
    >
      <Sidebar
        activeView={activeView}
        onNavigate={navigate}
        activePlaylistId={activePlaylistId}
        onSelectPlaylist={selectPlaylist}
        likedCount={likedIds.size}
      />

      {isMobileMenuOpen && (
        <button
          className="sidebar-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-panel">
        <TopBar
          query={query}
          onQueryChange={(value) => {
            setQuery(value);
            if (value) {
              setActivePlaylistId(null);
              setActiveView("search");
            }
          }}
          onSearchFocus={() => {
            if (activePlaylistId) {
              setActivePlaylistId(null);
            }
            setActiveView("search");
          }}
          onToggleMenu={toggleMenu}
          isMenuOpen={
            typeof window !== "undefined" &&
            window.matchMedia("(max-width: 600px)").matches
              ? isMobileMenuOpen
              : !isSidebarCollapsed
          }
          searchInputRef={searchInputRef}
        />

        <div className="scroll-area" key={activePlaylistId || activeView}>
          {activePlaylist ? (
            <div className="page-content playlist-view">
              <div
                className="playlist-hero-wrap"
                style={{ "--playlist-color": activePlaylist.color }}
              >
                <button
                  className="back-link"
                  onClick={() => setActivePlaylistId(null)}
                >
                  <span className="back-chevron" /> Back
                </button>
                <section className="playlist-hero">
                  <img
                    className="playlist-hero-cover"
                    src={activePlaylist.image}
                    alt=""
                  />
                  <div className="playlist-hero-copy">
                    <span className="eyebrow">Playlist</span>
                    <h1>{activePlaylist.name}</h1>
                    <p>{activePlaylist.description}</p>
                    <small>{activePlaylist.trackIds.length} songs</small>
                  </div>
                </section>
              </div>

              <div className="playlist-body">
                <div className="playlist-toolbar">
                  <button
                    className="large-play-button"
                    onClick={() => {
                      const list = activePlaylist.trackIds
                        .map(findTrack)
                        .filter(Boolean);
                      if (list.length) playTrack(list[0], list);
                    }}
                    aria-label="Play playlist"
                  >
                    <Icon name="play" size={24} fill="currentColor" />
                  </button>
                </div>
                <TrackList
                  list={activePlaylist.trackIds.map(findTrack).filter(Boolean)}
                  likedIds={likedIds}
                  onToggleLiked={toggleLiked}
                />
              </div>
            </div>
          ) : activeView === "search" ? (
            <SearchView
              query={query}
              onSelectPlaylist={selectPlaylist}
              likedIds={likedIds}
              onToggleLiked={toggleLiked}
            />
          ) : activeView === "liked" ? (
            <div className="page-content liked-view">
              <div className="liked-hero">
                <span className="liked-hero-cover">
                  <Icon name="heart" size={48} fill="currentColor" />
                </span>
                <div>
                  <span className="eyebrow">Playlist</span>
                  <h1>Liked Songs</h1>
                  <small>{likedIds.size} {likedIds.size === 1 ? "song" : "songs"}</small>
                </div>
              </div>
              <div className="liked-toolbar">
                <button
                  className="large-play-button"
                  onClick={() => {
                    const list = tracks.filter((track) => likedIds.has(track.id));
                    if (list.length) playTrack(list[0], list);
                  }}
                  aria-label="Play Liked Songs"
                  disabled={!likedIds.size}
                >
                  <Icon name="play" size={24} fill="currentColor" />
                </button>
              </div>
              <TrackList
                list={tracks.filter((track) => likedIds.has(track.id))}
                emptyTitle="No liked songs yet"
                emptyDescription="Tap the heart beside a track to save it here."
                likedIds={likedIds}
                onToggleLiked={toggleLiked}
              />
            </div>
          ) : activeView === "library" ? (
            <div className="page-content">
              <h1>Your Library</h1>
              <button
                className="library-liked-card"
                onClick={() => navigate("liked")}
              >
                <span className="liked-songs-cover">
                  <Icon name="heart" size={28} fill="currentColor" />
                </span>
                <span>
                  <strong>Liked Songs</strong>
                  <small>{likedIds.size} {likedIds.size === 1 ? "song" : "songs"}</small>
                </span>
              </button>
              <section className="content-section">
                <SectionHeading title="Playlists" />
                <div className="playlist-grid all-playlists-grid">
                  {playlists.map((playlist) => (
                    <PlaylistCard
                      key={playlist.id}
                      playlist={playlist}
                      onClick={() => selectPlaylist(playlist.id)}
                      onPlay={() => {
                        const list = playlist.trackIds
                          .map(findTrack)
                          .filter(Boolean);
                        if (list.length) playTrack(list[0], list);
                      }}
                    />
                  ))}
                </div>
              </section>
            </div>
          ) : activeView === "playlists" ? (
            <div className="page-content">
              <h1>Playlists</h1>
              <div className="playlist-grid all-playlists-grid">
                {playlists.map((playlist) => (
                  <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    onClick={() => selectPlaylist(playlist.id)}
                    onPlay={() => {
                      const list = playlist.trackIds
                        .map(findTrack)
                        .filter(Boolean);
                      if (list.length) playTrack(list[0], list);
                    }}
                  />
                ))}
              </div>
            </div>
          ) : (
            <HomeView
              onSelectPlaylist={selectPlaylist}
              onShowAll={() => navigate("playlists")}
              likedIds={likedIds}
              onToggleLiked={toggleLiked}
            />
          )}
        </div>
      </main>

      <PlayerBar likedIds={likedIds} onToggleLiked={toggleLiked} />

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button
          className={activeView === "home" && !activePlaylistId ? "active" : ""}
          onClick={() => navigate("home")}
        >
          <Icon name="home" size={20} />
          <span>Home</span>
        </button>
        <button
          className={activeView === "search" ? "active" : ""}
          onClick={() => navigate("search")}
        >
          <Icon name="search" size={20} />
          <span>Search</span>
        </button>
        <button
          className={
            activeView === "library" ||
            activeView === "liked" ||
            activeView === "playlists"
              ? "active"
              : ""
          }
          onClick={() => navigate("library")}
        >
          <Icon name="library" size={20} />
          <span>Library</span>
        </button>
      </nav>
    </div>
  );
}
