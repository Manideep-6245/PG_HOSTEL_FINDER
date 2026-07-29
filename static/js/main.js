/* ─── main.js – SPA Router & Global State ─── */
const API_BASE = 'http://127.0.0.1:5000/api';

// ─── State ───
window.state = {
  user: null,
  token: null,
  view: 'home',
};

// ─── Token Helpers ───
function getToken() { return localStorage.getItem('rph_token'); }
function getUser() {
  const u = localStorage.getItem('rph_user');
  return u ? JSON.parse(u) : null;
}

async function authFetch(url, options = {}) {
  const token = getToken();
  if (!options.headers) options.headers = {};
  options.headers['Content-Type'] = 'application/json';
  if (token) options.headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${url}`, options);
  if (res.status === 401) {
    handleLogout();
    return null;
  }
  return res;
}

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
  const token = getToken();
  const user = getUser();
  if (!token || !user) {
    window.location.href = '/login';
    return;
  }
  window.state.token = token;
  window.state.user = user;

  // Populate sidebar user card
  const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  document.getElementById('user-avatar').textContent = initials;
  document.getElementById('user-name-display').textContent = user.name;
  document.getElementById('user-role-display').textContent = user.role === 'owner' ? 'PG Owner' : 'Student';

  // Show owner nav if owner
  if (user.role === 'owner') {
    document.getElementById('owner-nav-section').style.display = 'block';
    loadPendingCount();
  }

  // Apply saved language
  setLanguage(localStorage.getItem('rph_lang') || 'en');

  // Navigate to home
  navigateTo('home');
});

async function loadPendingCount() {
  try {
    const res = await authFetch('/owner/stats');
    if (!res) return;
    const data = await res.json();
    const badge = document.getElementById('pending-badge');
    if (data.pending_bookings > 0) {
      badge.textContent = data.pending_bookings;
      badge.style.display = 'inline';
    }
  } catch {}
}

// ─── Navigation ───
window.currentView = 'home';

function navigateTo(view) {
  window.currentView = view;
  // Update active nav
  document.querySelectorAll('.nav-item').forEach(i => {
    i.classList.toggle('active', i.dataset.view === view);
  });
  renderView(view);
}

function renderView(view) {
  const titles = {
    home: '🏠 Royal PG Hostel', search: '🔍 Search PGs',
    recommended: '⭐ Recommended', bookings: '📋 My Bookings',
    'owner-dashboard': '📊 Dashboard', 'my-listings': '🏢 My Listings',
    'owner-bookings': '📅 Booking Requests', 'add-listing': '➕ Add Listing'
  };
  document.getElementById('topbar-title').textContent = titles[view] || 'Royal PG';
  document.title = `${titles[view] || 'Royal PG'} | Royal PG Hostel Finder`;

  const container = document.getElementById('view-container');
  switch (view) {
    case 'home':       renderHomeView(container); break;
    case 'search':     renderSearchView(container); break;
    case 'recommended': renderRecommendedView(container); break;
    case 'bookings':   renderStudentBookings(container); break;
    case 'owner-dashboard': renderOwnerDashboard(container); break;
    case 'my-listings': renderMyListings(container); break;
    case 'owner-bookings': renderOwnerBookings(container); break;
    case 'add-listing': renderAddListingForm(container); break;
    default: container.innerHTML = '<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">Page not found</div></div>';
  }
}

// ─── Home View ───
function renderHomeView(container) {
  container.innerHTML = `
    <div class="hero-section">
      <div class="hero-orb hero-orb-1"></div>
      <div class="hero-orb hero-orb-2"></div>
      <div class="hero-badge" data-i18n="hero.badge">${t('hero.badge')}</div>
      <h1 class="hero-title" data-i18n="hero.title">${t('hero.title')}</h1>
      <p class="hero-subtitle" data-i18n="hero.subtitle">${t('hero.subtitle')}</p>
      <div class="search-box">
        <input type="text" id="hero-city" placeholder="${t('search.city')}" value="${getUser()?.city || ''}"/>
        <input type="text" id="hero-landmark" placeholder="${t('search.landmark')}"/>
        <select id="hero-gender">
          <option value="">${t('search.gender')}</option>
          <option value="boys">👨 Boys</option>
          <option value="girls">👩 Girls</option>
          <option value="unisex">🧑 Unisex</option>
        </select>
        <button class="search-btn" onclick="doHeroSearch()"><span>🔍</span> ${t('search.btn')}</button>
      </div>
    </div>
    <div class="section-header">
      <h2 class="section-title">🏙️ Browse by City</h2>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:32px;">
      ${['Bangalore','Pune','Hyderabad','Chennai','Delhi','Mumbai','Noida'].map(city => `
        <button onclick="searchByCity('${city}')" style="background:var(--bg-card);border:1px solid var(--border);color:var(--text-secondary);padding:10px 20px;border-radius:var(--radius-full);font-size:14px;cursor:pointer;transition:all 0.2s;" onmouseover="this.style.borderColor='var(--saffron)';this.style.color='var(--saffron)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--text-secondary)'">
          🏙️ ${city}
        </button>
      `).join('')}
    </div>
    <div class="section-header">
      <h2 class="section-title">✨ Featured Listings</h2>
      <span class="section-count" id="featured-count">Loading...</span>
    </div>
    <div class="pg-grid" id="featured-grid">
      ${[1,2,3].map(() => `<div class="skeleton" style="height:380px;border-radius:var(--radius-lg);"></div>`).join('')}
    </div>
  `;
  loadFeaturedPGs();
}

async function loadFeaturedPGs() {
  try {
    const res = await fetch(`${API_BASE}/pgs?sort_by=safety`);
    const pgs = await res.json();
    const count = document.getElementById('featured-count');
    const grid = document.getElementById('featured-grid');
    if (!pgs.length) {
      grid.innerHTML = '<div class="empty-state"><div class="empty-icon">🏠</div><div class="empty-title">No listings found</div></div>';
      return;
    }
    if (count) count.textContent = `${pgs.length} listings`;
    if (grid) grid.innerHTML = pgs.map(pg => renderPGCard(pg)).join('');
  } catch (e) {
    console.error(e);
  }
}

function doHeroSearch() {
  const city = document.getElementById('hero-city').value.trim();
  const landmark = document.getElementById('hero-landmark').value.trim();
  const gender = document.getElementById('hero-gender').value;
  window._searchParams = { city, landmark, gender };
  navigateTo('search');
}

function searchByCity(city) {
  window._searchParams = { city };
  navigateTo('search');
}

function quickSearch(val) {
  window._searchParams = { city: val };
  if (window.currentView !== 'search') navigateTo('search');
  else if (window._applySearchFilters) window._applySearchFilters();
}

// ─── Toast Notifications ───
function showToast(msg, type = 'info') {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const tc = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span> <span>${msg}</span>`;
  tc.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ─── Logout ───
function handleLogout() {
  localStorage.removeItem('rph_token');
  localStorage.removeItem('rph_user');
  window.location.href = '/login';
}

// ─── Sidebar Mobile Toggle ───
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}
