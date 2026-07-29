/* ─── owner.js – Owner Dashboard ─── */

// ─── Owner Dashboard ───
async function renderOwnerDashboard(container) {
  container.innerHTML = `
    <div class="section-header"><h2 class="section-title">📊 Owner Dashboard</h2></div>
    <div class="stats-grid" id="stats-grid">
      ${[1,2,3,4].map(() => `<div class="skeleton" style="height:120px;border-radius:var(--radius-lg);"></div>`).join('')}
    </div>
    <div class="section-header"><h2 class="section-title">📅 Recent Booking Requests</h2></div>
    <div class="form-section" id="dash-bookings"><div class="spinner"></div></div>
  `;
  try {
    const [statsRes, bookingsRes] = await Promise.all([
      authFetch('/owner/stats'),
      authFetch('/owner/bookings')
    ]);
    if (!statsRes) return;
    const stats = await statsRes.json();
    const bookings = bookingsRes ? await bookingsRes.json() : [];

    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card orange">
        <div class="stat-icon">🏢</div>
        <div class="stat-value">${stats.total_listings}</div>
        <div class="stat-label">Total Listings</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-icon">✅</div>
        <div class="stat-value">${stats.active_listings}</div>
        <div class="stat-label">Active Listings</div>
      </div>
      <div class="stat-card green">
        <div class="stat-icon">📅</div>
        <div class="stat-value">${stats.total_bookings}</div>
        <div class="stat-label">Total Bookings</div>
      </div>
      <div class="stat-card gold">
        <div class="stat-icon">⏳</div>
        <div class="stat-value">${stats.pending_bookings}</div>
        <div class="stat-label">Pending Requests</div>
      </div>
    `;

    const dashBookings = document.getElementById('dash-bookings');
    if (!bookings.length) {
      dashBookings.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-title">No bookings yet</div></div>';
      return;
    }
    dashBookings.innerHTML = renderBookingsTable(bookings.slice(0, 5));
  } catch (e) { console.error(e); }
}

// ─── My Listings ───
async function renderMyListings(container) {
  container.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">🏢 My Listings</h2>
      <button class="btn-filter" onclick="navigateTo('add-listing')">➕ Add New Listing</button>
    </div>
    <div class="pg-grid" id="my-listings-grid">
      <div class="spinner" style="grid-column:1/-1;"></div>
    </div>
  `;
  try {
    const res = await authFetch('/owner/listings');
    if (!res) return;
    const pgs = await res.json();
    const grid = document.getElementById('my-listings-grid');
    if (!pgs.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-icon">🏠</div><div class="empty-title">No listings yet</div><div class="empty-subtitle"><button class="btn-filter" onclick="navigateTo('add-listing')">Create your first listing</button></div></div>`;
      return;
    }
    grid.innerHTML = pgs.map(pg => `
      <div class="pg-card" style="cursor:default;">
        <div class="pg-card-image" style="cursor:pointer" onclick="openPGDetail(${pg.id})">
          <img src="${pg.images[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'}" alt="${pg.name}" loading="lazy"/>
          <div class="pg-card-badges">
            <span class="badge badge-gender-${pg.gender}">${pg.gender}</span>
            ${pg.is_active ? '<span class="badge badge-verified">🟢 Active</span>' : '<span class="badge" style="background:rgba(255,77,109,0.8);color:white;">🔴 Inactive</span>'}
          </div>
          <div class="safety-badge"><div class="safety-score">${pg.safety_score}</div><div class="safety-label">Safety</div></div>
        </div>
        <div class="pg-card-body">
          <div class="pg-name">${pg.name}</div>
          <div class="pg-location">📍 ${pg.locality || pg.city}, ${pg.city}</div>
          <div class="pg-card-meta" style="margin-bottom:12px;">
            <div>🛏️ ${pg.available_rooms}/${pg.total_rooms} rooms</div>
            <div class="pg-rent">₹${(pg.rent_single || pg.rent_double || 0).toLocaleString('en-IN')}<span>/mo</span></div>
          </div>
          <div class="pg-card-actions">
            <button class="btn-primary" onclick="editListing(${pg.id})">✏️ Edit</button>
            <button onclick="toggleListingStatus(${pg.id}, ${!pg.is_active})" style="flex:1;background:var(--bg-input);border:1px solid var(--border);color:var(--text-secondary);padding:10px;border-radius:var(--radius-md);font-size:13px;cursor:pointer;">
              ${pg.is_active ? '🔴 Deactivate' : '🟢 Activate'}
            </button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (e) { console.error(e); }
}

// ─── Owner Bookings ───
async function renderOwnerBookings(container) {
  container.innerHTML = `
    <div class="section-header"><h2 class="section-title">📅 Booking Requests</h2></div>
    <div class="form-section" id="owner-bookings-wrap"><div class="spinner"></div></div>
  `;
  try {
    const res = await authFetch('/owner/bookings');
    if (!res) return;
    const bookings = await res.json();
    const wrap = document.getElementById('owner-bookings-wrap');
    if (!bookings.length) {
      wrap.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-title">No booking requests</div></div>';
      return;
    }
    wrap.innerHTML = renderBookingsTable(bookings, true);
  } catch (e) { console.error(e); }
}

function renderBookingsTable(bookings, showActions = false) {
  return `
    <div style="overflow-x:auto;">
      <table class="data-table">
        <thead><tr>
          <th>Student</th><th>PG Name</th><th>Room Type</th><th>Move-in</th><th>Status</th><th>Message</th>
          ${showActions ? '<th>Actions</th>' : ''}
        </tr></thead>
        <tbody>
          ${bookings.map(b => `
            <tr>
              <td>${b.student_name}</td>
              <td>${b.pg_name}</td>
              <td style="text-transform:capitalize">${b.room_type}</td>
              <td>${b.move_in_date || '—'}</td>
              <td><span class="status-badge status-${b.status}">${b.status}</span></td>
              <td style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${b.message || '—'}</td>
              ${showActions ? `
                <td style="display:flex;gap:6px;">
                  ${b.status === 'pending' ? `
                    <button onclick="updateBooking(${b.id},'confirmed')" style="background:var(--success-bg);color:var(--success);border:1px solid rgba(0,229,160,0.3);padding:5px 10px;border-radius:var(--radius-sm);font-size:11px;cursor:pointer;">✅ Confirm</button>
                    <button onclick="updateBooking(${b.id},'rejected')" style="background:var(--danger-bg);color:var(--danger);border:1px solid rgba(255,77,109,0.3);padding:5px 10px;border-radius:var(--radius-sm);font-size:11px;cursor:pointer;">❌ Reject</button>
                  ` : '—'}
                </td>
              ` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

async function updateBooking(id, status) {
  const res = await authFetch(`/bookings/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
  if (res && res.ok) {
    showToast(`Booking ${status}.`, 'success');
    renderOwnerBookings(document.getElementById('view-container'));
    loadPendingCount();
  }
}

async function toggleListingStatus(pgId, activate) {
  const res = await authFetch(`/owner/listings/${pgId}`, { method: 'PUT', body: JSON.stringify({ is_active: activate }) });
  if (res && res.ok) { showToast(activate ? 'Listing activated.' : 'Listing deactivated.', 'success'); renderMyListings(document.getElementById('view-container')); }
}

// ─── Add / Edit Listing Form ───
window._editingPgId = null;

async function editListing(pgId) {
  window._editingPgId = pgId;
  navigateTo('add-listing');
}

async function renderAddListingForm(container) {
  let pg = null;
  if (window._editingPgId) {
    try {
      const res = await fetch(`${API_BASE}/pgs/${window._editingPgId}`);
      pg = await res.json();
    } catch {}
  }

  const AMENITIES_LIST = ['Wi-Fi','AC','CCTV','24/7 Security','Power Backup','Washing Machine','Food Included','Water Purifier','Parking','Gym','Fire Safety','Female Warden','Housekeeping','Study Room','Common TV','Lift'];
  const selAmens = pg ? pg.amenities : [];

  container.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">${pg ? '✏️ Edit Listing' : '➕ Add New Listing'}</h2>
      <button class="btn-clear" onclick="window._editingPgId=null;navigateTo('my-listings')">← Back</button>
    </div>

    <form onsubmit="saveListing(event)" id="listing-form">
      <div class="form-section">
        <h3>📋 Basic Information</h3>
        <div class="form-grid">
          <div class="form-group full"><label class="form-label">PG Name *</label><input class="form-control" id="l-name" placeholder="e.g. Royal Boys PG – Koramangala" value="${pg ? pg.name : ''}" required/></div>
          <div class="form-group"><label class="form-label">City *</label><input class="form-control" id="l-city" placeholder="Bangalore" value="${pg ? pg.city : ''}" required/></div>
          <div class="form-group"><label class="form-label">Locality</label><input class="form-control" id="l-locality" placeholder="Koramangala" value="${pg ? pg.locality || '' : ''}"/></div>
          <div class="form-group full"><label class="form-label">Full Address *</label><input class="form-control" id="l-address" placeholder="5th Block, Koramangala, Bangalore – 560095" value="${pg ? pg.address : ''}" required/></div>
          <div class="form-group full"><label class="form-label">Near Landmark (College/IT Park)</label><input class="form-control" id="l-landmark" placeholder="Infosys, IIT Bombay, Wipro…" value="${pg ? pg.near_landmark || '' : ''}"/></div>
          <div class="form-group full"><label class="form-label">Description</label><textarea class="form-control" id="l-desc" placeholder="Describe your PG…" rows="3">${pg ? pg.description || '' : ''}</textarea></div>
        </div>
      </div>

      <div class="form-section">
        <h3>💰 Pricing & Rooms</h3>
        <div class="form-grid cols3">
          <div class="form-group"><label class="form-label">Single Room ₹/mo</label><input class="form-control" id="l-r1" type="number" placeholder="12000" value="${pg ? pg.rent_single || '' : ''}"/></div>
          <div class="form-group"><label class="form-label">Double Sharing ₹/mo</label><input class="form-control" id="l-r2" type="number" placeholder="8000" value="${pg ? pg.rent_double || '' : ''}"/></div>
          <div class="form-group"><label class="form-label">Triple Sharing ₹/mo</label><input class="form-control" id="l-r3" type="number" placeholder="5500" value="${pg ? pg.rent_triple || '' : ''}"/></div>
          <div class="form-group"><label class="form-label">Total Rooms</label><input class="form-control" id="l-total" type="number" placeholder="15" value="${pg ? pg.total_rooms : 10}"/></div>
          <div class="form-group"><label class="form-label">Available Rooms</label><input class="form-control" id="l-avail" type="number" placeholder="5" value="${pg ? pg.available_rooms : 5}"/></div>
          <div class="form-group"><label class="form-label">Gender *</label>
            <select class="form-control" id="l-gender" required>
              <option value="boys" ${pg && pg.gender === 'boys' ? 'selected' : ''}>👨 Boys</option>
              <option value="girls" ${pg && pg.gender === 'girls' ? 'selected' : ''}>👩 Girls</option>
              <option value="unisex" ${!pg || pg.gender === 'unisex' ? 'selected' : ''}>🧑 Unisex</option>
            </select>
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Food Available</label>
            <select class="form-control" id="l-food">
              <option value="no" ${pg && !pg.food_available ? 'selected' : ''}>No Food</option>
              <option value="yes" ${pg && pg.food_available ? 'selected' : ''}>Yes, Food Included</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Food Type</label>
            <select class="form-control" id="l-foodtype">
              <option value="veg" ${pg && pg.food_type === 'veg' ? 'selected' : ''}>🥗 Veg</option>
              <option value="non-veg" ${pg && pg.food_type === 'non-veg' ? 'selected' : ''}>🍗 Non-Veg</option>
              <option value="both" ${!pg || pg.food_type === 'both' ? 'selected' : ''}>Both</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">WhatsApp Number</label><input class="form-control" id="l-wa" placeholder="919876543210" value="${pg ? pg.whatsapp_number || '' : ''}"/></div>
          <div class="form-group"><label class="form-label">Image URLs (| separated)</label><input class="form-control" id="l-images" placeholder="https://…|https://…" value="${pg ? pg.images.join('|') : ''}"/></div>
        </div>
      </div>

      <div class="form-section">
        <h3>✨ Amenities</h3>
        <div class="amenity-pills" id="listing-amenity-pills">
          ${AMENITIES_LIST.map(a => `
            <div class="amenity-pill ${selAmens.includes(a) ? 'selected' : ''}" onclick="this.classList.toggle('selected')" data-amenity="${a}">${a}</div>
          `).join('')}
        </div>
      </div>

      <div class="form-section">
        <h3>📍 Location Coordinates (Optional)</h3>
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Latitude</label><input class="form-control" id="l-lat" type="number" step="0.0001" placeholder="12.9352" value="${pg ? pg.latitude || '' : ''}"/></div>
          <div class="form-group"><label class="form-label">Longitude</label><input class="form-control" id="l-lng" type="number" step="0.0001" placeholder="77.6245" value="${pg ? pg.longitude || '' : ''}"/></div>
        </div>
      </div>

      <div style="display:flex;gap:12px;justify-content:flex-end;">
        <button type="button" class="btn-clear" onclick="window._editingPgId=null;navigateTo('my-listings')">Cancel</button>
        <button type="submit" class="btn-filter" style="padding:12px 32px;font-size:15px;">${pg ? '💾 Save Changes' : '🚀 Publish Listing'}</button>
      </div>
    </form>
  `;
}

async function saveListing(e) {
  e.preventDefault();
  const amenities = Array.from(document.querySelectorAll('#listing-amenity-pills .amenity-pill.selected')).map(p => p.dataset.amenity);
  const roomTypes = [];
  if (document.getElementById('l-r1').value) roomTypes.push('single');
  if (document.getElementById('l-r2').value) roomTypes.push('double');
  if (document.getElementById('l-r3').value) roomTypes.push('triple');

  const body = {
    name: document.getElementById('l-name').value,
    city: document.getElementById('l-city').value,
    locality: document.getElementById('l-locality').value,
    address: document.getElementById('l-address').value,
    near_landmark: document.getElementById('l-landmark').value,
    description: document.getElementById('l-desc').value,
    rent_single: parseInt(document.getElementById('l-r1').value) || null,
    rent_double: parseInt(document.getElementById('l-r2').value) || null,
    rent_triple: parseInt(document.getElementById('l-r3').value) || null,
    total_rooms: parseInt(document.getElementById('l-total').value) || 10,
    available_rooms: parseInt(document.getElementById('l-avail').value) || 5,
    gender: document.getElementById('l-gender').value,
    food_available: document.getElementById('l-food').value === 'yes',
    food_type: document.getElementById('l-foodtype').value,
    whatsapp_number: document.getElementById('l-wa').value,
    images: document.getElementById('l-images').value,
    latitude: parseFloat(document.getElementById('l-lat').value) || null,
    longitude: parseFloat(document.getElementById('l-lng').value) || null,
    room_types: roomTypes.join(','),
    amenities
  };

  const pgId = window._editingPgId;
  const url = pgId ? `/owner/listings/${pgId}` : '/owner/listings';
  const method = pgId ? 'PUT' : 'POST';

  try {
    const res = await authFetch(url, { method, body: JSON.stringify(body) });
    if (res && res.ok) {
      showToast(pgId ? '✅ Listing updated!' : '🎉 Listing published!', 'success');
      window._editingPgId = null;
      navigateTo('my-listings');
    } else {
      const data = res ? await res.json() : {};
      showToast(data.error || 'Failed to save listing.', 'error');
    }
  } catch (err) {
    showToast('Network error.', 'error');
  }
}
