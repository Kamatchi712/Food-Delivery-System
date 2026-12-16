
// ── API BASE ────────────────────────────────────────────────────
const API = 'http://localhost:3000/api';

async function apiFetch(path, opts = {}) {
  try {
    const res = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json' },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Server error');
    return data;
  } catch (e) {
    throw e;
  }
}

// ── SESSION HELPERS ─────────────────────────────────────────────
function saveSession(data) { sessionStorage.setItem('qb_user', JSON.stringify(data)); }
function getSession()      { return JSON.parse(sessionStorage.getItem('qb_user') || 'null'); }
function clearSession()    { sessionStorage.removeItem('qb_user'); }

function requireAuth(allowedRole) {
  const s = getSession();
  if (!s) { location.href = '../index.html'; return null; }
  if (allowedRole && s.role !== allowedRole) { location.href = '../index.html'; return null; }
  return s;
}

// ── TOAST ────────────────────────────────────────────────────────
function toast(msg, type = '') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => t.className = 'toast', 2800);
}

// ── BADGE HELPER ─────────────────────────────────────────────────
function badge(status) {
  const cls = status.replace(/ /g, '-');
  return `<span class="badge badge-${cls}">${status}</span>`;
}

// ── STATUS DROPDOWN ──────────────────────────────────────────────
function statusSelect(orderId, current) {
  const opts = ['Preparing','On the way','Delivered','Cancelled']
    .map(s => `<option value="${s}" ${s===current?'selected':''}>${s}</option>`)
    .join('');
  return `<select class="sel" onchange="updateStatus(${orderId},this.value)">${opts}</select>`;
}

async function updateStatus(orderId, status) {
  try {
    await apiFetch(`/orders/${orderId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    toast('Status updated ✓', 'ok');
  } catch(e) { toast(e.message, 'err'); }
}