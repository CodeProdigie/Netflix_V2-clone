/* ============================================
   Netflix Landing Screen - TMDB Integrated
   ============================================ */

// ============================================
// Config & State
// ============================================
const API_KEY = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwNzQzMjU5YzMyMjliNWM1NDU1YWM2NGNmYmY0YzAyMyIsIm5iZiI6MTc1NjUwODIzNC45NDQsInN1YiI6IjY4YjIzMDRhM2M1YzkwMWExZTE1NzZjZSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.CK8c-gE5ZxXDcEA5vU2JyWfXU-8YYPhLvAzROCJ_LKM';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p';

const APP = {
  theme: localStorage.getItem('theme') || 'dark',
  watchlist: JSON.parse(localStorage.getItem('watchlist') || '[]'),
  currentPage: null,
  movies: [],
  continueWatching: JSON.parse(localStorage.getItem('continueWatching') || '[]'),
};

// ============================================
// TMDB API Helpers
// ============================================
async function tmdbFetch(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  params.language = 'en-US';
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
  });
  if (!res.ok) throw new Error(`TMDB API error: ${res.status}`);
  return res.json();
}

async function getTrendingMovies() {
  const data = await tmdbFetch('/trending/movie/week');
  return data.results;
}

async function getTopRatedMovies() {
  const data = await tmdbFetch('/movie/top_rated');
  return data.results;
}

async function getPopularMovies() {
  const data = await tmdbFetch('/movie/popular');
  return data.results;
}

async function getNowPlayingMovies() {
  const data = await tmdbFetch('/movie/now_playing');
  return data.results;
}

async function getMovieDetails(movieId) {
  const data = await tmdbFetch(`/movie/${movieId}`, { append_to_response: 'videos,credits' });
  return data;
}

async function getMovieVideos(movieId) {
  const data = await tmdbFetch(`/movie/${movieId}/videos`);
  return data.results;
}

async function searchMovies(query) {
  const data = await tmdbFetch('/search/movie', { query });
  return data.results;
}

async function getMovieGenres() {
  const data = await tmdbFetch('/genre/movie/list');
  return data.genres;
}

async function getMoviesByGenre(genreId) {
  const data = await tmdbFetch('/discover/movie', {
    with_genres: genreId,
    sort_by: 'popularity.desc',
  });
  return data.results;
}

// ============================================
// Utility Functions
// ============================================
function getPosterUrl(path, size = 'w300') {
  if (!path) return `https://via.placeholder.com/300x450/1a1b21/666?text=No+Image`;
  return `${IMG_BASE}/${size}${path}`;
}

function getBackdropUrl(path) {
  if (!path) return '';
  return `${IMG_BASE}/original${path}`;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success'
    ? '<svg viewBox="0 0 24 24" class="toast-icon" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>'
    : '<svg viewBox="0 0 24 24" class="toast-icon" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
  toast.innerHTML = `${icon}<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function isInWatchlist(movieId) {
  return APP.watchlist.includes(movieId);
}

function addToWatchlist(movieId) {
  if (!isInWatchlist(movieId)) {
    APP.watchlist.push(movieId);
    localStorage.setItem('watchlist', JSON.stringify(APP.watchlist));
    return true;
  }
  return false;
}

function removeFromWatchlist(movieId) {
  APP.watchlist = APP.watchlist.filter(id => id !== movieId);
  localStorage.setItem('watchlist', JSON.stringify(APP.watchlist));
}

function formatRuntime(minutes) {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function formatYear(dateStr) {
  if (!dateStr) return '';
  return dateStr.split('-')[0];
}

function getMatchPercentage(voteAverage) {
  return Math.round(voteAverage * 10);
}

// ============================================
// Theme Management
// ============================================
function initTheme() {
  document.documentElement.setAttribute('data-theme', APP.theme);
  updateThemeIcons();
}

function updateThemeIcons() {
  const isLight = APP.theme === 'light';
  document.querySelectorAll('.moon-icon').forEach(el => el.style.display = isLight ? 'none' : 'block');
  document.querySelectorAll('.sun-icon').forEach(el => el.style.display = isLight ? 'block' : 'none');
}

function toggleTheme() {
  APP.theme = APP.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', APP.theme);
  localStorage.setItem('theme', APP.theme);
  updateThemeIcons();
}

// ============================================
// Loading Screen
// ============================================
function hideLoading() {
  const screen = document.getElementById('loadingScreen');
  if (screen) {
    setTimeout(() => screen.classList.add('hidden'), 400);
    setTimeout(() => screen.remove(), 1000);
  }
}

// ============================================
// Sidebar Toggles (Desktop & Mobile)
// ============================================
function initSidebarToggles() {
  const leftToggle = document.getElementById('leftToggle');
  const rightToggle = document.getElementById('rightToggle');
  const sidebar = document.getElementById('sidebar');
  const friendsSidebar = document.getElementById('friendsSidebar');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const friendsOverlay = document.getElementById('friendsOverlay');
  const layout = document.querySelector('.app-layout');

  // Left sidebar toggle
  if (leftToggle && sidebar) {
    leftToggle.addEventListener('click', () => {
      const isMobile = window.innerWidth <= 768;
      if (isMobile) {
        sidebar.classList.toggle('open');
        if (mobileOverlay) mobileOverlay.classList.toggle('active');
        leftToggle.classList.toggle('active', sidebar.classList.contains('open'));
      } else {
        layout.classList.toggle('sidebar-closed');
        leftToggle.classList.toggle('active', layout.classList.contains('sidebar-closed'));
      }
    });
  }

  // Right sidebar (friends) toggle
  if (rightToggle) {
    rightToggle.addEventListener('click', () => {
      const isMobile = window.innerWidth <= 768;
      if (isMobile) {
        if (friendsSidebar) {
          friendsSidebar.classList.toggle('open');
        }
        if (friendsOverlay) friendsOverlay.classList.toggle('active');
        rightToggle.classList.toggle('active', friendsSidebar?.classList.contains('open'));
      } else {
        if (layout) layout.classList.toggle('friends-closed');
        rightToggle.classList.toggle('active', layout?.classList.contains('friends-closed'));
      }
    });
  }

  // Close overlays on click
  if (mobileOverlay) {
    mobileOverlay.addEventListener('click', () => {
      if (sidebar) sidebar.classList.remove('open');
      mobileOverlay.classList.remove('active');
      if (leftToggle) leftToggle.classList.remove('active');
    });
  }

  if (friendsOverlay) {
    friendsOverlay.addEventListener('click', () => {
      if (friendsSidebar) friendsSidebar.classList.remove('open');
      friendsOverlay.classList.remove('active');
      if (rightToggle) rightToggle.classList.remove('active');
    });
  }
}

// ============================================
// Top Bar Scroll Effect
// ============================================
function initScrollEffects() {
  const topBar = document.getElementById('topBar');
  if (!topBar) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        topBar.classList.toggle('scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  });
}

// ============================================
// Notifications Dropdown
// ============================================
function initNotifications() {
  const btn = document.getElementById('notifBtn');
  const dropdown = document.getElementById('notifDropdown');
  if (!btn || !dropdown) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('active');
  });

  document.addEventListener('click', () => {
    dropdown.classList.remove('active');
  });
}

// ============================================
// Friends Sidebar
// ============================================
function initFriendsSidebar() {
  const list = document.getElementById('friendsList');
  if (!list) return;

  // Generate friends from TMDB trending actors (simulated with picsum)
  const friendNames = ['Alex', 'Sam', 'Jordan', 'Riley', 'Casey', 'Morgan', 'Quinn', 'Avery', 'Taylor', 'Blake'];
  const statuses = ['online', 'watching', 'online', 'offline', 'watching', 'online', 'offline', 'online', 'watching', 'offline'];
  const watchingShows = ['Inception', 'The Witcher', null, null, 'Stranger Things', null, null, null, 'Dune', null];

  friendNames.forEach((name, i) => {
    const item = document.createElement('div');
    item.className = `friend-item ${statuses[i]}`;
    item.title = `${name}${watchingShows[i] ? ' - Watching: ' + watchingShows[i] : ''}`;
    item.innerHTML = `
      <img src="https://picsum.photos/seed/friend${i + 1}/48/48" alt="${name}" class="friend-avatar" loading="lazy">
      <span class="friend-status"></span>
    `;
    item.addEventListener('click', () => {
      if (watchingShows[i]) {
        showToast(`${name} is watching ${watchingShows[i]}`, 'success');
      }
    });
    list.appendChild(item);
  });
}

// ============================================
// Mobile Controls Panel (< 550px)
// ============================================
function initMobileControlsPanel() {
  const moreBtn = document.getElementById('moreBtn');
  const panel = document.getElementById('mobileControlsPanel');
  const overlay = document.getElementById('mobileControlsOverlay');
  const closeBtn = document.getElementById('panelClose');

  if (!moreBtn || !panel) return;

  function openPanel() {
    panel.classList.add('open');
    if (overlay) overlay.classList.add('active');
  }

  function closePanel() {
    panel.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
  }

  moreBtn.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);
  if (overlay) overlay.addEventListener('click', closePanel);

  // Wire up panel action buttons
  const panelTheme = document.getElementById('panelThemeToggle');
  if (panelTheme) {
    panelTheme.addEventListener('click', () => {
      toggleTheme();
      // Update the icon in the panel
      const svg = panelTheme.querySelector('svg');
      if (svg) {
        const isLight = APP.theme === 'light';
        svg.innerHTML = isLight
          ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>'
          : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      }
    });
  }

  const panelRightToggle = document.getElementById('panelRightToggle');
  if (panelRightToggle) {
    panelRightToggle.addEventListener('click', () => {
      const friendsSidebar = document.getElementById('friendsSidebar');
      const friendsOverlay = document.getElementById('friendsOverlay');
      if (friendsSidebar) friendsSidebar.classList.toggle('open');
      if (friendsOverlay) friendsOverlay.classList.toggle('active');
      closePanel();
    });
  }

  const panelNotif = document.getElementById('panelNotifBtn');
  if (panelNotif) {
    panelNotif.addEventListener('click', () => {
      const dropdown = document.getElementById('notifDropdown');
      if (dropdown) dropdown.classList.toggle('active');
      closePanel();
    });
  }

  // Sync panel search with main search input
  const panelSearch = document.getElementById('panelSearchInput');
  const mainSearch = document.getElementById('searchInput');
  if (panelSearch && mainSearch) {
    panelSearch.addEventListener('input', () => {
      mainSearch.value = panelSearch.value;
      mainSearch.dispatchEvent(new Event('input', { bubbles: true }));
    });
    mainSearch.addEventListener('input', () => {
      panelSearch.value = mainSearch.value;
    });
  }
}

// ============================================
// Hero Banner
// ============================================
async function initHeroBanner() {
  const heroBanner = document.getElementById('heroBanner');
  const heroTitle = document.querySelector('.hero-title');
  const heroDesc = document.querySelector('.hero-description');
  const heroMatch = document.querySelector('.hero-match');
  const heroMeta = document.querySelector('.hero-meta');
  const heroThumbs = document.querySelector('.hero-thumbnails');

  if (!heroBanner) return;

  try {
    const trending = await getTrendingMovies();
    const topRated = await getTopRatedMovies();
    const popular = await getPopularMovies();

    // Combine and pick top movies for hero
    const heroMovies = [...trending.slice(0, 3), ...topRated.slice(0, 2)].slice(0, 5);

    // Set initial hero
    if (heroMovies.length > 0) {
      updateHero(heroMovies[0]);
    }

    // Create thumbnails
    if (heroThumbs) {
      heroThumbs.innerHTML = '';
      heroMovies.forEach((movie, i) => {
        const thumb = document.createElement('div');
        thumb.className = `thumb ${i === 0 ? 'active' : ''}`;
        thumb.style.backgroundImage = `url('${getPosterUrl(movie.poster_path, 'w185')}')`;
        thumb.addEventListener('click', () => {
          heroThumbs.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
          thumb.classList.add('active');
          updateHero(movie);
        });
        heroThumbs.appendChild(thumb);
      });
    }
  } catch (err) {
    console.error('Failed to load hero:', err);
  }
}

function updateHero(movie) {
  const heroBanner = document.getElementById('heroBanner');
  const heroTitle = document.querySelector('.hero-title');
  const heroDesc = document.querySelector('.hero-description');
  const heroMatch = document.querySelector('.hero-match');
  const heroMeta = document.querySelector('.hero-meta');

  if (!heroBanner || !movie) return;

  const backdrop = getBackdropUrl(movie.backdrop_path);
  const isLight = APP.theme === 'light';

  heroBanner.style.background = `
    linear-gradient(77deg, ${isLight ? 'rgba(242,243,247,0.88)' : 'rgba(18,19,24,0.9)'} 0%, ${isLight ? 'rgba(242,243,247,0.4)' : 'rgba(18,19,24,0.4)'} 35%, transparent 65%),
    linear-gradient(to top, var(--bg) 0%, ${isLight ? 'rgba(242,243,247,0.5)' : 'rgba(18,19,24,0.5)'} 25%, transparent 55%),
    url('${backdrop || getPosterUrl(movie.poster_path, 'original')}') center/cover no-repeat
  `;

  if (heroTitle) heroTitle.textContent = movie.title;
  if (heroDesc) heroDesc.textContent = movie.overview?.substring(0, 150) + '...';

  const match = getMatchPercentage(movie.vote_average);
  if (heroMatch) heroMatch.textContent = `${match}% Match`;

  if (heroMeta) {
    const year = formatYear(movie.release_date);
    const runtime = movie.runtime ? formatRuntime(movie.runtime) : '';
    heroMeta.innerHTML = `
      <span class="hero-match">${match}% Match</span>
      ${movie.adult ? '<span>18+</span>' : '<span>PG-13</span>'}
      ${year ? `<span>${year}</span>` : ''}
      ${runtime ? `<span>${runtime}</span>` : ''}
    `;
  }

  // Store current hero movie for play/add buttons
  heroBanner.dataset.movieId = movie.id;
  heroBanner.dataset.movieTitle = movie.title;
}

// ============================================
// Hero Buttons
// ============================================
function initHeroButtons() {
  const playBtn = document.getElementById('heroPlayBtn');
  const addBtn = document.getElementById('heroAddBtn');
  const heroBanner = document.getElementById('heroBanner');

  if (playBtn && heroBanner) {
    playBtn.addEventListener('click', async () => {
      const movieId = heroBanner.dataset.movieId;
      if (!movieId) return;
      showToast('Loading trailer...', 'success');
      try {
        const videos = await getMovieVideos(movieId);
        const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') ||
                        videos.find(v => v.site === 'YouTube');
        if (trailer) {
          window.location.href = `player.html?id=${movieId}&video=${trailer.key}&title=${encodeURIComponent(heroBanner.dataset.movieTitle)}`;
        } else {
          showToast('No trailer available', 'error');
        }
      } catch (err) {
        showToast('Failed to load trailer', 'error');
      }
    });
  }

  if (addBtn && heroBanner) {
    addBtn.addEventListener('click', () => {
      const movieId = parseInt(heroBanner.dataset.movieId);
      if (!movieId) return;
      const added = addToWatchlist(movieId);
      if (added) {
        addBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
        showToast('Added to watchlist!', 'success');
      } else {
        removeFromWatchlist(movieId);
        addBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        showToast('Removed from watchlist', 'error');
      }
    });
  }
}

// ============================================
// Parties Section
// ============================================
function initParties() {
  document.querySelectorAll('.party-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.party-card').forEach(c => c.classList.remove('active-party'));
      card.classList.add('active-party');
      const title = card.querySelector('.party-title')?.textContent;
      if (title) showToast(`Joining party: ${title}`, 'success');
    });
  });

  const toggle = document.getElementById('partiesToggle');
  if (toggle) {
    toggle.addEventListener('click', () => toggle.classList.toggle('active'));
  }
}

// ============================================
// Continue Watching
// ============================================
async function renderContinueWatching() {
  const container = document.getElementById('continueRow');
  if (!container) return;

  container.innerHTML = '';

  try {
    // Get popular movies and pick some as "continue watching"
    const movies = await getPopularMovies();
    const items = movies.slice(0, 4).map((m, i) => ({
      movie: m,
      progress: [65, 40, 80, 25][i],
      xp: i === 2 ? '4GXP' : '10XP'
    }));

    items.forEach(({ movie, progress, xp }) => {
      const card = document.createElement('div');
      card.className = 'continue-card';
      card.innerHTML = `
        <div class="continue-thumb">
          <img src="${getPosterUrl(movie.backdrop_path, 'w500') || getPosterUrl(movie.poster_path, 'w500')}" alt="${movie.title}" loading="lazy">
          <span class="xp-badge">${xp}</span>
          <div class="play-overlay">
            <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
        <div class="continue-info">
          <span class="continue-title">${movie.title}</span>
          <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
        </div>
      `;
      card.addEventListener('click', async () => {
        try {
          const videos = await getMovieVideos(movie.id);
          const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') ||
                          videos.find(v => v.site === 'YouTube');
          if (trailer) {
            window.location.href = `player.html?id=${movie.id}&video=${trailer.key}&title=${encodeURIComponent(movie.title)}`;
          } else {
            showToast('No trailer available', 'error');
          }
        } catch (err) {
          showToast('Failed to load trailer', 'error');
        }
      });
      container.appendChild(card);
    });
  } catch (err) {
    console.error('Failed to load continue watching:', err);
    container.innerHTML = '<p style="color:var(--text-muted);padding:20px">Failed to load content</p>';
  }
}

// ============================================
// Movie Grid (Browse Page)
// ============================================
async function renderMovieGrid(genreId = 'all') {
  const grid = document.getElementById('movieGrid');
  if (!grid) return;

  grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">Loading movies...</p>';

  try {
    let movies;
    if (genreId === 'all') {
      movies = await getPopularMovies();
    } else {
      movies = await getMoviesByGenre(genreId);
    }

    grid.innerHTML = '';

    movies.forEach((movie, i) => {
      const card = document.createElement('div');
      card.className = 'movie-card';
      card.style.animationDelay = `${i * 0.05}s`;

      let badgeHtml = '';
      if (movie.release_date) {
        const releaseYear = parseInt(formatYear(movie.release_date));
        const currentYear = new Date().getFullYear();
        if (currentYear - releaseYear <= 1) badgeHtml = '<span class="movie-badge badge-new">New</span>';
      }
      if (movie.vote_average >= 8) badgeHtml = '<span class="movie-badge badge-top">Top</span>';

      const match = getMatchPercentage(movie.vote_average);

      card.innerHTML = `
        ${badgeHtml}
        <div class="movie-poster">
          <img src="${getPosterUrl(movie.poster_path, 'w300')}" alt="${movie.title}" loading="lazy">
          <div class="movie-overlay">
            <span class="movie-overlay-title">${movie.title}</span>
            <span class="movie-overlay-meta">${match}% · ${formatYear(movie.release_date)}</span>
            <div class="movie-overlay-actions">
              <button class="overlay-btn overlay-btn-play" title="Play Trailer">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </button>
              <button class="overlay-btn overlay-btn-add" title="${isInWatchlist(movie.id) ? 'Remove' : 'Add to watchlist'}">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                  ${isInWatchlist(movie.id)
                    ? '<polyline points="20 6 9 17 4 12"/>'
                    : '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'}
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div class="movie-info">
          <span class="movie-title">${movie.title}</span>
          <span class="movie-year">${formatYear(movie.release_date)}</span>
        </div>
      `;

      // Click on poster opens modal
      const poster = card.querySelector('.movie-poster');
      poster.addEventListener('click', (e) => {
        if (e.target.closest('.overlay-btn-play') || e.target.closest('.overlay-btn-add')) return;
        openModal(movie);
      });

      // Play button
      const playBtn = card.querySelector('.overlay-btn-play');
      if (playBtn) {
        playBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          try {
            const videos = await getMovieVideos(movie.id);
            const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') ||
                            videos.find(v => v.site === 'YouTube');
            if (trailer) {
              window.location.href = `player.html?id=${movie.id}&video=${trailer.key}&title=${encodeURIComponent(movie.title)}`;
            } else {
              showToast('No trailer available', 'error');
            }
          } catch (err) {
            showToast('Failed to load trailer', 'error');
          }
        });
      }

      // Add/remove button
      const addBtn = card.querySelector('.overlay-btn-add');
      if (addBtn) {
        addBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const wasInList = isInWatchlist(movie.id);
          if (wasInList) {
            removeFromWatchlist(movie.id);
            showToast(`Removed ${movie.title}`, 'error');
          } else {
            addToWatchlist(movie.id);
            showToast(`Added ${movie.title} to watchlist`, 'success');
          }
          addBtn.innerHTML = isInWatchlist(movie.id)
            ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
            : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        });
      }

      grid.appendChild(card);
    });
  } catch (err) {
    console.error('Failed to load movies:', err);
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">Failed to load movies. Please try again.</p>';
  }
}

// ============================================
// Filter Chips (Browse Page)
// ============================================
async function initFilters() {
  const container = document.getElementById('browseFilters');
  if (!container) return;

  try {
    const genres = await getMovieGenres();

    // "All" chip
    let html = '<button class="filter-chip active" data-filter="all">All</button>';
    genres.slice(0, 8).forEach(g => {
      html += `<button class="filter-chip" data-filter="${g.id}">${g.name}</button>`;
    });
    container.innerHTML = html;

    // Attach events
    container.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        container.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        renderMovieGrid(chip.dataset.filter);
      });
    });
  } catch (err) {
    console.error('Failed to load genres:', err);
  }
}

// ============================================
// Watchlist Page
// ============================================
async function renderWatchlist() {
  const grid = document.getElementById('watchlistGrid');
  const empty = document.getElementById('watchlistEmpty');
  const countEl = document.getElementById('watchlistCount');
  if (!grid) return;

  const items = APP.watchlist;
  if (countEl) countEl.textContent = `(${items.length} item${items.length !== 1 ? 's' : ''})`;

  if (items.length === 0) {
    if (empty) empty.style.display = 'flex';
    grid.style.display = 'none';
    return;
  }

  if (empty) empty.style.display = 'none';
  grid.style.display = 'grid';
  grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">Loading your watchlist...</p>';

  try {
    // Fetch details for each watchlisted movie
    const movieDetails = await Promise.all(
      items.map(id => tmdbFetch(`/movie/${id}`))
    );

    grid.innerHTML = '';

    movieDetails.forEach((movie, i) => {
      const card = document.createElement('div');
      card.className = 'watchlist-card';
      card.style.animationDelay = `${i * 0.06}s`;
      card.innerHTML = `
        <div class="movie-poster">
          <img src="${getPosterUrl(movie.poster_path, 'w300')}" alt="${movie.title}" loading="lazy">
        </div>
        <button class="watchlist-remove" title="Remove from watchlist">&times;</button>
        <div class="movie-info">
          <span class="movie-title">${movie.title}</span>
          <span class="movie-year">${formatYear(movie.release_date)}</span>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.watchlist-remove')) return;
        openModal(movie);
      });

      const removeBtn = card.querySelector('.watchlist-remove');
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeFromWatchlist(movie.id);
        showToast(`Removed ${movie.title}`, 'error');
        renderWatchlist();
      });

      grid.appendChild(card);
    });
  } catch (err) {
    console.error('Failed to load watchlist:', err);
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">Failed to load watchlist</p>';
  }
}

// ============================================
// Friends Page
// ============================================
function renderFriendsPage() {
  const listEl = document.getElementById('friendsPanelList');
  const partyListEl = document.getElementById('partiesPanelList');
  const friendCountEl = document.getElementById('friendCount');
  const partyCountEl = document.getElementById('partyCount');

  const FRIENDS = [
    { name: 'Alex', img: 'https://picsum.photos/seed/friend1/48/48', status: 'online', watching: 'Inception' },
    { name: 'Sam', img: 'https://picsum.photos/seed/friend2/48/48', status: 'watching', watching: 'The Witcher' },
    { name: 'Jordan', img: 'https://picsum.photos/seed/friend3/48/48', status: 'online', watching: null },
    { name: 'Riley', img: 'https://picsum.photos/seed/friend4/48/48', status: 'offline', watching: null },
    { name: 'Casey', img: 'https://picsum.photos/seed/friend5/48/48', status: 'watching', watching: 'Stranger Things' },
    { name: 'Morgan', img: 'https://picsum.photos/seed/friend6/48/48', status: 'online', watching: null },
    { name: 'Quinn', img: 'https://picsum.photos/seed/friend7/48/48', status: 'offline', watching: null },
    { name: 'Avery', img: 'https://picsum.photos/seed/friend8/48/48', status: 'online', watching: null },
  ];

  const PARTIES = [
    { title: 'Horror Night', subtitle: 'Scary movies marathon!', live: true },
    { title: 'Sci-Fi Binge', subtitle: 'Mind-bending classics', live: true },
    { title: 'Comedy Club', subtitle: 'Laugh until it hurts', live: false },
    { title: 'Anime Watch', subtitle: 'Best of anime', live: false },
  ];

  if (friendCountEl) friendCountEl.textContent = FRIENDS.length;
  if (partyCountEl) partyCountEl.textContent = PARTIES.length;

  if (listEl) {
    listEl.innerHTML = '';
    FRIENDS.forEach(friend => {
      const row = document.createElement('div');
      row.className = `friend-row ${friend.status}`;
      row.innerHTML = `
        <img src="${friend.img}" alt="${friend.name}" class="friend-row-avatar">
        <div class="friend-row-info">
          <span class="friend-row-name">${friend.name}</span>
          <span class="friend-row-status ${friend.status}">${friend.watching ? 'Watching ' + friend.watching : friend.status.charAt(0).toUpperCase() + friend.status.slice(1)}</span>
        </div>
        ${friend.status !== 'offline' ? '<button class="friend-row-action">Watch</button>' : '<button class="friend-row-action" style="opacity:0.4;pointer-events:none">Offline</button>'}
      `;
      if (friend.status !== 'offline') {
        row.querySelector('.friend-row-action').addEventListener('click', () => {
          showToast(`${friend.watching ? 'Joining ' + friend.name + ' watching ' + friend.watching : 'Starting a watch party with ' + friend.name}`, 'success');
        });
      }
      listEl.appendChild(row);
    });
  }

  if (partyListEl) {
    partyListEl.innerHTML = '';
    PARTIES.forEach((party, i) => {
      const row = document.createElement('div');
      row.className = `friend-row${party.live ? ' watching' : ''}`;
      row.innerHTML = `
        <div style="display:flex;flex-shrink:0">
          <img src="https://picsum.photos/seed/party${i}a/28/28" alt="" style="width:28px;height:28px;border-radius:50%;border:2px solid var(--bg);margin-left:-6px;object-fit:cover">
          <img src="https://picsum.photos/seed/party${i}b/28/28" alt="" style="width:28px;height:28px;border-radius:50%;border:2px solid var(--bg);margin-left:-6px;object-fit:cover">
          <img src="https://picsum.photos/seed/party${i}c/28/28" alt="" style="width:28px;height:28px;border-radius:50%;border:2px solid var(--bg);margin-left:-6px;object-fit:cover">
        </div>
        <div class="friend-row-info">
          <span class="friend-row-name">${party.title}</span>
          <span class="friend-row-status ${party.live ? 'watching' : ''}">${party.subtitle}${party.live ? ' · Live' : ''}</span>
        </div>
        <button class="friend-row-action">Join</button>
      `;
      row.querySelector('.friend-row-action').addEventListener('click', () => {
        showToast(`Joining party: ${party.title}`, 'success');
      });
      partyListEl.appendChild(row);
    });
  }
}

// ============================================
// Detail Modal
// ============================================
async function openModal(movie) {
  const overlay = document.getElementById('modalOverlay');
  if (!overlay) return;

  // Try to get full details
  let details = movie;
  try {
    details = await getMovieDetails(movie.id);
  } catch (err) {
    console.error('Failed to get movie details:', err);
  }

  document.getElementById('modalImg').src = getPosterUrl(details.backdrop_path || details.poster_path, 'w780');
  document.getElementById('modalTitle').textContent = details.title;
  document.getElementById('modalMatch').textContent = `${getMatchPercentage(details.vote_average)}% Match`;
  document.getElementById('modalYear').textContent = formatYear(details.release_date);
  document.getElementById('modalDuration').textContent = details.runtime ? formatRuntime(details.runtime) : '';
  document.getElementById('modalDesc').textContent = details.overview;

  const genresEl = document.getElementById('modalGenres');
  genresEl.innerHTML = '';
  (details.genres || []).forEach(g => {
    const tag = document.createElement('span');
    tag.className = 'genre-tag';
    tag.textContent = g.name;
    genresEl.appendChild(tag);
  });

  // Update add button
  const addBtn = document.getElementById('modalAddBtn');
  if (addBtn) {
    const inList = isInWatchlist(details.id);
    addBtn.innerHTML = inList
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';

    addBtn.onclick = async () => {
      if (isInWatchlist(details.id)) {
        removeFromWatchlist(details.id);
        showToast('Removed from watchlist', 'error');
        addBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
      } else {
        addToWatchlist(details.id);
        showToast('Added to watchlist!', 'success');
        addBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
      }
    };
  }

  // Play button in modal
  const playBtn = document.querySelector('.modal-actions .btn-watch');
  if (playBtn) {
    playBtn.onclick = async () => {
      try {
        const videos = await getMovieVideos(details.id);
        const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') ||
                        videos.find(v => v.site === 'YouTube');
        if (trailer) {
          closeModal();
          window.location.href = `player.html?id=${details.id}&video=${trailer.key}&title=${encodeURIComponent(details.title)}`;
        } else {
          showToast('No trailer available', 'error');
        }
      } catch (err) {
        showToast('Failed to load trailer', 'error');
      }
    };
  }

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  if (!overlay) return;
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function initModal() {
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalClose');

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// ============================================
// Search
// ============================================
let searchTimeout;
function initSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;

  input.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
      const query = input.value.trim();
      if (!query) {
        if (document.getElementById('movieGrid')) {
          const activeFilter = document.querySelector('.filter-chip.active');
          renderMovieGrid(activeFilter?.dataset.filter || 'all');
        }
        return;
      }

      const grid = document.getElementById('movieGrid');
      if (!grid) return;

      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">Searching...</p>';

      try {
        const results = await searchMovies(query);
        grid.innerHTML = '';

        if (results.length === 0) {
          grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-muted);font-size:0.95rem">No results found for "${query}"</p>`;
          return;
        }

        results.forEach((movie, i) => {
          const card = document.createElement('div');
          card.className = 'movie-card';
          card.style.animationDelay = `${i * 0.05}s`;
          card.innerHTML = `
            <div class="movie-poster">
              <img src="${getPosterUrl(movie.poster_path, 'w300')}" alt="${movie.title}" loading="lazy">
              <div class="movie-overlay">
                <span class="movie-overlay-title">${movie.title}</span>
                <span class="movie-overlay-meta">${getMatchPercentage(movie.vote_average)}% · ${formatYear(movie.release_date)}</span>
              </div>
            </div>
            <div class="movie-info">
              <span class="movie-title">${movie.title}</span>
              <span class="movie-year">${formatYear(movie.release_date)}</span>
            </div>
          `;
          card.addEventListener('click', () => openModal(movie));
          grid.appendChild(card);
        });
      } catch (err) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">Search failed</p>';
      }
    }, 400);
  });
}

// ============================================
// Keyboard Shortcuts
// ============================================
function initKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'T' || e.key === 't')) {
      e.preventDefault();
      toggleTheme();
    }
  });
}

// ============================================
// Video Player Page
// ============================================
async function initPlayerPage() {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('id');
  const videoKey = params.get('video');
  const title = params.get('title') || 'Now Playing';

  if (!movieId || !videoKey) {
    document.body.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;color:#fff;font-size:1.2rem">No video to play. <a href="index.html" style="color:var(--primary);margin-left:8px">Go back</a></div>';
    return;
  }

  // Set title
  const titleBar = document.getElementById('playerTitleBar');
  if (titleBar) titleBar.textContent = title;

  const infoTitle = document.getElementById('playerInfoTitle');
  if (infoTitle) infoTitle.textContent = title;

  // Embed YouTube trailer
  const videoEl = document.getElementById('videoPlayer');
  const playerContainer = document.getElementById('playerContainer');

  // Replace video element with YouTube iframe
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube.com/embed/${videoKey}?autoplay=1&modestbranding=1&rel=0&showinfo=0`;
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen = true;
  iframe.style.cssText = 'width:100%;height:100%;border:none;max-height:calc(100vh - 56px);background:#000';
  iframe.id = 'youtubePlayer';

  // Remove video element and loading spinner, add iframe
  if (videoEl) videoEl.remove();
  const loading = document.getElementById('videoLoading');
  if (loading) loading.remove();
  const centerPlay = document.getElementById('centerPlay');
  if (centerPlay) centerPlay.remove();
  const controls = document.getElementById('videoControls');
  if (controls) controls.remove();

  playerContainer.appendChild(iframe);

  // Fetch movie details for info section
  try {
    const details = await getMovieDetails(movieId);
    const match = getMatchPercentage(details.vote_average);

    if (infoTitle) infoTitle.textContent = details.title;

    const matchEl = document.getElementById('playerInfoMatch');
    if (matchEl) matchEl.textContent = `${match}% Match`;

    const yearEl = document.getElementById('playerInfoYear');
    if (yearEl) yearEl.textContent = formatYear(details.release_date);

    const durEl = document.getElementById('playerInfoDuration');
    if (durEl) durEl.textContent = details.runtime ? formatRuntime(details.runtime) : '';

    const descEl = document.getElementById('playerInfoDesc');
    if (descEl) descEl.textContent = details.overview;
  } catch (err) {
    console.error('Failed to load movie details:', err);
  }

  // Back button
  const backBtn = document.getElementById('playerBack');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      window.history.back();
    });
  }
}

// ============================================
// Page Initialization
// ============================================
function getCurrentPage() {
  const path = window.location.pathname;
  if (path.includes('browse')) return 'browse';
  if (path.includes('watchlist')) return 'watchlist';
  if (path.includes('friends')) return 'friends';
  if (path.includes('player')) return 'player';
  return 'home';
}

async function init() {
  APP.currentPage = getCurrentPage();

  // Hide loading screen
  hideLoading();

  // Theme
  initTheme();

  // Theme toggle button
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // Sidebar toggles
  initSidebarToggles();

  // Mobile controls panel (< 550px)
  initMobileControlsPanel();

  // Scroll effects
  initScrollEffects();

  // Notifications
  initNotifications();

  // Friends sidebar
  initFriendsSidebar();

  // Modal
  initModal();

  // Search
  initSearch();

  // Keyboard
  initKeyboard();

  // Page-specific init
  switch (APP.currentPage) {
    case 'home':
      await initHeroBanner();
      initHeroButtons();
      initParties();
      await renderContinueWatching();
      break;

    case 'browse':
      await initFilters();
      await renderMovieGrid('all');
      break;

    case 'watchlist':
      await renderWatchlist();
      break;

    case 'friends':
      renderFriendsPage();
      break;

    case 'player':
      await initPlayerPage();
      break;
  }
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
