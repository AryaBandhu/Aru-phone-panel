'use strict';
/* Aru Phone Panel — front-end. No frameworks: small helpers, hand-drawn SVG charts. */

// ============ icons ============
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  box: '<path d="m21 7.5-9-4.5-9 4.5v9l9 4.5 9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 7.9 7.5 9 4.3-1.1 7.5-4.4 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
  gear: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/><path d="M19.4 13.5c.1-.5.1-1 .1-1.5s0-1-.1-1.5l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5c-1 .3-1.8.8-2.6 1.5l-2.4-1-2 3.4 2 1.6c-.1.5-.1 1-.1 1.5s0 1 .1 1.5l-2 1.6 2 3.4 2.4-1c.8.7 1.6 1.2 2.6 1.5l.4 2.5h4l.4-2.5c1-.3 1.8-.8 2.6-1.5l2.4 1 2-3.4z"/>',
  dots: '<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  log: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h4.5"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  ext: '<path d="M14 4h6v6M20 4l-8.5 8.5M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
  memory: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 11v2M11 11v2M15 11v2M7 7V5M12 7V5M17 7V5M7 17v2M12 17v2M17 17v2"/>',
  disk: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01M17 7h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  logout: '<path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15M10 16l-4-4 4-4M6 12h10"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  pulse: '<path d="M3 12h3.5l2-4 3.5 9 2.5-6 1.5 3H21"/>',
  folder: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4.3l2 2.2h8.7A1.5 1.5 0 0 1 21 9.7v8.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',
  file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.4 3.6 5.2"/>',
  battery: '<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M21.5 10.5v3M6 10v4M9.5 10v4"/>',
  thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15 6.5 12.5C8 8 11.5 4 20 4c0 8.5-4 12-8.5 13.5z"/><circle cx="15" cy="9" r="1.5"/>',
  braces: '<path d="M8 4H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"/>',
  store: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M4 9.5c0 1.4 1.2 2.5 2.7 2.5s2.6-1.1 2.6-2.5c0 1.4 1.2 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1.2 2.5 2.6 2.5S20 10.9 20 9.5M10 20v-5h4v5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  smartphone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  zap: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  sparkle: '<path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1 0 8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  git: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 8.5v7M18 11.5c0 3-3 4-9.5 5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  wp: '<circle cx="12" cy="12" r="9"/><path d="m5 8 4 11 3-8 3 8 4-11M4 8h4M16 8h4"/>',
};
const icon = (n, cls = '') => `<i data-icon="${n}"${cls ? ` class="${cls}"` : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg></i>`;
const hydrate = (root = document) => root.querySelectorAll('i[data-icon]:empty').forEach((el) => { el.outerHTML = icon(el.dataset.icon); });

// Project credits (shown in Settings → About)
const CREDITS = {
  author: 'Arya Bandhu',
  links: [
    { label: 'GitHub', icon: 'git', url: 'https://github.com/AryaBandhu/Aru-phone-panel' },
    { label: 'YouTube · Aru Code', icon: 'play', url: 'https://www.youtube.com/@Aru_code' },
    { label: 'Instagram', icon: 'user', url: 'https://www.instagram.com/aru_code/' },
    { label: 'LinkedIn', icon: 'user', url: '__LINKEDIN_URL__' },
  ],
};
// ?shot=1 → no entrance animations (used to take README screenshots)
const SHOT = new URLSearchParams(location.search).has('shot');
// ============ helpers ============
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bytes = (n, d = 1) => { if (!n || n < 1) return '0 B'; const u = ['B', 'KB', 'MB', 'GB', 'TB']; const i = Math.min(4, Math.floor(Math.log(n) / Math.log(1024))); return `${(n / 1024 ** i).toFixed(i ? d : 0)} ${u[i]}`; };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const dur = (ms) => { if (!ms) return '—'; const s = ms / 1000; if (s < 60) return `${Math.floor(s)}s`; if (s < 3600) return `${Math.floor(s / 60)}m`; if (s < 86400) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`; return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`; };
const ago = (t) => { const s = (Date.now() - t) / 1000; if (s < 45) return 'just now'; if (s < 3600) return `${Math.round(s / 60)} min ago`; if (s < 86400) return `${Math.round(s / 3600)} h ago`; return `${Math.round(s / 86400)} d ago`; };
const hhmm = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const meterCls = (p) => (p >= 90 ? 'bad' : p >= 75 ? 'warn' : '');
const statusBadge = (s) => (s === 'online' ? '<span class="badge ok">Running</span>' : s === 'stopped' ? '<span class="badge">Stopped</span>' : s === 'errored' ? '<span class="badge bad">Errored</span>' : `<span class="badge warn">${esc(s)}</span>`);
const initials = (n) => String(n || 'A').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

async function api(path, opts = {}) {
  let res;
  try {
    res = await fetch(path, { method: opts.method || 'GET', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'phone-panel' }, body: opts.body ? JSON.stringify(opts.body) : undefined, credentials: 'same-origin' });
  } catch {
    throw new Error('Cannot reach the panel. Check Tailscale is connected and run "panel" in Termux.');
  }
  if (res.status === 429) { const d = await res.json().catch(() => ({})); throw new Error(d.error || 'Too many attempts. Wait a minute.'); }
  if (res.status === 401 && path !== '/api/login') { showLogin(); throw new Error('Login required'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const err = new Error(data.error || `Request failed (${res.status})`); err.data = data; throw err; }
  return data;
}
function toast(msg, err = false) {
  const t = document.createElement('div');
  t.className = `toast${err ? ' err' : ''}`;
  t.innerHTML = `${icon(err ? 'alert' : 'check')}<span>${esc(msg)}</span>`;
  $('#toasts').append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 3400);
}
async function busy(btn, fn) {
  if (!btn) return fn();
  btn.disabled = true; const old = btn.innerHTML;
  btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" style="animation:spin .8s linear infinite"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="40 100" stroke-linecap="round"/></svg>${btn.classList.contains('icon') ? '' : ' Working…'}`;
  try { return await fn(); } catch (e) { toast(e.message, true); } finally { btn.disabled = false; btn.innerHTML = old; }
}
const style = document.createElement('style'); style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}'; document.head.append(style);
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  toast('Copied to clipboard');
  if (btn) { const o = btn.innerHTML; btn.innerHTML = icon('check'); setTimeout(() => { btn.innerHTML = o; }, 1200); }
}

// count-up numbers
function countUp(root) {
  $$('[data-count]', root).forEach((el) => {
    const to = Number(el.dataset.count); const fmt = el.dataset.fmt;
    const f = (v) => (fmt === 'bytes' ? bytes(v) : fmt === 'pct' ? `${Math.round(v)}%` : Math.round(v).toLocaleString());
    if (root.classList && root.classList.contains('settled')) { el.textContent = f(to); return; }
    const t0 = performance.now(); const D = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / D); const e = 1 - (1 - k) ** 3; el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

// ============ overlay: dialogs, drawer, confirm, menus ============
const overlay = $('#overlay');
function openOverlay(html, cls = '') {
  overlay.className = `overlay ${cls}`;
  overlay.innerHTML = html; hydrate(overlay);
  return overlay.firstElementChild;
}
function closeOverlay() { overlay.className = 'overlay hidden'; overlay.innerHTML = ''; }
overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeOverlay(); });
overlay.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeOverlay(); });
function dialog({ title, body, foot = '', wide = false }) {
  return openOverlay(`<div class="dialog${wide ? ' wide' : ''}" role="dialog" aria-modal="true"><div class="dialog-head"><h2>${title}</h2><button class="btn icon ghost x" data-close aria-label="Close">${icon('x')}</button></div><div class="dialog-body">${body}</div>${foot ? `<div class="dialog-foot">${foot}</div>` : ''}</div>`);
}
function drawer({ title, sub = '', body, actions = '' }) {
  const d = openOverlay(`<div class="drawer" role="dialog" aria-modal="true"><div class="drawer-head"><div style="min-width:0"><h2 style="margin:0;font-size:18px">${title}</h2>${sub ? `<div class="small muted">${sub}</div>` : ''}</div><div class="row" style="margin-left:auto">${actions}<button class="btn icon ghost" data-close aria-label="Close">${icon('x')}</button></div></div><div class="drawer-body">${body}</div></div>`, 'drawer-wrap');
  return d;
}
function confirmBox({ title, text, ok = 'Confirm', danger = false, typeToConfirm = '' }) {
  return new Promise((resolve) => {
    const d = dialog({
      title,
      body: `<p style="margin:0 0 ${typeToConfirm ? 14 : 0}px;color:var(--text-2)">${text}</p>${typeToConfirm ? `<label class="field">Type <code>${esc(typeToConfirm)}</code> to confirm<input id="cfmIn" autocomplete="off"></label>` : ''}`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'danger-solid' : 'primary'}" id="cfmOk" ${typeToConfirm ? 'disabled' : ''}>${ok}</button>`,
    });
    const okBtn = $('#cfmOk', d);
    if (typeToConfirm) $('#cfmIn', d).addEventListener('input', (e) => { okBtn.disabled = e.target.value !== typeToConfirm; });
    okBtn.onclick = () => { closeOverlay(); resolve(true); };
    const obs = new MutationObserver(() => { if (overlay.classList.contains('hidden')) { obs.disconnect(); resolve(false); } });
    obs.observe(overlay, { attributes: true });
  });
}
function popMenu(anchor, items) {
  $$('.menu').forEach((m) => m.remove());
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = items.map((it) => (it === '-' ? '<hr>' : it.href ? `<a href="${it.href}" target="_blank" rel="noopener">${icon(it.icon)}${it.label}</a>` : `<button data-k="${it.label}">${icon(it.icon)}${it.label}</button>`)).join('');
  document.body.append(m);
  const r = anchor.getBoundingClientRect();
  const top = r.top - m.offsetHeight - 8 > 0 && r.top > window.innerHeight / 2 ? r.top - m.offsetHeight - 6 : r.bottom + 6;
  m.style.top = `${top}px`; m.style.left = `${Math.min(r.left, window.innerWidth - m.offsetWidth - 10)}px`;
  m.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const it = items.find((x) => x.label === b.dataset.k); m.remove(); it && it.run && it.run(); });
  setTimeout(() => document.addEventListener('click', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', off); } }), 0);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { $$('.menu').forEach((m) => m.remove()); closeOverlay(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
});

// ============ charts (SVG, drawn after insertion so we know the width) ============
const chartSpecs = new Map(); let chartSeq = 0;
function chart(spec) { const id = `c${++chartSeq}`; chartSpecs.set(id, spec); return `<div class="chart" data-chart="${id}" style="height:${spec.height || 200}px"></div>`; }
function drawCharts(root, animate) {
  $$('[data-chart]', root).forEach((el) => { const s = chartSpecs.get(el.dataset.chart); if (s) (DRAW[s.type] || (() => {}))(el, s, animate); });
}
let resizeT; window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => drawCharts(document, false), 150); });
function niceMax(v) { if (v <= 0) return 1; const p = 10 ** Math.floor(Math.log10(v)); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
function smoothPath(pts) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : '';
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const t = 0.18;
    const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
const colorOf = (c) => (c && c.startsWith('--') ? cssVar(c) : c);
const DRAW = {
  area(el, s, animate) {
    const W = el.clientWidth, H = s.height || 200;
    const P = { l: s.axis === false ? 0 : 42, r: 6, t: 10, b: s.axis === false ? 0 : 24 };
    const n = s.times.length; if (!n) { el.innerHTML = '<div class="empty small" style="padding:30px">Collecting data… check back in a minute.</div>'; return; }
    const all = s.series.flatMap((x) => x.values);
    const max = s.max || niceMax(Math.max(...all) * 1.1 || 1);
    const X = (i) => P.l + (n === 1 ? (W - P.l - P.r) / 2 : (i / (n - 1)) * (W - P.l - P.r));
    const Y = (v) => P.t + (1 - Math.min(v, max) / max) * (H - P.t - P.b);
    let g = '';
    if (s.axis !== false) {
      for (let k = 0; k <= 4; k++) { const v = (max / 4) * k; const y = Y(v); g += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}"/><text class="axis" x="${P.l - 8}" y="${y + 4}" text-anchor="end">${s.fmt ? s.fmt(v) : Math.round(v)}</text>`; }
      const ticks = Math.min(6, n); for (let k = 0; k < ticks; k++) { const i = Math.round((k / (ticks - 1 || 1)) * (n - 1)); g += `<text class="axis" x="${X(i)}" y="${H - 6}" text-anchor="${k === 0 ? 'start' : k === ticks - 1 ? 'end' : 'middle'}">${(s.xfmt || hhmm)(s.times[i])}</text>`; }
    }
    let defs = '', paths = '', dots = '';
    s.series.forEach((ser, si) => {
      const col = colorOf(ser.color); const gid = `${el.dataset.chart}g${si}`;
      const pts = ser.values.map((v, i) => [X(i), Y(v)]);
      const line = smoothPath(pts);
      defs += `<linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${ser.fill ?? 0.22}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
      if (ser.fill !== 0) paths += `<path class="${animate ? 'fade-area' : ''}" d="${line} L${X(n - 1)},${H - P.b} L${X(0)},${H - P.b} Z" fill="url(#${gid})"/>`;
      paths += `<path class="${animate ? 'draw' : ''} ln" d="${line}" fill="none" stroke="${col}" stroke-width="${ser.width || 2}" stroke-linecap="round" ${ser.dash ? 'stroke-dasharray="4 4"' : ''}/>`;
      dots += `<circle class="hover-dot" r="4" fill="${col}" stroke="var(--surface)" stroke-width="2" cx="-10" cy="-10"/>`;
    });
    el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${g}${paths}<line class="hover-line" y1="${P.t}" y2="${H - P.b}" x1="-10" x2="-10"/>${dots}<rect x="${P.l}" y="0" width="${W - P.l - P.r}" height="${H}" fill="transparent"/></svg><div class="tip"></div>`;
    if (animate) $$('.draw', el).forEach((p) => { if (!p.getAttribute('stroke-dasharray')) p.style.setProperty('--len', Math.ceil(p.getTotalLength())); else p.classList.remove('draw'); });
    if (s.tooltip === false) return;
    const svg = $('svg', el), tip = $('.tip', el), hl = $('.hover-line', el), hd = $$('.hover-dot', el);
    svg.addEventListener('mousemove', (e) => {
      const r = svg.getBoundingClientRect(); const x = e.clientX - r.left;
      const i = Math.max(0, Math.min(n - 1, Math.round(((x - P.l) / (W - P.l - P.r)) * (n - 1))));
      hl.setAttribute('x1', X(i)); hl.setAttribute('x2', X(i));
      s.series.forEach((ser, si) => { hd[si].setAttribute('cx', X(i)); hd[si].setAttribute('cy', Y(ser.values[i])); });
      tip.innerHTML = `<div class="tiny" style="opacity:.7;margin-bottom:2px">${(s.tipx || ((t) => new Date(t).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })))(s.times[i])}</div>${s.series.map((ser) => `<div><span class="k" style="background:${colorOf(ser.color)}"></span>${esc(ser.label)} <b>${(ser.tipFmt || s.fmt || ((v) => v))(ser.values[i])}</b></div>`).join('')}`;
      tip.style.left = `${Math.min(Math.max(X(i), 70), W - 70)}px`; tip.style.top = `${Math.min(...s.series.map((ser) => Y(ser.values[i])))}px`;
      tip.classList.add('show');
    });
    svg.addEventListener('mouseleave', () => tip.classList.remove('show'));
  },
  bars(el, s, animate) {
    const W = el.clientWidth, H = s.height || 160; const P = { l: s.axis === false ? 0 : 34, r: 4, t: 8, b: 22 };
    const n = s.values.length; const keys = s.stack || null;
    const totals = s.values.map((v) => (keys ? keys.reduce((a, k) => a + v[k.key], 0) : v));
    const max = niceMax(Math.max(...totals, 1));
    const bw = (W - P.l - P.r) / n; const gap = Math.max(2, bw * 0.28);
    const Y = (v) => (v / max) * (H - P.t - P.b);
    let g = '';
    if (s.axis !== false) for (let k = 0; k <= 2; k++) { const v = (max / 2) * k; const y = H - P.b - Y(v); g += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}"/><text class="axis" x="${P.l - 6}" y="${y + 4}" text-anchor="end">${Math.round(v)}</text>`; }
    let bars = '';
    s.values.forEach((v, i) => {
      const w = Math.max(1, Math.min(bw - gap, 40)); const x = P.l + i * bw + (bw - w) / 2;
      if (keys) {
        let base = H - P.b;
        keys.forEach((k) => { const h = Y(v[k.key]); if (h > 0) { bars += `<rect class="bar" style="--i:${i}" x="${x}" y="${base - h}" width="${w}" height="${h}" rx="${Math.min(4, w / 2)}" fill="${colorOf(k.color)}"/>`; base -= h; } });
      } else {
        const h = Math.max(v > 0 ? 2 : 0, Y(v));
        bars += `<rect class="bar" style="--i:${i}" x="${x}" y="${H - P.b - h}" width="${w}" height="${h}" rx="${Math.min(4, w / 2)}" fill="${colorOf(s.color || '--accent')}"/>`;
      }
      if (s.labels && (n <= 12 || i % Math.ceil(n / 8) === 0)) g += `<text class="axis" x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${esc(s.labels[i])}</text>`;
    });
    el.innerHTML = `<svg width="${W}" height="${H}" class="bars ${animate ? 'bars-anim' : ''}">${g}${bars}<rect x="${P.l}" y="0" width="${W - P.l - P.r}" height="${H}" fill="transparent" class="hit"/></svg><div class="tip"></div>`;
    const svg = $('svg', el), tip = $('.tip', el);
    svg.addEventListener('mousemove', (e) => {
      const r = svg.getBoundingClientRect(); const i = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left - P.l) / bw)));
      const v = s.values[i];
      tip.innerHTML = `<div class="tiny" style="opacity:.7">${esc(s.tips ? s.tips[i] : s.labels[i])}</div>${keys ? keys.map((k) => `<div><span class="k" style="background:${colorOf(k.color)}"></span>${k.label} <b>${v[k.key]}</b></div>`).join('') : `<b>${(s.fmt || ((x) => x))(v)}</b> ${s.unit || ''}`}`;
      tip.style.left = `${Math.min(Math.max(P.l + i * bw + bw / 2, 60), W - 60)}px`; tip.style.top = `${H - P.b - Y(totals[i])}px`; tip.classList.add('show');
      $$('.bar', svg).forEach((b) => { b.style.opacity = b.style.getPropertyValue('--i') == i ? 1 : 0.45; });
    });
    svg.addEventListener('mouseleave', () => { tip.classList.remove('show'); $$('.bar', svg).forEach((b) => { b.style.opacity = ''; }); });
  },
  ring(el, s, animate) {
    const size = s.size || 150, sw = s.stroke || 12, r = (size - sw) / 2, C = 2 * Math.PI * r;
    let off = 0; const segs = s.segments || [{ value: s.value, color: s.color || '--accent' }];
    const total = s.total || 100;
    const arcs = segs.map((sg) => { const len = (sg.value / total) * C; const a = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${colorOf(sg.color)}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${Math.max(0, len - (segs.length > 1 ? 3 : 0))} ${C}" stroke-dashoffset="${-off}" class="${animate ? 'sweep' : ''}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`; off += len; return a; }).join('');
    el.style.height = `${size}px`;
    el.innerHTML = `<div class="ring" style="width:${size}px;height:${size}px;margin:0 auto"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="${sw}"/>${arcs}</svg><div class="center">${s.center || ''}</div></div>`;
  },
};

// ============ theme & profile ============
let ME = null;
function effectiveTheme() { const t = document.documentElement.dataset.theme; return t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
function applyAppearance(p) {
  const root = document.documentElement;
  if (SHOT) { const q = new URLSearchParams(location.search); p = { ...p, theme: q.get('theme') || p.theme, accent: q.get('accent') || p.accent }; }
  if (p.theme === 'light' || p.theme === 'dark') root.dataset.theme = p.theme; else delete root.dataset.theme;
  root.dataset.accent = p.accent || 'teal'; root.dataset.density = p.density || 'comfortable';
  try { localStorage.setItem('pp-theme', p.theme); localStorage.setItem('pp-accent', root.dataset.accent); localStorage.setItem('pp-density', root.dataset.density); } catch { /* private mode */ }
  $('#themeBtn').innerHTML = icon(effectiveTheme() === 'dark' ? 'sun' : 'moon');
  setTimeout(() => drawCharts(document, false), 30); // charts read CSS colours
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => ME && applyAppearance(ME.profile));
async function saveProfile(patch) {
  ME.profile = { ...ME.profile, ...patch }; applyAppearance(ME.profile); paintMe();
  try { ME.profile = await api('/api/profile', { method: 'PUT', body: patch }); } catch (e) { toast(e.message, true); }
}
$('#themeBtn').addEventListener('click', () => saveProfile({ theme: effectiveTheme() === 'dark' ? 'light' : 'dark' }));
function paintMe() {
  $('#meName').textContent = ME.profile.displayName; $('#meUser').textContent = ME.user;
  $('#meAvatar').textContent = initials(ME.profile.displayName); $('#hostLabel').textContent = ME.host;
}
$('#meBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  popMenu($('#meBtn'), [
    { icon: 'user', label: 'Profile', run: () => go('settings', 'profile') },
    { icon: 'palette', label: 'Appearance', run: () => go('settings', 'appearance') },
    { icon: effectiveTheme() === 'dark' ? 'sun' : 'moon', label: effectiveTheme() === 'dark' ? 'Light mode' : 'Dark mode', run: () => $('#themeBtn').click() },
    { icon: 'search', label: 'Command menu  (Ctrl K)', run: openPalette },
    { icon: 'sparkle', label: 'Take the tour', run: () => { go('overview'); setTimeout(() => startTour(0), 400); } },
    '-',
    { icon: 'logout', label: 'Sign out', run: logout },
  ]);
});

// ============ auth ============
function showLogin() { $('#app').classList.add('hidden'); $('#login').classList.remove('hidden'); clearInterval(timer); setTimeout(() => $('#loginForm [name=username]').focus(), 50); }
async function logout() { await api('/api/logout', { method: 'POST' }).catch(() => {}); showLogin(); }
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target; const btn = $('button[type=submit]', f);
  const codeWrap = $('#codeWrap');
  await busy(btn, async () => {
    try {
      const body = { username: f.username.value.trim(), password: f.password.value };
      if (!codeWrap.classList.contains('hidden')) body.code = f.code.value.trim();
      await api('/api/login', { method: 'POST', body });
      f.password.value = ''; f.code.value = ''; codeWrap.classList.add('hidden'); $('#loginError').textContent = ''; start();
    } catch (err) {
      if (err.data && err.data.need2fa) {
        codeWrap.classList.remove('hidden'); $('#loginError').textContent = '';
        $('#loginTitle').textContent = 'Two-step verification'; $('#loginSub').textContent = 'Open your authenticator app and enter the 6-digit code.';
        setTimeout(() => f.code.focus(), 30); return;
      }
      $('#loginError').textContent = err.message;
      f.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 });
    }
  });
});

// ============ router ============
const PAGES = {};
let timer = null, current = null;
function go(page, arg) {
  if (!PAGES[page]) page = 'overview';
  if (PAGE_ROLE[page] && !canDo(PAGE_ROLE[page])) { toast(`Your role (${ME.role}) can't open ${PAGES[page].title}`, true); page = 'overview'; arg = undefined; }
  const hash = arg ? `#${page}/${arg}` : `#${page}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
  $$('#sidebar nav a').forEach((a) => a.classList.toggle('active', a.dataset.page === page));
  $('#sidebar').classList.remove('open');
  clearInterval(timer); current = { page, arg };
  const p = PAGES[page];
  $('#pageTitle').textContent = p.title; $('#pageSub').textContent = p.sub || '';
  $('#pageActions').innerHTML = p.actions ? p.actions() : ''; hydrate($('#pageActions'));
  p.bindActions && p.bindActions();
  const content = $('#content');
  content.classList.remove('settled');
  content.innerHTML = p.skeleton ? p.skeleton() : skeleton();
  const render = async (first) => {
    try {
      chartSpecs.clear();
      const html = await p.render(arg);
      if (current.page !== page) return;
      const y = window.scrollY;
      content.innerHTML = html; hydrate(content);
      if (!first || SHOT) content.classList.add('settled');
      drawCharts(content, first && !SHOT); countUp(content);
      p.bind && p.bind(arg);
      if (!first) window.scrollTo(0, y);
      else setTimeout(() => content.classList.add('settled'), 1600);
    } catch (e) { if (e.message !== 'Login required') content.innerHTML = `<div class="card empty rise">${'<div class="ico">' + icon('alert') + '</div>'}<h3>Could not load this page</h3><p>${esc(e.message)}</p><button class="btn" onclick="go('${page}')">${icon('refresh')}Try again</button></div>`; }
  };
  render(true);
  if (p.refresh) timer = setInterval(() => { if (!document.hidden && overlay.classList.contains('hidden')) render(false); }, p.refresh);
}
window.go = go;
const skeleton = () => `<div class="grid g-4 mt">${'<div class="skel" style="height:118px"></div>'.repeat(4)}</div><div class="grid g-main mt"><div class="skel" style="height:320px"></div><div class="skel" style="height:320px"></div></div>`;
$$('#sidebar nav a').forEach((a) => a.addEventListener('click', () => go(a.dataset.page)));
$('#menuBtn').addEventListener('click', (e) => { e.stopPropagation(); $('#sidebar').classList.toggle('open'); });
document.addEventListener('click', (e) => { const sb = $('#sidebar'); if (sb.classList.contains('open') && !sb.contains(e.target)) sb.classList.remove('open'); });
window.addEventListener('hashchange', () => { const [pg, arg] = location.hash.slice(1).split('/'); if (!current || pg !== current.page || arg !== current.arg) go(pg, arg); });
window.addEventListener('scroll', () => $('#topbar').classList.toggle('scrolled', window.scrollY > 4), { passive: true });

// ============ shared bits ============
const kpi = ({ i, icon: ic, label, value, count, fmt, small = '', foot = '', spark = '' }) => `
  <div class="card kpi rise" style="--i:${i}">
    <div class="label">${icon(ic)}${label}</div>
    <div class="value">${count !== undefined ? `<span data-count="${count}" data-fmt="${fmt || ''}">0</span>` : value}${small ? ` <small>${small}</small>` : ''}</div>
    <div class="foot">${foot}</div>
    ${spark ? `<div class="spark">${spark}</div>` : ''}
  </div>`;
const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const TYPE_LABEL = { static: 'Static / React', php: 'PHP', node: 'Node.js' };
const APP_COLORS = { n8n: '#ea4b71', phpmyadmin: '#e8892c', filebrowser: '#3a7bd5', 'code-server': '#1f6fb2' };
const sparkSpec = (values, color = '--accent') => chart({ type: 'area', height: 48, axis: false, tooltip: false, times: values.map((_, i) => i), series: [{ values, color, width: 1.6, fill: 0.18 }] });
let metricsRange = '1h';

// ============ Overview ============
PAGES.overview = {
  title: 'Overview', refresh: 15000,
  async render() {
    const [o, m] = await Promise.all([api('/api/overview'), api(`/api/metrics?range=${metricsRange}`)]);
    $('#cnt-sites').textContent = o.sites.total || '';
    const mem = o.memory; const ramP = pct(mem.used, mem.total);
    const d = o.disks[0] || { used: 0, total: 1, free: 0 }; const diskP = pct(d.used, d.total);
    const running = o.services.filter((s) => s.status === 'online');
    const ramSeries = m.map((p) => pct(p.ram, p.ramT));
    const tr = o.traffic; const trVals = tr.buckets.map((b) => b.n);
    const firstRam = ramSeries[0] ?? ramP; const delta = ramP - firstRam;
    const svcMem = running.reduce((a, s) => a + s.memory, 0);
    const codes = [['2xx', '--ok'], ['3xx', '--accent'], ['4xx', '--warn'], ['5xx', '--bad']];
    const act = await api('/api/security').then((x) => x.activity.slice(0, 6)).catch(() => []);
    return `
    <div class="hello rise"><div><h2>${greeting()}, ${esc(ME.profile.displayName.split(' ')[0])}</h2><p>${new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })} · ${running.length} of ${o.services.length} services running · up ${dur(o.uptime * 1000)}</p></div>
      <div class="row wrap"><button class="btn" onclick="newDatabase()">${icon('db')}New database</button><button class="btn primary" onclick="newSite()">${icon('plus')}New website</button></div></div>

    <div class="grid g-4">
      ${kpi({ i: 0, icon: 'memory', label: 'Memory', count: ramP, fmt: 'pct', foot: `${bytes(mem.used)} of ${bytes(mem.total)} <span class="delta ${delta > 2 ? 'up' : delta < -2 ? 'down' : 'flat'}">${delta > 0 ? '+' : ''}${delta}% ${metricsRange}</span>`, spark: ramSeries.length > 2 ? sparkSpec(ramSeries.slice(-40)) : '' })}
      ${kpi({ i: 1, icon: 'disk', label: 'Storage', count: diskP, fmt: 'pct', foot: `${bytes(d.free)} free of ${bytes(d.total)}` })}
      ${kpi({ i: 2, icon: 'globe', label: 'Websites online', value: `<span data-count="${o.sites.online}">0</span>`, small: `/ ${o.sites.total}`, foot: o.sites.total ? `${plural(tr.total, 'request')} today` : 'No sites yet' })}
      ${kpi({ i: 3, icon: 'activity', label: 'Requests · 24h', count: tr.total, foot: `${plural(tr.visitors, 'visitor')} · ${bytes(tr.bytes)} served`, spark: trVals.some(Boolean) ? sparkSpec(trVals, '--warm') : '' })}
    </div>

    <div class="grid g-main mt">
      <div class="card rise" style="--i:4">
        <div class="card-head"><h2>Resource usage</h2><span class="legend hide-sm" style="margin-left:12px"><span style="--c:var(--accent)">RAM</span><span style="--c:var(--warm)">Swap</span></span>
          <div class="seg hint" id="rangeSeg">${['1h', '6h', '24h'].map((r) => `<button class="${r === metricsRange ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div></div>
        <div class="card-body">${chart({ type: 'area', height: 250, max: 100, fmt: (v) => `${Math.round(v)}%`, times: m.map((p) => p.t), series: [{ label: 'RAM', color: '--accent', values: ramSeries }, { label: 'Swap', color: '--warm', values: m.map((p) => pct(p.swap, p.swapT)), fill: 0.08, width: 1.6 }] })}</div>
      </div>
      <div class="card rise" style="--i:5">
        <div class="card-head"><h2>Storage</h2><span class="hint small muted">${esc(d.label)}</span></div>
        <div class="card-body">
          ${chart({ type: 'ring', size: 156, stroke: 13, total: d.total, segments: [{ value: d.used, color: diskP > 85 ? '--bad' : '--accent' }], center: `<b>${diskP}%</b><span>used</span>` })}
          <div class="list mt">
            <div class="li"><span class="dot" style="background:var(--accent)"></span><span class="grow1">Used</span><b class="num">${bytes(d.used)}</b></div>
            <div class="li"><span class="dot"></span><span class="grow1">Free</span><b class="num">${bytes(d.free)}</b></div>
            <div class="li"><span class="dot" style="background:var(--warm)"></span><span class="grow1">Services in RAM</span><b class="num">${bytes(svcMem)}</b></div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid g-main mt">
      <div class="card rise" style="--i:6">
        <div class="card-head"><h2>Traffic · last 24 hours</h2><span class="hint small muted">${plural(tr.total, 'request')} across ${plural(o.sites.total, 'site')}</span></div>
        <div class="card-body">${tr.total ? chart({ type: 'bars', height: 170, values: trVals, labels: tr.buckets.map((b) => new Date(b.t).getHours() + 'h'), tips: tr.buckets.map((b) => `${hhmm(b.t - 3600e3)} – ${hhmm(b.t)}`), unit: 'requests', color: '--accent' }) : `<div class="empty" style="padding:34px 10px"><div class="ico">${icon('activity')}</div><h3>No visits yet</h3><p class="small">When people open your websites, hourly traffic shows up here.</p></div>`}
          ${tr.total ? `<div class="grid g-2 mt" style="gap:22px">
            <div><div class="small muted mb" style="margin-bottom:8px">Responses</div>${codes.map(([k, c], i) => `<div class="row small" style="margin-bottom:8px"><span style="width:34px" class="mono">${k}</span><div class="meter" style="flex:1"><span class="grow" style="--i:${i};width:${pct(tr.status[k] || 0, tr.total)}%;background:var(${c})"></span></div><span class="num muted" style="width:44px;text-align:right">${tr.status[k] || 0}</span></div>`).join('')}</div>
            <div><div class="small muted" style="margin-bottom:8px">Top pages</div>${tr.topPaths.slice(0, 4).map((p) => `<div class="row small between" style="margin-bottom:8px"><span class="mono" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.path)}</span><b class="num">${p.n}</b></div>`).join('')}</div>
          </div>` : ''}
        </div>
      </div>
      <div class="stack">
        <div class="card rise" style="--i:7">
          <div class="card-head"><h2>Service health</h2><a class="hint small" href="#services">Manage →</a></div>
          <div class="card-body"><div class="list">${o.services.map((s) => `<div class="li"><span class="dot ${s.status === 'online' ? 'ok' : s.status === 'errored' ? 'bad' : ''}"></span><span class="grow1">${esc(s.name)}</span><span class="small muted num">${s.status === 'online' ? bytes(s.memory, 0) : s.status}</span></div>`).join('') || '<div class="muted small">No services yet</div>'}</div></div>
        </div>
        <div class="card rise" style="--i:8">
          <div class="card-head"><h2>Recent activity</h2><a class="hint small" href="#security">All →</a></div>
          <div class="card-body"><div class="timeline">${act.map((a) => `<div class="tl" style="--c:${a.action.includes('fail') || a.action.includes('delete') ? 'var(--bad)' : a.action.startsWith('login') ? 'var(--accent)' : 'var(--warm)'}"><b>${esc(actionLabel(a.action))}</b> ${a.detail ? `<span class="muted small">${esc(a.detail)}</span>` : ''}<div class="when">${ago(a.t)} · ${esc(a.ip)}</div></div>`).join('') || '<div class="muted small">Nothing yet. Your actions in the panel will appear here.</div>'}</div></div>
        </div>
      </div>
    </div>`;
  },
  bind() { $$('#rangeSeg button').forEach((b) => { b.onclick = () => { metricsRange = b.dataset.r; go('overview'); }; }); },
};
const ACTIONS = { login: 'Signed in', 'login.failed': 'Failed sign-in', 'site.create': 'Created website', 'site.start': 'Started website', 'site.stop': 'Stopped website', 'site.restart': 'Restarted website', 'site.delete': 'Deleted website', 'site.update': 'Updated website', 'service.start': 'Started service', 'service.stop': 'Stopped service', 'service.restart': 'Restarted service', 'db.create': 'Created database', 'backup.create': 'Created backup', 'backup.delete': 'Deleted backup', 'account.password': 'Changed password', 'account.username': 'Changed username', 'account.sessions': 'Signed out other sessions', 'watchdog.restart': 'Watchdog restarted', 'watchdog.update': 'Changed watchdog', 'schedule.run': 'Scheduled backup ran', 'schedule.add': 'Added backup schedule', 'schedule.delete': 'Deleted backup schedule', '2fa.enable': 'Turned on 2-step login', '2fa.disable': 'Turned off 2-step login', '2fa.recovery-used': 'Used a recovery code', 'alerts.update': 'Changed alert settings', 'monitor.add': 'Added monitor', 'monitor.delete': 'Removed monitor', 'site.deploy': 'Deployed', 'site.git': 'Connected repository', 'site.env': 'Changed environment', 'domain.share': 'Shared site publicly', 'domain.unshare': 'Stopped public link', 'domain.connect': 'Connected Cloudflare', 'domain.disconnect': 'Disconnected Cloudflare', 'domain.map': 'Added domain', 'app.install': 'Installed app', 'cron.add': 'Added cron job', 'cron.delete': 'Deleted cron job', 'terminal.start': 'Started terminal', 'terminal.stop': 'Stopped terminal', 'user.add': 'Added user', 'user.role': 'Changed role', 'user.disable': 'Disabled user', 'user.enable': 'Enabled user', 'user.delete': 'Deleted user', 'user.reset-password': 'Reset password', 'user.reset-2fa': 'Removed 2-step login', 'user.signout': 'Signed user out', 'file.save': 'Edited file', 'file.upload': 'Uploaded file', 'file.delete': 'Deleted files', 'file.rename': 'Renamed', 'file.mkdir': 'New folder', 'file.newfile': 'New file', 'file.zip': 'Zipped', 'file.unzip': 'Extracted', 'update.packages': 'Updated packages', 'update.panel': 'Updated panel', 'update.rollback': 'Restored panel version', 'update.backup': 'Backed up panel', 'file.trash': 'Moved to recycle bin', 'trash.restore': 'Restored from bin', 'trash.delete': 'Deleted from bin', 'trash.empty': 'Emptied recycle bin', 'storage.clean': 'Freed storage', 'security.block': 'Blocked address', 'security.unblock': 'Unblocked address', 'security.settings': 'Changed auto-block', 'ssh.key-add': 'Added SSH key', 'ssh.key-remove': 'Removed SSH key', 'ssh.start': 'Started SSH', 'ssh.stop': 'Stopped SSH', 'db.export': 'Exported database', 'db.import': 'Imported database', 'backup.restore': 'Restored backup', 'backup.upload': 'Uploaded backup', 'site.rollback': 'Rolled back', 'site.resume': 'Resumed auto-deploy', 'hermes.install': 'Installed Hermes', 'hermes.config': 'Changed Hermes settings', 'hermes.gateway-start': 'Started Hermes bot', 'hermes.gateway-stop': 'Stopped Hermes bot', 'hermes.uninstall': 'Uninstalled Hermes', 'ai.chat': 'Started AI chat', 'ai.delete': 'Deleted AI chat' };
const actionLabel = (a) => ACTIONS[a] || a;

// ============ Websites ============
PAGES.sites = {
  title: 'Websites', sub: 'Static, React, PHP and Node.js sites', refresh: 20000,
  actions: () => `<button class="btn primary" onclick="newSite()">${icon('plus')}<span class="hide-sm">New website</span></button>`,
  async render() {
    const sites = await api('/api/sites');
    $('#cnt-sites').textContent = sites.length || '';
    if (!sites.length) return `<div class="card empty rise mt"><div class="ico">${icon('globe')}</div><h3>Launch your first website</h3><p>Pick a type — static/React, PHP or Node.js — and it's live in seconds.</p><button class="btn primary" onclick="newSite()">${icon('plus')}New website</button></div>`;
    return `<div class="grid sites mt">${sites.map((s, i) => {
      const st = s.enabled ? (s.type === 'node' && s.process && s.process !== 'online' ? s.process : 'online') : 'stopped';
      return `<div class="card hover site rise" style="--i:${i}" data-site="${esc(s.name)}">
        <div class="top"><span class="tile">${esc(s.name[0])}</span><div style="min-width:0;flex:1"><h3>${esc(s.name)}</h3><div class="url">${esc(s.url.replace('http://', ''))}</div></div>${statusBadge(st)}</div>
        <div class="row"><span class="tag ${s.type}">${TYPE_LABEL[s.type]}</span><span class="small muted">created ${new Date(s.created).toLocaleDateString([], { day: 'numeric', month: 'short' })}</span></div>
        <div class="meta"><span><b>${s.requests24h}</b> req · 24h</span><span><b>${bytes(s.size)}</b></span><span><b>${s.files}</b> files</span></div>
        <div class="foot" onclick="event.stopPropagation()">
          <a class="btn sm" href="${esc(s.url)}" target="_blank" rel="noopener">${icon('ext')}Visit</a>
          ${s.enabled ? `<button class="btn sm" data-act="stop" data-name="${esc(s.name)}">${icon('stop')}Stop</button>` : `<button class="btn sm" data-act="start" data-name="${esc(s.name)}">${icon('play')}Start</button>`}
          <button class="btn sm ghost" style="margin-left:auto" data-open="${esc(s.name)}">Details ${icon('arrow')}</button>
        </div></div>`;
    }).join('')}<button class="card new-site rise" style="--i:${sites.length}" onclick="newSite()"><div>${icon('plus')}<div style="margin-top:6px;font-weight:600">New website</div></div></button></div>`;
  },
  bind() {
    $$('[data-act]').forEach((b) => { b.onclick = () => busy(b, async () => { await api(`/api/sites/${b.dataset.name}/${b.dataset.act}`, { method: 'POST' }); toast(`${b.dataset.name} ${b.dataset.act === 'start' ? 'is live' : 'stopped'}`); go('sites'); }); });
    $$('[data-site]').forEach((c) => { c.onclick = () => siteDrawer(c.dataset.site); });
    $$('[data-open]').forEach((b) => { b.onclick = () => siteDrawer(b.dataset.open); });
  },
};
function newSite() {
  const d = dialog({
    title: 'New website',
    body: `<form id="siteForm">
      <label class="field">Site name<input name="name" required pattern="[a-z0-9][a-z0-9\\-]{1,29}" placeholder="my-portfolio" autocomplete="off"><span class="help">Lowercase letters, numbers and dashes. It gets its own port automatically.</span></label>
      <div class="small muted" style="margin:-2px 0 8px;font-weight:550">What are you hosting?</div>
      <div class="choice">
        <label><input type="radio" name="type" value="static" checked>Static / React<span class="help">HTML, Vite or CRA build</span></label>
        <label><input type="radio" name="type" value="php">PHP<span class="help">WordPress, Laravel, plain PHP</span></label>
        <label><input type="radio" name="type" value="node">Node.js<span class="help">Express, Next.js, APIs</span></label>
      </div>
      <label class="field hidden" id="cmdField">Start command<input name="startCommand" value="node server.js"><span class="help">Runs inside the site folder. Your app must listen on <code>$PORT</code>.</span></label>
      <div class="row between" style="padding:12px 14px;border:1px solid var(--border);border-radius:12px;margin-bottom:12px"><div class="row" style="gap:10px">${icon('git')}<div><b style="font-weight:600">Import from GitHub</b><div class="small muted">Clone a repo, build it and serve the result.</div></div></div><label class="switch"><input type="checkbox" name="fromGit"><span></span></label></div>
      <div id="gitFields" class="hidden">
        <label class="field">Repository URL<input name="repo" placeholder="https://github.com/you/project"></label>
        <div class="grid g-2" style="gap:12px"><label class="field">Branch<input name="branch" value="main"></label><label class="field" id="outField">Output folder<input name="output" placeholder="dist"></label></div>
        <label class="field">Build command <span class="help">optional</span><input name="build" placeholder="npm ci && npm run build"></label>
      </div>
      <div class="err" id="siteErr"></div>
    </form>`,
    foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" id="createSite" form="siteForm">Create website</button>',
  });
  const f = $('#siteForm', d); f.name.focus();
  const sync = () => {
    $('#cmdField', d).classList.toggle('hidden', f.type.value !== 'node');
    $('#gitFields', d).classList.toggle('hidden', !f.fromGit.checked);
    $('#outField', d).classList.toggle('hidden', f.type.value === 'node');
    f.repo.required = f.fromGit.checked;
    if (f.type.value === 'node' && f.startCommand.value === 'node server.js' && f.fromGit.checked) f.startCommand.value = 'npm start';
    f.build.placeholder = f.type.value === 'node' ? 'npm ci --omit=dev' : f.type.value === 'php' ? '(usually empty)' : 'npm ci && npm run build';
  };
  f.addEventListener('change', sync); sync();
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    busy($('#createSite', d), async () => {
      try {
        const s = await api('/api/sites', { method: 'POST', body: { name: f.name.value.trim(), type: f.type.value, startCommand: f.startCommand.value } });
        if (f.fromGit.checked) {
          await api(`/api/sites/${s.name}/git`, { method: 'PUT', body: { repo: f.repo.value, branch: f.branch.value || 'main', build: f.build.value, output: f.output.value, startCommand: f.startCommand.value, auto: false } });
          closeOverlay(); go('sites');
          const r = await api(`/api/sites/${s.name}/deploy`, { method: 'POST' });
          jobDialog(`Deploying ${s.name}`, r.job, { onDone: () => current.page === 'sites' && go('sites') });
          return;
        }
        closeOverlay(); toast(`${s.name} is live on port ${s.port}`); go('sites');
      } catch (err) { $('#siteErr', d).textContent = err.message; }
    });
  });
}
window.newSite = newSite;
async function siteDrawer(name, tab = 'overview') {
  const sites = await api('/api/sites'); const s = sites.find((x) => x.name === name); if (!s) return;
  const st = s.enabled ? 'online' : 'stopped';
  const d = drawer({
    title: `${esc(s.name)} <span class="tag ${s.type}" style="vertical-align:middle;margin-left:6px">${TYPE_LABEL[s.type]}</span>`,
    sub: `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a>`,
    actions: `<a class="btn sm" href="${esc(s.url)}" target="_blank" rel="noopener">${icon('ext')}Visit</a>`,
    body: `<div class="tabs" id="dtabs">${[['overview', 'Overview'], ['deploy', 'Deploy'], ['env', 'Environment'], ['domain', 'Domain'], ['logs', 'Logs'], ['settings', 'Settings']].map(([t, n]) => `<button data-t="${t}" class="${t === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div id="dbody"></div>`,
  });
  const body = $('#dbody', d);
  const show = async (t) => {
    $$('#dtabs button', d).forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    chartSpecs.clear();
    if (t === 'overview') {
      const tr = await api(`/api/sites/${name}/traffic`);
      body.innerHTML = `<div class="grid g-3">
          ${kpi({ i: 0, icon: 'activity', label: 'Requests · 24h', count: tr.total })}
          ${kpi({ i: 1, icon: 'user', label: 'Visitors', count: tr.visitors })}
          ${kpi({ i: 2, icon: 'download', label: 'Data served', value: bytes(tr.bytes) })}
        </div>
        <div class="card mt rise" style="--i:3"><div class="card-head"><h2>Requests per hour</h2></div><div class="card-body">${chart({ type: 'bars', height: 150, values: tr.buckets.map((b) => b.n), labels: tr.buckets.map((b) => new Date(b.t).getHours() + 'h'), tips: tr.buckets.map((b) => `${hhmm(b.t - 3600e3)} – ${hhmm(b.t)}`), unit: 'requests' })}</div></div>
        <div class="card mt rise" style="--i:4"><div class="card-body"><div class="list">
          <div class="li"><span class="grow1 muted">Status</span>${statusBadge(st)}</div>
          <div class="li"><span class="grow1 muted">Files folder</span><code>${esc(s.path)}${s.type === 'node' ? '' : `/${esc(s.root || 'public')}`}</code></div>
          <div class="li"><span class="grow1 muted">Port</span><span class="mono">${s.port}</span></div>
          ${s.type === 'node' ? `<div class="li"><span class="grow1 muted">Start command</span><code>${esc(s.startCommand)}</code></div>` : ''}
          <div class="li"><span class="grow1 muted">Size</span><span>${bytes(s.size)} · ${s.files} files</span></div>
          <div class="li"><span class="grow1 muted">Created</span><span>${new Date(s.created).toLocaleString()}</span></div>
        </div></div></div>
        <div class="callout info mt">${icon('info')}<div>Upload files with the <a href="http://${esc(ME.host)}:8080" target="_blank" rel="noopener">File Manager</a> into the folder above.${s.type === 'static' ? ' For React/Vite, upload the <b>contents</b> of <code>dist</code> or <code>build</code>.' : ''}${s.type === 'php' ? ' Need a database? Create one under <a href="#databases" data-close>Databases</a>.' : ''}</div></div>`;
      hydrate(body); drawCharts(body, true); countUp(body);
    } else if (t === 'deploy') {
      const g = s.git || {};
      const dl = await api(`/api/sites/${name}/deploy-log`);
      body.innerHTML = `
        ${s.git ? `<div class="card rise"><div class="card-body row between wrap" style="gap:12px"><div style="min-width:0"><div class="row" style="gap:8px">${icon('git')}<b class="mono small" style="word-break:break-all">${esc(g.repo.replace('https://', ''))}</b><span class="tag">${esc(g.branch)}</span></div>
          <div class="small muted" style="margin-top:4px">${g.lastDeploy ? `${g.status === 'failed' ? '<span style="color:var(--bad)">Last deploy failed</span>' : `Live at <code>${esc((g.lastCommit || '').slice(0, 60))}</code>`} · ${ago(g.lastDeploy)}` : 'Not deployed yet'}${g.auto ? ' · auto-deploy on' : ''}</div></div>
          <button class="btn primary" id="deployBtn" ${dl.running ? 'disabled' : ''}>${icon('rocket')}${dl.running ? 'Deploying…' : 'Deploy now'}</button></div></div>` : `<div class="callout info rise">${icon('git')}<div>Connect a GitHub (or any git) repository. The panel clones it, runs your build command and serves the result. With auto-deploy on, it checks for new commits every 5 minutes.</div></div>`}
        <div class="card mt rise" style="--i:1"><div class="card-head"><h2>Repository</h2></div><div class="card-body"><form id="gitForm">
          <label class="field">Repository URL<input name="repo" value="${esc(g.repo || '')}" placeholder="https://github.com/you/project" required></label>
          <div class="grid g-2" style="gap:12px"><label class="field">Branch<input name="branch" value="${esc(g.branch || 'main')}"></label>
          <label class="field">${s.type === 'node' ? 'Start command' : 'Output folder'}<input name="${s.type === 'node' ? 'startCommand' : 'output'}" value="${esc(s.type === 'node' ? (s.startCommand || 'npm start') : (g.output || ''))}" placeholder="${s.type === 'node' ? 'npm start' : 'dist  (empty = repo root)'}"></label></div>
          <label class="field">Build command <span class="help">optional</span><input name="build" value="${esc(g.build || '')}" placeholder="${s.type === 'node' ? 'npm ci --omit=dev' : s.type === 'php' ? 'composer install (if composer is installed)' : 'npm ci && npm run build'}"></label>
          <label class="field">Access token <span class="help">only for private repos — a GitHub fine-grained token with read access</span><input name="token" type="password" autocomplete="off" placeholder="${g.hasToken ? 'saved — paste to replace' : 'github_pat_…'}"></label>
          <div class="row between wrap"><label class="row small" style="gap:10px;cursor:pointer"><label class="switch"><input type="checkbox" name="auto" ${g.auto ? 'checked' : ''}><span></span></label>Auto-deploy new commits</label><div class="row">${s.git ? '<button type="button" class="btn ghost danger" id="gitRm">Disconnect</button>' : ''}<button class="btn primary">${s.git ? 'Save' : 'Connect & deploy'}</button></div></div>
          <div class="err" id="gitErr"></div></form></div></div>
        ${s.type === 'static' ? '<p class="small muted">React/Vite: build <code>npm ci && npm run build</code>, output <code>dist</code> (Vite) or <code>build</code> (Create React App). Building on the phone can take a few minutes.</p>' : ''}
        ${g.pinned ? `<div class="banner rise">${icon('alert')}<div style="flex:1"><b>Rolled back.</b> <span class="small">Commit <code>${esc(g.pinned.slice(0, 7))}</code> is live and auto-deploy is paused, so new pushes won't replace it.</span></div><button class="btn sm" id="resumeAuto">Resume auto-deploy</button></div>` : ''}
        ${(g.history || []).length ? `<div class="card mt rise" style="--i:2"><div class="card-head"><h2>${icon('clock')} Deploy history</h2><span class="hint small muted">roll back to any of these</span></div><div class="card-body"><div class="list">${g.history.map((h, i) => { const live = h.sha === (g.pinned || g.lastSha); return `<div class="li"><span class="dot ${live ? 'ok' : ''}"></span><div class="grow1" style="min-width:0"><div class="small" style="font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><code>${esc(h.sha.slice(0, 7))}</code> ${esc(h.msg)}</div><div class="tiny muted">${ago(h.at)} · ${esc(h.reason)}</div></div>${live ? '<span class="badge ok plain">Live</span>' : `<button class="btn sm" data-rb="${esc(h.sha)}">${icon('refresh')}Roll back</button>`}</div>`; }).join('')}</div></div></div>` : ''}
        <div class="card mt rise" style="--i:2"><div class="card-head"><h2>Last deploy log</h2></div><div class="card-body"><pre class="logs" id="dlog">${esc(dl.log.trim() || 'No deploys yet.')}</pre></div></div>`;
      hydrate(body);
      const box = $('#dlog', body); box.scrollTop = box.scrollHeight;
      const startDeploy = async () => {
        const r = await api(`/api/sites/${name}/deploy`, { method: 'POST' });
        const b = $('#deployBtn', body); if (b) { b.disabled = true; b.innerHTML = `${icon('rocket')}Deploying…`; }
        const j = await followJob(r.job, (jj) => { box.textContent = jj.log.join('\n'); box.scrollTop = box.scrollHeight; });
        toast(j.status === 'done' ? `${name} deployed` : 'Deploy failed — see the log', j.status !== 'done');
        show('deploy');
      };
      const db = $('#deployBtn', body); if (db) db.onclick = () => startDeploy().catch((e) => toast(e.message, true));
      $$('[data-rb]', body).forEach((b) => { b.onclick = async () => {
        if (!(await confirmBox({ title: `Roll back to ${esc(b.dataset.rb.slice(0, 7))}?`, text: 'That commit is fetched, rebuilt and put live. Auto-deploy pauses so the next push does not undo it — resume it any time.', ok: 'Roll back' }))) return;
        const r = await api(`/api/sites/${name}/rollback`, { method: 'POST', body: { sha: b.dataset.rb } }).catch((e) => toast(e.message, true));
        if (r) { const j = await followJob(r.job, (jj) => { box.textContent = jj.log.join('\n'); box.scrollTop = box.scrollHeight; }); toast(j.status === 'done' ? 'Rolled back' : 'Rollback failed — see the log', j.status !== 'done'); const fresh = (await api('/api/sites')).find((x) => x.name === name); Object.assign(s, fresh); show('deploy'); }
      }; });
      const ra = $('#resumeAuto', body); if (ra) ra.onclick = () => busy(ra, async () => { await api(`/api/sites/${name}/resume`, { method: 'POST' }); toast('Auto-deploy resumed'); const fresh = (await api('/api/sites')).find((x) => x.name === name); Object.assign(s, fresh); delete s.git.pinned; show('deploy'); });
      if (dl.running) followJob(null, null, name).then(() => show('deploy'));
      const gf = $('#gitForm', body);
      gf.onsubmit = (e) => { e.preventDefault(); busy($('button.primary', gf), async () => {
        try {
          const first = !s.git;
          await api(`/api/sites/${name}/git`, { method: 'PUT', body: { repo: gf.repo.value, branch: gf.branch.value, build: gf.build.value, output: gf.output ? gf.output.value : '', startCommand: gf.startCommand ? gf.startCommand.value : undefined, token: gf.token.value, auto: gf.auto.checked } });
          toast('Repository saved'); const fresh = (await api('/api/sites')).find((x) => x.name === name); Object.assign(s, fresh);
          if (first) { await show('deploy'); startDeploy().catch((er) => toast(er.message, true)); } else show('deploy');
        } catch (err) { $('#gitErr', body).textContent = err.message; }
      }); };
      const rm = $('#gitRm', body); if (rm) rm.onclick = async () => { if (!(await confirmBox({ title: 'Disconnect repository?', text: 'The site keeps serving the last deployed files.', ok: 'Disconnect' }))) return; await api(`/api/sites/${name}/git`, { method: 'PUT', body: { remove: true } }); toast('Repository disconnected'); go('sites'); };
    } else if (t === 'env') {
      const vars = Object.entries(s.env || {});
      const row = (k = '', v = '') => `<div class="row env-row" style="gap:8px;margin-bottom:8px"><input class="mono" data-k placeholder="NAME" value="${esc(k)}" style="flex:1;text-transform:uppercase"><input class="mono" data-v type="password" placeholder="value" value="${esc(v)}" style="flex:2"><button type="button" class="btn icon ghost" data-show title="Show">${icon('eye')}</button><button type="button" class="btn icon ghost danger" data-rm title="Remove">${icon('x')}</button></div>`;
      body.innerHTML = `<div class="callout info rise">${icon('braces')}<div>${s.type === 'node' ? 'Passed to your app as <code>process.env</code> and saved as <code>.env</code>. The app restarts when you save.' : 'Saved as a <code>.env</code> file next to your code (never served to visitors) — e.g. for Laravel or <code>vlucas/phpdotenv</code>.'} <code>PORT</code> is set by the panel.</div></div>
        <div class="card mt rise" style="--i:1"><div class="card-head"><h2>Variables</h2><span class="hint small muted">${vars.length} set</span></div><div class="card-body"><div id="envRows">${vars.map(([k, v]) => row(k, v)).join('') || row()}</div>
          <div class="row between wrap mt"><div class="row"><button type="button" class="btn" id="envAdd">${icon('plus')}Add variable</button><button type="button" class="btn ghost" id="envPaste">Paste .env</button></div><button class="btn primary" id="envSave">Save${s.type === 'node' ? ' & restart' : ''}</button></div><div class="err" id="envErr"></div></div></div>`;
      hydrate(body);
      const bindRows = () => { $$('[data-rm]', body).forEach((b) => { b.onclick = () => b.closest('.env-row').remove(); }); $$('[data-show]', body).forEach((b) => { b.onclick = () => { const i = $('[data-v]', b.closest('.env-row')); i.type = i.type === 'password' ? 'text' : 'password'; }; }); };
      bindRows();
      $('#envAdd', body).onclick = () => { $('#envRows', body).insertAdjacentHTML('beforeend', row()); hydrate(body); bindRows(); };
      $('#envPaste', body).onclick = () => {
        const d = dialog({ title: 'Paste a .env file', body: '<textarea id="envTxt" style="height:200px;padding:12px;font-family:var(--mono);font-size:13px" placeholder="API_KEY=abc123\nDEBUG=false"></textarea>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" id="envImp">Import</button>' });
        $('#envImp', d).onclick = () => { const lines = $('#envTxt', d).value.split('\n'); closeOverlay(); show('env').then(() => { lines.forEach((l) => { const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(l); if (m) { $('#envRows', body).insertAdjacentHTML('beforeend', row(m[1], m[2].replace(/^["']|["']$/g, ''))); } }); hydrate(body); bindRows(); }); };
      };
      $('#envSave', body).onclick = (e) => busy(e.currentTarget, async () => {
        const v = {}; $$('.env-row', body).forEach((r) => { const k = $('[data-k]', r).value.trim().toUpperCase(); if (k) v[k] = $('[data-v]', r).value; });
        try { const r = await api(`/api/sites/${name}/env`, { method: 'PUT', body: { vars: v } }); s.env = v; $('#envErr', body).textContent = ''; toast(r.restarted ? 'Saved — app restarted' : 'Saved'); } catch (err) { $('#envErr', body).textContent = err.message; }
      });
    } else if (t === 'domain') {
      const dm = await api('/api/domains'); const me = dm.sites.find((x) => x.name === name) || {};
      const mapped = dm.domains.filter((x) => x.site === name);
      body.innerHTML = `<div class="card rise"><div class="card-head"><h2>${icon('zap')} Instant public link</h2><span class="hint">${me.quick ? statusBadge(me.quickStatus || 'starting') : ''}</span></div><div class="card-body">
          <p class="small muted" style="margin:0 0 12px">Free HTTPS link through Cloudflare — no account needed. The address changes each time the tunnel restarts, so it's best for testing and sharing.</p>
          ${me.quick ? `<div class="secret"><span>${esc(me.quickUrl || 'Starting… refresh in a few seconds')}</span>${me.quickUrl ? `<a class="btn sm" href="${esc(me.quickUrl)}" target="_blank" rel="noopener">${icon('ext')}Open</a><button class="btn sm icon ghost" data-copy="${esc(me.quickUrl)}">${icon('copy')}</button>` : ''}</div><button class="btn danger mt" id="qOff">Stop sharing</button>` : `<button class="btn primary" id="qOn">${icon('zap')}Create public link</button>`}
        </div></div>
        <div class="card mt rise" style="--i:1"><div class="card-head"><h2>${icon('link')} Your own domain</h2></div><div class="card-body">
          ${mapped.length ? `<div class="list mb">${mapped.map((x) => `<div class="li"><span class="dot ${dm.named.status === 'online' ? 'ok' : ''}"></span><a class="grow1 mono" href="https://${esc(x.hostname)}" target="_blank" rel="noopener">https://${esc(x.hostname)}</a></div>`).join('')}</div>` : ''}
          <p class="small muted" style="margin:0 0 10px">${dm.named.hasToken ? 'In Cloudflare, add a Public Hostname for this site with service:' : 'Connect your Cloudflare account on the Domains page first. Then point a hostname at:'}</p>
          <div class="secret"><span>http://127.0.0.1:${s.port}</span><button class="btn sm icon ghost" data-copy="http://127.0.0.1:${s.port}">${icon('copy')}</button></div>
          <a class="btn mt" href="#domains" data-close>${icon('arrow')}Open Domains</a></div></div>`;
      hydrate(body);
      $$('[data-copy]', body).forEach((b) => { b.onclick = () => copy(b.dataset.copy, b); });
      const qOn = $('#qOn', body), qOff = $('#qOff', body);
      if (qOn) qOn.onclick = () => busy(qOn, async () => { await api(`/api/domains/quick/${name}`, { method: 'POST', body: { on: true } }); toast('Tunnel starting — the link appears in a few seconds'); setTimeout(() => show('domain'), 6000); });
      if (qOff) qOff.onclick = () => busy(qOff, async () => { await api(`/api/domains/quick/${name}`, { method: 'POST', body: { on: false } }); toast('Public link stopped'); show('domain'); });
    } else if (t === 'logs') {
      body.innerHTML = '<div class="skel" style="height:300px"></div>';
      const l = await api(`/api/sites/${name}/logs`);
      const keys = [['access', 'Access'], ['error', 'Errors'], ...(s.type === 'node' ? [['out', 'App output']] : [])];
      body.innerHTML = `<div class="seg mb" id="lseg">${keys.map(([k, n], i) => `<button data-k="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div><pre class="logs" id="lbox"></pre>`;
      const sh = (k) => { $$('#lseg button', body).forEach((b) => b.classList.toggle('on', b.dataset.k === k)); const box = $('#lbox', body); box.textContent = (l[k] || '').trim() || 'Nothing logged yet.'; box.scrollTop = box.scrollHeight; };
      $$('#lseg button', body).forEach((b) => { b.onclick = () => sh(b.dataset.k); }); sh('access');
    } else {
      body.innerHTML = `
        ${s.type === 'node' ? `<div class="card"><div class="card-body"><form id="cmdForm"><label class="field">Start command<input name="cmd" value="${esc(s.startCommand)}"><span class="help">Example: <code>npm start</code> or <code>node dist/index.js</code>. The app must listen on <code>$PORT</code>.</span></label><button class="btn primary">Save & restart</button></form></div></div>` : ''}
        ${s.type !== 'node' ? `<div class="card"><div class="card-body"><form id="rootForm"><label class="field">Public folder<input name="root" value="${esc(s.root || 'public')}"><span class="help">Folder inside <code>~/sites/${esc(s.name)}</code> that is served, e.g. <code>public</code>, <code>src/dist</code>, <code>src/public</code> (Laravel).</span></label><button class="btn primary">Save</button></form></div></div>` : ''}
        <div class="card mt"><div class="card-body row between wrap"><div><b>Restart</b><div class="small muted">Reload the web server${s.type === 'node' ? ' and restart the Node process' : ''}.</div></div><button class="btn" id="rst">${icon('refresh')}Restart</button></div></div>
        <div class="card mt" style="border-color:color-mix(in srgb,var(--bad) 30%,var(--border))"><div class="card-body row between wrap"><div><b style="color:var(--bad)">Delete website</b><div class="small muted">Stops serving it. Files stay in <code>~/sites/${esc(s.name)}</code>.</div></div><button class="btn danger" id="del">${icon('trash')}Delete</button></div></div>`;
      hydrate(body);
      const cf = $('#cmdForm', body); if (cf) cf.onsubmit = (e) => { e.preventDefault(); busy($('button', cf), async () => { await api(`/api/sites/${name}`, { method: 'PUT', body: { startCommand: cf.cmd.value } }); toast('Saved and restarted'); }); };
      const rf = $('#rootForm', body); if (rf) rf.onsubmit = (e) => { e.preventDefault(); busy($('button', rf), async () => { await api(`/api/sites/${name}`, { method: 'PUT', body: { root: rf.root.value.trim() } }); toast('Public folder updated'); }); };
      $('#rst', body).onclick = (e) => busy(e.currentTarget, async () => { await api(`/api/sites/${name}/restart`, { method: 'POST' }); toast('Restarted'); });
      $('#del', body).onclick = async () => {
        if (!(await confirmBox({ title: `Delete ${esc(name)}?`, text: `The site stops being served. Its files are kept in <code>~/sites/${esc(name)}</code>, so you can recreate it later.`, ok: 'Delete website', danger: true, typeToConfirm: name }))) return;
        try { await api(`/api/sites/${name}`, { method: 'DELETE' }); toast(`${name} deleted — files kept`); go('sites'); } catch (e) { toast(e.message, true); }
      };
    }
  };
  $$('#dtabs button', d).forEach((b) => { b.onclick = () => show(b.dataset.t); });
  show(tab);
}

// ============ Databases ============
PAGES.databases = {
  title: 'Databases', sub: 'MariaDB on this phone',
  actions: () => `<a class="btn" href="http://${esc(ME.host)}:8082" target="_blank" rel="noopener">${icon('ext')}<span class="hide-sm">phpMyAdmin</span></a><button class="btn" id="impBtn">${icon('upload')}<span class="hide-sm">Import .sql</span></button><button class="btn primary" onclick="newDatabase()">${icon('plus')}<span class="hide-sm">New database</span></button>`,
  async render() {
    const dbs = await api('/api/databases');
    if (!dbs.length) return `<div class="card empty rise mt"><div class="ico">${icon('db')}</div><h3>No databases yet</h3><p>Create one for WordPress, Laravel or your own app — a user and password can be made for you.</p><button class="btn primary" onclick="newDatabase()">${icon('plus')}New database</button></div>`;
    const max = Math.max(...dbs.map((x) => x.size), 1); const total = dbs.reduce((a, x) => a + x.size, 0);
    return `<div class="grid g-3 mt">
        ${kpi({ i: 0, icon: 'db', label: 'Databases', count: dbs.length })}
        ${kpi({ i: 1, icon: 'disk', label: 'Total size', value: bytes(total) })}
        ${kpi({ i: 2, icon: 'log', label: 'Tables', count: dbs.reduce((a, x) => a + x.tables, 0) })}
      </div>
      <div class="card mt rise" style="--i:3"><div class="table-wrap"><table>
      <thead><tr><th>Database</th><th class="hide-sm">Tables</th><th>Size</th><th></th></tr></thead><tbody>
      ${dbs.map((x, i) => `<tr><td><div class="ident"><span class="tile">${icon('db')}</span><b class="mono">${esc(x.name)}</b></div></td><td class="hide-sm num muted">${x.tables}</td>
        <td style="min-width:160px"><div class="row"><div class="meter" style="flex:1;max-width:140px"><span class="grow" style="--i:${i};width:${Math.max(3, pct(x.size, max))}%"></span></div><span class="small muted num">${bytes(x.size)}</span></div></td>
        <td><div class="actions"><button class="btn sm" data-bk="${esc(x.name)}">${icon('archive')}<span class="hide-sm">Backup</span></button><a class="btn sm icon" title="Export (.sql.gz)" href="/api/databases/${encodeURIComponent(x.name)}/export">${icon('download')}</a><button class="btn sm icon" title="Import a .sql file into this database" data-imp="${esc(x.name)}">${icon('upload')}</button><a class="btn sm" target="_blank" rel="noopener" href="http://${esc(ME.host)}:8082/index.php?route=/database/structure&db=${encodeURIComponent(x.name)}">${icon('ext')}<span class="hide-sm">Open</span></a></div></td></tr>`).join('')}
      </tbody></table></div></div>
      <p class="small muted mt">Connect from PHP with host <code>localhost</code>. Deleting databases and editing data is done in phpMyAdmin.</p>`;
  },
  bind() {
    $$('[data-bk]').forEach((b) => { b.onclick = () => busy(b, async () => { const r = await api('/api/backups', { method: 'POST', body: { kind: 'db', name: b.dataset.bk } }); toast(`Backup saved: ${r.file}`); }); });
    $$('[data-imp]').forEach((b) => { b.onclick = () => importDb(b.dataset.imp); });
    const ib = $('#impBtn'); if (ib) ib.onclick = () => importDb('');
  },
};
function newDatabase() {
  const d = dialog({
    title: 'New database',
    body: `<form id="dbForm"><label class="field">Database name<input name="name" required pattern="[a-z][a-z0-9_]{1,30}" placeholder="my_app" autocomplete="off"><span class="help">Start with a letter. Lowercase letters, numbers and underscores.</span></label>
      <div class="row between" style="padding:12px 14px;border:1px solid var(--border);border-radius:12px"><div><b style="font-weight:600">Create a user for it</b><div class="small muted">Generates <code>name_user</code> with a strong password and full access to this database only.</div></div><label class="switch"><input type="checkbox" name="withUser" checked><span></span></label></div>
      <div class="err mt" id="dbErr"></div></form>`,
    foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="dbForm" id="dbBtn">Create database</button>',
  });
  const f = $('#dbForm', d); f.name.focus();
  f.onsubmit = (e) => {
    e.preventDefault();
    busy($('#dbBtn', d), async () => {
      try {
        const r = await api('/api/databases', { method: 'POST', body: { name: f.name.value.trim(), withUser: f.withUser.checked } });
        if (!r.user) { closeOverlay(); toast(`Database ${r.name} created`); go('databases'); return; }
        const row = (k, v) => `<label class="field">${k}<div class="secret"><span>${esc(v)}</span><button type="button" class="btn sm icon ghost" data-copy="${esc(v)}">${icon('copy')}</button></div></label>`;
        const d2 = dialog({ title: 'Database ready', body: `<div class="callout mb">${icon('alert')}<div>Save this password now — it is <b>not shown again</b>.</div></div>${row('Database', r.name)}${row('Username', r.user)}${row('Password', r.password)}${row('Host', r.host)}`, foot: `<button class="btn" id="cpAll">${icon('copy')}Copy all</button><button class="btn primary" data-close>Done</button>` });
        $$('[data-copy]', d2).forEach((b) => { b.onclick = () => copy(b.dataset.copy, b); });
        $('#cpAll', d2).onclick = () => copy(`DB_NAME=${r.name}\nDB_USER=${r.user}\nDB_PASSWORD=${r.password}\nDB_HOST=${r.host}`);
        if (current.page === 'databases') go('databases');
      } catch (err) { $('#dbErr', d).textContent = err.message; }
    });
  };
}
window.newDatabase = newDatabase;

// ============ Apps ============
PAGES.apps = {
  title: 'Apps', sub: 'Tools running alongside your sites', refresh: 15000,
  async render() {
    const apps = await api('/api/apps');
    return `<div class="grid sites mt">${apps.map((a, i) => `
      <div class="card hover app rise" style="--i:${i}">
        <div class="row"><span class="logo" style="background:${APP_COLORS[a.id] || 'var(--accent)'}">${esc(a.name[0])}</span><div style="flex:1;min-width:0"><h3>${esc(a.name)}</h3><div class="small muted">${esc(a.desc)}</div></div></div>
        <div class="row small muted">${a.installed ? statusBadge(a.status) : '<span class="badge warn">Not installed</span>'}<span class="mono">:${a.port}</span>${a.status === 'online' && a.memory ? `<span class="num">· ${bytes(a.memory, 0)}</span>` : ''}</div>
        <div class="row">
          ${a.installed && a.status === 'online' ? `<a class="btn primary sm" href="${esc(a.url)}" target="_blank" rel="noopener">${icon('ext')}Open</a>` : ''}
          ${a.installed && a.pm2 !== 'nginx' ? (a.status === 'online' ? `<button class="btn sm" data-svc="${esc(a.pm2)}" data-a="stop">${icon('stop')}Stop</button>` : `<button class="btn sm" data-svc="${esc(a.pm2)}" data-a="start">${icon('play')}Start</button>`) : ''}
          ${!a.installed ? '<span class="small muted">Ask Claude to install it</span>' : ''}
        </div>
      </div>`).join('')}</div>
      <div class="callout info mt rise" style="--i:5">${icon('key')}<div>File Manager, phpMyAdmin and VS Code have their own logins. Setup passwords are in <code>~/panel-data/credentials.txt</code> on the phone. Stop apps you are not using to save RAM.</div></div>`;
  },
  bind() { bindSvc(() => go('apps')); },
};
function bindSvc(after) { $$('[data-svc]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); busy(b, async () => { await api(`/api/services/${b.dataset.svc}/${b.dataset.a}`, { method: 'POST' }); toast(`${b.dataset.svc}: ${b.dataset.a === 'stop' ? 'stopped' : b.dataset.a + 'ed'}`); after(); }); }; }); }

// ============ Services ============
PAGES.services = {
  title: 'Services', sub: 'Processes managed by PM2', refresh: 10000,
  async render() {
    const [list, m] = await Promise.all([api('/api/services'), api('/api/metrics?range=1h')]);
    const on = list.filter((s) => s.status === 'online'); const mem = on.reduce((a, s) => a + s.memory, 0); const cpu = on.reduce((a, s) => a + s.cpu, 0);
    const maxMem = Math.max(...list.map((s) => s.memory), 1);
    return `<div class="grid g-3 mt">
        ${kpi({ i: 0, icon: 'server', label: 'Running', value: `<span data-count="${on.length}">0</span>`, small: `/ ${list.length}` , foot: list.length - on.length ? `${list.length - on.length} stopped` : 'All healthy' })}
        ${kpi({ i: 1, icon: 'memory', label: 'Memory used by services', value: bytes(mem), spark: m.length > 2 ? sparkSpec(m.map((p) => p.svcMem / 1048576), '--warm') : '' })}
        ${kpi({ i: 2, icon: 'cpu', label: 'CPU (services)', value: `${cpu.toFixed(1)}%`, spark: m.length > 2 ? sparkSpec(m.map((p) => p.cpu)) : '' })}
      </div>
      <div class="card mt rise" style="--i:3"><div class="table-wrap"><table>
      <thead><tr><th>Service</th><th>Status</th><th>Memory</th><th class="hide-sm">CPU</th><th class="hide-sm">Uptime</th><th class="hide-sm">Restarts</th><th></th></tr></thead><tbody>
      ${list.map((s, i) => `<tr><td><div class="ident"><span class="tile">${icon(s.name.startsWith('site-') ? 'globe' : 'server')}</span><b>${esc(s.name)}</b></div></td><td>${statusBadge(s.status)}</td>
        <td style="min-width:150px"><div class="row"><div class="meter" style="width:80px"><span class="grow" style="--i:${i};width:${pct(s.memory, maxMem)}%;background:var(--warm)"></span></div><span class="small muted num">${s.memory ? bytes(s.memory, 0) : '—'}</span></div></td>
        <td class="hide-sm num muted">${s.status === 'online' ? `${s.cpu}%` : '—'}</td><td class="hide-sm muted">${dur(s.uptime)}</td><td class="hide-sm num muted">${s.restarts}</td>
        <td><div class="actions">${s.status === 'online' ? `<button class="btn sm icon" title="Restart" data-svc="${esc(s.name)}" data-a="restart">${icon('refresh')}</button>${s.name !== 'panel' ? `<button class="btn sm icon" title="Stop" data-svc="${esc(s.name)}" data-a="stop">${icon('stop')}</button>` : ''}` : `<button class="btn sm" data-svc="${esc(s.name)}" data-a="start">${icon('play')}Start</button>`}<button class="btn sm" data-logs="${esc(s.name)}">${icon('log')}<span class="hide-sm">Logs</span></button></div></td></tr>`).join('')}
      </tbody></table></div></div>`;
  },
  bind() {
    bindSvc(() => go('services'));
    $$('[data-logs]').forEach((b) => { b.onclick = async () => {
      const name = b.dataset.logs;
      const d = dialog({ title: `Logs · ${esc(name)}`, wide: true, body: '<div class="seg mb" id="lseg"><button data-k="out" class="on">Output</button><button data-k="err">Errors</button></div><pre class="logs" id="lbox">Loading…</pre>' });
      const l = await api(`/api/services/${name}/logs`).catch((e) => ({ out: e.message }));
      const sh = (k) => { $$('#lseg button', d).forEach((x) => x.classList.toggle('on', x.dataset.k === k)); const box = $('#lbox', d); box.textContent = (l[k] || '').trim() || 'Nothing logged yet.'; box.scrollTop = box.scrollHeight; };
      $$('#lseg button', d).forEach((x) => { x.onclick = () => sh(x.dataset.k); }); sh('out');
    }; });
  },
};

// ============ Backups ============
PAGES.backups = {
  title: 'Backups', sub: 'Saved in ~/backups on the phone',
  async render() {
    const [list, sites, dbs] = await Promise.all([api('/api/backups'), api('/api/sites'), api('/api/databases').catch(() => [])]);
    const total = list.reduce((a, b) => a + b.size, 0);
    return `<div class="card mt rise"><div class="card-body"><form id="bkForm" class="row wrap" style="gap:12px">
        <div style="flex:1;min-width:220px"><div class="small muted" style="margin-bottom:6px;font-weight:550">Back up</div>
        <select name="what" required>${sites.length || dbs.length ? '' : '<option value="">Nothing to back up yet</option>'}${sites.length ? `<optgroup label="Websites">${sites.map((s) => `<option value="site:${esc(s.name)}">${esc(s.name)} — files</option>`).join('')}</optgroup>` : ''}${dbs.length ? `<optgroup label="Databases">${dbs.map((x) => `<option value="db:${esc(x.name)}">${esc(x.name)} — SQL dump</option>`).join('')}</optgroup>` : ''}</select></div>
        <button class="btn primary" style="align-self:flex-end;height:38px" ${sites.length || dbs.length ? '' : 'disabled'}>${icon('archive')}Create backup</button>
        <label class="btn" style="align-self:flex-end;height:38px;cursor:pointer" title="Upload a backup made earlier (…-site-…tar.gz or …-db-…sql.gz)">${icon('upload')}Upload backup<input type="file" id="bkUp" accept=".gz" hidden></label></form></div></div>
      ${list.length ? `<div class="card mt rise" style="--i:1"><div class="card-head"><h2>${plural(list.length, 'backup')}</h2><span class="hint small muted">${bytes(total)} total</span></div><div class="table-wrap" style="margin-top:8px"><table>
        <thead><tr><th>File</th><th>Type</th><th class="hide-sm">Size</th><th class="hide-sm">Created</th><th></th></tr></thead><tbody>
        ${list.map((b) => `<tr><td><div class="ident"><span class="tile">${icon(b.kind === 'db' ? 'db' : 'globe')}</span><span class="mono small" style="word-break:break-all">${esc(b.file)}</span></div></td><td><span class="tag">${b.kind === 'db' ? 'Database' : 'Website'}</span></td><td class="hide-sm num muted">${bytes(b.size)}</td><td class="hide-sm muted">${ago(b.created)}</td>
        <td><div class="actions"><button class="btn sm" data-restore="${esc(b.file)}" data-kind="${b.kind}" data-name="${esc(b.name)}">${icon('refresh')}<span class="hide-sm">Restore</span></button><a class="btn sm icon" title="Download" href="/api/backups/${encodeURIComponent(b.file)}/download">${icon('download')}</a><button class="btn sm icon danger" title="Delete" data-del="${esc(b.file)}">${icon('trash')}</button></div></td></tr>`).join('')}
        </tbody></table></div></div>` : `<div class="card empty mt rise" style="--i:1"><div class="ico">${icon('archive')}</div><h3>No backups yet</h3><p>Back up a website's files or a database dump. Download them to keep a copy off the phone.</p></div>`}`;
  },
  bind() {
    const f = $('#bkForm');
    f.onsubmit = (e) => { e.preventDefault(); const [kind, name] = f.what.value.split(':'); if (!name) return; busy($('button', f), async () => { const r = await api('/api/backups', { method: 'POST', body: { kind, name } }); toast(`Backup created · ${r.file}`); go('backups'); }); };
    $$('[data-restore]').forEach((b) => { b.onclick = async () => {
      const site = b.dataset.kind === 'site';
      if (!(await confirmBox({ title: `Restore ${esc(b.dataset.name)}?`, text: site ? `The current files in <code>~/sites/${esc(b.dataset.name)}</code> move to the <b>recycle bin</b> (you can get them back), then this backup's files are put in place.` : `Tables in the <b>${esc(b.dataset.name)}</b> database are <b>replaced</b> with the ones in this backup. Make a fresh backup first if you're unsure.`, ok: 'Restore', danger: !site }))) return;
      const r = await api(`/api/backups/${encodeURIComponent(b.dataset.restore)}/restore`, { method: 'POST' }).catch((e) => toast(e.message, true));
      if (r) jobDialog(`Restoring ${b.dataset.name}`, r.job, { onDone: () => go('backups') });
    }; });
    $('#bkUp').onchange = (e) => { const f = e.target.files[0]; if (f) uploadFile(`/api/backups/upload?name=${encodeURIComponent(f.name)}`, f).then(() => { toast(`Uploaded ${f.name}`); go('backups'); }).catch((er) => toast(er.message, true)); };
    $$('[data-del]').forEach((b) => { b.onclick = async () => { if (!(await confirmBox({ title: 'Delete backup?', text: `<code>${esc(b.dataset.del)}</code> will be permanently removed from the phone. This cannot be undone.`, ok: 'Delete', danger: true }))) return; await api(`/api/backups/${encodeURIComponent(b.dataset.del)}`, { method: 'DELETE' }).then(() => { toast('Backup deleted'); go('backups'); }).catch((e) => toast(e.message, true)); }; });
  },
};

// ============ Security ============
PAGES.security = {
  title: 'Security', sub: 'Logins, activity and sessions', refresh: 30000,
  async render() {
    const [s, sess] = await Promise.all([api('/api/security'), api('/api/sessions')]);
    const ev = s.events; const logins = ev.filter((e) => e.kind === 'login').length; const fails = ev.filter((e) => e.kind === 'failed' || e.kind === 'invalid').length;
    const ips = {}; ev.filter((e) => e.kind === 'login').forEach((e) => { ips[e.ip] = (ips[e.ip] || 0) + 1; });
    const ipList = Object.entries(ips).sort((a, b) => b[1] - a[1]);
    const label = { login: ['ok', 'Login'], failed: ['bad', 'Failed'], invalid: ['bad', 'Invalid user'], logout: ['', 'Logout'] };
    return `<div class="grid g-3 mt">
        ${kpi({ i: 0, icon: 'key', label: 'SSH logins', count: logins, foot: 'recent history' })}
        ${kpi({ i: 1, icon: 'alert', label: 'Failed attempts', count: fails, foot: fails ? '<span style="color:var(--bad)">Review the IPs below</span>' : 'Nothing suspicious' })}
        ${kpi({ i: 2, icon: 'monitor', label: 'Panel sessions', count: sess.length, foot: 'signed-in browsers' })}
      </div>
      <div class="grid g-main mt">
        <div class="card rise" style="--i:3"><div class="card-head"><h2>SSH logins · 7 days</h2><span class="legend hint"><span style="--c:var(--accent)">Successful</span><span style="--c:var(--bad)">Failed</span></span></div>
          <div class="card-body">${chart({ type: 'bars', height: 180, values: s.daily, stack: [{ key: 'login', label: 'Successful', color: '--accent' }, { key: 'failed', label: 'Failed', color: '--bad' }], labels: s.daily.map((d) => new Date(d.day).toLocaleDateString([], { weekday: 'short' })), tips: s.daily.map((d) => new Date(d.day).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' })) })}</div></div>
        <div class="card rise" style="--i:4"><div class="card-head"><h2>Where logins come from</h2></div><div class="card-body"><div class="list">${ipList.map(([ip, n]) => `<div class="li"><span class="tile" style="width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:var(--surface-2)">${icon('monitor')}</span><span class="grow1 mono small">${esc(ip)}</span><b class="num">${n}</b></div>`).join('') || '<div class="muted small">No logins recorded yet</div>'}</div></div></div>
      </div>
      <div class="grid g-main mt">
        <div class="card rise" style="--i:5"><div class="card-head"><h2>SSH history</h2><span class="hint small muted">Only reachable over Tailscale</span></div><div class="table-wrap" style="margin-top:6px;max-height:420px;overflow:auto"><table>
          <thead><tr><th>Time</th><th>Event</th><th class="hide-sm">User</th><th>From</th></tr></thead><tbody>
          ${ev.slice(0, 80).map((e) => `<tr><td class="num small">${esc(e.time.slice(0, 14))}</td><td><span class="badge ${label[e.kind][0]} ${e.kind === 'logout' ? 'plain' : ''}">${label[e.kind][1]}</span></td><td class="hide-sm small">${esc(e.user)}</td><td class="mono small">${esc(e.ip)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No SSH events yet</td></tr>'}
          </tbody></table></div></div>
        <div class="stack">
          <div class="card rise" style="--i:6"><div class="card-head"><h2>Signed-in browsers</h2>${sess.length > 1 ? '<button class="btn sm hint" id="revoke">Sign out others</button>' : ''}</div><div class="card-body"><div class="list">${sess.map((x) => `<div class="li"><span class="dot ${x.current ? 'ok' : ''}"></span><div class="grow1"><div class="small" style="font-weight:550">${esc(browserName(x.ua))}${x.current ? ' <span class="badge ok plain" style="height:18px;font-size:11px">This one</span>' : ''}</div><div class="tiny muted">${esc(x.ip)} · ${ago(x.created)}</div></div></div>`).join('')}</div></div></div>
          <div class="card rise" style="--i:7"><div class="card-head"><h2>Panel activity</h2></div><div class="card-body" style="max-height:330px;overflow:auto"><div class="timeline">${s.activity.slice(0, 40).map((a) => `<div class="tl" style="--c:${a.action.includes('fail') || a.action.includes('delete') ? 'var(--bad)' : a.action.startsWith('login') ? 'var(--accent)' : 'var(--warm)'}"><b>${esc(actionLabel(a.action))}</b> ${a.detail ? `<span class="muted small">${esc(a.detail)}</span>` : ''}<div class="when">${new Date(a.t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${esc(a.ip)}</div></div>`).join('') || '<div class="muted small">No activity yet</div>'}</div></div></div>
        </div>
      </div>`;
  },
  bind() { const r = $('#revoke'); if (r) r.onclick = () => busy(r, async () => { const x = await api('/api/sessions/revoke-others', { method: 'POST' }); toast(`Signed out ${plural(x.revoked, 'other session')}`); go('security'); }); },
};
function browserName(ua) { const b = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser'; const o = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : ''; return o ? `${b} on ${o}` : b; }

// ============ Settings ============
const ROADMAP = [
  ['cloud', 'Custom domains + HTTPS', 'Point yourname.com at a site through a Cloudflare Tunnel — no port forwarding.'],
  ['wp', 'One-click WordPress', 'Download WordPress, create its database and wire up wp-config automatically.'],
  ['git', 'Deploy from GitHub', 'Pull a repo into a site and rebuild on every push.'],
  ['clock', 'Cron jobs', 'Run your own scripts on a schedule, managed from the panel.'],
  ['smartphone', 'Battery & temperature', 'Watch the phone\'s charge and heat — and alert before it overheats.'],
  ['terminal', 'Web terminal', 'A Termux shell inside the panel, for when you need a command.'],
  ['box', 'One-click apps', 'Uptime Kuma, Ghost and more, installed with a button.'],
  ['zap', 'Auto-start on boot', 'Bring every service back after the phone restarts (needs Termux:Boot).'],
];
PAGES.settings = {
  title: 'Settings', sub: 'Profile, appearance and account',
  async render(tab = 'profile') {
    const p = ME.profile;
    const isAdmin = canDo('admin');
    const al = isAdmin ? await api('/api/alerts') : { telegram: {} };
    const users = isAdmin ? await api('/api/users') : [];
    const upd = isAdmin ? await api('/api/update') : null;
    const tw = ME.twoFactor || { enabled: false };
    const tog = (k, label, help) => `<div class="li"><div class="grow1"><b style="font-weight:550">${label}</b><div class="small muted">${help}</div></div><label class="switch"><input type="checkbox" data-al="${k}" ${al[k] ? 'checked' : ''}><span></span></label></div>`;
    const accents = [['teal', '#0f766e'], ['indigo', '#4f46e5'], ['blue', '#1d6fd6'], ['green', '#3f7d1e'], ['amber', '#b45309'], ['rose', '#be3a5a']];
    const themes = [['light', 'Light', '#f6f5f1', '#ebe8e1', '#d9d5cc'], ['dark', 'Dark', '#121211', '#1f1f1d', '#34332f'], ['system', 'System', 'linear-gradient(90deg,#f6f5f1 50%,#121211 50%)', 'linear-gradient(90deg,#ebe8e1 50%,#1f1f1d 50%)', '#8d897f']];
    return `<div class="settings mt">
      <nav>${[['profile', 'user', 'Profile'], ['appearance', 'palette', 'Appearance'], ['account', 'lock', 'Account & security'], ...(isAdmin ? [['users', 'users', 'Users & roles'], ['alerts', 'bell', 'Alerts'], ['updates', 'download', 'Updates']] : []), ['about', 'sparkle', 'About & roadmap']].map(([k, ic, n]) => `<a data-tab="${k}" class="${k === tab ? 'active' : ''}">${icon(ic)}${n}</a>`).join('')}</nav>
      <div>
        <section data-sec="profile" class="${tab === 'profile' ? 'on' : ''}"><div class="card"><div class="card-body">
          <div class="row" style="gap:16px;padding:6px 0 18px;border-bottom:1px solid var(--border)"><span class="avatar lg" id="pvAvatar">${esc(initials(p.displayName))}</span><div><div style="font-size:18px;font-weight:650" id="pvName">${esc(p.displayName)}</div><div class="muted small">Signed in as <span class="mono">${esc(ME.user)}</span> · ${esc(ME.host)}</div></div></div>
          <form id="profForm">
            <div class="set-row"><div><h4>Display name</h4><p>Shown in the sidebar and greeting.</p></div><input name="displayName" value="${esc(p.displayName)}" maxlength="40"></div>
            <div class="set-row"><div><h4>Email</h4><p>Optional. Used later for alerts.</p></div><input name="email" type="email" value="${esc(p.email)}" placeholder="you@example.com"></div>
            <div class="row" style="justify-content:flex-end;padding-top:14px"><button class="btn primary">Save profile</button></div>
          </form></div></div></section>

        <section data-sec="appearance" class="${tab === 'appearance' ? 'on' : ''}"><div class="card"><div class="card-body">
          <div class="set-row"><div><h4>Theme</h4><p>Follow your device or pick one.</p></div><div class="theme-cards">${themes.map(([k, n, bg, side, line]) => `<button class="theme-card ${p.theme === k ? 'on' : ''}" data-theme-pick="${k}"><div class="pv" style="--pv-bg:${bg};--pv-side:${side};--pv-line:${line}"><div class="s"></div><div class="m"><i></i><i></i><i style="width:70%"></i></div></div><b>${n}</b></button>`).join('')}</div></div>
          <div class="set-row"><div><h4>Accent colour</h4><p>Used for buttons, charts and highlights.</p></div><div class="swatches">${accents.map(([k, c]) => `<button class="swatch ${p.accent === k ? 'on' : ''}" style="background:${c}" data-accent="${k}" title="${k}" aria-label="${k}"></button>`).join('')}</div></div>
          <div class="set-row"><div><h4>Density</h4><p>Compact fits more on small screens.</p></div><div><div class="seg" id="densSeg">${['comfortable', 'compact'].map((k) => `<button data-d="${k}" class="${p.density === k ? 'on' : ''}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div></div>
        </div></div></section>

        ${isAdmin ? `<section data-sec="users" class="${tab === 'users' ? 'on' : ''}"><div class="stack">
          <div class="card"><div class="card-head"><h2>${icon('users')} People with access</h2><button class="btn sm primary hint" id="addUser">${icon('plus')}Add user</button></div>
            <div class="table-wrap" style="margin-top:8px"><table><thead><tr><th>User</th><th>Role</th><th class="hide-sm">Last sign-in</th><th></th></tr></thead><tbody>
            ${users.map((u) => `<tr style="${u.disabled ? 'opacity:.55' : ''}"><td><div class="ident"><span class="avatar" style="width:30px;height:30px;font-size:11.5px">${esc(initials(u.displayName))}</span><div><b>${esc(u.displayName)}</b>${u.owner ? ' <span class="tag">Owner</span>' : ''}${u.id === ME.id ? ' <span class="tag">You</span>' : ''}${u.disabled ? ' <span class="badge bad plain">Disabled</span>' : ''}<div class="tiny muted mono">${esc(u.username)}${u.twoFactor ? ' · 2FA ✓' : ''}</div></div></div></td>
              <td><span class="role ${u.role}">${u.role}</span></td><td class="hide-sm small muted">${u.lastLogin ? `${ago(u.lastLogin)} · ${esc(u.lastIp || '')}` : 'never'}</td>
              <td><div class="actions">${u.id !== ME.id && !u.owner ? `<button class="btn sm icon ghost" data-umenu="${u.id}">${icon('dots')}</button>` : ''}</div></td></tr>`).join('')}
            </tbody></table></div></div>
          <div class="card"><div class="card-body"><div class="grid g-3" style="gap:14px">
            <div><span class="role admin">admin</span><p class="small muted" style="margin:8px 0 0">Everything: users, alerts, terminal, cron, updates, all files.</p></div>
            <div><span class="role developer">developer</span><p class="small muted" style="margin:8px 0 0">Websites, deploys, databases, backups, apps, files in <code>~/sites</code>, logs. Build commands run code — only give this to people you trust.</p></div>
            <div><span class="role viewer">viewer</span><p class="small muted" style="margin:8px 0 0">Read-only: dashboards, sites, monitoring, analytics.</p></div>
          </div></div></div>
        </div></section>
        <section data-sec="updates" class="${tab === 'updates' ? 'on' : ''}"><div class="stack">
          <div class="card"><div class="card-head"><h2>${icon('sparkle')} Aru Phone Panel</h2><span class="hint"><span class="tag">v${esc(upd.version)}</span></span></div><div class="card-body">
            <p class="small muted" style="margin-top:0">Update the panel from a git repository that contains <code>panel/server.js</code> (for example your own GitHub copy of <code>phone-server</code>). The current version is backed up first, and a broken update is refused.</p>
            <form id="updF" class="grid g-2" style="gap:12px;align-items:end"><label class="field" style="margin:0">Repository<input name="repo" value="${esc(upd.repo)}" placeholder="https://github.com/you/phone-server"></label><label class="field" style="margin:0">Branch<input name="branch" value="${esc(upd.branch)}"></label><div class="row" style="grid-column:1/-1"><button class="btn">Save</button><button type="button" class="btn primary" id="updRun" ${upd.repo ? '' : 'disabled'}>${icon('download')}Update now</button><button type="button" class="btn ghost" id="updBk">${icon('archive')}Back up current version</button></div></form>
            ${upd.backups.length ? `<div class="small muted" style="margin:18px 0 6px;font-weight:550">Saved versions</div><div class="list">${upd.backups.map((b) => `<div class="li small"><span class="grow1 mono">${esc(b.file)}</span><span class="muted">${bytes(b.size)}</span><button class="btn sm" data-rb="${esc(b.file)}">Restore</button></div>`).join('')}</div>` : ''}
          </div></div>
          <div class="card"><div class="card-head"><h2>${icon('box')} Termux packages</h2><span class="hint small muted">nginx, PHP, MariaDB, Node, cloudflared…</span></div><div class="card-body">
            ${upd.upgradable ? (upd.upgradable.list.length ? `<div class="list mb">${upd.upgradable.list.slice(0, 40).map((p) => `<div class="li small"><b class="grow1 mono">${esc(p.name)}</b><span class="muted mono">${esc(p.from)} → <b style="color:var(--ok)">${esc(p.to)}</b></span></div>`).join('')}</div>` : '<p class="small" style="margin-top:0;color:var(--ok)">✓ Everything is up to date.</p>') : '<p class="small muted" style="margin-top:0">Check what can be updated.</p>'}
            <div class="row"><button class="btn" id="pkgCheck">${icon('refresh')}Check for updates</button>${upd.upgradable && upd.upgradable.list.length ? `<button class="btn primary" id="pkgUp">${icon('download')}Update ${plural(upd.upgradable.list.length, 'package')}</button>` : ''}</div>
            <p class="small muted">Services restart afterwards. Best done when nobody is using the sites. ${upd.upgradable ? `Checked ${ago(upd.upgradable.at)}.` : ''}</p>
          </div></div>
        </div></section>` : ''}

        <section data-sec="alerts" class="${tab === 'alerts' ? 'on' : ''}"><div class="stack">
          <div class="card"><div class="card-head"><h2>${icon('bell')} Telegram</h2><span class="hint row">${al.telegram.enabled && al.telegram.hasToken && al.telegram.chatId ? '<span class="badge ok">Connected</span>' : '<span class="badge">Off</span>'}</span></div><div class="card-body">
            <details ${al.telegram.hasToken ? '' : 'open'} style="margin-bottom:14px"><summary class="small" style="cursor:pointer;font-weight:550">How to get a bot token and chat ID (2 minutes)</summary>
              <ol class="steps mt"><li>In Telegram, open <b>@BotFather</b>, send <code>/newbot</code>, pick a name. It replies with a <b>token</b> like <code>123456:ABC-xyz…</code>.</li><li>Open your new bot and press <b>Start</b> (send it any message).</li><li>Open <b>@userinfobot</b> and press Start — it replies with your <b>Id</b> number. That's the chat ID.</li><li>Paste both below and press <b>Send test</b>.</li></ol></details>
            <form id="tgForm"><div class="grid g-2" style="gap:12px">
              <label class="field">Bot token<input name="token" type="password" autocomplete="off" placeholder="${al.telegram.hasToken ? `saved (${esc(al.telegram.tokenHint)}) — paste to replace` : '123456:ABC-…'}"></label>
              <label class="field">Chat ID<input name="chatId" value="${esc(al.telegram.chatId)}" placeholder="123456789" autocomplete="off"></label></div>
              <div class="row between wrap"><label class="row small" style="gap:10px;cursor:pointer"><label class="switch"><input type="checkbox" name="enabled" ${al.telegram.enabled ? 'checked' : ''}><span></span></label>Send alerts to Telegram</label>
              <div class="row"><button type="button" class="btn" id="tgTest">${icon('zap')}Send test</button><button class="btn primary">Save</button></div></div><div class="err" id="tgErr"></div></form>
          </div></div>
          <div class="card"><div class="card-head"><h2>When to alert</h2></div><div class="card-body"><div class="list">
            ${tog('siteDown', 'Website or monitor goes down', 'And again when it comes back up.')}
            ${tog('serviceDown', 'Service crashes', 'Including watchdog restarts.')}
            ${tog('failedLogin', 'Failed logins', 'Wrong panel password or failed SSH login.')}
            ${tog('backupFail', 'Scheduled backup fails', '')}
            <div class="li"><div class="grow1"><b style="font-weight:550">Memory above</b><div class="small muted">Checked every 15 seconds, at most once per 30 min.</div></div><select data-num="ramPct" style="width:100px">${[75, 80, 85, 90, 95].map((n) => `<option ${al.ramPct === n ? 'selected' : ''}>${n}</option>`).join('')}</select><span class="small muted">%</span></div>
            <div class="li"><div class="grow1"><b style="font-weight:550">Storage above</b><div class="small muted">At most every 6 hours.</div></div><select data-num="diskPct" style="width:100px">${[80, 85, 90, 95].map((n) => `<option ${al.diskPct === n ? 'selected' : ''}>${n}</option>`).join('')}</select><span class="small muted">%</span></div>
          </div><p class="small muted" style="margin:12px 0 0">Every alert also appears under the ${icon('bell')} bell at the top.</p></div></div>
        </div></section>

        <section data-sec="account" class="${tab === 'account' ? 'on' : ''}"><div class="stack">
          <div class="card"><div class="card-head"><h2>${icon('smartphone')} Two-step login</h2><span class="hint">${tw.enabled ? '<span class="badge ok">On</span>' : '<span class="badge warn">Off</span>'}</span></div><div class="card-body row between wrap" style="gap:14px">
            <div style="flex:1;min-width:220px"><p style="margin:0;color:var(--text-2)">${tw.enabled ? `A code from your authenticator app is required at every sign-in. <span class="muted">${tw.recoveryLeft} recovery codes left.</span>` : 'Add a 6-digit code from an authenticator app on top of your password. Even if your password leaks, nobody can sign in without your phone.'}</p></div>
            ${tw.enabled ? '<button class="btn danger" id="tfaOffBtn">Turn off</button>' : `<button class="btn primary" id="tfaOnBtn">${icon('lock')}Turn on</button>`}</div></div>
          <div class="card"><div class="card-head"><h2>Change password</h2></div><div class="card-body"><form id="pwForm">
            <label class="field">Current password<input type="password" name="current" required autocomplete="current-password"></label>
            <div class="grid g-2" style="gap:12px"><label class="field">New password<input type="password" name="next" minlength="8" required autocomplete="new-password"></label><label class="field">Confirm<input type="password" name="confirm" minlength="8" required autocomplete="new-password"></label></div>
            <div class="meter" style="margin:-4px 0 6px"><span id="pwStr" style="width:0;transition:width .3s,background .3s"></span></div><div class="small muted" id="pwHint">Use 12+ characters with a mix of words and numbers.</div>
            <div class="err" id="pwErr"></div><button class="btn primary">Update password</button></form></div></div>
          <div class="card"><div class="card-head"><h2>Username</h2></div><div class="card-body"><form id="unForm" class="grid g-2" style="gap:12px;align-items:end">
            <label class="field" style="margin:0">New username<input name="username" value="${esc(ME.user)}" required pattern="[A-Za-z0-9_.\\-]{3,30}"></label>
            <label class="field" style="margin:0">Password<input type="password" name="password" required autocomplete="current-password"></label>
            <div class="err" id="unErr" style="grid-column:1/-1"></div><div><button class="btn">Change username</button></div></form></div></div>
        </div></section>

        <section data-sec="about" class="${tab === 'about' ? 'on' : ''}"><div class="stack">
          <div class="card"><div class="card-body"><div class="list">
            <div class="li"><span class="grow1 muted">Version</span><b>Aru Phone Panel ${esc(ME.version)}</b></div>
            <div class="li"><span class="grow1 muted">Address</span><span class="mono">${esc(ME.host)}:8000</span></div>
            <div class="li"><span class="grow1 muted">Terminal command</span><code>panel</code></div>
            <div class="li"><span class="grow1 muted">Shortcuts</span><span class="small"><kbd>Ctrl K</kbd> command menu · <kbd>Esc</kbd> close</span></div>
          </div></div></div>
          <div class="card"><div class="card-body row between wrap" style="gap:14px"><div class="row" style="gap:14px"><span class="avatar lg" style="background:linear-gradient(135deg,var(--accent),var(--warm))">AB</span><div><div class="small muted">Made with ♥ by</div><div style="font-size:17px;font-weight:650">${esc(CREDITS.author)}</div><div class="small muted">Open source · MIT licence</div></div></div>
            <div class="row wrap" style="gap:8px">${CREDITS.links.filter((l) => !l.url.includes('__')).map((l) => `<a class="btn sm" href="${esc(l.url)}" target="_blank" rel="noopener">${icon(l.icon)}${esc(l.label)}</a>`).join('')}</div></div></div>
          <div class="card"><div class="card-head"><h2>Coming next</h2><span class="hint small muted">Ideas we can add — just ask</span></div><div class="card-body"><div class="roadmap">${ROADMAP.map(([ic, t, d], i) => `<div class="road rise" style="--i:${i}"><b>${icon(ic)}${t}</b><p>${d}</p></div>`).join('')}</div></div></div>
        </div></section>
      </div></div>`;
  },
  bind(tab) {
    $$('.settings nav a').forEach((a) => { a.onclick = () => { history.replaceState(null, '', `#settings/${a.dataset.tab}`); current.arg = a.dataset.tab; $$('.settings nav a').forEach((x) => x.classList.toggle('active', x === a)); $$('.settings section').forEach((s) => s.classList.toggle('on', s.dataset.sec === a.dataset.tab)); hydrate($('.settings')); }; });
    const pf = $('#profForm');
    pf.displayName.oninput = () => { $('#pvAvatar').textContent = initials(pf.displayName.value); $('#pvName').textContent = pf.displayName.value || 'Admin'; };
    pf.onsubmit = (e) => { e.preventDefault(); busy($('button', pf), async () => { await saveProfile({ displayName: pf.displayName.value, email: pf.email.value }); toast('Profile saved'); }); };
    $$('[data-theme-pick]').forEach((b) => { b.onclick = () => { $$('[data-theme-pick]').forEach((x) => x.classList.toggle('on', x === b)); saveProfile({ theme: b.dataset.themePick }); }; });
    $$('.swatch[data-accent]').forEach((b) => { b.onclick = () => { $$('.swatch[data-accent]').forEach((x) => x.classList.toggle('on', x === b)); saveProfile({ accent: b.dataset.accent }); }; });
    $$('#densSeg button').forEach((b) => { b.onclick = () => { $$('#densSeg button').forEach((x) => x.classList.toggle('on', x === b)); saveProfile({ density: b.dataset.d }); }; });
    const f = $('#pwForm');
    f.next.oninput = () => { const v = f.next.value; let sc = 0; if (v.length >= 8) sc++; if (v.length >= 12) sc++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) sc++; if (/\d/.test(v)) sc++; if (/[^A-Za-z0-9]/.test(v)) sc++; const bar = $('#pwStr'); bar.style.width = `${sc * 20}%`; bar.style.background = sc <= 2 ? 'var(--bad)' : sc === 3 ? 'var(--warn)' : 'var(--ok)'; $('#pwHint').textContent = ['Too short', 'Weak', 'Okay', 'Good', 'Strong', 'Excellent'][sc]; };
    f.onsubmit = (e) => { e.preventDefault(); if (f.next.value !== f.confirm.value) { $('#pwErr').textContent = 'Passwords do not match'; return; } busy($('button', f), async () => { try { await api('/api/password', { method: 'POST', body: { current: f.current.value, next: f.next.value } }); toast('Password changed — please sign in again'); showLogin(); } catch (err) { $('#pwErr').textContent = err.message; } }); };
    const on2 = $('#tfaOnBtn'), off2 = $('#tfaOffBtn');
    if (on2) on2.onclick = setup2fa; if (off2) off2.onclick = disable2fa;
    const saveAl = (body, msg = 'Alert settings saved') => api('/api/alerts', { method: 'PUT', body }).then(() => toast(msg)).catch((e) => toast(e.message, true));
    $$('[data-al]').forEach((c) => { c.onchange = () => saveAl({ [c.dataset.al]: c.checked }); });
    $$('[data-num]').forEach((c) => { c.onchange = () => saveAl({ [c.dataset.num]: +c.value }); });
    bindUsersAndUpdates();
    const tg = $('#tgForm'); if (!tg) { const u0 = $('#unForm'); if (u0) bindUsername(u0); return; }
    tg.onsubmit = (e) => { e.preventDefault(); busy($('button.primary', tg), async () => { try { await api('/api/alerts', { method: 'PUT', body: { telegram: { token: tg.token.value, chatId: tg.chatId.value, enabled: tg.enabled.checked } } }); $('#tgErr').textContent = ''; toast('Telegram settings saved'); go('settings', 'alerts'); } catch (err) { $('#tgErr').textContent = err.message; } }); };
    $('#tgTest').onclick = (e) => busy(e.currentTarget, async () => { try { await api('/api/alerts/test', { method: 'POST', body: { token: tg.token.value, chatId: tg.chatId.value } }); $('#tgErr').textContent = ''; toast('Test message sent — check Telegram'); } catch (err) { $('#tgErr').textContent = err.message; } });
    bindUsername($('#unForm'));
  },
};
function bindUsername(u) {
  u.onsubmit = (e) => { e.preventDefault(); busy($('button', u), async () => { try { await api('/api/username', { method: 'POST', body: { username: u.username.value.trim(), password: u.password.value } }); ME.user = u.username.value.trim(); paintMe(); u.password.value = ''; toast('Username changed'); } catch (err) { $('#unErr').textContent = err.message; } }); };
}
function showNewPassword(title, username, pw) {
  const d = dialog({ title, body: `<div class="callout mb">${icon('key')}<div>Share this with <b>${esc(username)}</b> privately. It's shown only once — they'll be asked to change it after signing in.</div></div><label class="field">Username<div class="secret"><span>${esc(username)}</span></div></label><label class="field">Temporary password<div class="secret"><span>${esc(pw)}</span><button type="button" class="btn sm icon ghost" id="cpPw">${icon('copy')}</button></div></label><label class="field">Panel address<div class="secret"><span>http://${esc(ME.host)}:8000</span></div></label>`, foot: '<button class="btn primary" data-close>Done</button>' });
  $('#cpPw', d).onclick = (e) => copy(pw, e.currentTarget);
}
function bindUsersAndUpdates() {
  const add = $('#addUser');
  if (add) add.onclick = () => {
    const d = dialog({ title: 'Add a user', body: `<form id="uF"><div class="grid g-2" style="gap:12px"><label class="field">Username<input name="username" required pattern="[A-Za-z0-9_.\\-]{3,30}" autocomplete="off"></label><label class="field">Display name<input name="displayName" autocomplete="off"></label></div>
      <div class="small muted" style="margin:-2px 0 8px;font-weight:550">Role</div><div class="choice">${[['viewer', 'Viewer', 'Read-only'], ['developer', 'Developer', 'Sites, deploys, DBs'], ['admin', 'Admin', 'Everything']].map(([k, n, h], i) => `<label><input type="radio" name="role" value="${k}" ${i === 1 ? 'checked' : ''}>${n}<span class="help">${h}</span></label>`).join('')}</div><div class="err" id="uErr"></div></form>`, foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="uF" id="uBtn">Create user</button>' });
    const f = $('#uF', d); f.username.focus();
    f.onsubmit = (e) => { e.preventDefault(); busy($('#uBtn', d), async () => { try { const r = await api('/api/users', { method: 'POST', body: { username: f.username.value.trim(), displayName: f.displayName.value.trim(), role: f.role.value } }); go('settings', 'users'); showNewPassword('User created', r.user.username, r.password); } catch (err) { $('#uErr', d).textContent = err.message; } }); };
  };
  $$('[data-umenu]').forEach((b) => { b.onclick = async (ev) => {
    ev.stopPropagation(); const list = await api('/api/users'); const u = list.find((x) => x.id === b.dataset.umenu); if (!u) return;
    const put = (body, msg) => api(`/api/users/${u.id}`, { method: 'PUT', body }).then((r) => { if (r.password) showNewPassword('Password reset', u.username, r.password); else toast(msg); go('settings', 'users'); }).catch((e) => toast(e.message, true));
    popMenu(b, [
      ...['admin', 'developer', 'viewer'].filter((r) => r !== u.role).map((r) => ({ icon: 'users', label: `Make ${r}`, run: () => put({ role: r }, `${u.username} is now ${r}`) })),
      '-',
      { icon: 'key', label: 'Reset password', run: async () => { if (await confirmBox({ title: `Reset password for ${esc(u.username)}?`, text: 'They will be signed out and get a new temporary password.', ok: 'Reset' })) put({ resetPassword: true }); } },
      ...(u.twoFactor ? [{ icon: 'smartphone', label: 'Turn off their 2-step login', run: () => put({ reset2fa: true }, '2-step login removed') }] : []),
      { icon: 'logout', label: 'Sign out everywhere', run: () => put({ signOut: true }, `${u.username} signed out`) },
      { icon: u.disabled ? 'check' : 'stop', label: u.disabled ? 'Enable account' : 'Disable account', run: () => put({ disabled: !u.disabled }, u.disabled ? 'Enabled' : 'Disabled') },
      { icon: 'trash', label: 'Delete user', run: async () => { if (!(await confirmBox({ title: `Delete ${esc(u.username)}?`, text: 'They lose access immediately. This cannot be undone.', ok: 'Delete', danger: true }))) return; api(`/api/users/${u.id}`, { method: 'DELETE' }).then(() => { toast('User deleted'); go('settings', 'users'); }).catch((e) => toast(e.message, true)); } },
    ]);
  }; });
  const uf = $('#updF');
  if (uf) {
    uf.onsubmit = (e) => { e.preventDefault(); api('/api/update', { method: 'PUT', body: { repo: uf.repo.value.trim(), branch: uf.branch.value.trim() } }).then(() => { toast('Saved'); go('settings', 'updates'); }).catch((er) => toast(er.message, true)); };
    $('#updRun').onclick = async () => { if (!(await confirmBox({ title: 'Update the panel?', text: 'The current version is backed up first. The panel restarts when done — reload the page afterwards.', ok: 'Update' }))) return; const r = await api('/api/update/panel', { method: 'POST' }).catch((e) => { toast(e.message, true); }); if (r) jobDialog('Updating Phone Panel', r.job, { onDone: (j) => { if (j.status === 'done') setTimeout(() => location.reload(), 4000); } }); };
    $('#updBk').onclick = (e) => busy(e.currentTarget, async () => { const r = await api('/api/update/backup', { method: 'POST' }); toast(`Saved ${r.file}`); go('settings', 'updates'); });
    $$('[data-rb]').forEach((b) => { b.onclick = async () => { if (!(await confirmBox({ title: 'Restore this version?', text: `<code>${esc(b.dataset.rb)}</code> replaces the current panel files. The panel restarts.`, ok: 'Restore' }))) return; await api('/api/update/rollback', { method: 'POST', body: { file: b.dataset.rb } }).then(() => { toast('Restored — reloading…'); setTimeout(() => location.reload(), 4000); }).catch((er) => toast(er.message, true)); }; });
    $('#pkgCheck').onclick = async () => { const r = await api('/api/update/check', { method: 'POST' }); jobDialog('Checking for updates', r.job, { onDone: () => { closeOverlay(); go('settings', 'updates'); } }); };
    const pu = $('#pkgUp'); if (pu) pu.onclick = async () => { if (!(await confirmBox({ title: 'Update Termux packages?', text: 'Maintenance mode turns on, packages upgrade, then nginx, PHP and MariaDB restart. Sites may be unavailable for a few minutes.', ok: 'Update' }))) return; const r = await api('/api/update/packages', { method: 'POST' }); jobDialog('Updating packages', r.job, { onDone: () => go('settings', 'updates') }); };
  }
}

// ============ notifications bell ============
const LEVEL_ICON = { ok: 'check', bad: 'alert', warn: 'alert', info: 'info' };
function setUnread(n) { const p = $('#bellPip'); p.textContent = n > 9 ? '9+' : n; p.classList.toggle('hidden', !n); }
async function refreshUnread() { try { const me = await api('/api/me'); setUnread(me.unread); } catch { /* ignore */ } }
setInterval(() => { if (ME && !document.hidden) refreshUnread(); }, 30000);
$('#bellBtn').addEventListener('click', async (e) => {
  e.stopPropagation();
  if ($('.notif-panel')) { $('.notif-panel').remove(); return; }
  const list = await api('/api/notifications').catch(() => []);
  const p = document.createElement('div'); p.className = 'notif-panel';
  p.innerHTML = `<header><b>Notifications</b><span class="muted small">${list.filter((n) => !n.read).length} new</span><button class="btn sm ghost" style="margin-left:auto" id="nRead">Mark all read</button><button class="btn sm icon ghost" title="Alert settings" id="nSet">${icon('gear')}</button></header>
    <div class="body">${list.map((n) => `<div class="nt ${n.level} ${n.read ? '' : 'unread'}"><span class="ic">${icon(LEVEL_ICON[n.level] || 'info')}</span><div style="min-width:0"><b>${esc(n.title)}</b>${n.body ? `<p>${esc(n.body)}</p>` : ''}<span class="tiny faint">${ago(n.t)}</span></div></div>`).join('') || `<div class="empty" style="padding:30px 10px"><div class="ico">${icon('bell')}</div><h3>All quiet</h3><p class="small">Alerts about downtime, crashes, logins and backups show up here.</p></div>`}</div>`;
  document.body.append(p);
  const r = $('#bellBtn').getBoundingClientRect();
  p.style.top = `${r.bottom + 8}px`; p.style.left = `${Math.max(10, Math.min(r.right - p.offsetWidth, window.innerWidth - p.offsetWidth - 10))}px`;
  $('#nRead', p).onclick = async () => { await api('/api/notifications/read', { method: 'POST' }); $$('.nt.unread', p).forEach((x) => x.classList.remove('unread')); setUnread(0); };
  $('#nSet', p).onclick = () => { p.remove(); go('settings', 'alerts'); };
  setTimeout(() => document.addEventListener('click', function off(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('click', off); } }), 0);
});

// ============ Monitoring ============
PAGES.monitoring = {
  title: 'Monitoring', sub: 'Uptime checks every minute', refresh: 30000,
  actions: () => `<button class="btn" id="chkNow">${icon('refresh')}<span class="hide-sm">Check now</span></button><button class="btn primary" id="addMon">${icon('plus')}<span class="hide-sm">Add monitor</span></button>`,
  bindActions() {
    $('#chkNow').onclick = (e) => busy(e.currentTarget, async () => { await api('/api/monitors/check', { method: 'POST' }); toast('All monitors checked'); go('monitoring'); });
    $('#addMon').onclick = addMonitor;
  },
  async render() {
    const mons = await api('/api/monitors');
    const down = mons.filter((m) => m.up === false).length;
    $('#cnt-down').textContent = down ? `${down} down` : '';
    $('#cnt-down').style.color = down ? 'var(--bad)' : '';
    if (!mons.length) return `<div class="card empty rise mt"><div class="ico">${icon('pulse')}</div><h3>Nothing to monitor yet</h3><p>Every running website is checked automatically. You can also watch any outside URL.</p><button class="btn primary" onclick="addMonitor()">${icon('plus')}Add monitor</button></div>`;
    const withUp = mons.filter((m) => m.uptime !== null);
    const avgUp = withUp.length ? withUp.reduce((a, m) => a + m.uptime, 0) / withUp.length : 0;
    const withMs = mons.filter((m) => m.avgMs !== null);
    const avgMs = withMs.length ? Math.round(withMs.reduce((a, m) => a + m.avgMs, 0) / withMs.length) : 0;
    const stripCls = (v) => (v < 0 ? '' : v === 100 ? 'ok' : v >= 90 ? 'part' : 'down');
    return `<div class="grid g-3 mt">
        ${kpi({ i: 0, icon: 'pulse', label: 'Up right now', value: `<span data-count="${mons.length - down}">0</span>`, small: `/ ${mons.length}`, foot: down ? `<span style="color:var(--bad)">${down} down</span>` : 'Everything is reachable' })}
        ${kpi({ i: 1, icon: 'shield', label: 'Uptime · 24h', value: `${avgUp.toFixed(2)}%`, foot: 'average across monitors' })}
        ${kpi({ i: 2, icon: 'clock', label: 'Response time', value: `${avgMs}<small>ms</small>`, foot: 'average when up' })}
      </div>
      <div class="card mt rise" style="--i:3">
        ${mons.map((m, i) => `<div class="mon">
          <div class="who"><span class="big-dot ${m.up === false ? 'bad' : m.up ? 'ok' : ''}"></span><div style="min-width:0"><b>${esc(m.name)} <span class="tag" style="margin-left:4px">${m.kind === 'site' ? 'Website' : 'URL'}</span></b><div class="url">${esc(m.kind === 'site' ? `${ME.host}:${m.url.split(':').pop().replace('/', '')}` : m.url)}</div></div></div>
          <div><div class="strip strip-anim">${m.strip.map((v, j) => `<span style="--i:${j}" class="${stripCls(v)}" title="${v < 0 ? 'No data' : `${v}% up`}"></span>`).join('')}</div><div class="row between tiny faint" style="margin-top:5px"><span>24h ago</span><span>${m.last ? `checked ${ago(m.last.t)}` : 'waiting for first check'}</span><span>now</span></div></div>
          <div class="row" style="gap:18px"><div class="stats"><div><b>${m.uptime === null ? '—' : `${m.uptime}%`}</b><span>uptime</span></div><div><b>${m.avgMs === null ? '—' : `${m.avgMs}ms`}</b><span>avg</span></div></div>
            ${m.kind === 'url' ? `<button class="btn sm icon ghost danger" title="Remove" data-delmon="${esc(m.id)}">${icon('trash')}</button>` : ''}</div>
        </div>`).join('')}
      </div>
      <div class="card mt rise" style="--i:4"><div class="card-head"><h2>Response time · 24h</h2></div><div class="card-body">${chart({ type: 'area', height: 210, fmt: (v) => `${Math.round(v)}ms`, times: (mons.find((m) => m.series.length) || { series: [] }).series.map((p) => p.t), series: mons.filter((m) => m.series.length).slice(0, 3).map((m, i) => ({ label: m.name, color: ['--accent', '--warm', '--ok'][i], values: m.series.map((p) => p.ms), fill: i ? 0.05 : 0.18, width: i ? 1.5 : 2 })) })}</div></div>
      <p class="small muted mt">A site counts as down after two failed checks in a row. Alerts go to the bell and to Telegram if it's set up in <a href="#settings/alerts">Settings → Alerts</a>.</p>`;
  },
  bind() { $$('[data-delmon]').forEach((b) => { b.onclick = async () => { if (!(await confirmBox({ title: 'Remove monitor?', text: 'Its uptime history will be deleted.', ok: 'Remove', danger: true }))) return; await api(`/api/monitors/${b.dataset.delmon}`, { method: 'DELETE' }); toast('Monitor removed'); go('monitoring'); }; }); },
};
function addMonitor() {
  const d = dialog({
    title: 'Watch a URL',
    body: `<form id="monForm"><label class="field">URL<input name="url" placeholder="https://example.com" required autocomplete="off"><span class="help">Any public http/https address. Your own websites are already monitored automatically.</span></label><label class="field">Name<input name="name" placeholder="My blog" maxlength="40"></label><div class="err" id="monErr"></div></form>`,
    foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="monForm" id="monBtn">Start monitoring</button>',
  });
  const f = $('#monForm', d); f.url.focus();
  f.onsubmit = (e) => { e.preventDefault(); busy($('#monBtn', d), async () => { try { await api('/api/monitors', { method: 'POST', body: { url: f.url.value, name: f.name.value } }); closeOverlay(); toast('Monitor added'); go('monitoring'); } catch (err) { $('#monErr', d).textContent = err.message; } }); };
}
window.addMonitor = addMonitor;

// ============ Services: watchdog card ============
{
  const base = PAGES.services.render; const baseBind = PAGES.services.bind;
  PAGES.services.render = async () => {
    const [wd, list] = await Promise.all([api('/api/watchdog'), api('/api/services')]);
    const names = [...new Set([...list.map((s) => s.name).filter((n) => n !== 'panel'), ...wd.keepAlive])];
    const card = `<div class="card mt rise" style="--i:4"><div class="card-head"><h2>${icon('shield')} Watchdog</h2><span class="hint row"><span class="small muted">${wd.enabled ? 'Watching every 30 s' : 'Off'}</span><label class="switch"><input type="checkbox" id="wdOn" ${wd.enabled ? 'checked' : ''}><span></span></label></span></div>
      <div class="card-body"><p class="small muted" style="margin:0 0 12px">Restarts a service if it crashes, stops or stops answering health checks (nginx, MariaDB, PHP). Services you stop yourself are left alone.</p>
      <div class="row wrap" style="gap:8px">${names.map((n) => `<label class="row small" style="gap:8px;padding:6px 10px;border:1px solid var(--border);border-radius:10px;cursor:pointer"><label class="switch" style="transform:scale(.8);margin:-3px"><input type="checkbox" data-keep="${esc(n)}" ${wd.keepAlive.includes(n) ? 'checked' : ''}><span></span></label>${esc(n)}${wd.userStopped.includes(n) ? ' <span class="faint tiny">(stopped by you)</span>' : ''}</label>`).join('')}</div>
      ${wd.events.length ? `<div class="small muted" style="margin:16px 0 6px;font-weight:550">Recent restarts</div><div class="list">${wd.events.slice(0, 5).map((a) => `<div class="li small"><span class="dot warn"></span><span class="grow1">${esc(a.detail)}</span><span class="faint">${ago(a.t)}</span></div>`).join('')}</div>` : ''}
      </div></div>
      ${wd.maintenance ? `<div class="banner rise">${icon('alert')}<div style="flex:1"><b>Maintenance mode is on.</b> <span class="small">The watchdog is paused (for installs or updates).</span></div><button class="btn sm" id="mntOff">Turn off</button></div>` : `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn sm ghost" id="mntOn">${icon('gear')}Maintenance mode</button></div>`}`;
    return (await base()) + card;
  };
  PAGES.services.bind = () => {
    baseBind();
    const save = (body) => api('/api/watchdog', { method: 'PUT', body }).then(() => toast('Watchdog updated')).catch((e) => toast(e.message, true));
    $('#wdOn').onchange = (e) => save({ enabled: e.target.checked });
    $$('[data-keep]').forEach((c) => { c.onchange = () => save({ keepAlive: $$('[data-keep]').filter((x) => x.checked).map((x) => x.dataset.keep) }); });
    const on = $('#mntOn'), off = $('#mntOff');
    if (on) on.onclick = () => save({ maintenance: true }).then(() => go('services'));
    if (off) off.onclick = () => save({ maintenance: false }).then(() => go('services'));
  };
}

// ============ Backups: schedules ============
{
  const base = PAGES.backups.render; const baseBind = PAGES.backups.bind;
  PAGES.backups.render = async () => {
    const sch = await api('/api/schedules');
    const card = `<div class="card mt rise"><div class="card-head"><h2>${icon('clock')} Automatic backups</h2><button class="btn sm primary hint" id="addSch">${icon('plus')}New schedule</button></div>
      <div class="card-body">${sch.length ? `<div class="list">${sch.map((s) => `<div class="li"><label class="switch"><input type="checkbox" data-sch="${s.id}" ${s.enabled ? 'checked' : ''}><span></span></label>
        <div class="grow1"><b style="font-weight:600">${esc(s.label)}</b> <span class="muted small">every day at <span class="mono">${esc(s.time)}</span> · keeps last ${s.keep}</span>
        <div class="tiny ${s.lastStatus === 'failed' ? '' : 'faint'}" style="${s.lastStatus === 'failed' ? 'color:var(--bad)' : ''}">${s.lastRun ? `Last run ${ago(s.lastRun)} — ${esc(s.lastMsg)}` : 'Not run yet'}</div></div>
        <button class="btn sm" data-runsch="${s.id}">${icon('play')}<span class="hide-sm">Run now</span></button><button class="btn sm icon ghost danger" data-delsch="${s.id}" title="Delete">${icon('trash')}</button></div>`).join('')}</div>`
        : `<p class="muted small" style="margin:0">No schedules yet. A nightly backup of everything, keeping the last 7, is a good start.</p>`}</div></div>`;
    return card + (await base());
  };
  PAGES.backups.bind = () => {
    baseBind();
    $('#addSch').onclick = addSchedule;
    $$('[data-sch]').forEach((c) => { c.onchange = () => api(`/api/schedules/${c.dataset.sch}`, { method: 'PUT', body: { enabled: c.checked } }).then(() => toast(c.checked ? 'Schedule on' : 'Schedule paused')); });
    $$('[data-runsch]').forEach((b) => { b.onclick = () => busy(b, async () => { const s = await api(`/api/schedules/${b.dataset.runsch}/run`, { method: 'POST' }); toast(s.lastMsg, s.lastStatus === 'failed'); go('backups'); }); });
    $$('[data-delsch]').forEach((b) => { b.onclick = async () => { if (!(await confirmBox({ title: 'Delete schedule?', text: 'Existing backup files are kept.', ok: 'Delete', danger: true }))) return; await api(`/api/schedules/${b.dataset.delsch}`, { method: 'DELETE' }); toast('Schedule deleted'); go('backups'); }; });
  };
}
async function addSchedule() {
  const [sites, dbs] = await Promise.all([api('/api/sites'), api('/api/databases').catch(() => [])]);
  const d = dialog({
    title: 'New backup schedule',
    body: `<form id="schForm"><label class="field">What to back up<select name="target"><option value="all">Everything — all websites and databases</option>${sites.length ? `<optgroup label="Websites">${sites.map((s) => `<option value="site:${esc(s.name)}">${esc(s.name)}</option>`).join('')}</optgroup>` : ''}${dbs.length ? `<optgroup label="Databases">${dbs.map((x) => `<option value="db:${esc(x.name)}">${esc(x.name)}</option>`).join('')}</optgroup>` : ''}</select></label>
      <div class="grid g-2" style="gap:12px"><label class="field">Every day at<input name="time" type="time" value="02:30" required></label><label class="field">Keep the last<select name="keep">${[3, 5, 7, 14, 30].map((n) => `<option value="${n}" ${n === 7 ? 'selected' : ''}>${n} backups</option>`).join('')}</select></label></div>
      <p class="small muted" style="margin:0">Older backups of the same item are deleted automatically. Night time is best — the phone is usually idle and charging.</p><div class="err" id="schErr"></div></form>`,
    foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="schForm" id="schBtn">Save schedule</button>',
  });
  const f = $('#schForm', d);
  f.onsubmit = (e) => { e.preventDefault(); busy($('#schBtn', d), async () => { try { await api('/api/schedules', { method: 'POST', body: { target: f.target.value, time: f.time.value, keep: +f.keep.value } }); closeOverlay(); toast('Schedule saved'); go('backups'); } catch (err) { $('#schErr', d).textContent = err.message; } }); };
}

// ============ 2FA dialogs ============
function loadQrLib() {
  if (window.qrcode) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
    s.onload = () => resolve(!!window.qrcode); s.onerror = () => resolve(false);
    document.head.append(s);
  });
}
async function setup2fa() {
  const d = dialog({ title: 'Turn on two-step login', body: `<form id="tfa1"><p class="small muted" style="margin:0 0 14px">Confirm your password to start.</p><label class="field">Password<input type="password" name="pw" required autocomplete="current-password"></label><div class="err" id="tfaErr"></div></form>`, foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="tfa1" id="tfaBtn">Continue</button>' });
  const f = $('#tfa1', d); f.pw.focus();
  f.onsubmit = (e) => { e.preventDefault(); busy($('#tfaBtn', d), async () => {
    let s; try { s = await api('/api/2fa/setup', { method: 'POST', body: { password: f.pw.value } }); } catch (err) { $('#tfaErr', d).textContent = err.message; return; }
    const hasQr = await loadQrLib();
    let qrSvg = '';
    if (hasQr) { const q = window.qrcode(0, 'M'); q.addData(s.uri); q.make(); qrSvg = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    const d2 = dialog({ title: 'Scan with your authenticator', wide: false, body: `<div class="row" style="gap:18px;align-items:flex-start;flex-wrap:wrap">${hasQr ? `<div class="qr">${qrSvg}</div>` : ''}<ol class="steps" style="flex:1;min-width:200px"><li>Open <b>Google Authenticator</b>, <b>Microsoft Authenticator</b>, <b>Authy</b> or <b>2FAS</b>.</li><li>Add an account and ${hasQr ? 'scan this QR code' : 'choose "enter a setup key"'}.</li><li>Type the 6-digit code it shows below.</li></ol></div>
      <label class="field mt">Setup key (if you can't scan)<div class="secret"><span>${esc(s.secret.replace(/(.{4})/g, '$1 ').trim())}</span><button type="button" class="btn sm icon ghost" id="cpKey">${icon('copy')}</button></div></label>
      <form id="tfa2"><label class="field">6-digit code<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123456" style="font-family:var(--mono);letter-spacing:.25em;font-size:18px" required></label><div class="err" id="tfaErr2"></div></form>`,
      foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="tfa2" id="tfaBtn2">Verify & turn on</button>' });
    $('#cpKey', d2).onclick = (ev) => copy(s.secret, ev.currentTarget);
    const f2 = $('#tfa2', d2); f2.code.focus();
    f2.onsubmit = (ev) => { ev.preventDefault(); busy($('#tfaBtn2', d2), async () => {
      try {
        const r = await api('/api/2fa/enable', { method: 'POST', body: { code: f2.code.value.replace(/\s/g, '') } });
        ME.twoFactor = { enabled: true, recoveryLeft: r.recovery.length };
        const d3 = dialog({ title: 'Save your recovery codes', body: `<div class="callout mb">${icon('alert')}<div>If you lose your authenticator, each of these codes lets you sign in <b>once</b>. They are <b>not shown again</b> — save them somewhere safe (not on this phone).</div></div><div class="recovery">${r.recovery.map((c) => `<span>${esc(c)}</span>`).join('')}</div><p class="small muted mt" style="margin-bottom:0">Locked out completely? Run <code>panel reset-2fa</code> in Termux.</p>`, foot: `<button class="btn" id="cpRec">${icon('copy')}Copy codes</button><button class="btn primary" data-close>I saved them</button>` });
        $('#cpRec', d3).onclick = (x) => copy(r.recovery.join('\n'), x.currentTarget);
        toast('Two-step login is on');
        if (current.page === 'settings') go('settings', 'account');
      } catch (err) { $('#tfaErr2', d2).textContent = err.message; }
    }); };
  }); };
}
function disable2fa() {
  const d = dialog({ title: 'Turn off two-step login', body: `<form id="tfaOff"><label class="field">Password<input type="password" name="pw" required autocomplete="current-password"></label><label class="field">Code from your app (or a recovery code)<input name="code" required autocomplete="one-time-code" style="font-family:var(--mono)"></label><div class="err" id="offErr"></div></form>`, foot: '<button class="btn" data-close>Cancel</button><button class="btn danger-solid" form="tfaOff" id="offBtn">Turn off</button>' });
  const f = $('#tfaOff', d); f.pw.focus();
  f.onsubmit = (e) => { e.preventDefault(); busy($('#offBtn', d), async () => { try { await api('/api/2fa/disable', { method: 'POST', body: { password: f.pw.value, code: f.code.value } }); ME.twoFactor = { enabled: false, recoveryLeft: 0 }; closeOverlay(); toast('Two-step login turned off'); go('settings', 'account'); } catch (err) { $('#offErr', d).textContent = err.message; } }); };
}

// ============ background job helper ============
async function followJob(id, onUpdate, deploySiteName) {
  for (let i = 0; i < 3600; i++) {
    await new Promise((r) => setTimeout(r, 1200));
    if (id) { const j = await api(`/api/jobs/${id}`).catch(() => null); if (!j) return { status: 'failed', log: [] }; onUpdate && onUpdate(j); if (j.status !== 'running') return j; }
    else { const d = await api(`/api/sites/${deploySiteName}/deploy-log`).catch(() => ({ running: false })); if (!d.running) return d; }
  }
  return { status: 'failed', log: [] };
}
function jobDialog(title, jobId, { onDone } = {}) {
  const d = dialog({ title, wide: true, body: `<div class="row mb" style="gap:10px"><span id="jStat" class="badge warn">Working…</span><span class="small muted">You can close this — the task keeps running on the phone.</span></div><pre class="logs" id="jLog">Starting…</pre><div id="jRes"></div>`, foot: '<button class="btn" data-close>Close</button>' });
  const box = $('#jLog', d);
  followJob(jobId, (j) => { box.textContent = j.log.join('\n'); box.scrollTop = box.scrollHeight; }).then((j) => {
    if (!document.body.contains(d)) { toast(j.status === 'done' ? `${title}: done` : `${title}: failed`, j.status !== 'done'); onDone && onDone(j); return; }
    $('#jStat', d).className = `badge ${j.status === 'done' ? 'ok' : 'bad'}`; $('#jStat', d).textContent = j.status === 'done' ? 'Done' : 'Failed';
    onDone && onDone(j, d);
  });
  return d;
}

// ============ Domains ============
PAGES.domains = {
  title: 'Domains', sub: 'Public links and your own domain, with HTTPS',
  async render() {
    const dm = await api('/api/domains');
    const n = dm.named;
    return `<div class="grid g-main mt">
      <div class="stack">
        <div class="card rise"><div class="card-head"><h2>${icon('zap')} Instant public links</h2><span class="hint small muted">no account needed</span></div>
          <div class="card-body"><p class="small muted" style="margin:0 0 6px">Each site gets a free <code>https://….trycloudflare.com</code> address. It changes when the tunnel restarts — great for testing or showing someone.</p>
          ${dm.sites.length ? `<div class="list">${dm.sites.map((s) => `<div class="li"><span class="dot ${s.quick && s.quickStatus === 'online' ? 'ok' : ''}"></span><div class="grow1" style="min-width:0"><b style="font-weight:600">${esc(s.name)}</b> <span class="tag ${s.type}">${TYPE_LABEL[s.type]}</span>${s.quick ? `<div class="small mono" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.quickUrl ? `<a href="${esc(s.quickUrl)}" target="_blank" rel="noopener">${esc(s.quickUrl)}</a>` : '<span class="muted">starting…</span>'}</div>` : ''}</div>
            ${s.quick ? `${s.quickUrl ? `<button class="btn sm icon ghost" data-copy="${esc(s.quickUrl)}" title="Copy">${icon('copy')}</button>` : ''}<button class="btn sm" data-q="${esc(s.name)}" data-on="0">Stop</button>` : `<button class="btn sm" data-q="${esc(s.name)}" data-on="1" ${s.enabled ? '' : 'disabled title="Start the site first"'}>${icon('zap')}Share</button>`}</div>`).join('')}</div>` : '<p class="muted small">Create a website first.</p>'}
          </div></div>
        <div class="card rise" style="--i:1"><div class="card-head"><h2>${icon('link')} Your domains</h2>${n.hasToken ? `<button class="btn sm primary hint" id="addMap">${icon('plus')}Add domain</button>` : ''}</div>
          <div class="card-body">${dm.domains.length ? `<div class="list">${dm.domains.map((d) => `<div class="li"><span class="dot ${n.status === 'online' ? 'ok' : ''}"></span><a class="grow1 mono" href="https://${esc(d.hostname)}" target="_blank" rel="noopener">${esc(d.hostname)}</a><span class="small muted">→ ${esc(d.site)} <span class="mono">:${(dm.sites.find((s) => s.name === d.site) || {}).port || '?'}</span></span><button class="btn sm icon ghost danger" data-unmap="${esc(d.hostname)}">${icon('trash')}</button></div>`).join('')}</div>` : `<p class="muted small" style="margin:0">${n.hasToken ? 'No domains yet. Add the hostnames you set up in Cloudflare so you can see them here.' : 'Connect Cloudflare (right) to use names like <code>shop.yourdomain.com</code>.'}</p>`}</div></div>
      </div>
      <div class="card rise" style="--i:2"><div class="card-head"><h2>${icon('cloud')} Cloudflare tunnel</h2><span class="hint">${n.hasToken ? statusBadge(n.status || 'starting') : '<span class="badge">Not connected</span>'}</span></div>
        <div class="card-body">
          ${n.hasToken ? `<p class="small muted" style="margin-top:0">Connected. Manage hostnames in Cloudflare → Zero Trust → Networks → Tunnels → your tunnel → <b>Public Hostname</b>. For each site use service type <b>HTTP</b> and URL <code>127.0.0.1:PORT</code>.</p>
            <div class="list mb">${dm.sites.map((s) => `<div class="li small"><span class="grow1">${esc(s.name)}</span><code>127.0.0.1:${s.port}</code><button class="btn sm icon ghost" data-copy="127.0.0.1:${s.port}">${icon('copy')}</button></div>`).join('')}</div>
            <div class="row"><button class="btn" id="tokRe">${icon('refresh')}Replace token</button><button class="btn danger" id="tokRm">Disconnect</button></div>
            ${n.log ? `<details class="mt"><summary class="small muted" style="cursor:pointer">Tunnel log</summary><pre class="logs mt" style="max-height:180px">${esc(n.log)}</pre></details>` : ''}`
          : `<ol class="steps"><li>Add your domain to a free <b>Cloudflare</b> account (it changes your domain's nameservers).</li><li>Open <b>Zero Trust → Networks → Tunnels → Create a tunnel</b> (type <i>Cloudflared</i>), name it.</li><li>On the install screen, copy the long <b>token</b> (the part after <code>--token</code>).</li><li>Paste it here. Then in <b>Public Hostname</b> add e.g. <code>shop.yourdomain.com</code> → <code>HTTP</code> → <code>127.0.0.1:PORT</code>.</li></ol>
            <form id="tokForm" class="mt"><label class="field">Tunnel token<input name="token" type="password" autocomplete="off" placeholder="eyJhIjoi…" required></label><div class="err" id="tokErr"></div><button class="btn primary">${icon('cloud')}Connect</button></form>
            <p class="small muted">HTTPS certificates are handled by Cloudflare automatically. Your panel itself is never exposed — only the sites you map.</p>`}
        </div></div>
    </div>`;
  },
  bind() {
    $$('[data-copy]').forEach((b) => { b.onclick = () => copy(b.dataset.copy, b); });
    $$('[data-q]').forEach((b) => { b.onclick = () => busy(b, async () => { const on = b.dataset.on === '1'; await api(`/api/domains/quick/${b.dataset.q}`, { method: 'POST', body: { on } }); toast(on ? 'Starting tunnel — the link appears in a few seconds' : 'Public link stopped'); go('domains'); if (on) setTimeout(() => current.page === 'domains' && go('domains'), 7000); }); });
    const tf = $('#tokForm'); if (tf) tf.onsubmit = (e) => { e.preventDefault(); busy($('button', tf), async () => { try { await api('/api/domains/token', { method: 'PUT', body: { token: tf.token.value } }); toast('Cloudflare tunnel connected'); go('domains'); } catch (err) { $('#tokErr').textContent = err.message; } }); };
    const re = $('#tokRe'); if (re) re.onclick = () => { const d = dialog({ title: 'Replace tunnel token', body: '<form id="tok2"><label class="field">New token<input name="token" type="password" required autocomplete="off"></label><div class="err" id="tok2Err"></div></form>', foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="tok2">Save</button>' }); const f = $('#tok2', d); f.onsubmit = (e) => { e.preventDefault(); api('/api/domains/token', { method: 'PUT', body: { token: f.token.value } }).then(() => { closeOverlay(); toast('Token replaced'); go('domains'); }).catch((err) => { $('#tok2Err', d).textContent = err.message; }); }; };
    const rm = $('#tokRm'); if (rm) rm.onclick = async () => { if (!(await confirmBox({ title: 'Disconnect Cloudflare?', text: 'Your custom domains stop working until you connect again.', ok: 'Disconnect', danger: true }))) return; await api('/api/domains/token', { method: 'DELETE' }); toast('Disconnected'); go('domains'); };
    const am = $('#addMap'); if (am) am.onclick = async () => {
      const sites = await api('/api/sites');
      const d = dialog({ title: 'Add a domain', body: `<form id="mapF"><label class="field">Hostname<input name="h" placeholder="shop.yourdomain.com" required autocomplete="off"><span class="help">Must also be added as a Public Hostname on your tunnel in Cloudflare.</span></label><label class="field">Website<select name="s">${sites.map((s) => `<option value="${esc(s.name)}">${esc(s.name)} (127.0.0.1:${s.port})</option>`).join('')}</select></label><div class="err" id="mapErr"></div></form>`, foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="mapF">Add</button>' });
      const f = $('#mapF', d); f.onsubmit = (e) => { e.preventDefault(); api('/api/domains/map', { method: 'POST', body: { hostname: f.h.value, site: f.s.value } }).then(() => { closeOverlay(); toast('Domain added'); go('domains'); }).catch((err) => { $('#mapErr', d).textContent = err.message; }); };
    };
    $$('[data-unmap]').forEach((b) => { b.onclick = () => api(`/api/domains/map/${b.dataset.unmap}`, { method: 'DELETE' }).then(() => go('domains')); });
  },
};

// ============ Apps: one-click store ============
{
  const base = PAGES.apps.render; const baseBind = PAGES.apps.bind;
  const STORE_COLORS = { wordpress: '#21759b', adminer: '#5b6b7c', 'starter-node': '#3c873a', 'starter-static': '#c2611f' };
  PAGES.apps.render = async () => {
    const store = await api('/api/oneclick');
    return (await base()) + `<div class="card-head" style="padding:26px 0 4px"><h2 style="font-size:16px">${icon('store')} App store</h2><span class="hint small muted">one click, no Docker</span></div>
      <div class="grid sites">${store.map((a, i) => `<div class="card hover app rise" style="--i:${i + 6}"><div class="row"><span class="logo" style="background:${STORE_COLORS[a.id]}">${esc(a.name[0])}</span><div style="flex:1;min-width:0"><h3>${esc(a.name)}</h3><div class="small muted">${esc(a.desc)}</div></div></div><div class="row small muted"><span class="tag ${a.type}">${TYPE_LABEL[a.type]}</span><span>${esc(a.size)}</span></div><div><button class="btn primary sm" data-install="${a.id}" data-name="${esc(a.name)}">${icon('download')}Install</button></div></div>`).join('')}</div>`;
  };
  PAGES.apps.bind = () => {
    baseBind();
    $$('[data-install]').forEach((b) => { b.onclick = () => {
      const app = b.dataset.install; const suggested = { wordpress: 'my-blog', adminer: 'adminer', 'starter-node': 'my-api', 'starter-static': 'landing' }[app];
      const d = dialog({ title: `Install ${esc(b.dataset.name)}`, body: `<form id="ocF"><label class="field">Site name<input name="name" value="${suggested}" required pattern="[a-z0-9][a-z0-9\\-]{1,29}" autocomplete="off"><span class="help">It becomes a website with its own port.</span></label><div class="err" id="ocErr"></div></form>`, foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="ocF" id="ocBtn">Install</button>' });
      const f = $('#ocF', d); f.name.select();
      f.onsubmit = (e) => { e.preventDefault(); busy($('#ocBtn', d), async () => {
        try {
          const r = await api('/api/oneclick', { method: 'POST', body: { app, name: f.name.value.trim() } });
          jobDialog(`Installing ${b.dataset.name}`, r.job, { onDone: (j, dd) => {
            if (j.status !== 'done' || !dd) return;
            const res = j.result;
            $('#jRes', dd).innerHTML = `<div class="callout info mt">${icon('check')}<div><b>Ready:</b> <a href="${esc(res.url)}" target="_blank" rel="noopener">${esc(res.url)}</a><br>${esc(res.next)}</div></div>${res.creds ? `<div class="grid g-3 mt" style="gap:8px">${Object.entries(res.creds).map(([k, v]) => `<label class="field" style="margin:0">${esc(k)}<div class="secret"><span>${esc(v)}</span><button type="button" class="btn sm icon ghost" data-copy="${esc(v)}">${icon('copy')}</button></div></label>`).join('')}</div><p class="small muted">Database details are already in wp-config.php — you don't need to type them.</p>` : ''}`;
            hydrate($('#jRes', dd)); $$('[data-copy]', dd).forEach((x) => { x.onclick = () => copy(x.dataset.copy, x); });
            $('.dialog-foot', dd).insertAdjacentHTML('beforeend', `<a class="btn primary" href="${esc(res.url)}" target="_blank" rel="noopener">${icon('ext')}Open site</a>`);
          } });
        } catch (err) { $('#ocErr', d).textContent = err.message; }
      }); };
    }; });
  };
}

// ============ Cron jobs ============
const CRON_PRESETS = [['*/5 * * * *', 'Every 5 minutes'], ['0 * * * *', 'Every hour'], ['0 3 * * *', 'Every day at 03:00'], ['0 9 * * 1', 'Every Monday 09:00'], ['0 0 1 * *', 'First of the month']];
function cronHuman(e) { const p = CRON_PRESETS.find(([x]) => x === e); return p ? p[1] : e; }
PAGES.cron = {
  title: 'Cron jobs', sub: 'Run commands on a schedule', refresh: 20000,
  actions: () => `<button class="btn primary" onclick="cronDialog()">${icon('plus')}<span class="hide-sm">New job</span></button>`,
  async render() {
    const list = await api('/api/cron');
    if (!list.length) return `<div class="card empty rise mt"><div class="ico">${icon('clock')}</div><h3>No scheduled jobs</h3><p>Run scripts on a timer — clear caches, ping a URL, run <code>php artisan schedule:run</code>, sync files.</p><button class="btn primary" onclick="cronDialog()">${icon('plus')}New job</button></div>`;
    return `<div class="card mt rise"><div class="table-wrap"><table><thead><tr><th>Job</th><th>Schedule</th><th class="hide-sm">Last run</th><th class="hide-sm">Next run</th><th></th></tr></thead><tbody>
      ${list.map((j) => `<tr><td><div class="row" style="gap:12px"><label class="switch"><input type="checkbox" data-cron-en="${j.id}" ${j.enabled ? 'checked' : ''}><span></span></label><div style="min-width:0"><b>${esc(j.name)}</b><div class="mono tiny muted" style="max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(j.command)}</div></div></div></td>
        <td><span class="small">${esc(cronHuman(j.schedule))}</span><div class="mono tiny faint">${esc(j.schedule)}</div></td>
        <td class="hide-sm small">${j.running ? '<span class="badge warn">Running</span>' : j.lastRun ? `${j.lastExit === 0 ? '<span class="badge ok plain">OK</span>' : `<span class="badge bad plain">Exit ${j.lastExit}</span>`} <span class="muted">${ago(j.lastRun)}</span>` : '<span class="muted">never</span>'}</td>
        <td class="hide-sm small muted">${j.next ? new Date(j.next).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</td>
        <td><div class="actions"><button class="btn sm" data-cron-run="${j.id}">${icon('play')}<span class="hide-sm">Run</span></button><button class="btn sm icon" data-cron-log="${j.id}" title="Output">${icon('log')}</button><button class="btn sm icon" data-cron-edit="${j.id}" title="Edit">${icon('edit')}</button><button class="btn sm icon ghost danger" data-cron-del="${j.id}" title="Delete">${icon('trash')}</button></div></td></tr>`).join('')}
      </tbody></table></div></div><p class="small muted mt">Jobs run as your Termux user in <code>~</code>, with a 30-minute limit. Paused while maintenance mode is on.</p>`;
  },
  bind() {
    $$('[data-cron-en]').forEach((c) => { c.onchange = () => api(`/api/cron/${c.dataset.cronEn}`, { method: 'PUT', body: { enabled: c.checked } }).then(() => toast(c.checked ? 'Job on' : 'Job paused')); });
    $$('[data-cron-run]').forEach((b) => { b.onclick = () => busy(b, async () => { await api(`/api/cron/${b.dataset.cronRun}/run`, { method: 'POST' }); toast('Started'); setTimeout(() => cronLog(b.dataset.cronRun), 600); }); });
    $$('[data-cron-log]').forEach((b) => { b.onclick = () => cronLog(b.dataset.cronLog); });
    $$('[data-cron-edit]').forEach((b) => { b.onclick = async () => { const list = await api('/api/cron'); cronDialog(list.find((x) => x.id === b.dataset.cronEdit)); }; });
    $$('[data-cron-del]').forEach((b) => { b.onclick = async () => { if (!(await confirmBox({ title: 'Delete job?', text: 'It will stop running. Its output log is kept.', ok: 'Delete', danger: true }))) return; await api(`/api/cron/${b.dataset.cronDel}`, { method: 'DELETE' }); toast('Job deleted'); go('cron'); }; });
  },
};
async function cronLog(id) {
  const d = dialog({ title: 'Job output', wide: true, body: '<pre class="logs" id="cLog">Loading…</pre>', foot: '<button class="btn" data-close>Close</button>' });
  for (let i = 0; i < 300 && document.body.contains(d); i++) {
    const r = await api(`/api/cron/${id}/log`).catch(() => ({ log: '' })); const box = $('#cLog', d); if (!box) return;
    box.textContent = r.log.trim() || 'No output yet.'; box.scrollTop = box.scrollHeight;
    if (!r.running) return; await new Promise((x) => setTimeout(x, 1500));
  }
}
function cronDialog(job) {
  const d = dialog({
    title: job ? 'Edit job' : 'New cron job',
    body: `<form id="cronF"><label class="field">Name<input name="name" value="${esc(job ? job.name : '')}" placeholder="Clear cache" maxlength="50" required></label>
      <label class="field">Command<input name="command" class="mono" value="${esc(job ? job.command : '')}" placeholder="curl -fsS http://127.0.0.1:8101/cron.php" required><span class="help">Runs in bash, in your home folder. Example: <code>php ~/sites/blog/public/wp-cron.php</code></span></label>
      <label class="field">Schedule<div class="row wrap" style="gap:6px;margin-bottom:6px">${CRON_PRESETS.map(([e, n]) => `<button type="button" class="btn sm" data-preset="${e}">${n}</button>`).join('')}</div><input name="schedule" class="mono" value="${esc(job ? job.schedule : '0 3 * * *')}" required><span class="help" id="cronNext">minute · hour · day · month · weekday</span></label>
      <label class="row small" style="gap:10px;cursor:pointer"><label class="switch"><input type="checkbox" name="notify" ${!job || job.notify ? 'checked' : ''}><span></span></label>Alert me if it fails</label><div class="err" id="cronErr"></div></form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" form="cronF" id="cronBtn">${job ? 'Save' : 'Create job'}</button>`,
  });
  const f = $('#cronF', d);
  const preview = async () => { try { const r = await api('/api/cron/preview', { method: 'POST', body: { schedule: f.schedule.value } }); $('#cronNext', d).textContent = `Next run: ${new Date(r.next).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`; $('#cronNext', d).style.color = ''; } catch (e) { $('#cronNext', d).textContent = e.message; $('#cronNext', d).style.color = 'var(--bad)'; } };
  f.schedule.oninput = preview; preview();
  $$('[data-preset]', d).forEach((b) => { b.onclick = () => { f.schedule.value = b.dataset.preset; preview(); }; });
  f.onsubmit = (e) => { e.preventDefault(); busy($('#cronBtn', d), async () => {
    const body = { name: f.name.value, command: f.command.value, schedule: f.schedule.value, notify: f.notify.checked };
    try { await api(job ? `/api/cron/${job.id}` : '/api/cron', { method: job ? 'PUT' : 'POST', body }); closeOverlay(); toast(job ? 'Job saved' : 'Job created'); go('cron'); } catch (err) { $('#cronErr', d).textContent = err.message; }
  }); };
}
window.cronDialog = cronDialog;

// ============ Logs ============
let logState = { file: null, q: '', level: '', lines: 500, live: false };
let liveT = null;
PAGES.logs = {
  title: 'Logs', sub: 'Every log in one place',
  async render(arg) {
    const src = await api('/api/logs');
    if (arg) logState.file = decodeURIComponent(arg);
    if (!logState.file || !src.find((s) => s.id === logState.file)) logState.file = (src[0] || {}).id || null;
    const groups = [...new Set(src.map((s) => s.group))];
    return `<div class="grid mt" style="grid-template-columns:minmax(220px,280px) minmax(0,1fr);gap:16px" id="logGrid">
      <div class="card rise" style="max-height:calc(100vh - 140px);overflow:auto;padding:8px">${groups.map((g) => `<div class="nav-label" style="padding:10px 10px 4px">${esc(g)}</div>${src.filter((s) => s.group === g).map((s) => `<a class="row log-src" data-file="${esc(s.id)}" style="padding:7px 10px;border-radius:9px;cursor:pointer;gap:8px;text-decoration:none;color:${s.id === logState.file ? 'var(--text)' : 'var(--text-2)'};background:${s.id === logState.file ? 'var(--accent-soft)' : 'transparent'}"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${esc(s.label)}</span><span class="tiny faint">${bytes(s.size, 0)}</span></a>`).join('')}`).join('') || '<div class="muted small" style="padding:12px">No logs yet</div>'}</div>
      <div class="card rise" style="--i:1;min-width:0"><div class="card-body">
        <div class="row wrap" style="gap:8px;margin-bottom:12px">
          <div style="position:relative;flex:1;min-width:180px"><input id="logQ" placeholder="Search in this log…" value="${esc(logState.q)}" style="padding-left:34px"><span style="position:absolute;left:11px;top:10px;color:var(--muted)">${icon('search')}</span></div>
          <div class="seg" id="logLvl">${[['', 'All'], ['warn', 'Warnings'], ['error', 'Errors']].map(([k, n]) => `<button data-l="${k}" class="${logState.level === k ? 'on' : ''}">${n}</button>`).join('')}</div>
          <select id="logN" style="width:auto">${[200, 500, 2000, 5000].map((n) => `<option value="${n}" ${logState.lines === n ? 'selected' : ''}>${n} lines</option>`).join('')}</select>
          <label class="row small" style="gap:8px;cursor:pointer"><label class="switch"><input type="checkbox" id="logLive" ${logState.live ? 'checked' : ''}><span></span></label>Live</label>
          ${logState.file ? `<a class="btn sm icon" title="Download" href="/api/logs/download?file=${encodeURIComponent(logState.file)}">${icon('download')}</a>` : ''}
        </div>
        <div class="small muted" id="logMeta" style="margin-bottom:8px"></div>
        <pre class="logs" id="logBox" style="max-height:calc(100vh - 260px);min-height:300px">Loading…</pre>
      </div></div></div>`;
  },
  bind() {
    const box = $('#logBox'); if (!box) return;
    const hl = (line, q) => { let h = esc(line); if (/error|fail|fatal|exception|crit|emerg|✗/i.test(line)) h = `<span style="color:#f08a8a">${h}</span>`; else if (/warn/i.test(line)) h = `<span style="color:#e8c06a">${h}</span>`; if (q) h = h.replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), (m) => `<mark style="background:#5a4a12;color:#ffe9a8;border-radius:3px">${m}</mark>`); return h; };
    const load = async () => {
      if (!logState.file) { box.textContent = 'No logs yet.'; return; }
      const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
      const r = await api(`/api/logs/view?file=${encodeURIComponent(logState.file)}&q=${encodeURIComponent(logState.q)}&level=${logState.level}&lines=${logState.lines}`).catch((e) => ({ lines: [e.message], matched: 0 }));
      box.innerHTML = r.lines.map((l) => hl(l, logState.q)).join('\n') || '<span style="opacity:.6">No matching lines.</span>';
      $('#logMeta').textContent = `${r.matched.toLocaleString()} matching line${r.matched === 1 ? '' : 's'}${r.matched > r.lines.length ? ` · showing the last ${r.lines.length}` : ''}${logState.live ? ' · live' : ''}`;
      if (atBottom || !logState.live) box.scrollTop = box.scrollHeight;
    };
    load();
    $$('.log-src').forEach((a) => { a.onclick = () => { logState.file = a.dataset.file; go('logs'); }; });
    let qt; $('#logQ').oninput = (e) => { clearTimeout(qt); qt = setTimeout(() => { logState.q = e.target.value; load(); }, 250); };
    $$('#logLvl button').forEach((b) => { b.onclick = () => { logState.level = b.dataset.l; $$('#logLvl button').forEach((x) => x.classList.toggle('on', x === b)); load(); }; });
    $('#logN').onchange = (e) => { logState.lines = +e.target.value; load(); };
    $('#logLive').onchange = (e) => { logState.live = e.target.checked; setLive(); load(); };
    const setLive = () => { clearInterval(liveT); if (logState.live) liveT = setInterval(() => { if (current.page !== 'logs') { clearInterval(liveT); return; } if (!document.hidden) load(); }, 3000); };
    setLive();
  },
};

// ============ Terminal ============
PAGES.terminal = {
  title: 'Terminal', sub: 'A Termux shell in your browser',
  async render() {
    const t = await api('/api/terminal');
    if (t.status !== 'online') return `<div class="card empty rise mt"><div class="ico">${icon('terminal')}</div><h3>Terminal is off</h3><p>It runs only on the phone itself and opens through this panel's login (and 2-step login, if on). Stop it when you're done to save memory.</p><button class="btn primary" id="termStart">${icon('play')}Start terminal</button></div>`;
    return `<div class="card mt rise" style="overflow:hidden;background:#121211;border-color:#2c2b28">
      <div class="row" style="padding:10px 14px;border-bottom:1px solid #2c2b28;color:#9a968c;gap:8px"><span style="width:11px;height:11px;border-radius:50%;background:#ef6b6b"></span><span style="width:11px;height:11px;border-radius:50%;background:#e3ac4c"></span><span style="width:11px;height:11px;border-radius:50%;background:#4cc27f"></span><span class="small mono" style="margin-left:8px">termux@phone: ~</span>
        <span style="margin-left:auto" class="row"><a class="btn sm ghost" style="color:#cfccc4" href="/terminal/" target="_blank" rel="noopener">${icon('ext')}Pop out</a><button class="btn sm ghost" style="color:#ef6b6b" id="termStop">${icon('stop')}Stop</button></span></div>
      <iframe src="/terminal/" title="Terminal" style="display:block;width:100%;height:calc(100vh - 190px);min-height:380px;border:0;background:#121211"></iframe></div>
      <p class="small muted mt">Tip: <code>panel status</code>, <code>pm2 logs</code>, <code>htop</code>. Paste with Ctrl+Shift+V.</p>`;
  },
  bind() {
    const s = $('#termStart'); if (s) s.onclick = () => busy(s, async () => { await api('/api/terminal/start', { method: 'POST' }); await new Promise((r) => setTimeout(r, 1500)); go('terminal'); });
    const x = $('#termStop'); if (x) x.onclick = () => busy(x, async () => { await api('/api/terminal/stop', { method: 'POST' }); toast('Terminal stopped'); go('terminal'); });
  },
};

// ============ roles ============
const PAGE_ROLE = { terminal: 'admin', cron: 'admin', logs: 'developer', files: 'developer', security: 'developer' };
const RANK = { viewer: 1, developer: 2, admin: 3 };
const canDo = (role) => ME && RANK[ME.role] >= RANK[role];
function applyRoleNav() {
  $$('#sidebar nav a[data-page]').forEach((a) => { const need = PAGE_ROLE[a.dataset.page]; a.classList.toggle('hidden', !!need && !canDo(need)); });
  document.body.dataset.role = ME.role;
}

// ============ battery chip & phone health ============
async function refreshBattery() {
  const d = await api('/api/device').catch(() => null); const chip = $('#batChip');
  if (!d || !d.battery.ok) { chip.classList.add('hidden'); return d; }
  const b = d.battery; const lvl = b.percentage;
  chip.innerHTML = `<span class="bat ${lvl <= 15 ? 'low' : lvl <= 35 ? 'mid' : ''}"><i style="width:calc(${lvl}% - 3px)"></i></span>${lvl}%${/CHARGING/.test(b.status) ? ' ⚡' : ''}<span class="${b.temperature >= 41 ? 'hot' : 'muted'}">${b.temperature}°</span>`;
  chip.classList.remove('hidden');
  return d;
}
$('#batChip').addEventListener('click', () => go('overview'));
setInterval(() => { if (ME && !document.hidden) refreshBattery(); }, 60000);
{
  const base = PAGES.overview.render;
  PAGES.overview.render = async () => {
    const [html, d] = await Promise.all([base(), refreshBattery()]);
    if (!d) return html;
    const b = d.battery;
    const card = !b.ok ? `<div class="callout mt rise">${icon('battery')}<div><b>Battery & temperature</b> — ${esc(b.reason || 'not available')}</div></div>` : `
      <div class="card mt rise" style="--i:9"><div class="card-head"><h2>${icon('smartphone')} Phone health</h2><span class="hint small muted">${esc(b.health === 'GOOD' ? 'Battery health good' : `Battery: ${b.health}`)} · ${esc((b.plugged || '').replace('PLUGGED_', '').replace('UNPLUGGED', 'on battery').toLowerCase())}</span></div>
        <div class="card-body"><div class="grid" style="grid-template-columns:160px 1fr minmax(0,2fr);gap:24px;align-items:center" id="phGrid">
          <div>${chart({ type: 'ring', size: 140, stroke: 12, total: 100, segments: [{ value: b.percentage, color: b.percentage <= 15 ? '--bad' : b.percentage <= 35 ? '--warn' : '--ok' }], center: `<b>${b.percentage}%</b><span>${/CHARGING/.test(b.status) ? 'charging ⚡' : b.status === 'FULL' ? 'full' : 'battery'}</span>` })}</div>
          <div><div class="small muted">Temperature</div><div style="font-size:28px;font-weight:650;letter-spacing:-.03em;margin:4px 0 12px;${b.temperature >= 41 ? 'color:var(--bad)' : ''}">${b.temperature}°C</div>
            <div class="therm"><span style="left:${Math.max(2, Math.min(98, ((b.temperature - 15) / 35) * 100))}%"></span></div><div class="row between tiny faint" style="margin-top:6px"><span>15°</span><span>cool</span><span>warm</span><span>50°</span></div>
            <div class="small muted mt">${b.temperature >= 45 ? 'Too hot — unplug or cool it down.' : b.temperature >= 41 ? 'Warm. Avoid heavy builds for a while.' : 'Comfortable temperature.'}${b.voltage ? ` · ${(b.voltage / 1000).toFixed(2)} V` : ''}</div></div>
          <div>${d.history.length > 2 ? chart({ type: 'area', height: 150, times: d.history.map((p) => p.t), max: 100, fmt: (v) => `${Math.round(v)}`, series: [{ label: 'Battery %', color: '--ok', values: d.history.map((p) => p.p), fill: 0.15 }, { label: 'Temp °C', color: '--warm', values: d.history.map((p) => p.c), fill: 0, width: 1.6, tipFmt: (v) => `${v}°C` }] }) : '<div class="muted small">History appears after a few minutes.</div>'}</div>
        </div></div></div>`;
    return html + card;
  };
}

// ============ Files ============
let fmPath = ''; let fmSel = new Set();
const EXT_MODE = { js: 'javascript', mjs: 'javascript', cjs: 'javascript', json: 'javascript', ts: 'javascript', css: 'css', html: 'htmlmixed', htm: 'htmlmixed', php: 'php', md: 'markdown', sh: 'shell', bash: 'shell', py: 'python', yml: 'yaml', yaml: 'yaml', xml: 'xml', vue: 'htmlmixed', env: 'shell' };
const extOf = (n) => (n.includes('.') ? n.split('.').pop().toLowerCase() : '');
const isArchive = (n) => /\.(zip|tar\.gz|tgz|tar)$/i.test(n);
PAGES.files = {
  title: 'Files', sub: 'Browse, upload and edit',
  async render(arg) {
    if (arg !== undefined) fmPath = decodeURIComponent(arg);
    const r = await api(`/api/files/list?path=${encodeURIComponent(fmPath)}`).catch((e) => { if (fmPath) { fmPath = ''; } throw e; });
    fmPath = r.path; fmSel = new Set();
    const parts = fmPath ? fmPath.split('/') : [];
    return `<div class="card mt rise drop" id="fmDrop">
      <div class="fm-bar"><div class="crumbs"><a data-nav="">${icon('home')} ${esc(r.root)}</a>${parts.map((p, i) => `<span class="sep">/</span><a data-nav="${esc(parts.slice(0, i + 1).join('/'))}">${esc(p)}</a>`).join('')}</div>
        <div class="row wrap" style="gap:6px"><span id="fmSelActs" class="row hidden" style="gap:6px"><button class="btn sm" id="fmZip">${icon('archive')}Zip</button><button class="btn sm danger" id="fmDel">${icon('trash')}Delete</button></span>
        <button class="btn sm" id="fmBin" title="Recycle bin">${icon('trash')}<span class="hide-sm">Bin</span></button><button class="btn sm" id="fmNewFile">${icon('file')}New file</button><button class="btn sm" id="fmNewDir">${icon('folder')}New folder</button><label class="btn sm primary" style="cursor:pointer">${icon('upload')}Upload<input type="file" multiple id="fmUp" hidden></label></div></div>
      <div id="fmProg"></div>
      <div class="table-wrap"><table><thead><tr><th style="width:34px"><input type="checkbox" id="fmAll"></th><th>Name</th><th class="hide-sm">Size</th><th class="hide-sm">Modified</th><th></th></tr></thead><tbody>
      ${fmPath ? `<tr class="fm-row"><td></td><td><a class="fm-name" data-nav="${esc(parts.slice(0, -1).join('/'))}"><span class="fm-ico dir">${icon('arrow')}</span><span class="muted">..</span></a></td><td class="hide-sm"></td><td class="hide-sm"></td><td></td></tr>` : ''}
      ${r.entries.map((e) => { const p = fmPath ? `${fmPath}/${e.name}` : e.name; const ext = extOf(e.name); return `<tr class="fm-row" data-p="${esc(p)}"><td><input type="checkbox" data-sel="${esc(e.name)}"></td>
        <td><a class="fm-name" ${e.type === 'dir' ? `data-nav="${esc(p)}"` : `data-open="${esc(p)}"`}><span class="fm-ico ${e.type === 'dir' ? 'dir' : ''}">${e.type === 'dir' ? icon('folder') : esc(ext.slice(0, 4) || '·')}</span><span>${esc(e.name)}${e.link ? ' <span class="faint small">↗</span>' : ''}</span></a></td>
        <td class="hide-sm small muted num">${e.type === 'dir' ? '—' : bytes(e.size)}</td><td class="hide-sm small muted">${e.mtime ? ago(e.mtime) : ''}</td>
        <td><div class="actions">${isArchive(e.name) ? `<button class="btn sm" data-unzip="${esc(p)}">Extract</button>` : ''}<a class="btn sm icon ghost" title="Download" href="/api/files/download?path=${encodeURIComponent(p)}">${icon('download')}</a><button class="btn sm icon ghost" title="More" data-more="${esc(p)}" data-name="${esc(e.name)}" data-type="${e.type}">${icon('dots')}</button></div></td></tr>`; }).join('')}
      </tbody></table></div>
      ${!r.entries.length ? `<div class="empty" style="padding:36px"><div class="ico">${icon('folder')}</div><h3>Empty folder</h3><p>Drag files here or use Upload.</p></div>` : ''}
      <div class="small muted" style="padding:10px var(--pad)">${plural(r.entries.length, 'item')}${r.free ? ` · ${bytes(r.free)} free` : ''} · drag & drop to upload</div></div>`;
  },
  bind() {
    const nav = (p) => go('files', encodeURIComponent(p));
    $$('[data-nav]').forEach((a) => { a.onclick = () => nav(a.dataset.nav); });
    $$('[data-open]').forEach((a) => { a.onclick = () => openEditor(a.dataset.open); });
    const selActs = () => $('#fmSelActs').classList.toggle('hidden', !fmSel.size);
    $$('[data-sel]').forEach((c) => { c.onchange = () => { c.checked ? fmSel.add(c.dataset.sel) : fmSel.delete(c.dataset.sel); c.closest('tr').classList.toggle('sel', c.checked); selActs(); }; });
    $('#fmAll').onchange = (e) => { $$('[data-sel]').forEach((c) => { c.checked = e.target.checked; c.onchange(); }); };
    const rel = (n) => (fmPath ? `${fmPath}/${n}` : n);
    $('#fmDel').onclick = async () => { const n = [...fmSel]; if (!(await confirmBox({ title: `Move ${plural(n.length, 'item')} to the recycle bin?`, text: `${n.slice(0, 6).map((x) => `<code>${esc(x)}</code>`).join(' ')}${n.length > 6 ? ' …' : ''}<br><br>You can restore them from the bin for 30 days.`, ok: 'Move to bin', danger: true }))) return; await api('/api/files/delete', { method: 'POST', body: { paths: n.map(rel) } }).then(() => toast('Moved to the recycle bin')).catch((e) => toast(e.message, true)); go('files'); };
    $('#fmBin').onclick = () => openTrash();
    $('#fmZip').onclick = (e) => busy(e.currentTarget, async () => { const r = await api('/api/files/zip', { method: 'POST', body: { path: fmPath, names: [...fmSel] } }); toast(`Created ${r.name}`); go('files'); });
    const ask = (title, label, val = '') => new Promise((resolve) => { const d = dialog({ title, body: `<form id="askF"><label class="field">${label}<input name="v" value="${esc(val)}" required autocomplete="off"></label><div class="err" id="askErr"></div></form>`, foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="askF">OK</button>' }); const f = $('#askF', d); f.v.focus(); f.v.select(); f.onsubmit = (e) => { e.preventDefault(); resolve({ v: f.v.value.trim(), err: (m) => { $('#askErr', d).textContent = m; } }); }; });
    $('#fmNewDir').onclick = async () => { const a = await ask('New folder', 'Folder name'); try { await api('/api/files/mkdir', { method: 'POST', body: { path: fmPath, name: a.v } }); closeOverlay(); go('files'); } catch (e) { a.err(e.message); } };
    $('#fmNewFile').onclick = async () => { const a = await ask('New file', 'File name', 'index.html'); try { const r = await api('/api/files/newfile', { method: 'POST', body: { path: fmPath, name: a.v } }); closeOverlay(); openEditor(r.path); } catch (e) { a.err(e.message); } };
    $$('[data-unzip]').forEach((b) => { b.onclick = () => busy(b, async () => { const r = await api('/api/files/unzip', { method: 'POST', body: { path: b.dataset.unzip } }); toast(`Extracted to ${r.folder}/`); go('files'); }); });
    $$('[data-more]').forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); const p = b.dataset.more; popMenu(b, [
      ...(b.dataset.type === 'file' ? [{ icon: 'edit', label: 'Edit', run: () => openEditor(p) }] : [{ icon: 'folder', label: 'Open', run: () => nav(p) }]),
      { icon: 'edit', label: 'Rename', run: async () => { const a = await ask('Rename', 'New name', b.dataset.name); try { await api('/api/files/rename', { method: 'POST', body: { path: p, to: a.v } }); closeOverlay(); go('files'); } catch (e) { a.err(e.message); } } },
      { icon: 'archive', label: 'Zip', run: () => api('/api/files/zip', { method: 'POST', body: { path: fmPath, names: [b.dataset.name] } }).then((r) => { toast(`Created ${r.name}`); go('files'); }).catch((e) => toast(e.message, true)) },
      { icon: 'copy', label: 'Copy path', run: () => copy(`~/${p}`) },
      '-',
      { icon: 'trash', label: 'Move to bin', run: async () => { await api('/api/files/delete', { method: 'POST', body: { paths: [p] } }).then(() => toast(`${b.dataset.name} moved to the recycle bin`)).catch((e) => toast(e.message, true)); go('files'); } },
      { icon: 'x', label: 'Delete permanently', run: async () => { if (!(await confirmBox({ title: `Delete ${esc(b.dataset.name)} forever?`, text: 'It skips the recycle bin and cannot be undone.', ok: 'Delete forever', danger: true, typeToConfirm: b.dataset.name }))) return; await api('/api/files/delete', { method: 'POST', body: { paths: [p], permanent: true } }).then(() => toast('Deleted')).catch((e) => toast(e.message, true)); go('files'); } },
    ]); }; });
    const upload = async (files) => {
      const prog = $('#fmProg');
      for (const f of files) {
        prog.innerHTML = `<div style="padding:10px var(--pad);border-bottom:1px solid var(--border)"><div class="row between small"><span>Uploading <b>${esc(f.name)}</b></span><span id="upPct">0%</span></div><div class="meter mt" style="margin-top:6px"><span id="upBar" style="width:0;transition:width .2s"></span></div></div>`;
        await new Promise((resolve) => {
          const x = new XMLHttpRequest();
          x.open('POST', `/api/files/upload?path=${encodeURIComponent(fmPath)}&name=${encodeURIComponent(f.name)}`);
          x.setRequestHeader('X-Requested-With', 'phone-panel');
          x.upload.onprogress = (e) => { if (e.lengthComputable) { const p = Math.round((e.loaded / e.total) * 100); $('#upPct').textContent = `${p}%`; $('#upBar').style.width = `${p}%`; } };
          x.onload = () => { if (x.status >= 300) { let m = 'Upload failed'; try { m = JSON.parse(x.responseText).error; } catch { /* */ } toast(`${f.name}: ${m}`, true); } resolve(); };
          x.onerror = () => { toast(`${f.name}: upload failed`, true); resolve(); };
          x.send(f);
        });
      }
      toast(`Uploaded ${plural(files.length, 'file')}`); go('files');
    };
    $('#fmUp').onchange = (e) => upload([...e.target.files]);
    const dz = $('#fmDrop');
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); };
    dz.ondragleave = (e) => { if (!dz.contains(e.relatedTarget)) dz.classList.remove('over'); };
    dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('over'); if (e.dataTransfer.files.length) upload([...e.dataTransfer.files]); };
  },
};
let cmLoaded = null;
function loadCodeMirror() {
  if (cmLoaded) return cmLoaded;
  const base = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16';
  const js = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `${base}/codemirror.min.css`; document.head.append(l);
  cmLoaded = js(`${base}/codemirror.min.js`).then(() => Promise.all(['xml', 'javascript', 'css', 'htmlmixed', 'clike', 'php', 'markdown', 'shell', 'python', 'yaml'].map((m) => js(`${base}/mode/${m}/${m}.min.js`).catch(() => {})))).then(() => true).catch(() => false);
  return cmLoaded;
}
async function openEditor(p) {
  let file;
  try { file = await api(`/api/files/read?path=${encodeURIComponent(p)}`); } catch (e) { toast(e.message, true); if (/Binary|larger/.test(e.message)) window.location.href = `/api/files/download?path=${encodeURIComponent(p)}`; return; }
  const name = p.split('/').pop();
  const d = drawer({ title: `${icon('file')} ${esc(name)}`, sub: `<span class="mono">~/${esc(p)}</span> · ${bytes(file.size)}`, actions: `<span class="small muted hide-sm" id="edState"></span><button class="btn primary sm" id="edSave">Save</button>`, body: `<div class="editor-wrap" id="edWrap"><textarea id="edTa" spellcheck="false"></textarea></div><p class="small muted">Ctrl+S saves. ${/\.php$|\.env$/.test(name) ? 'Changes apply immediately.' : ''}</p>` });
  $('.drawer', overlay).style.width = 'min(1000px, 100vw)';
  const ta = $('#edTa', d); ta.value = file.content;
  let get = () => ta.value; let dirty = false;
  const mark = (v) => { dirty = v; $('#edState', d).textContent = v ? 'Unsaved changes' : 'Saved'; };
  ta.oninput = () => mark(true);
  ta.onkeydown = (e) => { if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); mark(true); } };
  if (await loadCodeMirror() && window.CodeMirror && document.body.contains(d)) {
    const ext = extOf(name);
    const cm = window.CodeMirror.fromTextArea(ta, { lineNumbers: true, mode: EXT_MODE[ext] === 'php' ? 'application/x-httpd-php' : EXT_MODE[ext] === 'javascript' && ext === 'json' ? { name: 'javascript', json: true } : EXT_MODE[ext] || null, indentUnit: 2, tabSize: 2, lineWrapping: false, extraKeys: { 'Ctrl-S': () => save(), 'Cmd-S': () => save() } });
    cm.on('change', () => mark(true)); get = () => cm.getValue(); setTimeout(() => cm.refresh(), 50);
  }
  const save = () => busy($('#edSave', d), async () => { await api(`/api/files/write?path=${encodeURIComponent(p)}`, { method: 'PUT', body: { content: get() } }); mark(false); toast(`Saved ${name}`); });
  $('#edSave', d).onclick = save;
  d.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } });
  mark(false);
}

// ============ Analytics ============
let anRange = '7d', anSite = '';
const FLAG = (cc) => (cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : '🌐');
PAGES.analytics = {
  title: 'Analytics', sub: 'Visitors and bandwidth from your site logs', refresh: 60000,
  async render() {
    const a = await api(`/api/analytics?range=${anRange}&site=${encodeURIComponent(anSite)}`);
    const hb = (list, total, fmt = (k) => esc(k), color = '--accent') => list.length ? `<div class="hbars">${list.map((x, i) => `<div class="hbar"><span class="t">${fmt(x.k)}</span><span class="n">${x.v.toLocaleString()} · ${pct(x.v, total)}%</span><div class="meter"><span class="grow" style="--i:${i};width:${pct(x.v, list[0].v)}%;background:var(${color})"></span></div></div>`).join('')}</div>` : '<div class="muted small">No data yet</div>';
    const xfmt = anRange === '24h' ? hhmm : (t) => new Date(t - 1).toLocaleDateString([], { day: 'numeric', month: 'short' });
    return `<div class="row between wrap mt" style="gap:10px">
        <div class="seg" id="anRange">${['24h', '7d', '30d'].map((r) => `<button data-r="${r}" class="${r === anRange ? 'on' : ''}">${r === '24h' ? 'Today' : r === '7d' ? '7 days' : '30 days'}</button>`).join('')}</div>
        <select id="anSite" style="width:auto;min-width:180px"><option value="">All websites</option>${a.siteNames.map((s) => `<option ${s === anSite ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
      <div class="grid g-4 mt">
        ${kpi({ i: 0, icon: 'user', label: 'Visitors', count: a.visitors, foot: 'unique IPs, bots excluded' })}
        ${kpi({ i: 1, icon: 'activity', label: 'Page views', count: a.total, foot: `${a.bots.toLocaleString()} bot hits hidden`, spark: a.series.length > 2 ? sparkSpec(a.series.map((s) => s.req)) : '' })}
        ${kpi({ i: 2, icon: 'download', label: 'Bandwidth', value: bytes(a.bytes), foot: a.total ? `${bytes(a.bytes / a.total)} per request` : '—', spark: a.series.length > 2 ? sparkSpec(a.series.map((s) => s.bytes), '--warm') : '' })}
        ${kpi({ i: 3, icon: 'clock', label: 'Response time', value: a.avgMs === null ? '—' : `${a.avgMs}<small>ms</small>`, foot: `${a.errors.toLocaleString()} errors (4xx/5xx)` })}
      </div>
      <div class="card mt rise" style="--i:4"><div class="card-head"><h2>Traffic</h2><span class="legend hint"><span style="--c:var(--accent)">Page views</span><span style="--c:var(--warm)">Visitors</span></span></div>
        <div class="card-body">${a.total ? chart({ type: 'area', height: 240, xfmt, tipx: anRange === '24h' ? undefined : (t) => new Date(t - 1).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }), times: a.series.map((s) => s.t), series: [{ label: 'Page views', color: '--accent', values: a.series.map((s) => s.req) }, { label: 'Visitors', color: '--warm', values: a.series.map((s) => s.visitors), fill: 0.08, width: 1.8 }] }) : `<div class="empty" style="padding:40px"><div class="ico">${icon('chart')}</div><h3>No visits in this period</h3><p class="small">Share a site (Domains) and the numbers start coming in.</p></div>`}</div></div>
      <div class="grid g-3 mt">
        <div class="card rise" style="--i:5"><div class="card-head"><h2>Top pages</h2></div><div class="card-body">${hb(a.pages, a.total, (k) => `<span class="mono">${esc(k)}</span>`)}</div></div>
        <div class="card rise" style="--i:6"><div class="card-head"><h2>Referrers</h2></div><div class="card-body">${hb(a.refs, a.refs.reduce((s, x) => s + x.v, 0), esc, '--warm')}</div></div>
        <div class="card rise" style="--i:7"><div class="card-head"><h2>Countries</h2></div><div class="card-body">${a.countries.length ? hb(a.countries, a.countries.reduce((s, x) => s + x.v, 0), (k) => `${FLAG(k)} ${esc(k)}`, '--ok') : '<div class="small muted">Shown for visitors coming through a Cloudflare domain or public link.</div>'}</div></div>
        <div class="card rise" style="--i:8"><div class="card-head"><h2>Devices</h2></div><div class="card-body">${a.devices.length ? chart({ type: 'ring', size: 130, stroke: 14, total: a.devices.reduce((s, x) => s + x.v, 0), segments: a.devices.map((x, i) => ({ value: x.v, color: ['--accent', '--warm', '--ok'][i] })), center: `<b>${pct((a.devices.find((x) => x.k === 'Mobile') || { v: 0 }).v, a.total)}%</b><span>mobile</span>` }) + `<div class="legend mt" style="justify-content:center">${a.devices.map((x, i) => `<span style="--c:var(${['--accent', '--warm', '--ok'][i]})">${esc(x.k)} ${pct(x.v, a.total)}%</span>`).join('')}</div>` : '<div class="muted small">No data yet</div>'}</div></div>
        <div class="card rise" style="--i:9"><div class="card-head"><h2>Browsers</h2></div><div class="card-body">${hb(a.browsers, a.total)}</div></div>
        <div class="card rise" style="--i:10"><div class="card-head"><h2>Operating systems</h2></div><div class="card-body">${hb(a.os, a.total, esc, '--warm')}</div></div>
      </div>
      <div class="grid g-2 mt">
        <div class="card rise" style="--i:11"><div class="card-head"><h2>Bandwidth by site</h2></div><div class="card-body">${a.sites.length ? `<div class="hbars">${a.sites.map((s, i) => `<div class="hbar"><span class="t">${esc(s.name)}</span><span class="n">${bytes(s.bytes)} · ${s.req.toLocaleString()} req</span><div class="meter"><span class="grow" style="--i:${i};width:${pct(s.bytes, Math.max(...a.sites.map((x) => x.bytes), 1))}%"></span></div></div>`).join('')}</div>` : '<div class="muted small">No sites</div>'}</div></div>
        <div class="card rise" style="--i:12"><div class="card-head"><h2>Not found (404)</h2><span class="hint small muted">broken links to fix</span></div><div class="card-body">${hb(a.notFound, a.notFound.reduce((s, x) => s + x.v, 0), (k) => `<span class="mono">${esc(k)}</span>`, '--bad')}</div></div>
      </div>
      <p class="small muted mt">Counted from nginx logs on the phone — no tracking scripts, no cookies. Bots, crawlers and the panel's own uptime checks are excluded.</p>`;
  },
  bind() {
    $$('#anRange button').forEach((b) => { b.onclick = () => { anRange = b.dataset.r; go('analytics'); }; });
    $('#anSite').onchange = (e) => { anSite = e.target.value; go('analytics'); };
  },
};

// ============ upload helper (raw body, with progress) ============
function uploadFile(url, file, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(); x.open('POST', url); x.setRequestHeader('X-Requested-With', 'phone-panel');
    x.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText); } catch { /* */ } x.status < 300 ? resolve(d) : reject(new Error(d.error || `Upload failed (${x.status})`)); };
    x.onerror = () => reject(new Error('Upload failed — connection lost'));
    x.send(file);
  });
}

// ============ recycle bin ============
async function openTrash() {
  const t = await api('/api/trash');
  const d = drawer({ title: `${icon('trash')} Recycle bin`, sub: `${plural(t.items.length, 'item')} · ${bytes(t.total)} · kept ${t.days} days`, actions: t.items.length ? `<button class="btn sm danger" id="trEmpty">${icon('trash')}Empty bin</button>` : '',
    body: t.items.length ? `<div class="card"><div class="table-wrap"><table><thead><tr><th>Name</th><th class="hide-sm">Was in</th><th class="hide-sm">Size</th><th>Deleted</th><th></th></tr></thead><tbody>
      ${t.items.map((m) => `<tr><td><div class="ident"><span class="fm-ico ${m.type === 'dir' ? 'dir' : ''}">${m.type === 'dir' ? icon('folder') : esc(extOf(m.name).slice(0, 4) || '·')}</span><b style="font-weight:550">${esc(m.name)}</b></div></td><td class="hide-sm mono small muted">~/${esc(m.rel.split('/').slice(0, -1).join('/'))}</td><td class="hide-sm small muted num">${bytes(m.size)}</td><td class="small muted">${ago(m.at)}<div class="tiny faint">gone in ${Math.max(1, Math.ceil((m.expires - Date.now()) / 864e5))} d</div></td>
      <td><div class="actions"><button class="btn sm" data-tres="${m.id}">${icon('refresh')}Restore</button><button class="btn sm icon ghost danger" title="Delete forever" data-tdel="${m.id}">${icon('x')}</button></div></td></tr>`).join('')}
      </tbody></table></div></div>` : `<div class="empty"><div class="ico">${icon('trash')}</div><h3>The bin is empty</h3><p>Files you delete in the File Manager wait here for ${t.days} days before they're gone for good.</p></div>` });
  $$('[data-tres]', d).forEach((b) => { b.onclick = () => busy(b, async () => { const r = await api(`/api/trash/${b.dataset.tres}/restore`, { method: 'POST' }); toast(`Restored to ~/${r.restoredTo}`); openTrash(); if (current.page === 'files') go('files'); }); });
  $$('[data-tdel]', d).forEach((b) => { b.onclick = async () => { if (!(await confirmBox({ title: 'Delete forever?', text: 'This item cannot be recovered afterwards.', ok: 'Delete forever', danger: true }))) return; await api(`/api/trash/${b.dataset.tdel}`, { method: 'DELETE' }).catch((e) => toast(e.message, true)); openTrash(); }; });
  const em = $('#trEmpty', d); if (em) em.onclick = async () => { if (!(await confirmBox({ title: 'Empty the recycle bin?', text: `${plural(t.items.length, 'item')} (${bytes(t.total)}) will be deleted forever.`, ok: 'Empty bin', danger: true }))) return; const r = await api('/api/trash', { method: 'DELETE' }); toast(`Deleted ${plural(r.removed, 'item')}`); openTrash(); };
}
window.openTrash = openTrash;

// ============ database import ============
async function importDb(target) {
  const dbs = await api('/api/databases').catch(() => []);
  const d = dialog({ title: 'Import a .sql file', body: `<form id="impF">
      <label class="field">Into database<select name="db">${dbs.map((x) => `<option ${x.name === target ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="__new">+ New database…</option></select></label>
      <label class="field ${dbs.length && target !== '__new' ? 'hidden' : ''}" id="newDbF">New database name<input name="newdb" placeholder="my_app" pattern="[A-Za-z0-9_]{1,64}"></label>
      <label class="field">File<input type="file" name="file" accept=".sql,.gz" required style="padding:7px 10px"><span class="help"><code>.sql</code> or <code>.sql.gz</code>, up to 500 MB — e.g. an export from phpMyAdmin or another host.</span></label>
      <div class="callout mb">${icon('alert')}<div>Tables in the file <b>replace</b> tables with the same name. Back up first if the database has data.</div></div>
      <div class="meter hidden" id="impBar"><span style="width:0;transition:width .2s"></span></div><div class="err" id="impErr"></div></form>`,
    foot: '<button class="btn" data-close>Cancel</button><button class="btn primary" form="impF" id="impGo">Upload & import</button>' });
  const f = $('#impF', d);
  if (!dbs.length) f.db.value = '__new';
  f.db.onchange = () => $('#newDbF', d).classList.toggle('hidden', f.db.value !== '__new');
  f.onsubmit = (e) => { e.preventDefault(); const file = f.file.files[0]; const db = f.db.value === '__new' ? f.newdb.value.trim() : f.db.value;
    if (!db) { $('#impErr', d).textContent = 'Enter a database name'; return; }
    busy($('#impGo', d), async () => {
      try {
        $('#impBar', d).classList.remove('hidden');
        const r = await uploadFile(`/api/databases/${encodeURIComponent(db)}/import?file=${encodeURIComponent(file.name)}`, file, (p) => { $('#impBar span', d).style.width = `${p}%`; });
        jobDialog(`Importing into ${db}`, r.job, { onDone: () => current.page === 'databases' && go('databases') });
      } catch (err) { $('#impErr', d).textContent = err.message; }
    });
  };
}
window.importDb = importDb;

// ============ Storage cleanup ============
PAGE_ROLE.storage = 'admin';
PAGES.storage = {
  title: 'Storage', sub: 'See what fills the phone and free space safely',
  actions: () => `<button class="btn" id="stRescan">${icon('refresh')}<span class="hide-sm">Scan again</span></button>`,
  bindActions() { $('#stRescan').onclick = (e) => busy(e.currentTarget, async () => { await api('/api/storage?fresh=1'); go('storage'); }); },
  async render() {
    const s = await api('/api/storage');
    const d = s.disk || { used: 0, total: 1, free: 0 }; const p = pct(d.used, d.total);
    const cats = s.categories; const maxC = Math.max(...cats.map((c) => c.size), 1);
    const cleanable = cats.filter((c) => c.action).reduce((a, c) => a + c.size, 0);
    return `<div class="grid g-main mt">
      <div class="card rise"><div class="card-head"><h2>What's using space</h2><span class="hint small muted">${bytes(cleanable)} can be freed here</span></div><div class="card-body"><div class="list">
        ${cats.map((c, i) => `<div class="li" style="align-items:flex-start;gap:14px"><div class="grow1" style="min-width:0"><div class="row between"><b style="font-weight:600">${esc(c.label)}</b><span class="num small" style="font-weight:600">${bytes(c.size)}</span></div><div class="meter" style="margin:6px 0"><span class="grow" style="--i:${i};width:${Math.max(1, pct(c.size, maxC))}%;background:${c.action ? 'var(--accent)' : 'var(--faint)'}"></span></div><div class="tiny muted">${esc(c.desc)}</div></div>
          ${c.action ? `<button class="btn sm" data-clean="${c.id}" ${c.size ? '' : 'disabled'}>${esc(c.action)}</button>` : c.id === 'backups' ? '<a class="btn sm ghost" href="#backups">Open</a>' : '<span style="width:70px"></span>'}</div>`).join('')}
      </div></div></div>
      <div class="card rise" style="--i:1"><div class="card-head"><h2>Phone storage</h2></div><div class="card-body">
        ${chart({ type: 'ring', size: 160, stroke: 14, total: d.total, segments: [{ value: d.used, color: p > 90 ? '--bad' : p > 80 ? '--warn' : '--accent' }], center: `<b>${p}%</b><span>${bytes(d.free)} free</span>` })}
        <p class="small muted" style="text-align:center;margin:14px 0 0">${p > 90 ? 'Almost full — clean up soon or sites and databases may fail.' : p > 80 ? 'Getting full.' : 'Plenty of room.'}</p></div></div>
    </div>
    <div class="card mt rise" style="--i:2"><div class="card-head"><h2>Biggest files</h2><span class="hint small muted">over 5 MB · ${s.scanned.toLocaleString()} files scanned</span></div>
      ${s.bigFiles.length ? `<div class="table-wrap" style="margin-top:6px"><table><thead><tr><th>File</th><th>Size</th><th class="hide-sm">Modified</th><th></th></tr></thead><tbody>
      ${s.bigFiles.map((f) => `<tr><td class="mono small" style="word-break:break-all">~/${esc(f.rel)}</td><td class="num small" style="font-weight:600">${bytes(f.size)}</td><td class="hide-sm small muted">${ago(f.mtime)}</td><td><div class="actions"><a class="btn sm ghost" href="#files/${encodeURIComponent(f.rel.split('/').slice(0, -1).join('/'))}">${icon('folder')}<span class="hide-sm">Open folder</span></a><button class="btn sm icon ghost danger" title="Delete forever" data-bigdel="${esc(f.rel)}">${icon('trash')}</button></div></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="card-body muted small">No files over 5 MB.</div>'}</div>
    <p class="small muted mt">Deleting here is permanent (it frees space right away). Use the File Manager if you'd rather move things to the recycle bin.</p>`;
  },
  bind() {
    $$('[data-clean]').forEach((b) => { b.onclick = async () => {
      if (b.dataset.clean === 'trash' && !(await confirmBox({ title: 'Empty the recycle bin?', text: 'Everything in it is deleted forever.', ok: 'Empty bin', danger: true }))) return;
      busy(b, async () => { const r = await api('/api/storage/clean', { method: 'POST', body: { id: b.dataset.clean } }); toast(`Freed ${bytes(r.freed)}`); go('storage'); });
    }; });
    $$('[data-bigdel]').forEach((b) => { b.onclick = async () => { const name = b.dataset.bigdel.split('/').pop(); if (!(await confirmBox({ title: `Delete ${esc(name)} forever?`, text: `<code>~/${esc(b.dataset.bigdel)}</code> is removed right away to free space. This cannot be undone.`, ok: 'Delete forever', danger: true, typeToConfirm: name }))) return; await api('/api/files/delete', { method: 'POST', body: { paths: [b.dataset.bigdel], permanent: true } }).then(() => toast('Deleted')).catch((e) => toast(e.message, true)); await api('/api/storage?fresh=1'); go('storage'); }; });
  },
};

// ============ Security: tabs for blocked IPs and SSH keys ============
{
  const overview = PAGES.security.render; const overviewBind = PAGES.security.bind;
  const tabs = (tab) => (canDo('admin') ? `<div class="tabs mt" id="secTabs">${[['', 'Overview'], ['blocks', 'Blocked IPs'], ['keys', 'SSH keys']].map(([k, n]) => `<button data-st="${k}" class="${(tab || '') === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : '');
  PAGES.security.render = async (tab) => {
    if (tab === 'blocks' && canDo('admin')) return tabs(tab) + await blocksHtml();
    if (tab === 'keys' && canDo('admin')) return tabs(tab) + await keysHtml();
    return tabs(tab) + await overview();
  };
  PAGES.security.bind = (tab) => {
    $$('#secTabs button').forEach((b) => { b.onclick = () => go('security', b.dataset.st || undefined); });
    if (tab === 'blocks') bindBlocks(); else if (tab === 'keys') bindKeys(); else overviewBind();
  };
}
async function blocksHtml() {
  const b = await api('/api/security/blocks'); const s = b.settings;
  const active = b.blocked.filter((x) => x.active);
  return `<div class="grid g-main">
    <div class="card rise"><div class="card-head"><h2>${icon('shield')} Blocked addresses</h2><span class="hint small muted">${plural(active.length, 'active block')}</span></div>
      ${b.blocked.length ? `<div class="table-wrap" style="margin-top:6px"><table><thead><tr><th>Address</th><th class="hide-sm">Why</th><th>Until</th><th></th></tr></thead><tbody>
      ${b.blocked.map((x) => `<tr style="${x.active ? '' : 'opacity:.5'}"><td class="mono small">${esc(x.ip)}${x.source === 'manual' ? ' <span class="tag">manual</span>' : ''}</td><td class="hide-sm small muted">${esc(x.reason)}${x.strikes > 1 ? ` · strike ${x.strikes}` : ''}</td><td class="small">${!x.active ? 'expired' : x.until ? new Date(x.until).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) : '<span class="badge bad plain">Forever</span>'}</td><td><div class="actions"><button class="btn sm" data-unblock="${esc(x.ip)}">Unblock</button></div></td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty" style="padding:30px"><div class="ico">${icon('shield')}</div><h3>Nobody is blocked</h3><p class="small">Addresses that fail to sign in too often show up here.</p></div>`}
      <div class="card-body" style="border-top:1px solid var(--border)"><form id="blkF" class="row wrap" style="gap:8px"><input name="ip" placeholder="Block an address, e.g. 203.0.113.7" style="flex:1;min-width:200px"><select name="min" style="width:auto"><option value="60">1 hour</option><option value="1440">1 day</option><option value="0">Forever</option></select><button class="btn danger">Block</button></form><div class="err" id="blkErr"></div></div></div>
    <div class="stack">
      <div class="card rise" style="--i:1"><div class="card-head"><h2>Auto-block</h2><label class="switch hint"><input type="checkbox" id="abOn" ${s.autoBlock ? 'checked' : ''}><span></span></label></div><div class="card-body">
        <form id="abF"><div class="grid g-2" style="gap:10px"><label class="field" style="margin:0">After<select name="maxFails">${[3, 5, 8, 10].map((n) => `<option value="${n}" ${s.maxFails === n ? 'selected' : ''}>${n} failures</option>`).join('')}</select></label><label class="field" style="margin:0">Within<select name="windowMin">${[5, 10, 30, 60].map((n) => `<option value="${n}" ${s.windowMin === n ? 'selected' : ''}>${n} min</option>`).join('')}</select></label>
        <label class="field" style="margin:0">Block for<select name="blockMin">${[[15, '15 min'], [60, '1 hour'], [360, '6 hours'], [1440, '1 day']].map(([n, l]) => `<option value="${n}" ${s.blockMin === n ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="field" style="margin:0">Forever after<select name="permanentAfter">${[2, 3, 5].map((n) => `<option value="${n}" ${s.permanentAfter === n ? 'selected' : ''}>${n} blocks</option>`).join('')}</select></label></div>
        <label class="row small mt" style="gap:10px;cursor:pointer"><label class="switch"><input type="checkbox" name="sshBlock" ${s.sshBlock ? 'checked' : ''}><span></span></label>Also block them from SSH</label></form>
        <p class="small muted" style="margin:12px 0 0">Watches failed panel and SSH logins. Locked yourself out? Run <code>panel unblock all</code> in Termux.</p></div></div>
      <div class="card rise" style="--i:2"><div class="card-head"><h2>Never block</h2></div><div class="card-body">
        <p class="small muted" style="margin-top:0">Your own devices. You're signing in from <code>${esc(b.myIp)}</code>.</p>
        <form id="alF"><textarea name="allow" class="mono" style="height:84px;padding:10px;font-size:13px" placeholder="100.101.10.20">${esc(s.allow.join('\n'))}</textarea>
        <div class="row mt"><button type="button" class="btn sm" id="addMe">${icon('plus')}Add my address</button><button class="btn sm primary" style="margin-left:auto">Save</button></div></form></div></div>
    </div></div>`;
}
function bindBlocks() {
  const save = (body, msg = 'Saved') => api('/api/security/settings', { method: 'PUT', body }).then(() => toast(msg)).catch((e) => toast(e.message, true));
  $$('[data-unblock]').forEach((b) => { b.onclick = () => busy(b, async () => { await api(`/api/security/blocks/${encodeURIComponent(b.dataset.unblock)}`, { method: 'DELETE' }); toast(`${b.dataset.unblock} unblocked`); go('security', 'blocks'); }); });
  const bf = $('#blkF'); bf.onsubmit = (e) => { e.preventDefault(); busy($('button', bf), async () => { try { await api('/api/security/blocks', { method: 'POST', body: { ip: bf.ip.value, minutes: +bf.min.value } }); toast('Blocked'); go('security', 'blocks'); } catch (err) { $('#blkErr').textContent = err.message; } }); };
  $('#abOn').onchange = (e) => save({ autoBlock: e.target.checked }, e.target.checked ? 'Auto-block on' : 'Auto-block off');
  const af = $('#abF'); af.onchange = () => save({ maxFails: +af.maxFails.value, windowMin: +af.windowMin.value, blockMin: +af.blockMin.value, permanentAfter: +af.permanentAfter.value, sshBlock: af.sshBlock.checked });
  const al = $('#alF');
  $('#addMe').onclick = async () => { const b = await api('/api/security/blocks'); if (!al.allow.value.split(/\s+/).includes(b.myIp)) al.allow.value = `${al.allow.value.trim()}\n${b.myIp}`.trim(); };
  al.onsubmit = (e) => { e.preventDefault(); save({ allow: al.allow.value.split(/[\s,]+/).filter(Boolean) }, 'Allow list saved'); };
}
async function keysHtml() {
  const k = await api('/api/ssh-keys');
  return `<div class="grid g-main">
    <div class="card rise"><div class="card-head"><h2>${icon('key')} Keys that can sign in over SSH</h2><span class="hint small muted">~/.ssh/authorized_keys</span></div>
      ${k.keys.length ? `<div class="card-body"><div class="list">${k.keys.map((x) => `<div class="li"><span class="tile" style="width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent)">${icon('key')}</span><div class="grow1" style="min-width:0"><b style="font-weight:600">${esc(x.comment || '(no name)')}</b> <span class="tag">${esc(x.type.replace('ssh-', '').replace('ecdsa-sha2-', 'ecdsa ').replace('@openssh.com', ''))}${x.bits ? ` ${x.bits}` : ''}</span><div class="tiny muted mono" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.fp)}</div></div><button class="btn sm icon ghost danger" title="Remove" data-rmkey="${esc(x.fp)}" data-kname="${esc(x.comment)}">${icon('trash')}</button></div>`).join('')}</div></div>`
        : `<div class="empty" style="padding:30px"><div class="ico">${icon('key')}</div><h3>No keys yet</h3><p class="small">Add your computer's public key to sign in without a password.</p></div>`}
      <div class="card-body" style="border-top:1px solid var(--border)"><form id="keyF"><label class="field">Public key<textarea name="key" class="mono" style="height:90px;padding:10px;font-size:12.5px" placeholder="ssh-ed25519 AAAAC3Nz… you@laptop" required></textarea><span class="help">Paste the contents of <code>id_ed25519.pub</code> — never the file without <code>.pub</code>.</span></label>
        <div class="row" style="gap:8px"><input name="label" placeholder="Name, e.g. My laptop" style="flex:1"><button class="btn primary">${icon('plus')}Add key</button></div><div class="err" id="keyErr"></div></form></div></div>
    <div class="stack">
      <div class="card rise" style="--i:1"><div class="card-head"><h2>SSH server</h2><span class="hint">${k.sshd ? '<span class="badge ok">Running</span>' : '<span class="badge">Stopped</span>'}</span></div><div class="card-body">
        <div class="small muted" style="margin-bottom:6px">Connect from your PC:</div>
        <div class="secret"><span>ssh -p ${k.port} ${esc(k.user)}@${esc(k.host)}</span><button class="btn sm icon ghost" data-copy="ssh -p ${k.port} ${esc(k.user)}@${esc(k.host)}">${icon('copy')}</button></div>
        <div class="row mt">${k.sshd ? `<button class="btn sm danger" id="sshStop">${icon('stop')}Stop SSH</button>` : `<button class="btn sm primary" id="sshStart">${icon('play')}Start SSH</button>`}</div></div></div>
      <div class="card rise" style="--i:2"><div class="card-head"><h2>Make a key on your PC</h2></div><div class="card-body">
        <ol class="steps"><li>Open a terminal (PowerShell / Terminal) on your PC.</li><li>Run <code>ssh-keygen -t ed25519</code> and press Enter for the defaults.</li><li>Show the public key: <code>cat ~/.ssh/id_ed25519.pub</code> (Windows: <code>type $HOME\\.ssh\\id_ed25519.pub</code>).</li><li>Paste it on the left and press <b>Add key</b>.</li></ol></div></div>
    </div></div>`;
}
function bindKeys() {
  $$('[data-copy]').forEach((b) => { b.onclick = () => copy(b.dataset.copy, b); });
  const f = $('#keyF'); f.onsubmit = (e) => { e.preventDefault(); busy($('button', f), async () => { try { await api('/api/ssh-keys', { method: 'POST', body: { key: f.key.value, label: f.label.value } }); toast('Key added'); go('security', 'keys'); } catch (err) { $('#keyErr').textContent = err.message; } }); };
  $$('[data-rmkey]').forEach((b) => { b.onclick = async () => { if (!(await confirmBox({ title: `Remove "${esc(b.dataset.kname || 'this key')}"?`, text: 'That computer can no longer sign in over SSH with this key. If it is the key you use right now, make sure you have another way in (password or another key).', ok: 'Remove key', danger: true }))) return; const r = await api(`/api/ssh-keys?fp=${encodeURIComponent(b.dataset.rmkey)}`, { method: 'DELETE' }).catch((e) => toast(e.message, true)); if (r) { toast(r.left ? 'Key removed' : 'Key removed — no keys left'); go('security', 'keys'); } }; });
  const st = $('#sshStart'), sp = $('#sshStop');
  if (st) st.onclick = () => busy(st, async () => { await api('/api/ssh/start', { method: 'POST' }); toast('SSH started'); go('security', 'keys'); });
  if (sp) sp.onclick = async () => { if (!(await confirmBox({ title: 'Stop SSH?', text: 'Nobody can connect over SSH until you start it again (here or with <code>sshd</code> in Termux). The panel keeps working.', ok: 'Stop SSH', danger: true }))) return; await api('/api/ssh/stop', { method: 'POST' }); toast('SSH stopped'); go('security', 'keys'); };
}

// ============ Hermes Agent (Apps) ============
{
  const base = PAGES.apps.render; const baseBind = PAGES.apps.bind;
  PAGES.apps.render = async () => {
    const html = await base();
    if (!canDo('admin')) return html;
    const h = await api('/api/hermes').catch(() => null); if (!h) return html;
    const st = !h.installed ? '<span class="badge warn">Not installed</span>' : !h.provider ? '<span class="badge warn">Needs an API key</span>' : '<span class="badge ok">Ready</span>';
    const card = `<div class="card-head" style="padding:26px 0 4px"><h2 style="font-size:16px">${icon('sparkle')} AI agent</h2><span class="hint small muted">experimental on Android</span></div>
      <div class="card hover app rise" style="max-width:640px"><div class="row"><span class="logo" style="background:linear-gradient(135deg,#7c3aed,#db2777)">H</span><div style="flex:1;min-width:0"><h3>Hermes Agent <span class="tag" style="margin-left:4px">by Nous Research</span></h3><div class="small muted">A self-improving AI agent that runs on this phone. Chat with it in the terminal or from Telegram — it can run commands, edit files and remember what it learns.</div></div></div>
        <div class="row small muted wrap">${st}${h.version ? `<span class="mono">${esc(h.version)}</span>` : ''}${h.installed && h.telegram.hasToken ? `<span>Telegram bot: ${esc(h.gateway)}</span>` : ''}</div>
        <div class="row"><button class="btn ${h.installed ? '' : 'primary'} sm" id="hermesOpen">${h.installed ? `${icon('gear')}Set up & manage` : `${icon('download')}Install`}</button></div></div>`;
    return html + card;
  };
  PAGES.apps.bind = () => { baseBind(); const b = $('#hermesOpen'); if (b) b.onclick = hermesDrawer; };
}
async function hermesDrawer() {
  const h = await api('/api/hermes');
  const d = drawer({ title: `${icon('sparkle')} Hermes Agent`, sub: 'Open-source AI agent by Nous Research · <a href="https://hermes-agent.nousresearch.com/docs/getting-started/termux" target="_blank" rel="noopener">docs</a>', body: '<div id="hBody"></div>' });
  const body = $('#hBody', d);
  const paint = (h) => {
    if (!h.installed) {
      body.innerHTML = `<div class="callout mb">${icon('alert')}<div><b>Experimental:</b> Nous Research marks the Termux build as experimental — the install may fail on some phones. It's installed from their official signed package repository, and the panel checks the signing key's fingerprint before trusting it.</div></div>
        <div class="card"><div class="card-body"><div class="list">
          <div class="li"><span class="grow1 muted">Phone type</span><span class="mono">${esc(h.arch)}</span>${h.arch === 'aarch64' || h.arch === 'arm64' ? '<span class="badge ok plain">supported</span>' : '<span class="badge bad plain">not supported</span>'}</div>
          <div class="li"><span class="grow1 muted">Download</span><span>Hermes package (bundles its own Python)</span></div>
          <div class="li"><span class="grow1 muted">You'll also need</span><span>An API key from an AI provider (OpenRouter, OpenAI, Anthropic…)</span></div>
        </div><button class="btn primary mt" id="hInstall">${icon('download')}Install Hermes Agent</button></div></div>`;
      hydrate(body);
      $('#hInstall', body).onclick = async () => { const r = await api('/api/hermes/install', { method: 'POST' }); jobDialog('Installing Hermes Agent', r.job, { onDone: (j) => { if (j.status === 'done') { toast('Hermes installed — add your API key'); hermesDrawer(); } } }); };
      return;
    }
    const prov = { openrouter: 'OpenRouter', openai: 'OpenAI', anthropic: 'Anthropic', gemini: 'Google Gemini', deepseek: 'DeepSeek', xai: 'xAI' };
    body.innerHTML = `
      <div class="card rise"><div class="card-head"><h2>1 · AI model</h2><span class="hint">${h.provider ? `<span class="badge ok">${esc(prov[h.provider])} ${esc(h.keyHint)}</span>` : '<span class="badge warn">No key yet</span>'}</span></div><div class="card-body">
        <form id="hKey"><div class="grid g-2" style="gap:12px"><label class="field" style="margin:0">Provider<select name="provider">${h.providers.map((p) => `<option value="${p}" ${p === (h.provider || 'openrouter') ? 'selected' : ''}>${prov[p]}</option>`).join('')}</select></label>
        <label class="field" style="margin:0">API key<input name="apiKey" type="password" autocomplete="off" placeholder="${h.provider ? 'saved — paste to replace' : 'sk-…'}"></label></div>
        <p class="small muted">Stored in <code>~/.hermes/.env</code> on the phone (only you can read it). Usage is billed by your provider. OpenRouter gives access to many models with one key. Pick a model any time with <code>hermes model</code> in the terminal.</p>
        <div class="row"><button class="btn primary">Save key</button><button type="button" class="btn" id="hTest" ${h.provider ? '' : 'disabled'}>${icon('zap')}Test</button></div><div class="err" id="hKeyErr"></div><pre class="logs hidden mt" id="hTestOut" style="max-height:140px"></pre></form></div></div>
      <div class="card mt rise" style="--i:1"><div class="card-head"><h2>2 · Chat in the terminal</h2></div><div class="card-body">
        <p class="small muted" style="margin-top:0">Open the panel's Terminal and type <code>hermes</code> (or <code>hermes --tui</code>). First time? Run <code>hermes setup</code> to pick a model and tools.</p>
        <a class="btn" href="#terminal" data-close>${icon('terminal')}Open Terminal</a></div></div>
      <div class="card mt rise" style="--i:2"><div class="card-head"><h2>3 · Telegram bot <span class="muted small" style="font-weight:450">(optional)</span></h2><span class="hint">${h.telegram.hasToken ? statusBadge(h.gateway) : ''}</span></div><div class="card-body">
        <details ${h.telegram.hasToken ? '' : 'open'}><summary class="small" style="cursor:pointer;font-weight:550">How to set it up</summary><ol class="steps mt"><li>In Telegram, message <b>@BotFather</b> → <code>/newbot</code> → copy the <b>token</b>.</li><li>Message <b>@userinfobot</b> → copy your numeric <b>Id</b>.</li><li>Paste both below, save, then press <b>Start bot</b>. Only the IDs you list can talk to it.</li></ol></details>
        <form id="hTg" class="mt"><div class="grid g-2" style="gap:12px"><label class="field" style="margin:0">Bot token<input name="tok" type="password" autocomplete="off" placeholder="${h.telegram.hasToken ? 'saved — paste to replace' : '123456:ABC…'}"></label><label class="field" style="margin:0">Allowed Telegram user IDs<input name="users" value="${esc(h.telegram.allowed)}" placeholder="123456789"></label></div>
        <div class="callout info mt">${icon('shield')}<div>The bot can run commands on this phone, so only the user IDs above may use it. "Allow everyone" is always off.</div></div>
        <div class="row mt"><button class="btn primary">Save</button>${h.telegram.hasToken ? (h.gateway === 'online' ? `<button type="button" class="btn" id="hGwStop">${icon('stop')}Stop bot</button>` : `<button type="button" class="btn" id="hGwStart">${icon('play')}Start bot</button>`) : ''}${h.telegram.hasToken ? '<button type="button" class="btn ghost danger" id="hTgRm">Remove</button>' : ''}</div><div class="err" id="hTgErr"></div></form>
        <p class="small muted">The bot runs as the <b>hermes-gateway</b> service (see Services → logs). Android may pause it when the screen is off — keep Termux on "Unrestricted" battery.</p></div></div>
      <div class="row mt" style="justify-content:flex-end"><button class="btn sm ghost danger" id="hUninstall">Uninstall Hermes</button></div>`;
    hydrate(body);
    const kf = $('#hKey', body);
    kf.onsubmit = (e) => { e.preventDefault(); busy($('button.primary', kf), async () => { try { paint(await api('/api/hermes/config', { method: 'PUT', body: { provider: kf.provider.value, apiKey: kf.apiKey.value } })); toast('API key saved'); } catch (err) { $('#hKeyErr', body).textContent = err.message; } }); };
    $('#hTest', body).onclick = (e) => busy(e.currentTarget, async () => { const out = $('#hTestOut', body); out.classList.remove('hidden'); out.textContent = 'Asking Hermes… (can take up to a minute)'; try { const r = await api('/api/hermes/test', { method: 'POST' }); out.textContent = r.reply; toast('Hermes answered ✓'); } catch (err) { out.textContent = err.message; } });
    const tf = $('#hTg', body);
    tf.onsubmit = (e) => { e.preventDefault(); busy($('button.primary', tf), async () => { try { paint(await api('/api/hermes/config', { method: 'PUT', body: { telegramToken: tf.tok.value, telegramUsers: tf.users.value } })); toast('Telegram settings saved'); } catch (err) { $('#hTgErr', body).textContent = err.message; } }); };
    const gs = $('#hGwStart', body), gx = $('#hGwStop', body), rm = $('#hTgRm', body);
    if (gs) gs.onclick = () => busy(gs, async () => { try { await api('/api/hermes/gateway/start', { method: 'POST' }); toast('Telegram bot starting'); paint(await api('/api/hermes')); } catch (err) { $('#hTgErr', body).textContent = err.message; } });
    if (gx) gx.onclick = () => busy(gx, async () => { await api('/api/hermes/gateway/stop', { method: 'POST' }); toast('Bot stopped'); paint(await api('/api/hermes')); });
    if (rm) rm.onclick = async () => { if (!(await confirmBox({ title: 'Remove the Telegram bot?', text: 'The bot token and allowed IDs are deleted from the phone.', ok: 'Remove', danger: true }))) return; await api('/api/hermes/gateway/stop', { method: 'POST' }).catch(() => {}); paint(await api('/api/hermes/config', { method: 'PUT', body: { removeTelegram: true } })); };
    $('#hUninstall', body).onclick = async () => { if (!(await confirmBox({ title: 'Uninstall Hermes Agent?', text: 'The package is removed. Your settings and memory in <code>~/.hermes</code> stay, so reinstalling picks up where you left off.', ok: 'Uninstall', danger: true }))) return; await api('/api/hermes/uninstall', { method: 'POST' }).then(() => { toast('Hermes uninstalled'); closeOverlay(); go('apps'); }).catch((e) => toast(e.message, true)); };
  };
  paint(h);
}
window.hermesDrawer = hermesDrawer;

// ============ Welcome tour ============
const TOUR = [
  { sel: null, title: 'Welcome to Aru Phone Panel 👋', text: 'Your phone is now a web server. This quick tour shows where everything lives — it takes under a minute.' },
  { sel: '[data-page="overview"]', title: 'Overview', text: 'RAM, storage, traffic and service health at a glance. The top bar shows battery and alerts.' },
  { sel: '[data-page="ai"]', title: 'AI Chat', text: 'Ask Hermes, an AI agent running on this phone, to check things, fix errors or build pages for you.' },
  { sel: '[data-page="sites"]', title: 'Websites', text: 'Create static, React, PHP or Node.js sites — or deploy one straight from GitHub.' },
  { sel: '[data-page="domains"]', title: 'Domains', text: 'Share a site with a free HTTPS link, or connect your own domain through Cloudflare.' },
  { sel: '[data-page="files"]', title: 'Files', text: 'Upload, edit and zip files. Deleted files wait in the recycle bin for 30 days.' },
  { sel: '[data-page="apps"]', title: 'Apps', text: 'One-click WordPress, Adminer, starters — and the Hermes AI agent.' },
  { sel: '[data-page="backups"]', title: 'Backups', text: 'Back up sites and databases on a schedule, and restore them with one click.' },
  { sel: '[data-page="security"]', title: 'Security', text: 'Login history, blocked addresses and SSH keys. Turn on two-step login in Settings.' },
  { sel: '#searchBtn', title: 'Command menu', text: 'Press Ctrl K anywhere to jump to any page or action.' },
  { sel: '#meBtn', title: "You're all set!", text: 'Change your password, theme and alerts from here. You can replay this tour from the profile menu.' },
];
function startTour(step = 0) {
  $$('.tour-spot, .tour-card').forEach((x) => x.remove());
  if (step >= TOUR.length) { saveProfile({ tourDone: true }); return; }
  const t = TOUR[step];
  if (window.innerWidth <= 900 && t.sel && t.sel.startsWith('[data-page')) $('#sidebar').classList.add('open');
  const el = t.sel ? $(t.sel) : null; const visible = el && el.offsetParent !== null;
  const spot = document.createElement('div'); spot.className = 'tour-spot';
  const card = document.createElement('div'); card.className = 'tour-card';
  card.innerHTML = `<div class="tiny muted" style="margin-bottom:4px">${step + 1} / ${TOUR.length}</div><h3>${t.title}</h3><p>${t.text}</p><div class="row between mt"><button class="btn sm ghost" data-tour="skip">${step === TOUR.length - 1 ? '' : 'Skip tour'}</button><div class="row">${step ? '<button class="btn sm" data-tour="back">Back</button>' : ''}<button class="btn sm primary" data-tour="next">${step === TOUR.length - 1 ? 'Finish' : step ? 'Next' : "Let's go"}</button></div></div>`;
  document.body.append(spot, card);
  if (visible) {
    const r = el.getBoundingClientRect(); const pad = 6;
    Object.assign(spot.style, { top: `${r.top - pad}px`, left: `${r.left - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    const below = r.bottom + 14 + 190 < window.innerHeight;
    let left = r.left; if (r.right > window.innerWidth / 2 && !(r.left < 300)) left = r.right - 320;
    if (window.innerWidth > 900 && r.left < 260 && r.width < 260) { card.style.left = `${r.right + 16}px`; card.style.top = `${Math.min(r.top - 10, window.innerHeight - 220)}px`; }
    else { card.style.left = `${Math.max(12, Math.min(left, window.innerWidth - 332))}px`; card.style.top = below ? `${r.bottom + 14}px` : `${Math.max(12, r.top - 200)}px`; }
  } else { spot.classList.add('full'); card.classList.add('center'); }
  card.onclick = (e) => { const b = e.target.closest('[data-tour]'); if (!b) return; const a = b.dataset.tour;
    if (a === 'skip') { $$('.tour-spot, .tour-card').forEach((x) => x.remove()); $('#sidebar').classList.remove('open'); saveProfile({ tourDone: true }); toast('Tour skipped — replay it from your profile menu'); return; }
    if (a === 'back') startTour(step - 1); else { if (step === TOUR.length - 1) $('#sidebar').classList.remove('open'); startTour(step + 1); } };
}
window.startTour = startTour;

// ============ AI Chat (Hermes) ============
// tiny, safe markdown: escape first, then add formatting
function mdToHtml(src) {
  const blocks = []; let s = String(src || '');
  s = s.replace(/```([\w+-]*)\n?([\s\S]*?)(```|$)/g, (m, lang, code) => { blocks.push({ lang, code: code.replace(/\n$/, '') }); return `\u0000${blocks.length - 1}\u0000`; });
  const inline = (t) => esc(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out = []; const lines = s.split('\n'); let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    const cb = /^\u0000(\d+)\u0000$/.exec(l.trim());
    if (cb) { const b = blocks[+cb[1]]; out.push(`<div class="codeblk">${b.lang ? `<span class="lang">${esc(b.lang)}</span>` : ''}<button type="button" data-copycode>Copy</button><pre class="${b.lang ? 'has-lang' : ''}">${esc(b.code)}</pre></div>`); i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const row = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = row(l); i += 2; const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(row(lines[i++]));
      out.push(`<table><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); continue;
    }
    const h = /^(#{1,4})\s+(.*)/.exec(l); if (h) { out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`); i++; continue; }
    if (/^\s*[-*]\s+/.test(l)) { const items = []; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, '')); out.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { const items = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, '')); out.push(`<ol>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`); continue; }
    if (/^>\s?/.test(l)) { const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${inline(q.join(' '))}</blockquote>`); continue; }
    if (!l.trim()) { i++; continue; }
    const para = []; while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*[-*]\s|\s*\d+[.)]\s|>|\u0000|\s*\|)/.test(lines[i])) para.push(lines[i++]);
    if (!para.length) para.push(lines[i++]);
    out.push(`<p>${para.map(inline).join('<br>')}</p>`);
  }
  return out.join('');
}
const toolLabel = (t) => { const inp = t.input; const cmd = inp && (inp.command || inp.cmd || inp.path || inp.query || inp.url); return cmd ? String(cmd) : inp ? JSON.stringify(inp).slice(0, 120) : ''; };
function toolHtml(t, running) {
  return `<details class="tool"><summary>${running && t.output === null ? '<span class="spin"></span>' : icon('terminal')}<b style="font-weight:600">${esc(t.name)}</b><code>${esc(toolLabel(t))}</code></summary>${t.output !== null && t.output !== undefined ? `<pre>${esc(t.output || '(no output)')}</pre>` : ''}</details>`;
}
function msgHtml(m, live) {
  if (m.role === 'user') return `<div class="msg user"><span class="who">${esc(initials(ME.profile.displayName))}</span><div class="body">${esc(m.text)}</div></div>`;
  const running = live || m.status === 'running';
  const meta = [m.ms ? `${(m.ms / 1000).toFixed(1)}s` : '', m.tokens && (m.tokens.output || m.tokens.output_tokens) ? `${m.tokens.output || m.tokens.output_tokens} tokens` : ''].filter(Boolean).join(' · ');
  return `<div class="msg bot"><span class="who">H</span><div class="body"><div class="tools">${(m.tools || []).map((t) => toolHtml(t, running)).join('')}</div>
    <div class="md ${running ? 'caret' : ''}">${m.text ? mdToHtml(m.text) : running ? '<span class="thinking"><i></i><i></i><i></i></span>' : ''}</div>
    ${m.error ? `<div class="callout mt" style="background:var(--bad-soft)">${icon('alert')}<div>${esc(m.error)}</div></div>` : ''}
    ${!running && m.text ? `<div class="msg-meta">${meta ? `<span>${esc(meta)}</span>` : ''}<button type="button" data-copymsg>${icon('copy')}</button></div>` : ''}</div></div>`;
}
let aiChat = null; let aiYolo = false;
PAGE_ROLE.ai = 'admin';
PAGES.ai = {
  title: 'AI Chat', sub: 'Talk to Hermes — it can run commands on this phone',
  async render(arg) {
    const [st, chats] = await Promise.all([api('/api/ai/status'), api('/api/ai/chats')]);
    if (!st.ready) return `<div class="card empty rise mt"><div class="ico" style="background:linear-gradient(135deg,#7c3aed,#db2777);color:#fff;border:0">${icon('sparkle')}</div><h3>${st.installed ? 'Add an API key to start chatting' : 'Install Hermes Agent to start chatting'}</h3><p>The chat uses Hermes Agent by Nous Research, running on this phone. ${st.installed ? 'It needs a key from an AI provider such as OpenRouter.' : 'It installs in one click from Apps.'}</p><button class="btn primary" onclick="go('apps');setTimeout(hermesDrawer,500)">${icon(st.installed ? 'key' : 'download')}${st.installed ? 'Add API key' : 'Install Hermes'}</button></div>`;
    if (arg && chats.find((c) => c.id === arg)) aiChat = await api(`/api/ai/chats/${arg}`); else if (arg === 'new') aiChat = null; else if (aiChat && !chats.find((c) => c.id === aiChat.id)) aiChat = null;
    return `<div class="ai">
      <div class="card ai-list" id="aiList"><button class="btn primary block" id="aiNew">${icon('plus')}New chat</button><div class="items">${chats.map((c) => `<div class="ai-item ${aiChat && aiChat.id === c.id ? 'on' : ''}" data-chat="${c.id}">${c.running ? '<span class="run"></span>' : icon('sparkle')}<span>${esc(c.title)}</span><button class="btn sm icon ghost x" title="Delete" data-delchat="${c.id}">${icon('trash')}</button></div>`).join('') || '<div class="muted small" style="padding:10px">No chats yet</div>'}</div></div>
      <div class="card ai-main">
        <div class="ai-head"><button class="btn sm icon ghost hide-lg" id="aiShowList" title="Chats">${icon('menu')}</button><b style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${aiChat ? esc(aiChat.title) : 'New chat'}</b>${aiChat && aiChat.model ? `<span class="tag hide-sm">${esc(aiChat.model)}</span>` : ''}
          <label class="row small muted" style="gap:8px;cursor:pointer" title="Let Hermes run commands without asking first"><label class="switch" style="transform:scale(.85)"><input type="checkbox" id="aiYolo" ${aiYolo ? 'checked' : ''}><span></span></label><span class="hide-sm">Auto-approve</span></label></div>
        <div class="ai-msgs" id="aiMsgs">${aiChat && aiChat.messages.length ? aiChat.messages.map((m) => msgHtml(m)).join('') : `<div class="ai-empty"><div class="orb">H</div><h2>Hi${ME.profile.displayName ? `, ${esc(ME.profile.displayName.split(' ')[0])}` : ''}! What should we do?</h2><p class="muted">Hermes runs on this phone. It can check your server, write code, fix configs and explain errors.</p>
          <div class="ai-sugg">${[['Health check', 'Check RAM, storage and which services are running. Anything I should worry about?'], ['Free up space', 'What is using the most storage on this phone and what can I safely delete?'], ['Explain an error', 'Look at the last nginx error log and explain what went wrong in simple words.'], ['Build something', 'Create a simple portfolio page for me in ~/sites/portfolio/public with my name and 3 project cards.']].map(([t, p]) => `<button type="button" data-sugg="${esc(p)}"><b>${t}</b>${esc(p)}</button>`).join('')}</div></div>`}</div>
        <div class="ai-input"><form class="ai-box" id="aiForm"><textarea id="aiIn" rows="1" placeholder="Message Hermes…  (Enter to send, Shift+Enter for a new line)"></textarea><button class="btn primary icon" id="aiSend" title="Send">${icon('arrow')}</button><button type="button" class="btn icon hidden" id="aiStop" title="Stop">${icon('stop')}</button></form>
          <div class="ai-hint"><span>Hermes can make mistakes and runs real commands — check before you trust it.</span><span>Billed by your AI provider</span></div></div>
      </div></div>`;
  },
  bind() {
    const msgs = $('#aiMsgs'); if (!msgs) return;
    const toBottom = () => { msgs.scrollTop = msgs.scrollHeight; };
    toBottom();
    const bindCopy = (root) => { $$('[data-copycode]', root).forEach((b) => { b.onclick = () => copy(b.nextElementSibling.textContent, b); }); };
    bindCopy(msgs);
    $$('[data-copymsg]', msgs).forEach((b, i) => { const ms = aiChat.messages.filter((m) => m.role !== 'user'); b.onclick = () => copy(ms[i].text, b); });
    $('#aiNew').onclick = () => { aiChat = null; go('ai', 'new'); };
    $$('[data-chat]').forEach((el) => { el.onclick = (e) => { if (e.target.closest('[data-delchat]')) return; go('ai', el.dataset.chat); }; });
    $$('[data-delchat]').forEach((b) => { b.onclick = async (e) => { e.stopPropagation(); if (!(await confirmBox({ title: 'Delete this chat?', text: 'The conversation and its Hermes session are deleted.', ok: 'Delete', danger: true }))) return; await api(`/api/ai/chats/${b.dataset.delchat}`, { method: 'DELETE' }); if (aiChat && aiChat.id === b.dataset.delchat) aiChat = null; go('ai'); }; });
    const sl = $('#aiShowList'); if (sl) sl.onclick = () => $('#aiList').classList.toggle('show');
    $('#aiYolo').onchange = async (e) => { if (e.target.checked && !(await confirmBox({ title: 'Auto-approve commands?', text: 'Hermes will run commands on this phone <b>without asking you first</b> — including ones that change or delete files. Only turn this on if you trust what you ask it to do.', ok: 'Turn on', danger: true }))) { e.target.checked = false; return; } aiYolo = e.target.checked; };
    const ta = $('#aiIn'); const form = $('#aiForm');
    const grow = () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(200, ta.scrollHeight)}px`; };
    ta.oninput = grow; ta.focus();
    ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
    $$('[data-sugg]').forEach((b) => { b.onclick = () => { ta.value = b.dataset.sugg; grow(); form.requestSubmit(); }; });
    // a reply still running (e.g. you came back to the page): poll until it finishes
    if (aiChat && aiChat.running) { const id = aiChat.id; const t = setInterval(async () => { if (current.page !== 'ai' || !aiChat || aiChat.id !== id) return clearInterval(t); const c = await api(`/api/ai/chats/${id}`).catch(() => null); if (c && !c.running) { clearInterval(t); go('ai', id); } }, 2000); }
    $('#aiStop').onclick = () => { if (aiChat) api(`/api/ai/chats/${aiChat.id}/stop`, { method: 'POST' }); };
    form.onsubmit = async (e) => {
      e.preventDefault(); const text = ta.value.trim(); if (!text) return;
      ta.value = ''; grow();
      if (!aiChat || !aiChat.messages.length) msgs.innerHTML = '';
      msgs.insertAdjacentHTML('beforeend', msgHtml({ role: 'user', text }));
      const live = { role: 'assistant', text: '', tools: [], status: 'running' };
      msgs.insertAdjacentHTML('beforeend', '<div id="aiLive"></div>');
      const liveEl = $('#aiLive'); const paint = () => { liveEl.innerHTML = msgHtml(live, true); hydrate(liveEl); };
      paint(); toBottom();
      $('#aiSend').classList.add('hidden'); $('#aiStop').classList.remove('hidden');
      let raf = 0; const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; const near = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 120; paint(); if (near) toBottom(); }); };
      try {
        const res = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'phone-panel' }, body: JSON.stringify({ chatId: aiChat ? aiChat.id : null, message: text, yolo: aiYolo }), credentials: 'same-origin' });
        if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || `Request failed (${res.status})`); }
        const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
        for (;;) {
          const { value, done } = await reader.read(); if (done) break;
          buf += dec.decode(value, { stream: true }); const lines = buf.split('\n'); buf = lines.pop();
          for (const l of lines) {
            if (!l.trim()) continue; let ev; try { ev = JSON.parse(l); } catch { continue; }
            if (ev.type === 'chat') { if (!aiChat) { aiChat = { ...ev.chat, messages: [] }; history.replaceState(null, '', `#ai/${ev.chat.id}`); current.arg = ev.chat.id; } }
            else if (ev.type === 'text') { live.text += String(ev.text ?? ev.delta ?? ev.content ?? ''); schedule(); }
            else if (ev.type === 'tool_use') { live.tools.push({ name: String(ev.name || ev.tool || 'tool'), input: ev.input ?? ev.args ?? ev.arguments ?? null, output: null }); schedule(); }
            else if (ev.type === 'tool_result') { const t = [...live.tools].reverse().find((x) => x.output === null) || live.tools[live.tools.length - 1]; const o = ev.output ?? ev.content ?? ev.result ?? ''; if (t) t.output = typeof o === 'string' ? o : JSON.stringify(o); schedule(); }
            else if (ev.type === 'result') { if (!live.text && ev.text) live.text = String(ev.text); live.ms = ev.duration_ms; live.tokens = ev.tokens; if (ev.error) live.error = String(ev.error); }
            else if (ev.type === 'done') { live.status = ev.status; if (ev.error && !live.error) live.error = ev.error; }
          }
        }
      } catch (err) { live.error = err.message; live.status = 'error'; }
      live.status = live.status === 'running' ? 'done' : live.status;
      liveEl.outerHTML = msgHtml(live); hydrate(msgs); bindCopy(msgs); toBottom();
      $('#aiSend').classList.remove('hidden'); $('#aiStop').classList.add('hidden');
      if (aiChat) { const fresh = await api(`/api/ai/chats/${aiChat.id}`).catch(() => null); if (fresh) aiChat = fresh; const hb = $('.ai-head b'); if (hb) hb.textContent = aiChat.title; const list = await api('/api/ai/chats').catch(() => []); $('#aiList .items').innerHTML = list.map((c) => `<div class="ai-item ${c.id === aiChat.id ? 'on' : ''}" data-chat="${c.id}">${icon('sparkle')}<span>${esc(c.title)}</span><button class="btn sm icon ghost x" title="Delete" data-delchat="${c.id}">${icon('trash')}</button></div>`).join(''); $$('[data-chat]').forEach((el) => { el.onclick = (ev2) => { if (ev2.target.closest('[data-delchat]')) return; go('ai', el.dataset.chat); }; }); }
      ta.focus();
    };
  },
};

// ============ command palette ============
function openPalette() {
  const cmds = [
    ...['overview', 'sites', 'domains', 'databases', 'files', 'analytics', 'apps', 'monitoring', 'services', 'cron', 'backups', 'storage', 'logs', 'terminal', 'security', 'settings'].filter((p) => !PAGE_ROLE[p] || canDo(PAGE_ROLE[p])).map((p) => ({ g: 'Go to', icon: { overview: 'home', sites: 'globe', domains: 'link', databases: 'db', files: 'folder', analytics: 'chart', apps: 'box', monitoring: 'pulse', services: 'server', cron: 'clock', backups: 'archive', storage: 'disk', logs: 'log', terminal: 'terminal', security: 'shield', settings: 'gear' }[p], label: PAGES[p].title, run: () => go(p) })),
    ...(canDo('admin') ? [{ g: 'Actions', icon: 'users', label: 'Add a user', run: () => go('settings', 'users') }, { g: 'Actions', icon: 'download', label: 'Check for updates', run: () => go('settings', 'updates') }] : []),
    { g: 'Actions', icon: 'sparkle', label: 'Ask Hermes (AI chat)', run: () => go('ai', 'new') },
    { g: 'Actions', icon: 'trash', label: 'Open the recycle bin', run: openTrash },
    { g: 'Actions', icon: 'sparkle', label: 'Take the welcome tour', run: () => { go('overview'); setTimeout(() => startTour(0), 400); } },
    ...(canDo('admin') ? [{ g: 'Actions', icon: 'key', label: 'Manage SSH keys', run: () => go('security', 'keys') }, { g: 'Actions', icon: 'shield', label: 'Blocked IP addresses', run: () => go('security', 'blocks') }, { g: 'Actions', icon: 'sparkle', label: 'Hermes AI agent', run: () => { go('apps'); setTimeout(hermesDrawer, 500); } }] : []),
    { g: 'Actions', icon: 'upload', label: 'Import a database (.sql)', run: () => importDb('') },
    { g: 'Actions', icon: 'git', label: 'Deploy a site from GitHub', run: () => { newSite(); setTimeout(() => { const c = $('#siteForm [name=fromGit]'); if (c) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } }, 50); } },
    { g: 'Actions', icon: 'wp', label: 'Install WordPress', run: () => go('apps') },
    { g: 'Actions', icon: 'clock', label: 'New cron job', run: () => cronDialog() },
    { g: 'Actions', icon: 'zap', label: 'Share a site publicly', run: () => go('domains') },
    { g: 'Actions', icon: 'pulse', label: 'Watch a URL (uptime monitor)', run: addMonitor },
    { g: 'Actions', icon: 'clock', label: 'Schedule automatic backups', run: () => { go('backups'); setTimeout(addSchedule, 400); } },
    { g: 'Actions', icon: 'bell', label: 'Set up Telegram alerts', run: () => go('settings', 'alerts') },
    { g: 'Actions', icon: 'smartphone', label: 'Turn on two-step login', run: () => go('settings', 'account') },
    { g: 'Actions', icon: 'plus', label: 'New website', run: newSite },
    { g: 'Actions', icon: 'db', label: 'New database', run: newDatabase },
    { g: 'Actions', icon: 'archive', label: 'Create a backup', run: () => go('backups') },
    { g: 'Actions', icon: effectiveTheme() === 'dark' ? 'sun' : 'moon', label: `Switch to ${effectiveTheme() === 'dark' ? 'light' : 'dark'} mode`, run: () => $('#themeBtn').click() },
    { g: 'Actions', icon: 'palette', label: 'Change accent colour', run: () => go('settings', 'appearance') },
    { g: 'Actions', icon: 'lock', label: 'Change password', run: () => go('settings', 'account') },
    { g: 'Open', icon: 'ext', label: 'phpMyAdmin', run: () => window.open(`http://${ME.host}:8082`, '_blank', 'noopener') },
    { g: 'Open', icon: 'ext', label: 'File Manager', run: () => window.open(`http://${ME.host}:8080`, '_blank', 'noopener') },
    { g: 'Account', icon: 'logout', label: 'Sign out', run: logout },
  ];
  const p = openOverlay(`<div class="palette"><input placeholder="Type a command or page…" id="palIn" autocomplete="off"><div class="items" id="palItems"></div></div>`);
  const input = $('#palIn', p); let sel = 0; let shown = cmds;
  const paint = () => {
    let g = ''; $('#palItems', p).innerHTML = shown.map((c, i) => { const head = c.g !== g ? `<div class="grp">${c.g}</div>` : ''; g = c.g; return `${head}<div class="it ${i === sel ? 'sel' : ''}" data-i="${i}">${icon(c.icon)}<span>${esc(c.label)}</span>${i === sel ? '<kbd>↵</kbd>' : ''}</div>`; }).join('') || '<div class="it muted">No matches</div>';
    const s = $('.it.sel', p); if (s) s.scrollIntoView({ block: 'nearest' });
  };
  input.oninput = () => { const q = input.value.toLowerCase().trim(); shown = cmds.filter((c) => `${c.g} ${c.label}`.toLowerCase().includes(q)); sel = 0; paint(); };
  input.onkeydown = (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(shown.length - 1, sel + 1); paint(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
    if (e.key === 'Enter' && shown[sel]) { const c = shown[sel]; closeOverlay(); c.run(); }
  };
  $('#palItems', p).onclick = (e) => { const it = e.target.closest('[data-i]'); if (!it) return; const c = shown[+it.dataset.i]; closeOverlay(); c.run(); };
  $('#palItems', p).onmousemove = (e) => { const it = e.target.closest('[data-i]'); if (it && +it.dataset.i !== sel) { sel = +it.dataset.i; paint(); } };
  paint(); input.focus();
}
window.openPalette = openPalette;
$('#searchBtn').addEventListener('click', openPalette);

// ============ start ============
async function start() {
  try {
    ME = await api('/api/me');
    if (!ME.profile || !ME.version) throw new Error('The panel server is outdated. Run "panel restart" in Termux, then reload this page.');
    applyAppearance(ME.profile); paintMe(); setUnread(ME.unread || 0); applyRoleNav(); refreshBattery();
    if (ME.mustChange) setTimeout(() => { toast('Please set your own password (Settings → Account)'); go('settings', 'account'); }, 300);
    else if (!ME.profile.tourDone && !SHOT) setTimeout(() => startTour(0), 900);
    $('#login').classList.add('hidden'); $('#app').classList.remove('hidden');
    hydrate();
    const [pg, arg] = location.hash.slice(1).split('/');
    go(pg || 'overview', arg);
    api('/api/sites').then((s) => { $('#cnt-sites').textContent = s.length || ''; }).catch(() => {});
  } catch (e) {
    showLogin();
    if (e.message !== 'Login required') $('#loginError').textContent = e.message;
  }
}
hydrate();
start();
