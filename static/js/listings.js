/* ─── listings.js – PG Card Rendering ─── */

function getBestRent(pg) {
  return pg.rent_single || pg.rent_double || pg.rent_triple || 0;
}

function renderPGCard(pg) {
  const imgSrc = (pg.images && pg.images[0]) || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800';
  const rent = getBestRent(pg);
  const rentLabel = pg.rent_single ? '/single' : pg.rent_double ? '/double' : '/triple';
  const stars = '⭐'.repeat(Math.round(pg.avg_rating || 0)) || '☆☆☆☆☆';
  const safetyColor = pg.safety_score >= 70 ? 'var(--success)' : pg.safety_score >= 40 ? 'var(--warning)' : 'var(--danger)';
  const genderClass = `badge-gender-${pg.gender.toLowerCase()}`;
  const genderLabel = pg.gender === 'boys' ? '👨 Boys' : pg.gender === 'girls' ? '👩 Girls' : '🧑 Unisex';
  const amenitiesShow = pg.amenities.slice(0, 4);
  const whatsappLink = pg.whatsapp_number
    ? `https://wa.me/${pg.whatsapp_number}?text=${encodeURIComponent(`Hi! I'm interested in ${pg.name}. Please share more details.`)}`
    : '#';

  return `
    <div class="pg-card" onclick="openPGDetail(${pg.id})">
      <div class="pg-card-image">
        <img src="${imgSrc}" alt="${pg.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'"/>
        <div class="pg-card-badges">
          <span class="badge ${genderClass}">${genderLabel}</span>
          ${pg.is_verified ? '<span class="badge badge-verified">✅ Verified</span>' : ''}
          ${pg.food_available ? '<span class="badge badge-food">🍽️ Food</span>' : ''}
        </div>
        <div class="safety-badge">
          <div class="safety-score" style="color:${safetyColor}">${pg.safety_score || 0}</div>
          <div class="safety-label">Safety</div>
        </div>
      </div>

      <div class="pg-card-body">
        <div class="pg-name" title="${pg.name}">${pg.name}</div>
        <div class="pg-location">📍 ${pg.locality || pg.city}, ${pg.city}</div>
        ${pg.near_landmark ? `<div class="pg-landmark">🏢 Near: ${pg.near_landmark.split(',')[0]}</div>` : ''}
        <div class="pg-card-meta">
          <div class="pg-rent">₹${rent.toLocaleString('en-IN')}<span>${rentLabel}/mo</span></div>
          <div class="pg-rating">${stars} <span style="color:var(--text-muted);font-weight:400;">(${pg.review_count})</span></div>
        </div>
        <div class="pg-amenities-mini">
          ${amenitiesShow.map(a => `<span class="amenity-tag">${a}</span>`).join('')}
          ${pg.amenities.length > 4 ? `<span class="amenity-tag">+${pg.amenities.length - 4} more</span>` : ''}
        </div>
        <div class="pg-card-actions">
          <button class="btn-primary" onclick="event.stopPropagation();openPGDetail(${pg.id})">
            🔍 ${t('card.enquire')}
          </button>
          <a href="${whatsappLink}" target="_blank" class="btn-whatsapp" onclick="event.stopPropagation()" title="WhatsApp Enquiry">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </a>
        </div>
      </div>
    </div>
  `;
}

// Student Bookings View
async function renderStudentBookings(container) {
  container.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">📋 My Bookings</h2>
    </div>
    <div class="form-section" id="bookings-table-wrap">
      <div class="spinner"></div>
    </div>
  `;
  try {
    const res = await authFetch('/bookings');
    if (!res) return;
    const bookings = await res.json();
    const wrap = document.getElementById('bookings-table-wrap');
    if (!bookings.length) {
      wrap.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No bookings yet</div><div class="empty-subtitle">Browse PGs and submit a booking request.</div></div>`;
      return;
    }
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr>
          <th>PG Name</th><th>City</th><th>Room Type</th><th>Move-in Date</th><th>Status</th><th>Actions</th>
        </tr></thead>
        <tbody>
          ${bookings.map(b => `
            <tr>
              <td>${b.pg_name}</td>
              <td>${b.pg_city}</td>
              <td style="text-transform:capitalize">${b.room_type}</td>
              <td>${b.move_in_date || '—'}</td>
              <td><span class="status-badge status-${b.status}">${t('status.' + b.status) || b.status}</span></td>
              <td>
                ${b.status === 'pending' || b.status === 'confirmed' ? `
                  <button onclick="cancelBooking(${b.id})" style="background:var(--danger-bg);color:var(--danger);border:1px solid rgba(255,77,109,0.3);padding:5px 12px;border-radius:var(--radius-sm);font-size:12px;cursor:pointer;">Cancel</button>
                ` : '—'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (e) { console.error(e); }
}

async function cancelBooking(id) {
  if (!confirm('Cancel this booking?')) return;
  const res = await authFetch(`/bookings/${id}/status`, {
    method: 'PUT', body: JSON.stringify({ status: 'cancelled' })
  });
  if (res && res.ok) {
    showToast('Booking cancelled.', 'info');
    renderStudentBookings(document.getElementById('view-container'));
  }
}
