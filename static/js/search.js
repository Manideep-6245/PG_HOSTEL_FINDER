/* ─── search.js – Advanced Search & Filter ─── */

function renderSearchView(container) {
  const p = window._searchParams || {};

  container.innerHTML = `
    <!-- Filter Panel -->
    <div class="filter-panel">
      <div style="font-size:16px;font-weight:700;color:var(--text-primary);margin-bottom:16px;" data-i18n="filter.title">${t('filter.title')}</div>
      <div class="filter-row">
        <div class="filter-group" style="min-width:200px;">
          <label class="filter-label" data-i18n="search.city">${t('search.city')}</label>
          <input class="filter-input" id="f-city" type="text" placeholder="Bangalore, Pune…" value="${p.city || ''}"/>
        </div>
        <div class="filter-group" style="min-width:200px;">
          <label class="filter-label" data-i18n="search.landmark">${t('search.landmark')}</label>
          <input class="filter-input" id="f-landmark" type="text" placeholder="IIT, Infosys, Tech Park…" value="${p.landmark || ''}"/>
        </div>
        <div class="filter-group">
          <label class="filter-label" data-i18n="search.gender">${t('search.gender')}</label>
          <select class="filter-input" id="f-gender">
            <option value="" ${!p.gender ? 'selected' : ''}>All</option>
            <option value="boys" ${p.gender === 'boys' ? 'selected' : ''}>👨 Boys</option>
            <option value="girls" ${p.gender === 'girls' ? 'selected' : ''}>👩 Girls</option>
            <option value="unisex" ${p.gender === 'unisex' ? 'selected' : ''}>🧑 Unisex</option>
          </select>
        </div>
        <div class="filter-group">
          <label class="filter-label" data-i18n="filter.roomType">${t('filter.roomType')}</label>
          <select class="filter-input" id="f-room">
            <option value="">All Types</option>
            <option value="single">Single</option>
            <option value="double">Double Sharing</option>
            <option value="triple">Triple Sharing</option>
          </select>
        </div>
        <div class="filter-group">
          <label class="filter-label" data-i18n="filter.minRent">${t('filter.minRent')}</label>
          <input class="filter-input" id="f-min" type="number" placeholder="₹ 3,000" min="0"/>
        </div>
        <div class="filter-group">
          <label class="filter-label" data-i18n="filter.maxRent">${t('filter.maxRent')}</label>
          <input class="filter-input" id="f-max" type="number" placeholder="₹ 25,000" max="100000"/>
        </div>
        <div class="filter-group">
          <label class="filter-label" data-i18n="filter.food">${t('filter.food')}</label>
          <select class="filter-input" id="f-food">
            <option value="">Any</option>
            <option value="true">With Food</option>
            <option value="false">Without Food</option>
          </select>
        </div>
      </div>

      <!-- Amenity Pills -->
      <div id="amenity-pills" class="amenity-pills">
        ${['Wi-Fi','AC','CCTV','24/7 Security','Power Backup','Washing Machine','Food Included','Gym','Study Room','Parking'].map(a => `
          <div class="amenity-pill" onclick="toggleAmenity(this,'${a}')" data-amenity="${a}">${a}</div>
        `).join('')}
      </div>

      <div class="filter-actions">
        <button class="btn-filter" onclick="applyFilters()" data-i18n="filter.apply">${t('filter.apply')}</button>
        <button class="btn-clear" onclick="clearFilters()" data-i18n="filter.clear">${t('filter.clear')}</button>
      </div>
    </div>

    <!-- Results Header -->
    <div class="section-header">
      <h2 class="section-title">🏠 Search Results <span class="section-count" id="result-count"></span></h2>
      <select class="sort-select" id="f-sort" onchange="applyFilters()">
        <option value="safety">Safety Score ↓</option>
        <option value="price_asc">Price ↑</option>
        <option value="price_desc">Price ↓</option>
        <option value="rating">Rating ↓</option>
      </select>
    </div>
    <div class="pg-grid" id="search-results">
      <div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  // Assign global apply fn so quickSearch can call it
  window._applySearchFilters = applyFilters;
  applyFilters();
}

function toggleAmenity(el, name) {
  el.classList.toggle('selected');
}

function getSelectedAmenities() {
  return Array.from(document.querySelectorAll('.amenity-pill.selected')).map(el => el.dataset.amenity);
}

async function applyFilters() {
  const city = (document.getElementById('f-city') || {}).value || '';
  const landmark = (document.getElementById('f-landmark') || {}).value || '';
  const gender = (document.getElementById('f-gender') || {}).value || '';
  const room = (document.getElementById('f-room') || {}).value || '';
  const min = (document.getElementById('f-min') || {}).value || '';
  const max = (document.getElementById('f-max') || {}).value || '';
  const food = (document.getElementById('f-food') || {}).value || '';
  const sort = (document.getElementById('f-sort') || {}).value || 'safety';
  const amenities = getSelectedAmenities().join(',');

  const params = new URLSearchParams();
  if (city) params.set('city', city);
  if (landmark) params.set('landmark', landmark);
  if (gender) params.set('gender', gender);
  if (room) params.set('room_type', room);
  if (min) params.set('min_rent', min);
  if (max) params.set('max_rent', max);
  if (food) params.set('food', food);
  if (amenities) params.set('amenities', amenities);
  params.set('sort_by', sort);

  const grid = document.getElementById('search-results');
  const countEl = document.getElementById('result-count');
  if (grid) grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;"><div class="spinner"></div></div>`;

  try {
    const res = await fetch(`${API_BASE}/pgs?${params.toString()}`);
    const pgs = await res.json();
    if (countEl) countEl.textContent = `(${pgs.length} found)`;
    if (!pgs.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-icon">🔍</div>
          <div class="empty-title">No PGs found</div>
          <div class="empty-subtitle">Try changing your search filters</div>
        </div>`;
      return;
    }
    if (grid) grid.innerHTML = pgs.map(pg => renderPGCard(pg)).join('');
  } catch (e) {
    if (grid) grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-icon">⚠️</div><div class="empty-title">Error loading results</div></div>`;
  }
}

function clearFilters() {
  ['f-city','f-landmark','f-gender','f-room','f-min','f-max','f-food'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.querySelectorAll('.amenity-pill.selected').forEach(p => p.classList.remove('selected'));
  window._searchParams = {};
  applyFilters();
}

async function renderRecommendedView(container) {
  container.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">⭐ Recommended For You</h2>
      <span class="section-count" id="rec-count"></span>
    </div>
    <div class="pg-grid" id="rec-grid">
      ${[1,2,3].map(() => `<div class="skeleton" style="height:380px;border-radius:var(--radius-lg);"></div>`).join('')}
    </div>
  `;
  try {
    const res = await authFetch('/pgs/recommend');
    if (!res) return;
    const pgs = await res.json();
    const count = document.getElementById('rec-count');
    const grid = document.getElementById('rec-grid');
    if (count) count.textContent = `${pgs.length} for you`;
    if (!pgs.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-icon">😔</div><div class="empty-title">No recommendations yet</div><div class="empty-subtitle">Update your profile with city and budget for personalized results.</div></div>`;
      return;
    }
    if (grid) grid.innerHTML = pgs.map(pg => renderPGCard(pg)).join('');
  } catch (e) { console.error(e); }
}
