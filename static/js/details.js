/* ─── details.js – PG Detail Modal + Map + Reviews ─── */

let currentPG = null;
let galleryImages = [];
let galleryIndex = 0;
let detailMap = null;

async function openPGDetail(pgId) {
  const modal = document.getElementById('detail-modal');
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';

  document.getElementById('modal-body').innerHTML = '<div class="spinner"></div>';

  try {
    const res = await fetch(`${API_BASE}/pgs/${pgId}`);
    const pg = await res.json();
    currentPG = pg;
    galleryImages = pg.images || [];
    galleryIndex = 0;
    renderModalContent(pg);
  } catch (e) {
    document.getElementById('modal-body').innerHTML = '<div class="empty-state"><div class="empty-icon">❌</div><div class="empty-title">Failed to load PG</div></div>';
  }
}

function renderModalContent(pg) {
  // Gallery
  const img = document.getElementById('modal-gallery-img');
  img.src = galleryImages[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800';

  const safetyColor = pg.safety_score >= 70 ? '#00E5A0' : pg.safety_score >= 40 ? '#FFB547' : '#FF4D6D';
  const rentMin = pg.rent_triple || pg.rent_double || pg.rent_single || 0;
  const whatsappLink = pg.whatsapp_number
    ? `https://wa.me/${pg.whatsapp_number}?text=${encodeURIComponent(`Hi! I'm interested in ${pg.name}. Please share more details.`)}`
    : '#';

  document.getElementById('modal-body').innerHTML = `
    <!-- Header -->
    <div class="modal-header">
      <div>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:6px;">
          <h2 class="modal-title">${pg.name}</h2>
          ${pg.is_verified ? '<span class="badge badge-verified" style="font-size:13px;">✅ Verified</span>' : ''}
          <span class="badge badge-gender-${pg.gender}">
            ${pg.gender === 'boys' ? '👨 Boys' : pg.gender === 'girls' ? '👩 Girls' : '🧑 Unisex'}
          </span>
        </div>
        <div class="modal-location">📍 ${pg.address}</div>
        ${pg.near_landmark ? `<div class="modal-location" style="margin-top:4px;">🏢 Near: ${pg.near_landmark}</div>` : ''}
        <div style="display:flex;align-items:center;gap:16px;margin-top:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:24px;font-weight:800;color:${safetyColor};">${pg.safety_score}</span>
            <span style="font-size:12px;color:var(--text-muted);">/ 100<br/>Safety Score</span>
          </div>
          <div style="font-size:14px;color:var(--gold);">
            ${'⭐'.repeat(Math.round(pg.avg_rating || 0))} <span style="color:var(--text-muted);">${pg.avg_rating || 0} (${pg.review_count} reviews)</span>
          </div>
          <div style="font-size:13px;color:${pg.available_rooms > 0 ? 'var(--success)' : 'var(--danger)'};">
            ${pg.available_rooms > 0 ? `✅ ${pg.available_rooms} rooms available` : '❌ Fully occupied'}
          </div>
        </div>
      </div>
      <div class="modal-price-block">
        <div class="modal-price">₹${(rentMin).toLocaleString('en-IN')}</div>
        <div class="modal-price-sub">per month onwards</div>
        <div style="margin-top:12px;display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--text-muted);">
          ${pg.rent_single ? `<div>Single: <strong style="color:var(--saffron);">₹${pg.rent_single.toLocaleString('en-IN')}</strong></div>` : ''}
          ${pg.rent_double ? `<div>Double: <strong style="color:var(--saffron);">₹${pg.rent_double.toLocaleString('en-IN')}</strong></div>` : ''}
          ${pg.rent_triple ? `<div>Triple: <strong style="color:var(--saffron);">₹${pg.rent_triple.toLocaleString('en-IN')}</strong></div>` : ''}
        </div>
        <div style="margin-top:12px;">
          <a href="${whatsappLink}" target="_blank" class="btn-primary" style="text-decoration:none;display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:var(--radius-md);font-size:14px;background:rgba(37,211,102,0.15);border:1px solid rgba(37,211,102,0.4);color:#25D366;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp Enquiry
          </a>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="modal-tabs">
      <button class="modal-tab active" onclick="switchModalTab('info', this)">📋 Overview</button>
      <button class="modal-tab" onclick="switchModalTab('amenities', this)">✨ Amenities</button>
      <button class="modal-tab" onclick="switchModalTab('map', this)">🗺️ Map</button>
      <button class="modal-tab" onclick="switchModalTab('reviews', this)">⭐ Reviews</button>
      <button class="modal-tab" onclick="switchModalTab('booking', this)">📅 Book Now</button>
    </div>

    <!-- Tab: Overview -->
    <div class="tab-content active" id="tab-info">
      ${pg.description ? `<p style="color:var(--text-secondary);line-height:1.8;margin-bottom:20px;">${pg.description}</p>` : ''}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;">
        <div class="amenity-item">🏢 ${pg.city}</div>
        <div class="amenity-item">🚻 ${pg.gender === 'boys' ? 'Boys Only' : pg.gender === 'girls' ? 'Girls Only' : 'Unisex'}</div>
        <div class="amenity-item">🛏️ ${pg.room_types.join(', ')} rooms</div>
        <div class="amenity-item">🍽️ Food: ${pg.food_available ? (pg.food_type || 'Yes') : 'Not provided'}</div>
        <div class="amenity-item">🏠 ${pg.total_rooms} total rooms</div>
        <div class="amenity-item">✅ ${pg.available_rooms} available</div>
        <div class="amenity-item">👤 Owner: ${pg.owner_name}</div>
      </div>
    </div>

    <!-- Tab: Amenities -->
    <div class="tab-content" id="tab-amenities">
      <div class="amenities-grid">
        ${pg.amenities.map(a => `<div class="amenity-item">✅ ${a}</div>`).join('')}
        ${!pg.amenities.length ? '<div style="color:var(--text-muted);">No amenities listed.</div>' : ''}
      </div>
    </div>

    <!-- Tab: Map -->
    <div class="tab-content" id="tab-map">
      ${pg.latitude && pg.longitude
        ? `<div id="detail-map"></div>`
        : `<div class="empty-state"><div class="empty-icon">🗺️</div><div class="empty-title">Map not available</div></div>`
      }
    </div>

    <!-- Tab: Reviews -->
    <div class="tab-content" id="tab-reviews">
      ${pg.reviews && pg.reviews.length ? pg.reviews.map(r => {
        const sentEmoji = r.sentiment_score > 0.2 ? '😊' : r.sentiment_score < -0.2 ? '😞' : '😐';
        return `
          <div class="review-card">
            <div class="review-header">
              <div>
                <span class="review-author">${r.user_name}</span>
                <small class="review-date" style="margin-left:8px;">${r.created_at}</small>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="review-sentiment">${sentEmoji}</span>
                <span class="review-stars">${'⭐'.repeat(r.rating)}</span>
              </div>
            </div>
            <p class="review-comment">${r.comment || ''}</p>
          </div>
        `;
      }).join('') : '<div style="color:var(--text-muted);padding:20px 0;">No reviews yet. Be the first!</div>'}

      ${getUser() ? `
        <div class="review-form">
          <h4>✍️ Write a Review</h4>
          <div class="star-picker" id="star-picker">
            ${[1,2,3,4,5].map(n => `<button type="button" class="star-btn" onclick="setStars(${n})" data-val="${n}">☆</button>`).join('')}
          </div>
          <textarea class="form-control" id="review-comment" placeholder="Share your experience…" style="width:100%;margin-bottom:12px;" rows="3"></textarea>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted);margin-bottom:12px;cursor:pointer;">
            <input type="checkbox" id="review-anon"/> Post anonymously
          </label>
          <button class="btn-filter" onclick="submitReview(${pg.id})">Submit Review</button>
        </div>
      ` : ''}
    </div>

    <!-- Tab: Booking -->
    <div class="tab-content" id="tab-booking">
      <div class="booking-section">
        <h4>📅 ${t('booking.title')}</h4>
        <p style="color:var(--text-muted);font-size:13px;margin-bottom:16px;">Select a room type and preferred move-in date.</p>
        <div class="room-type-picker">
          ${pg.rent_single ? `
            <div class="room-type-btn active" onclick="selectRoom(this,'single',${pg.rent_single})">
              <span class="room-price">₹${pg.rent_single.toLocaleString('en-IN')}</span>
              <span class="room-label">Single Room</span>
            </div>` : ''}
          ${pg.rent_double ? `
            <div class="room-type-btn ${!pg.rent_single ? 'active' : ''}" onclick="selectRoom(this,'double',${pg.rent_double})">
              <span class="room-price">₹${pg.rent_double.toLocaleString('en-IN')}</span>
              <span class="room-label">Double Sharing</span>
            </div>` : ''}
          ${pg.rent_triple ? `
            <div class="room-type-btn" onclick="selectRoom(this,'triple',${pg.rent_triple})">
              <span class="room-price">₹${pg.rent_triple.toLocaleString('en-IN')}</span>
              <span class="room-label">Triple Sharing</span>
            </div>` : ''}
        </div>
        <input type="hidden" id="selected-room-type" value="${pg.rent_single ? 'single' : pg.rent_double ? 'double' : 'triple'}"/>
        <div class="form-group" style="margin-bottom:16px;">
          <label class="form-label">Move-in Date</label>
          <input class="form-control" type="date" id="booking-date" min="${new Date().toISOString().split('T')[0]}"/>
        </div>
        <div class="form-group" style="margin-bottom:20px;">
          <label class="form-label">Message to Owner (Optional)</label>
          <textarea class="form-control" id="booking-message" placeholder="Hi, I'm looking for a room from…" rows="3"></textarea>
        </div>
        <button class="btn-filter" onclick="submitBooking(${pg.id})" style="width:100%;padding:14px;font-size:15px;">
          📅 Submit Booking Request
        </button>
      </div>
    </div>
  `;

  // Initialize map if on map tab
}

function switchModalTab(tabId, btnEl) {
  document.querySelectorAll('.modal-tab').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  const content = document.getElementById(`tab-${tabId}`);
  if (content) content.classList.add('active');

  // Init map when tab opens
  if (tabId === 'map' && currentPG && currentPG.latitude) {
    setTimeout(() => initDetailMap(currentPG), 100);
  }
}

function initDetailMap(pg) {
  const mapEl = document.getElementById('detail-map');
  if (!mapEl) return;
  if (detailMap) { detailMap.remove(); detailMap = null; }
  detailMap = L.map('detail-map').setView([pg.latitude, pg.longitude], 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(detailMap);
  const icon = L.divIcon({
    html: `<div style="background:var(--saffron);color:white;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(255,107,53,0.4);">🏠 ${pg.name}</div>`,
    className: '',
    iconAnchor: [0, 0]
  });
  L.marker([pg.latitude, pg.longitude], { icon }).addTo(detailMap)
    .bindPopup(`<b>${pg.name}</b><br/>${pg.address}`).openPopup();
}

function galleryNav(dir) {
  if (!galleryImages.length) return;
  galleryIndex = (galleryIndex + dir + galleryImages.length) % galleryImages.length;
  document.getElementById('modal-gallery-img').src = galleryImages[galleryIndex];
}

function closePGModal(e) {
  if (e && e.target !== document.getElementById('detail-modal')) return;
  closeModal();
}

function closeModal() {
  document.getElementById('detail-modal').style.display = 'none';
  document.body.style.overflow = '';
  if (detailMap) { detailMap.remove(); detailMap = null; }
}

// Star Rating
let selectedStars = 0;
function setStars(n) {
  selectedStars = n;
  document.querySelectorAll('.star-btn').forEach((btn, i) => {
    btn.textContent = i < n ? '⭐' : '☆';
    btn.classList.toggle('active', i < n);
  });
}

// Submit Review
async function submitReview(pgId) {
  if (!selectedStars) return showToast('Please select a star rating.', 'warning');
  const comment = document.getElementById('review-comment').value.trim();
  const isAnon = document.getElementById('review-anon').checked;
  const res = await authFetch(`/pgs/${pgId}/review`, {
    method: 'POST', body: JSON.stringify({ rating: selectedStars, comment, is_anonymous: isAnon })
  });
  if (res && res.ok) {
    showToast('Review submitted! Thank you.', 'success');
    openPGDetail(pgId);
  } else {
    showToast('Failed to submit review.', 'error');
  }
}

// Room Type Selection
function selectRoom(el, type, price) {
  document.querySelectorAll('.room-type-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('selected-room-type').value = type;
}

// Submit Booking
async function submitBooking(pgId) {
  const user = getUser();
  if (!user) return;
  if (user.role !== 'student') return showToast('Only students can book PGs.', 'warning');
  const roomType = document.getElementById('selected-room-type').value;
  const moveIn = document.getElementById('booking-date').value;
  const message = document.getElementById('booking-message').value.trim();
  const res = await authFetch('/bookings', {
    method: 'POST',
    body: JSON.stringify({ pg_id: pgId, room_type: roomType, move_in_date: moveIn, message })
  });
  if (res && res.ok) {
    showToast('🎉 Booking request sent! Owner will contact you soon.', 'success');
    closeModal();
  } else {
    const data = res ? await res.json() : {};
    showToast(data.error || 'Booking failed.', 'error');
  }
}
