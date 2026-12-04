// Phone Panel - a small hosting control panel for Termux.
// No npm dependencies: only Node's built-in modules.
'use strict';
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFile, spawn } = require('child_process');

const HOME = os.homedir();
const PREFIX = process.env.PREFIX || '/data/data/com.termux/files/usr';
const DATA = process.env.PANEL_DATA || path.join(HOME, 'panel-data');
const SITES_DIR = process.env.PANEL_SITES || path.join(HOME, 'sites');
const BACKUPS = path.join(HOME, 'backups');
const NGINX_SITES = path.join(DATA, 'nginx-sites');
const LOGS = path.join(DATA, 'logs');
const CONFIG_FILE = process.env.PANEL_CONFIG || path.join(DATA, 'panel.json');
const SITES_FILE = path.join(DATA, 'sites.json');
const METRICS_FILE = path.join(DATA, 'metrics.json');
const ACTIVITY_FILE = path.join(DATA, 'activity.log');
const SSH_LOG = path.join(HOME, '.sshlog', 'ssh.log');
const PUBLIC = path.join(__dirname, 'public');
const BIND_HOST = process.env.PANEL_HOST || '127.0.0.1'; // where the panel listens
// address used in links shown to the user (differs from BIND_HOST in Wi-Fi mode, where we listen on 0.0.0.0)
const HOST = process.env.PANEL_LINK_HOST || (BIND_HOST === '0.0.0.0' ? lanAddress() : BIND_HOST);
function lanAddress() {
  for (const list of Object.values(require('os').networkInterfaces())) for (const a of list || []) if (a.family === 'IPv4' && !a.internal) return a.address;
  return '127.0.0.1';
}
const PORT = Number(process.env.PANEL_PORT || 8000);
const DEMO = process.env.PANEL_DEMO === '1'; // fake data for UI development on a PC
const PHP_SOCK = path.join(PREFIX, 'var/run/php-fpm.sock');
const SITE_PORT_START = 8101;
const VERSION = '2.2.1';

const APPS = [
  { id: 'n8n', name: 'n8n', desc: 'Workflow automation with 400+ integrations', port: 5678, pm2: 'n8n' },
  { id: 'phpmyadmin', name: 'phpMyAdmin', desc: 'Browse and edit MariaDB databases', port: 8082, pm2: 'nginx' },
  { id: 'filebrowser', name: 'File Manager', desc: 'Upload, edit and organise files', port: 8080, pm2: 'filebrowser' },
  { id: 'code-server', name: 'VS Code', desc: 'Full code editor in your browser', port: 8443, pm2: 'code-server' },
];

for (const d of [NGINX_SITES, SITES_DIR, LOGS, BACKUPS]) fs.mkdirSync(d, { recursive: true });

// ---------- helpers ----------
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeJSON = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); };
const run = (cmd, args, opts = {}) => new Promise((resolve) => {
  execFile(cmd, args, { timeout: 60000, maxBuffer: 16 * 1024 * 1024, ...opts }, (err, stdout, stderr) =>
    resolve({ ok: !err, code: err ? err.code : 0, stdout: String(stdout), stderr: String(stderr) }));
});
const pm2 = (...args) => run(path.join(PREFIX, 'bin/pm2'), args);
const mariadb = (sql) => run(path.join(PREFIX, 'bin/mariadb'), ['-N', '-B', '-e', sql]);
function tail(file, lines = 200, maxBytes = 256 * 1024) {
  try {
    const st = fs.statSync(file);
    const size = Math.min(st.size, maxBytes);
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(size);
    fs.readSync(fd, buf, 0, size, st.size - size);
    fs.closeSync(fd);
    return buf.toString('utf8').split('\n').slice(-lines).join('\n');
  } catch { return ''; }
}
const randomPassword = (n = 16) => crypto.randomBytes(n * 2).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, n);

// ---------- config, profile & auth ----------
const hashPassword = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
function loadConfig() {
  let cfg = readJSON(CONFIG_FILE, null);
  if (!cfg) {
    const pw = randomPassword(12);
    const salt = crypto.randomBytes(16).toString('hex');
    cfg = { users: [{ id: 'u1', username: 'admin', salt, hash: hashPassword(pw, salt), role: 'admin', owner: true, created: Date.now() }] };
    writeJSON(CONFIG_FILE, cfg);
    fs.appendFileSync(path.join(DATA, 'credentials.txt'), `panel_user=admin\npanel_password=${pw}\n`, { mode: 0o600 });
    console.log('Panel login created; password saved in credentials.txt');
  }
  // multi-user: move the original single login into a users list (it becomes the owner admin)
  if (!cfg.users) {
    cfg.users = [{ id: 'u1', username: cfg.user || 'admin', salt: cfg.salt, hash: cfg.hash, role: 'admin', owner: true, profile: cfg.profile || {}, totp: cfg.totp || { enabled: false }, created: Date.now() }];
    for (const k of ['user', 'salt', 'hash', 'profile', 'totp']) delete cfg[k];
  }
  for (const u of cfg.users) {
    u.profile = { displayName: u.owner ? 'Admin' : u.username, email: '', accent: 'teal', theme: 'system', density: 'comfortable', ...(u.profile || {}) };
    u.totp = u.totp || { enabled: false };
  }
  cfg.alerts = { telegram: { enabled: false, token: '', chatId: '' }, ramPct: 90, diskPct: 90, siteDown: true, serviceDown: true, failedLogin: true, backupFail: true, ...(cfg.alerts || {}) };
  cfg.watchdog = { enabled: true, keepAlive: ['nginx', 'php-fpm', 'mariadb', 'filebrowser', 'ssh-logger'], userStopped: [], ...(cfg.watchdog || {}) };
  cfg.schedules = cfg.schedules || [];
  cfg.monitors = cfg.monitors || [];
  return cfg;
}
let config = loadConfig();
const saveConfig = () => writeJSON(CONFIG_FILE, config);
saveConfig();
const sessions = new Map(); // token -> {uid, exp, ip, ua, created}
const SESSION_MS = 7 * 24 * 3600 * 1000;
const loginFails = new Map();
const ROLES = { viewer: 1, developer: 2, admin: 3 };
const userById = (id) => config.users.find((u) => u.id === id);

function getSession(req) {
  // screenshots for the README: demo data + auto sign-in (only ever with PANEL_DEMO=1 on 127.0.0.1)
  if (DEMO && process.env.PANEL_DEMO_AUTOLOGIN === '1' && BIND_HOST === '127.0.0.1') {
    if (!sessions.has('demo')) sessions.set('demo', { uid: config.users[0].id, exp: Infinity, ip: '127.0.0.1', ua: 'Mozilla/5.0 (Windows NT 10.0) Chrome/120', created: Date.now() });
    return 'demo';
  }
  const m = /(?:^|;\s*)pp_session=([A-Za-z0-9_-]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const s = sessions.get(m[1]);
  if (!s || s.exp < Date.now()) { sessions.delete(m[1]); return null; }
  const u = userById(s.uid);
  if (!u || u.disabled) { sessions.delete(m[1]); return null; }
  return m[1];
}
function sessionUser(req) { const t = getSession(req); return t ? userById(sessions.get(t).uid) : null; }
const can = (u, role) => !!u && ROLES[u.role] >= ROLES[role];

// ---------- activity log ----------
function activity(req, action, detail = '') {
  const who = req ? (req.user ? req.user.username : req._user || (sessionUser(req) || {}).username || '-') : 'system';
  const line = JSON.stringify({ t: Date.now(), ip: req ? req.socket.remoteAddress : '-', user: who, action, detail });
  fs.appendFile(ACTIVITY_FILE, line + '\n', { mode: 0o600 }, () => {});
}
function readActivity(limit = 200) {
  return tail(ACTIVITY_FILE, limit).split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean).reverse();
}

// ---------- notifications & Telegram alerts ----------
const NOTIF_FILE = path.join(DATA, 'notifications.json');
let notifications = readJSON(NOTIF_FILE, []);
const lastAlert = new Map();
const escHtml = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function sendTelegram(text, override) {
  const tg = override || config.alerts.telegram;
  if (!override && (!tg.enabled || !tg.token || !tg.chatId)) return Promise.resolve({ ok: false, skipped: true });
  return new Promise((resolve) => {
    const data = JSON.stringify({ chat_id: tg.chatId, text, parse_mode: 'HTML', disable_web_page_preview: true });
    const req = https.request({ hostname: 'api.telegram.org', path: `/bot${tg.token}/sendMessage`, method: 'POST', timeout: 15000, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; });
      res.on('end', () => { let j = {}; try { j = JSON.parse(b); } catch { /* ignore */ } resolve({ ok: !!j.ok, error: j.description }); });
    });
    req.on('timeout', () => req.destroy(new Error('Telegram did not answer in time')));
    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.end(data);
  });
}
// level: ok | info | warn | bad. key + cooldown stop the same alert from repeating.
function notify(level, title, body = '', { key, cooldown = 15 * 60e3, telegram = true } = {}) {
  if (key) { const t = lastAlert.get(key); if (t && Date.now() - t < cooldown) return; lastAlert.set(key, Date.now()); }
  notifications.unshift({ id: crypto.randomBytes(6).toString('hex'), t: Date.now(), level, title, body, read: false });
  notifications = notifications.slice(0, 200);
  writeJSON(NOTIF_FILE, notifications);
  if (telegram) {
    const emoji = { ok: '🟢', info: '🔵', warn: '🟠', bad: '🔴' }[level] || '🔵';
    sendTelegram(`${emoji} <b>${escHtml(title)}</b>${body ? `\n${escHtml(body)}` : ''}\n<i>Phone Panel · ${escHtml(HOST)}</i>`).catch(() => {});
  }
}
const maintenance = () => fs.existsSync(path.join(DATA, 'maintenance'));

// ---------- two-factor login (TOTP, RFC 6238) ----------
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32enc(buf) {
  let bits = 0, val = 0, out = '';
  for (const b of buf) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } val &= (1 << bits) - 1; }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
function b32dec(s) {
  let bits = 0, val = 0; const out = [];
  for (const ch of s.replace(/[=\s]/g, '').toUpperCase()) { const i = B32.indexOf(ch); if (i < 0) continue; val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; val &= (1 << bits) - 1; } }
  return Buffer.from(out);
}
function totpAt(secret, step) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', b32dec(secret)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
function checkTotp(secret, code, lastStep = 0) {
  code = String(code || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return 0;
  const now = Math.floor(Date.now() / 30000);
  for (const d of [-1, 0, 1]) { const st = now + d; if (st > lastStep && crypto.timingSafeEqual(Buffer.from(totpAt(secret, st)), Buffer.from(code))) return st; }
  return 0;
}
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

// ---------- system stats ----------
function memInfo() {
  if (DEMO) {
    const t = Date.now() / 60000;
    const total = 2.73 * 1024 ** 3;
    return { total, used: total * (0.58 + 0.08 * Math.sin(t / 3) + 0.03 * Math.sin(t * 1.7)), available: 0, swapTotal: 1.5 * 1024 ** 3, swapUsed: 1.5 * 1024 ** 3 * (0.32 + 0.05 * Math.sin(t / 5)) };
  }
  const out = {};
  try {
    for (const line of fs.readFileSync('/proc/meminfo', 'utf8').split('\n')) {
      const m = /^(\w+):\s+(\d+)/.exec(line);
      if (m) out[m[1]] = Number(m[2]) * 1024;
    }
  } catch { /* not linux */ }
  const total = out.MemTotal || os.totalmem();
  const avail = out.MemAvailable || os.freemem();
  return { total, used: total - avail, available: avail, swapTotal: out.SwapTotal || 0, swapUsed: (out.SwapTotal || 0) - (out.SwapFree || 0) };
}
function diskInfo() {
  if (DEMO) return [{ label: 'Termux (apps & sites)', total: 22.4 * 1024 ** 3, used: 12.8 * 1024 ** 3, free: 9.6 * 1024 ** 3 }];
  const res = [];
  for (const [label, p] of [['Termux (apps & sites)', HOME], ['Phone storage', '/storage/emulated/0']]) {
    try {
      const s = fs.statfsSync(p);
      const total = s.blocks * s.bsize, free = s.bavail * s.bsize;
      res.push({ label, total, used: total - free, free });
    } catch { /* not accessible */ }
  }
  return res;
}
const sizeCache = new Map();
function dirSize(dir, limit = 20000) {
  const c = sizeCache.get(dir);
  if (c && Date.now() - c.t < 60000) return c.v;
  let size = 0, files = 0; const stack = [dir];
  while (stack.length && files < limit) {
    const d = stack.pop(); let ents = [];
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') stack.push(p); }
      else { try { size += fs.statSync(p).size; files++; } catch { /* skip */ } }
    }
  }
  const v = { size, files }; sizeCache.set(dir, { t: Date.now(), v });
  return v;
}

const DEMO_SVC = ['nginx', 'php-fpm', 'mariadb', 'filebrowser', 'panel', 'ssh-logger', 'n8n', 'code-server'];
async function services() {
  if (DEMO) {
    const t = Date.now() / 10000;
    return DEMO_SVC.map((name, i) => ({ name, status: name === 'code-server' ? 'stopped' : 'online', cpu: name === 'code-server' ? 0 : Math.max(0, Math.round((2 + 3 * Math.sin(t + i)) * 10) / 10), memory: name === 'code-server' ? 0 : [9, 25, 86, 26, 55, 4, 310, 0][i] * 1024 ** 2 * (1 + 0.05 * Math.sin(t + i)), restarts: i % 3, uptime: (i + 1) * 3600e3 * 5, outLog: '', errLog: '' }));
  }
  const r = await pm2('jlist');
  let list = [];
  try { list = JSON.parse(r.stdout.slice(r.stdout.indexOf('['))); } catch { /* pm2 not ready */ }
  return list.map((a) => ({
    name: a.name,
    status: a.pm2_env.status,
    cpu: a.monit ? a.monit.cpu : 0,
    memory: a.monit ? a.monit.memory : 0,
    restarts: a.pm2_env.restart_time,
    uptime: a.pm2_env.status === 'online' ? Date.now() - a.pm2_env.pm_uptime : 0,
    outLog: a.pm2_env.pm_out_log_path,
    errLog: a.pm2_env.pm_err_log_path,
  }));
}
const publicSvc = (list) => list.map(({ outLog, errLog, ...s }) => s);

// ---------- metrics history (sampled every 15s, kept 24h) ----------
const SAMPLE_MS = 15000;
const KEEP_MS = 24 * 3600 * 1000;
let metrics = readJSON(METRICS_FILE, []).filter((p) => p.t > Date.now() - KEEP_MS);
async function sample() {
  const m = memInfo();
  const svc = await services();
  const online = svc.filter((s) => s.status === 'online');
  metrics.push({
    t: Date.now(),
    ram: Math.round(m.used), ramT: Math.round(m.total),
    swap: Math.round(m.swapUsed), swapT: Math.round(m.swapTotal),
    cpu: Math.round(online.reduce((a, s) => a + (s.cpu || 0), 0) * 10) / 10,
    svcMem: Math.round(online.reduce((a, s) => a + (s.memory || 0), 0)),
  });
  const cut = Date.now() - KEEP_MS;
  while (metrics.length && metrics[0].t < cut) metrics.shift();
  // resource alerts
  const ramP = pct0(m.used, m.total);
  if (ramP >= config.alerts.ramPct) notify('warn', `Memory is at ${ramP}%`, `${(m.used / 1073741824).toFixed(1)} GB of ${(m.total / 1073741824).toFixed(1)} GB used. Stop apps you don't need (VS Code, n8n).`, { key: 'ram', cooldown: 30 * 60e3 });
  const d = diskInfo()[0];
  if (d && pct0(d.used, d.total) >= config.alerts.diskPct) notify('warn', `Storage is at ${pct0(d.used, d.total)}%`, `Only ${(d.free / 1073741824).toFixed(1)} GB free. Delete old backups or files.`, { key: 'disk', cooldown: 6 * 3600e3 });
}
const pct0 = (a, b) => (b ? Math.round((a / b) * 100) : 0);
if (DEMO && metrics.length < 50) { // backfill a day of fake history
  const now = Date.now(); const total = 2.73 * 1024 ** 3;
  for (let t = now - KEEP_MS; t < now; t += SAMPLE_MS * 8) {
    const x = t / 3.6e6;
    metrics.push({ t, ram: total * (0.55 + 0.1 * Math.sin(x) + 0.04 * Math.sin(x * 5.3)), ramT: total, swap: 1.6e9 * (0.3 + 0.08 * Math.sin(x / 2)), swapT: 1.6e9, cpu: Math.max(0, 6 + 5 * Math.sin(x * 2) + 3 * Math.sin(x * 7)), svcMem: 5e8 * (1 + 0.1 * Math.sin(x)) });
  }
}
sample();
setInterval(sample, SAMPLE_MS).unref();
setInterval(() => writeJSON(METRICS_FILE, metrics), 5 * 60000).unref();
function downsample(points, max) {
  if (points.length <= max) return points;
  const step = points.length / max; const out = [];
  for (let i = 0; i < max; i++) {
    const chunk = points.slice(Math.floor(i * step), Math.floor((i + 1) * step));
    const avg = (k) => chunk.reduce((a, p) => a + (p[k] || 0), 0) / chunk.length;
    out.push({ t: chunk[chunk.length - 1].t, ram: avg('ram'), ramT: chunk[0].ramT, swap: avg('swap'), swapT: chunk[0].swapT, cpu: avg('cpu'), svcMem: avg('svcMem') });
  }
  return out;
}

// ---------- traffic from nginx access logs ----------
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const ACCESS_RX = /^(\S+) \S+ \S+ \[(\d+)\/(\w+)\/(\d+):(\d+):(\d+):(\d+) ([+-]\d{4})\] "(\S+) (\S+)[^"]*" (\d{3}) (\d+)(?: "([^"]*)" "([^"]*)")?(?: "([^"]*)" "([^"]*)")?(?: ([\d.]+))?/;
const BOT_RX = /bot|crawl|spider|slurp|curl|wget|python|httpclient|monitor|uptime|go-http|java\/|headless|PhonePanel/i;
function parseAccess(file, since, maxBytes = 2 * 1024 * 1024) {
  const rows = [];
  for (const line of tail(file, 200000, maxBytes).split('\n')) {
    const m = ACCESS_RX.exec(line);
    if (!m) continue;
    const tz = m[8]; const off = (tz[0] === '-' ? -1 : 1) * (Number(tz.slice(1, 3)) * 60 + Number(tz.slice(3))) * 60000;
    const t = Date.UTC(+m[4], MONTHS[m[3]], +m[2], +m[5], +m[6], +m[7]) - off;
    if (t < since) continue;
    const ua = m[14] || '';
    if (/PhonePanel/.test(ua)) continue; // our own uptime checks
    const cfIp = m[15] && m[15] !== '-' ? m[15] : null;
    rows.push({ t, ip: cfIp || m[1], method: m[9], path: m[10], status: +m[11], bytes: +m[12], ref: m[13] && m[13] !== '-' ? m[13] : '', ua, country: m[16] && m[16] !== '-' ? m[16] : '', rt: m[17] ? +m[17] : null, bot: BOT_RX.test(ua) });
  }
  return rows;
}
function trafficFor(names, hours = 24) {
  const since = Date.now() - hours * 3600e3;
  const buckets = Array.from({ length: hours }, (_, i) => ({ t: since + (i + 1) * 3600e3, n: 0 }));
  const status = { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 };
  const perSite = {}; const paths = {}; const ips = new Set(); let bytes = 0;
  for (const name of names) {
    let rows;
    if (DEMO) {
      rows = [];
      for (let i = 0; i < 400; i++) {
        const t = since + Math.random() ** 0.7 * hours * 3600e3;
        rows.push({ t, ip: `100.81.${i % 7}.${i % 13}`, path: ['/', '/about', '/api/items', '/contact', '/blog/hello'][i % 5], status: [200, 200, 200, 304, 404, 200, 500][i % 7], bytes: 2000 + (i * 37) % 9000 });
      }
    } else rows = parseAccess(path.join(LOGS, `site-${name}.access.log`), since);
    perSite[name] = rows.length;
    for (const r of rows) {
      const b = Math.min(hours - 1, Math.floor((r.t - since) / 3600e3));
      if (b >= 0) buckets[b].n++;
      status[`${String(r.status)[0]}xx`] = (status[`${String(r.status)[0]}xx`] || 0) + 1;
      paths[r.path] = (paths[r.path] || 0) + 1; ips.add(r.ip); bytes += r.bytes;
    }
  }
  const topPaths = Object.entries(paths).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([p, n]) => ({ path: p, n }));
  return { buckets, status, perSite, topPaths, visitors: ips.size, bytes, total: buckets.reduce((a, b) => a + b.n, 0) };
}

// ---------- SSH events ----------
const SSH_PATTERNS = [
  ['login', /Accepted (\S+) for (\S+) from (\S+) port \d+/],
  ['failed', /Failed (\S+) for (?:invalid user )?(\S+) from (\S+) port \d+/],
  ['invalid', /Invalid user (\S*) from (\S+) port \d+/],
  ['logout', /Disconnected from (?:user )?(\S+) (\S+) port \d+/],
];
function sshEvents(limit = 300) {
  if (DEMO) {
    const ev = []; const now = Date.now();
    for (let i = 0; i < 40; i++) {
      const d = new Date(now - i * 3.1 * 3600e3);
      const time = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${d.toTimeString().slice(0, 8)}.000`;
      ev.push({ time, kind: i % 9 === 4 ? 'failed' : i % 2 ? 'logout' : 'login', method: i % 2 ? '-' : 'publickey', user: 'u0_a123', ip: i % 5 === 0 ? '100.88.7.42' : '100.101.10.20' });
    }
    return ev;
  }
  const events = [];
  for (const line of tail(SSH_LOG, 4000).split('\n')) {
    for (const [kind, rx] of SSH_PATTERNS) {
      const m = rx.exec(line);
      if (!m) continue;
      const time = line.slice(0, 18).trim();
      if (kind === 'login' || kind === 'failed') events.push({ time, kind, method: m[1], user: m[2], ip: m[3] });
      else if (kind === 'invalid') events.push({ time, kind, method: '-', user: m[1] || '?', ip: m[2] });
      else events.push({ time, kind, method: '-', user: m[1], ip: m[2] });
      break;
    }
  }
  return events.slice(-limit).reverse();
}
function sshDaily(events, days = 7) {
  const out = []; const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({ day: d.toISOString().slice(0, 10), login: 0, failed: 0, key });
  }
  for (const e of events) {
    const o = out.find((x) => e.time.startsWith(x.key));
    if (!o) continue;
    if (e.kind === 'login') o.login++; else if (e.kind === 'failed' || e.kind === 'invalid') o.failed++;
  }
  return out.map(({ key, ...r }) => r);
}

// ---------- websites ----------
const loadSites = () => {
  const s = readJSON(SITES_FILE, null);
  if (s) return s;
  return DEMO ? [
    { name: 'portfolio', type: 'static', port: 8101, enabled: true, created: '2026-11-28T10:00:00Z' },
    { name: 'shop-api', type: 'node', port: 8102, enabled: true, startCommand: 'node server.js', created: '2026-12-01T09:00:00Z' },
    { name: 'blog', type: 'php', port: 8103, enabled: false, created: '2026-12-02T15:30:00Z' },
  ] : [];
};
const saveSites = (s) => writeJSON(SITES_FILE, s);
const NAME_RX = /^[a-z0-9][a-z0-9-]{1,29}$/;

function nginxConf(site) {
  const listen = BIND_HOST === '0.0.0.0' ? `    listen ${site.port};\n` : `    listen 127.0.0.1:${site.port};\n` + (BIND_HOST !== '127.0.0.1' ? `    listen ${BIND_HOST}:${site.port};\n` : '');
  const logs = `    access_log ${LOGS}/site-${site.name}.access.log panel;\n    error_log ${LOGS}/site-${site.name}.error.log warn;\n`;
  const root = path.join(SITES_DIR, site.name, site.type === 'node' ? 'public' : (site.root || 'public'));
  if (site.type === 'node') {
    return `server {\n${listen}${logs}    location / {\n        proxy_pass http://127.0.0.1:${site.port + 1000};\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    }\n}\n`;
  }
  if (site.type === 'php') {
    return `server {\n${listen}${logs}    root ${root};\n    index index.php index.html;\n    location / { try_files $uri $uri/ /index.php?$args; }\n    location ~ \\.php$ {\n        include fastcgi.conf;\n        fastcgi_pass unix:${PHP_SOCK};\n    }\n    location ~ /\\.(?!well-known) { deny all; }\n}\n`;
  }
  return `server {\n${listen}${logs}    root ${root};\n    index index.html;\n    location / { try_files $uri $uri/ /index.html; }\n    location ~ /\\. { deny all; }\n}\n`;
}

function starterFiles(site) {
  const dir = path.join(SITES_DIR, site.name);
  const pub = path.join(dir, 'public');
  fs.mkdirSync(pub, { recursive: true });
  const page = (title, extra = '') => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f7f6f3;color:#1c1b19}div{text-align:center;padding:24px}h1{font-size:2rem;margin:0 0 8px}p{color:#6b6862}code{background:#ecebe6;padding:2px 6px;border-radius:6px}</style></head><body><div><h1>${title}</h1><p>Your site is live. Replace these files in <code>~/sites/${site.name}/public</code>.</p>${extra}</div></body></html>`;
  if (site.type === 'php') {
    if (!fs.existsSync(path.join(pub, 'index.php'))) fs.writeFileSync(path.join(pub, 'index.php'), page(site.name, '<p>PHP <?= PHP_VERSION ?> is working.</p>'));
  } else if (site.type === 'node') {
    if (!fs.existsSync(path.join(dir, 'server.js'))) fs.writeFileSync(path.join(dir, 'server.js'),
      `// Your Node app. It must listen on process.env.PORT.\nconst http = require('http');\nconst html = ${JSON.stringify(page(site.name, '<p>Node.js app is running.</p>'))};\nhttp.createServer((req, res) => { res.writeHead(200, {'Content-Type': 'text/html'}); res.end(html); })\n  .listen(process.env.PORT, '127.0.0.1');\n`);
  } else if (!fs.existsSync(path.join(pub, 'index.html'))) {
    fs.writeFileSync(path.join(pub, 'index.html'), page(site.name));
  }
}

async function reloadNginx() {
  if (DEMO) return { ok: true };
  const t = await run(path.join(PREFIX, 'bin/nginx'), ['-t']);
  if (!t.ok) return { ok: false, error: t.stderr };
  const r = await run(path.join(PREFIX, 'bin/nginx'), ['-s', 'reload']);
  await new Promise((ok) => setTimeout(ok, 1200)); // let old nginx workers finish
  return r.ok ? { ok: true } : { ok: false, error: r.stderr };
}
const siteCwd = (site) => path.join(SITES_DIR, site.name, site.cwd || '');
async function startNodeSite(site) {
  if (DEMO) return { ok: true };
  const cmd = site.startCommand || 'node server.js';
  await pm2('delete', `site-${site.name}`);
  // pm2 hands the CLI's environment to the new process, so site env vars go in here
  const env = { ...process.env, ...(site.env || {}), PORT: String(site.port + 1000) };
  const r = await run(path.join(PREFIX, 'bin/pm2'), ['start', path.join(PREFIX, 'bin/bash'), '--interpreter', 'none', '--name', `site-${site.name}`, '--cwd', siteCwd(site),
    '--output', `${LOGS}/site-${site.name}.out.log`, '--error', `${LOGS}/site-${site.name}.err.log`,
    '--', '-c', `exec ${cmd}`], { env });
  pm2save();
  return r;
}
let saveT; function pm2save() { if (DEMO) return; clearTimeout(saveT); saveT = setTimeout(() => pm2('save'), 3000); }
function writeEnvFiles(site) {
  const body = Object.entries(site.env || {}).map(([k, v]) => `${k}=${/[\s#"'$]/.test(v) ? JSON.stringify(v) : v}`).join('\n') + '\n';
  const dirs = new Set([path.join(SITES_DIR, site.name), siteCwd(site)]);
  for (const d of dirs) { try { if (fs.existsSync(d)) fs.writeFileSync(path.join(d, '.env'), body, { mode: 0o600 }); } catch { /* ignore */ } }
}
async function setSiteEnabled(site, enabled) {
  const conf = path.join(NGINX_SITES, `${site.name}.conf`);
  if (enabled) fs.writeFileSync(conf, nginxConf(site)); else fs.rmSync(conf, { force: true });
  if (site.type === 'node' && !DEMO) {
    if (enabled) await startNodeSite(site); else await pm2('stop', `site-${site.name}`);
  }
  site.enabled = enabled;
  return reloadNginx();
}

// ---------- databases ----------
const DB_RX = /^[a-z][a-z0-9_]{1,30}$/;
const SYSTEM_DBS = new Set(['information_schema', 'mysql', 'performance_schema', 'sys']);
async function listDatabases() {
  if (DEMO) return [{ name: 'blog_wp', size: 4.2e6, tables: 12 }, { name: 'shop', size: 1.1e6, tables: 6 }];
  const r = await mariadb("SELECT s.schema_name, COALESCE(SUM(t.data_length+t.index_length),0), COUNT(t.table_name) FROM information_schema.schemata s LEFT JOIN information_schema.tables t ON t.table_schema=s.schema_name GROUP BY s.schema_name");
  if (!r.ok) throw new Error(r.stderr.trim() || 'Database is not running');
  return r.stdout.trim().split('\n').filter(Boolean).map((l) => l.split('\t')).filter(([n]) => !SYSTEM_DBS.has(n))
    .map(([name, size, tables]) => ({ name, size: Number(size), tables: Number(tables) }));
}

// ---------- backups ----------
const BACKUP_RX = /^[a-z0-9_-]+-(site|db)-\d{8}-\d{6}\.(tar\.gz|sql\.gz)$/;
function listBackups() {
  try {
    return fs.readdirSync(BACKUPS).filter((f) => BACKUP_RX.test(f)).map((f) => {
      const st = fs.statSync(path.join(BACKUPS, f));
      return { file: f, size: st.size, created: st.mtimeMs, kind: f.includes('-db-') ? 'db' : 'site', name: f.replace(/-(site|db)-.*$/, '') };
    }).sort((a, b) => b.created - a.created);
  } catch { return []; }
}
function stamp() { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; }
function createBackup(kind, name) {
  return new Promise((resolve) => {
    const file = path.join(BACKUPS, `${name}-${kind}-${stamp()}.${kind === 'db' ? 'sql.gz' : 'tar.gz'}`);
    if (DEMO) { fs.writeFileSync(file, 'demo'); return resolve({ ok: true, file: path.basename(file) }); }
    const out = fs.createWriteStream(file, { mode: 0o600 });
    let child, gz;
    if (kind === 'site') {
      child = spawn(path.join(PREFIX, 'bin/tar'), ['-czf', '-', '-C', SITES_DIR, '--exclude', 'node_modules', name]);
      child.stdout.pipe(out);
    } else {
      child = spawn(path.join(PREFIX, 'bin/mariadb-dump'), ['--single-transaction', '--routines', '--databases', name]);
      gz = spawn('gzip', ['-c']); // on Android gzip lives in /system/bin
      child.stdout.pipe(gz.stdin); gz.stdout.pipe(out);
    }
    let err = '';
    child.stderr.on('data', (d) => { err += d; });
    out.on('finish', () => {
      const ok = child.exitCode === 0 || child.exitCode === null;
      if (!ok || fs.statSync(file).size < 20) { fs.rmSync(file, { force: true }); resolve({ ok: false, error: err || 'Backup failed' }); }
      else resolve({ ok: true, file: path.basename(file) });
    });
    child.on('close', (code) => { if (code !== 0) err = err || `exit ${code}`; });
  });
}

function pruneBackups(kind, name, keep) {
  const old = listBackups().filter((b) => b.kind === kind && b.name === name).slice(keep);
  for (const b of old) fs.rmSync(path.join(BACKUPS, b.file), { force: true });
  return old.length;
}

// ---------- uptime monitor (every 60s) ----------
const UPTIME_FILE = path.join(DATA, 'uptime.json');
let uptime = readJSON(UPTIME_FILE, {}); // key -> [{t, ok, ms, code}]
const monState = {}; // key -> {ok, fails, downSince}
function checkUrl(url, timeout = 8000) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    let req;
    try {
      req = (url.startsWith('https:') ? https : http).get(url, { timeout, headers: { 'User-Agent': 'PhonePanel-Uptime/2' } }, (res) => {
        res.resume();
        resolve({ ok: res.statusCode < 500, code: res.statusCode, ms: Date.now() - t0 });
      });
    } catch (e) { return resolve({ ok: false, code: 0, ms: 0, error: e.message }); }
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (e) => resolve({ ok: false, code: 0, ms: Date.now() - t0, error: e.message }));
  });
}
function monitorTargets() {
  return [
    ...loadSites().filter((s) => s.enabled).map((s) => ({ key: `site:${s.name}`, name: s.name, url: `http://127.0.0.1:${s.port}/`, kind: 'site' })),
    ...config.monitors.map((m) => ({ key: `url:${m.id}`, name: m.name, url: m.url, kind: 'url', id: m.id })),
  ];
}
if (DEMO && !Object.keys(uptime).length) {
  for (const k of ['site:portfolio', 'site:shop-api', 'url:demo1']) {
    uptime[k] = [];
    for (let t = Date.now() - KEEP_MS; t < Date.now(); t += 120000) {
      const down = k === 'site:shop-api' && t > Date.now() - 9 * 3600e3 && t < Date.now() - 8.6 * 3600e3;
      uptime[k].push({ t, ok: !down, ms: down ? 0 : 25 + 40 * Math.random() + (k === 'url:demo1' ? 180 : 0), code: down ? 0 : 200 });
    }
  }
  config.monitors = [{ id: 'demo1', name: 'Personal blog', url: 'https://example.com' }];
}
async function runMonitors() {
  const targets = monitorTargets();
  for (const tg of targets) {
    const r = DEMO ? { ok: Math.random() > 0.01, code: 200, ms: 25 + Math.random() * 60 } : await checkUrl(tg.url);
    const arr = uptime[tg.key] || (uptime[tg.key] = []);
    arr.push({ t: Date.now(), ok: r.ok, ms: Math.round(r.ms), code: r.code });
    while (arr.length && arr[0].t < Date.now() - KEEP_MS) arr.shift();
    const st = monState[tg.key] || (monState[tg.key] = { ok: true, fails: 0, downSince: 0 });
    if (r.ok) {
      if (!st.ok && config.alerts.siteDown) notify('ok', `${tg.name} is back up`, `Down for ${Math.max(1, Math.round((Date.now() - st.downSince) / 60000))} min. ${tg.url}`);
      st.ok = true; st.fails = 0;
    } else if (++st.fails === 2) { // two failed checks in a row = down
      st.ok = false; st.downSince = Date.now() - 60000;
      if (config.alerts.siteDown) notify('bad', `${tg.name} is down`, `${tg.url} ${r.code ? `answered ${r.code}` : `did not answer (${r.error || 'no response'})`}.`);
    }
  }
  const keep = new Set(targets.map((t) => t.key));
  for (const k of Object.keys(uptime)) if (!keep.has(k)) delete uptime[k];
}
function monitorSummary() {
  return monitorTargets().map((tg) => {
    const arr = uptime[tg.key] || [];
    const okN = arr.filter((p) => p.ok).length;
    const msArr = arr.filter((p) => p.ok).map((p) => p.ms);
    const slots = 48; const span = KEEP_MS / slots; const t0 = Date.now() - KEEP_MS;
    const strip = Array.from({ length: slots }, (_, i) => {
      const pts = arr.filter((p) => p.t >= t0 + i * span && p.t < t0 + (i + 1) * span);
      return pts.length ? Math.round((pts.filter((p) => p.ok).length / pts.length) * 100) : -1;
    });
    const last = arr[arr.length - 1];
    const series = downsample(arr.map((p) => ({ t: p.t, ram: p.ms })), 60).map((p) => ({ t: p.t, ms: Math.round(p.ram) }));
    return { ...tg, up: monState[tg.key] ? monState[tg.key].ok : (last ? last.ok : null), uptime: arr.length ? Math.round((okN / arr.length) * 10000) / 100 : null, avgMs: msArr.length ? Math.round(msArr.reduce((a, b) => a + b, 0) / msArr.length) : null, last, checks: arr.length, strip, series };
  });
}
setTimeout(runMonitors, 5000);
setInterval(runMonitors, 60000).unref();
setInterval(() => writeJSON(UPTIME_FILE, uptime), 5 * 60000).unref();

// ---------- watchdog (every 30s) ----------
const lastRestarts = {}; const healthFails = {};
async function healthy(name) {
  if (name === 'nginx') return (await checkUrl('http://127.0.0.1:8082/', 5000)).code > 0;
  if (name === 'mariadb') return (await run(path.join(PREFIX, 'bin/mariadb-admin'), ['ping'], { timeout: 8000 })).ok;
  if (name === 'php-fpm') return fs.existsSync(PHP_SOCK);
  return true;
}
async function watchdog() {
  if (DEMO || !config.watchdog.enabled || maintenance()) return;
  const list = await services();
  for (const s of list) {
    if (lastRestarts[s.name] !== undefined && s.restarts > lastRestarts[s.name] && config.alerts.serviceDown) {
      notify('warn', `${s.name} crashed and was restarted`, `PM2 brought it back automatically (${s.restarts} restarts so far). Check its logs in Services.`, { key: `crash:${s.name}`, cooldown: 10 * 60e3 });
    }
    lastRestarts[s.name] = s.restarts;
    if (!config.watchdog.keepAlive.includes(s.name) || config.watchdog.userStopped.includes(s.name)) continue;
    let reason = '';
    if (s.status === 'errored' || s.status === 'stopped') reason = `it was ${s.status}`;
    else if (s.status === 'online' && s.uptime > 60000 && !(await healthy(s.name))) {
      healthFails[s.name] = (healthFails[s.name] || 0) + 1;
      if (healthFails[s.name] >= 2) reason = 'it stopped answering health checks';
    } else healthFails[s.name] = 0;
    if (!reason) continue;
    healthFails[s.name] = 0;
    const r = await pm2('restart', s.name);
    activity(null, 'watchdog.restart', `${s.name}: ${reason}`);
    if (config.alerts.serviceDown) notify(r.ok ? 'warn' : 'bad', r.ok ? `Watchdog restarted ${s.name}` : `Watchdog could not restart ${s.name}`, `Reason: ${reason}.`, { key: `wd:${s.name}`, cooldown: 5 * 60e3 });
  }
}
setInterval(watchdog, 30000).unref();

// SSH brute-force alert: new failed SSH logins since last check
let sshFailSeen = null;
setInterval(() => {
  if (!config.alerts.failedLogin) return;
  const fails = sshEvents(2000).filter((e) => e.kind === 'failed' || e.kind === 'invalid');
  if (sshFailSeen !== null && fails.length > sshFailSeen) {
    const f = fails[0];
    notify('bad', 'Failed SSH login', `${fails.length - sshFailSeen} new failed attempt(s), latest from ${f.ip} as "${f.user}".`, { key: 'sshfail', cooldown: 10 * 60e3 });
  }
  sshFailSeen = fails.length;
}, 60000).unref();

// ---------- scheduled backups ----------
async function runSchedule(s, manual = false) {
  const targets = [];
  if (s.target === 'all') {
    loadSites().forEach((x) => targets.push(['site', x.name]));
    (await listDatabases().catch(() => [])).forEach((x) => targets.push(['db', x.name]));
  } else { const [kind, name] = s.target.split(':'); targets.push([kind, name]); }
  const done = [], failed = [];
  for (const [kind, name] of targets) {
    const r = await createBackup(kind, name);
    if (r.ok) { done.push(r.file); pruneBackups(kind, name, s.keep); } else failed.push(`${kind} ${name}: ${r.error}`);
  }
  s.lastRun = Date.now(); s.lastStatus = failed.length ? 'failed' : 'ok';
  s.lastMsg = failed.length ? failed.join('; ').slice(0, 300) : `${done.length} backup(s) created`;
  saveConfig();
  activity(null, 'schedule.run', `${scheduleLabel(s)}: ${s.lastMsg}`);
  if (failed.length && config.alerts.backupFail) notify('bad', 'Scheduled backup failed', s.lastMsg);
  else notify('ok', 'Backup finished', `${scheduleLabel(s)} · ${done.length} file(s)${manual ? ' (run manually)' : ''}`, { telegram: false });
  return s;
}
const scheduleLabel = (s) => (s.target === 'all' ? 'All sites & databases' : s.target.replace(':', ' '));
setInterval(() => {
  const now = new Date(); const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const day = now.toDateString();
  for (const s of config.schedules) {
    if (s.enabled && s.time === hm && s.lastDay !== day) { s.lastDay = day; runSchedule(s).catch((e) => notify('bad', 'Scheduled backup crashed', e.message)); }
  }
}, 20000).unref();

// ---------- background jobs (long tasks the UI can poll) ----------
const jobs = new Map(); // id -> {id, title, status: running|done|failed, log: [], result}
function newJob(title) {
  const j = { id: crypto.randomBytes(5).toString('hex'), title, status: 'running', log: [], started: Date.now() };
  jobs.set(j.id, j);
  for (const [k, v] of jobs) if (Date.now() - v.started > 3600e3) jobs.delete(k);
  return j;
}
const jlog = (j, line) => { j.log.push(`${new Date().toLocaleTimeString()}  ${line}`); if (j.log.length > 400) j.log.shift(); };
function sh(cmd, { cwd = HOME, env, timeout = 20 * 60e3, onLine } = {}) {
  return new Promise((resolve) => {
    if (DEMO) { onLine && onLine(`$ ${cmd}`); return setTimeout(() => resolve({ ok: true, code: 0, out: '' }), 600); }
    const p = spawn(path.join(PREFIX, 'bin/bash'), ['-lc', cmd], { cwd, env: { ...process.env, ...(env || {}) } });
    let out = ''; let buf = '';
    const feed = (d) => { const s = String(d); out = (out + s).slice(-20000); buf += s; const parts = buf.split('\n'); buf = parts.pop(); parts.forEach((l) => onLine && onLine(l)); };
    p.stdout.on('data', feed); p.stderr.on('data', feed);
    const t = setTimeout(() => { p.kill('SIGKILL'); feed('\n[timed out]\n'); }, timeout);
    p.on('close', (code) => { clearTimeout(t); if (buf && onLine) onLine(buf); resolve({ ok: code === 0, code, out }); });
    p.on('error', (e) => { clearTimeout(t); resolve({ ok: false, code: -1, out: e.message }); });
  });
}
const shq = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

// ---------- domains: Cloudflare tunnels ----------
config.tunnel = { token: '', domains: [], quick: [], ...(config.tunnel || {}) };
const CF = path.join(PREFIX, 'bin/cloudflared');
async function startQuickTunnel(site) {
  if (DEMO) return { ok: true };
  const name = `tunnel-${site.name}`; const log = path.join(LOGS, `${name}.log`);
  fs.writeFileSync(log, '');
  await pm2('delete', name);
  const r = await pm2('start', CF, '--interpreter', 'none', '--name', name, '--output', log, '--error', log, '--', 'tunnel', '--no-autoupdate', '--protocol', 'http2', '--url', `http://127.0.0.1:${site.port}`);
  pm2save(); return r;
}
function quickUrl(siteName) {
  if (DEMO) return `https://${siteName}-demo-tunnel.trycloudflare.com`;
  const m = tail(path.join(LOGS, `tunnel-${siteName}.log`), 400).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/g);
  return m ? m[m.length - 1] : null;
}
async function startNamedTunnel() {
  if (DEMO) return { ok: true };
  await pm2('delete', 'cf-tunnel');
  const log = path.join(LOGS, 'cf-tunnel.log');
  const r = await run(path.join(PREFIX, 'bin/pm2'), ['start', CF, '--interpreter', 'none', '--name', 'cf-tunnel', '--output', log, '--error', log, '--', 'tunnel', '--no-autoupdate', '--protocol', 'http2', 'run'], { env: { ...process.env, TUNNEL_TOKEN: config.tunnel.token } });
  pm2save(); return r;
}

// ---------- GitHub deploy ----------
const deploying = new Set();
function gitUrl(g) {
  if (!g.token) return g.repo;
  const u = new URL(g.repo); u.username = 'x-access-token'; u.password = g.token; return u.href;
}
async function deploySite(name, reason = 'manual', targetSha = null) {
  const sites = loadSites(); const site = sites.find((s) => s.name === name);
  if (!site || !site.git) throw new Error('No repository connected');
  if (deploying.has(name)) throw new Error('A deploy is already running');
  if (targetSha && !/^[0-9a-f]{7,40}$/.test(targetSha)) throw new Error('Bad commit id');
  deploying.add(name);
  const j = newJob(targetSha ? `Roll back ${name}` : `Deploy ${name}`); const g = site.git;
  const logFile = path.join(LOGS, `deploy-${name}.log`);
  fs.writeFileSync(logFile, `=== Deploy ${new Date().toISOString()} (${reason}) ===\n`);
  const L = (l) => { jlog(j, l); fs.appendFileSync(logFile, `${l}\n`); };
  (async () => {
    const src = path.join(SITES_DIR, name, 'src');
    try {
      const env = { ...(site.env || {}), GIT_TERMINAL_PROMPT: '0' };
      if (!DEMO && fs.existsSync(path.join(src, '.git'))) {
        L(`Fetching ${g.branch} from ${g.repo}`);
        const r = await sh(`git remote set-url origin ${shq(gitUrl(g))} && git fetch --depth 1 origin ${shq(g.branch)} && git reset --hard FETCH_HEAD && git clean -fd -e .env`, { cwd: src, env, onLine: L, timeout: 10 * 60e3 });
        if (!r.ok) throw new Error('git fetch failed');
      } else {
        L(`Cloning ${g.repo} (${g.branch})`);
        if (!DEMO) fs.rmSync(src, { recursive: true, force: true });
        const r = await sh(`git clone --depth 1 -b ${shq(g.branch)} ${shq(gitUrl(g))} ${shq(src)}`, { env, onLine: L, timeout: 10 * 60e3 });
        if (!r.ok) throw new Error('git clone failed — check the URL, branch and token');
      }
      if (targetSha && !DEMO) {
        L(`Rolling back to commit ${targetSha.slice(0, 7)}`);
        const r = await sh(`git fetch --depth 1 origin ${shq(targetSha)} && git reset --hard FETCH_HEAD && git clean -fd -e .env`, { cwd: src, env, onLine: L, timeout: 10 * 60e3 });
        if (!r.ok) throw new Error('Could not fetch that commit');
      }
      const head = DEMO ? { out: 'a1b2c3d Demo commit message' } : await sh('git log -1 --format="%h %s"', { cwd: src });
      L(`At commit ${head.out.trim()}`);
      if (g.build) {
        L(`Building: ${g.build}`);
        const b = await sh(g.build, { cwd: src, env: { ...env, NODE_ENV: 'production', CI: 'true' }, onLine: L, timeout: 25 * 60e3 });
        if (!b.ok) throw new Error(`Build failed (exit ${b.code})`);
      }
      const all = loadSites(); const s = all.find((x) => x.name === name);
      const out = (g.output || '').replace(/^\/+|\/+$/g, '');
      if (s.type === 'node') s.cwd = 'src'; else s.root = out ? `src/${out}` : 'src';
      writeEnvFiles(s);
      const en = await setSiteEnabled(s, true);
      if (!en.ok) throw new Error(en.error || 'Could not start the site');
      s.git.lastCommit = head.out.trim(); s.git.lastDeploy = Date.now(); s.git.status = 'ok';
      const sha = DEMO ? (targetSha || crypto.randomBytes(20).toString('hex')) : (await sh('git rev-parse HEAD', { cwd: src })).out.trim();
      // a rollback pins the site so auto-deploy doesn't immediately undo it
      if (targetSha) s.git.pinned = sha; else { s.git.lastSha = sha; delete s.git.pinned; }
      s.git.history = [{ sha, msg: head.out.trim().replace(/^\S+\s/, '').slice(0, 120), at: Date.now(), reason: targetSha ? 'rollback' : reason }, ...(s.git.history || []).filter((h) => h.sha !== sha)].slice(0, 10);
      saveSites(all);
      L(targetSha ? '✓ Rolled back — this version is live. Auto-deploy is paused until you resume it.' : '✓ Deploy finished — site is live');
      j.status = 'done';
      activity(null, 'site.deploy', `${name} @ ${head.out.trim().slice(0, 60)}`);
      notify('ok', `${name} deployed`, head.out.trim(), { telegram: reason !== 'manual' });
    } catch (e) {
      L(`✗ ${e.message}`); j.status = 'failed';
      const all = loadSites(); const s = all.find((x) => x.name === name); if (s && s.git) { s.git.status = 'failed'; s.git.lastDeploy = Date.now(); saveSites(all); }
      notify('bad', `Deploy of ${name} failed`, e.message);
    } finally { deploying.delete(name); }
  })();
  return j;
}
// auto-deploy: poll the branch every 5 minutes
setInterval(async () => {
  if (DEMO) return;
  for (const s of loadSites()) {
    if (!s.git || !s.git.auto || s.git.pinned || deploying.has(s.name)) continue;
    const r = await sh(`git ls-remote ${shq(gitUrl(s.git))} ${shq(`refs/heads/${s.git.branch}`)}`, { timeout: 60000 });
    const sha = (r.out.split(/\s/)[0] || '').trim();
    if (r.ok && sha && s.git.lastSha && sha !== s.git.lastSha) deploySite(s.name, 'new push').catch(() => {});
  }
}, 5 * 60e3).unref();

// ---------- one-click apps ----------
const ONECLICK = [
  { id: 'wordpress', name: 'WordPress', desc: 'Blog or website builder. Creates a PHP site, a database and the config for you.', type: 'php', size: '~25 MB download' },
  { id: 'adminer', name: 'Adminer', desc: 'A single-file database manager — lighter than phpMyAdmin.', type: 'php', size: '~0.5 MB' },
  { id: 'starter-node', name: 'Express API starter', desc: 'A small Node.js API with a health route, ready to edit.', type: 'node', size: 'no download' },
  { id: 'starter-static', name: 'Landing page', desc: 'A clean one-page site you can edit in the File Manager.', type: 'static', size: 'no download' },
];
const wpSalt = () => crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9!@#%^&*()\-_=+[\]{};:,.<>?]/g, 'x');
async function createSiteRecord(name, type, extra = {}) {
  const sites = loadSites();
  if (sites.find((s) => s.name === name)) throw new Error('A site with this name already exists');
  const used = new Set(sites.map((s) => s.port)); let port = SITE_PORT_START; while (used.has(port)) port++;
  const site = { name, type, port, enabled: true, created: new Date().toISOString(), ...extra };
  if (type === 'node' && !site.startCommand) site.startCommand = 'node server.js';
  starterFiles(site);
  const r = await setSiteEnabled(site, true);
  if (!r.ok) { fs.rmSync(path.join(NGINX_SITES, `${name}.conf`), { force: true }); await reloadNginx(); throw new Error(r.error); }
  const all = loadSites(); all.push(site); saveSites(all);
  return site;
}
async function installApp(appId, name, j) {
  const pub = path.join(SITES_DIR, name, 'public');
  if (appId === 'wordpress') {
    jlog(j, 'Creating PHP site'); const site = await createSiteRecord(name, 'php', { app: 'wordpress' });
    jlog(j, 'Downloading WordPress from wordpress.org…');
    const tmp = path.join(PREFIX, 'tmp', `wp-${name}`);
    const d = await sh(`rm -rf ${shq(tmp)} && mkdir -p ${shq(tmp)} && curl -fsSL --retry 3 https://wordpress.org/latest.tar.gz | tar -xz -C ${shq(tmp)} && rm -rf ${shq(pub)} && mv ${shq(`${tmp}/wordpress`)} ${shq(pub)} && rm -rf ${shq(tmp)}`, { onLine: (l) => jlog(j, l), timeout: 15 * 60e3 });
    if (!d.ok) throw new Error('Download failed — check the phone has internet');
    const db = `wp_${name.replace(/-/g, '_')}`.slice(0, 30); const user = `${db}_u`.slice(0, 32); const pw = randomPassword(20);
    jlog(j, `Creating database ${db}`);
    if (!DEMO) {
      const r = await mariadb(`CREATE DATABASE IF NOT EXISTS \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS '${user}'@'localhost' IDENTIFIED BY '${pw}'; ALTER USER '${user}'@'localhost' IDENTIFIED BY '${pw}'; GRANT ALL PRIVILEGES ON \`${db}\`.* TO '${user}'@'localhost'; FLUSH PRIVILEGES;`);
      if (!r.ok) throw new Error(`Database: ${r.stderr.trim()}`);
      jlog(j, 'Writing wp-config.php');
      let cfg = fs.readFileSync(path.join(pub, 'wp-config-sample.php'), 'utf8')
        .replace("'database_name_here'", `'${db}'`).replace("'username_here'", `'${user}'`).replace("'password_here'", `'${pw}'`)
        .replace(/'put your unique phrase here'/g, () => `'${wpSalt()}'`);
      cfg = cfg.replace("/* That's all, stop editing!", "define( 'FS_METHOD', 'direct' );\n\n/* That's all, stop editing!");
      fs.writeFileSync(path.join(pub, 'wp-config.php'), cfg, { mode: 0o600 });
    }
    activity(null, 'app.install', `WordPress → ${name}`);
    return { site, url: `http://${HOST}:${site.port}`, next: 'Open the site to finish the 5-minute WordPress setup (site title, admin user).', creds: { database: db, user, password: pw } };
  }
  if (appId === 'adminer') {
    jlog(j, 'Creating PHP site'); const site = await createSiteRecord(name, 'php', { app: 'adminer' });
    jlog(j, 'Downloading Adminer from adminer.org…');
    const d = await sh(`curl -fsSL --retry 3 -o ${shq(path.join(pub, 'index.php'))} https://www.adminer.org/latest.php`, { onLine: (l) => jlog(j, l), timeout: 5 * 60e3 });
    if (!d.ok) throw new Error('Download failed');
    activity(null, 'app.install', `Adminer → ${name}`);
    return { site, url: `http://${HOST}:${site.port}`, next: 'Sign in with server "localhost" and a database user (for example from Databases).' };
  }
  if (appId === 'starter-node') {
    jlog(j, 'Writing Express-free Node starter');
    const dir = path.join(SITES_DIR, name); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'server.js'), `// Simple JSON API — edit me!\nconst http = require('http');\nconst items = [{ id: 1, name: 'First item' }];\nhttp.createServer((req, res) => {\n  const send = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };\n  if (req.url === '/health') return send(200, { ok: true, time: new Date() });\n  if (req.url === '/api/items') return send(200, items);\n  send(200, { message: 'API is running', routes: ['/health', '/api/items'], env: process.env.APP_NAME || null });\n}).listen(process.env.PORT, '127.0.0.1');\n`);
    const site = await createSiteRecord(name, 'node', { app: 'starter-node', env: { APP_NAME: name } });
    writeEnvFiles(site);
    return { site, url: `http://${HOST}:${site.port}`, next: 'Try /health and /api/items. Edit server.js in the File Manager or VS Code.' };
  }
  if (appId === 'starter-static') {
    fs.mkdirSync(pub, { recursive: true });
    fs.writeFileSync(path.join(pub, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title><style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:#f6f5f1;color:#1c1b18}header,main,footer{max-width:880px;margin:0 auto;padding:24px}nav{display:flex;justify-content:space-between;align-items:center}nav b{font-size:18px}.hero{padding:80px 0 60px}.hero h1{font-size:clamp(32px,6vw,56px);line-height:1.05;letter-spacing:-.03em;margin:0 0 16px}.hero p{font-size:18px;color:#6b6862;max-width:560px}.btn{display:inline-block;margin-top:18px;padding:12px 20px;border-radius:10px;background:#0f766e;color:#fff;text-decoration:none;font-weight:600}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.card{background:#fff;border:1px solid #e5e2da;border-radius:14px;padding:20px}footer{color:#a8a398;font-size:14px}</style></head><body><header><nav><b>${name}</b><a href="#contact">Contact</a></nav></header><main><section class="hero"><h1>Something great is coming.</h1><p>This page is hosted on a phone. Edit <code>public/index.html</code> to make it yours.</p><a class="btn" href="#contact">Get in touch</a></section><section class="grid"><div class="card"><h3>Fast</h3><p>Served by nginx.</p></div><div class="card"><h3>Simple</h3><p>Plain HTML and CSS.</p></div><div class="card"><h3>Yours</h3><p>Change anything.</p></div></section></main><footer id="contact">© ${new Date().getFullYear()} ${name}</footer></body></html>`);
    const site = await createSiteRecord(name, 'static', { app: 'starter-static' });
    return { site, url: `http://${HOST}:${site.port}`, next: 'Edit public/index.html in the File Manager.' };
  }
  throw new Error('Unknown app');
}

// ---------- cron jobs ----------
config.cron = config.cron || [];
function cronField(f, min, max) {
  const set = new Set();
  for (const part of f.split(',')) {
    const [rng, stepS] = part.split('/'); const step = stepS ? +stepS : 1;
    if (!step || step < 1) throw new Error('bad step');
    let a, b;
    if (rng === '*') { a = min; b = max; } else if (rng.includes('-')) { [a, b] = rng.split('-').map(Number); } else { a = +rng; b = stepS ? max : a; }
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) throw new Error('out of range');
    for (let v = a; v <= b; v += step) set.add(v);
  }
  return set;
}
function parseCron(expr) {
  const f = String(expr).trim().split(/\s+/);
  if (f.length !== 5) throw new Error('Use 5 fields: minute hour day month weekday');
  const [mi, h, dom, mon, dow] = [cronField(f[0], 0, 59), cronField(f[1], 0, 23), cronField(f[2], 1, 31), cronField(f[3], 1, 12), cronField(f[4].replace(/7/g, '0'), 0, 6)];
  return { mi, h, dom, mon, dow, domStar: f[2] === '*', dowStar: f[4] === '*' };
}
function cronMatches(c, d) {
  if (!c.mi.has(d.getMinutes()) || !c.h.has(d.getHours()) || !c.mon.has(d.getMonth() + 1)) return false;
  const domOk = c.dom.has(d.getDate()), dowOk = c.dow.has(d.getDay());
  return c.domStar || c.dowStar ? domOk && dowOk : domOk || dowOk;
}
function nextRun(expr) {
  try { const c = parseCron(expr); const d = new Date(); d.setSeconds(0, 0); for (let i = 0; i < 60 * 24 * 32; i++) { d.setMinutes(d.getMinutes() + 1); if (cronMatches(c, d)) return d.getTime(); } } catch { /* invalid */ }
  return null;
}
const cronRunning = new Set();
async function runCron(job, manual = false) {
  if (cronRunning.has(job.id)) return job;
  cronRunning.add(job.id);
  const log = path.join(LOGS, `cron-${job.id}.log`);
  try { if (fs.existsSync(log) && fs.statSync(log).size > 512 * 1024) fs.writeFileSync(log, tail(log, 300) + '\n'); } catch { /* ignore */ }
  const t0 = Date.now();
  fs.appendFileSync(log, `\n=== ${new Date().toLocaleString()}${manual ? ' (manual)' : ''} — ${job.command}\n`);
  const r = await sh(job.command, { timeout: 30 * 60e3, onLine: (l) => fs.appendFileSync(log, `${l}\n`) });
  fs.appendFileSync(log, `=== exit ${r.code} after ${((Date.now() - t0) / 1000).toFixed(1)}s\n`);
  job.lastRun = t0; job.lastExit = r.code; job.lastDur = Date.now() - t0;
  saveConfig(); cronRunning.delete(job.id);
  if (r.code !== 0 && job.notify) notify('bad', `Cron job "${job.name}" failed`, `Exit code ${r.code}. ${r.out.trim().split('\n').slice(-2).join(' ').slice(0, 200)}`, { key: `cron:${job.id}`, cooldown: 30 * 60e3 });
  return job;
}
let lastCronMinute = '';
setInterval(() => {
  const d = new Date(); const key = `${d.getHours()}:${d.getMinutes()}`;
  if (key === lastCronMinute) return; lastCronMinute = key;
  if (maintenance()) return;
  for (const job of config.cron) {
    if (!job.enabled) continue;
    try { if (cronMatches(parseCron(job.schedule), d)) runCron(job).catch(() => {}); } catch { /* invalid expr */ }
  }
}, 10000).unref();

// ---------- logs ----------
const LOG_LABELS = (f) => {
  const b = f.replace(/\.log$/, '');
  let m;
  if ((m = /^site-(.+)\.access$/.exec(b))) return ['Websites', `${m[1]} · access`];
  if ((m = /^site-(.+)\.(error|err)$/.exec(b))) return ['Websites', `${m[1]} · errors`];
  if ((m = /^site-(.+)\.out$/.exec(b))) return ['Websites', `${m[1]} · app output`];
  if ((m = /^deploy-(.+)$/.exec(b))) return ['Deploys', m[1]];
  if ((m = /^cron-(.+)$/.exec(b))) { const j = config.cron.find((x) => x.id === m[1]); return ['Cron jobs', j ? j.name : m[1]]; }
  if ((m = /^tunnel-(.+)$/.exec(b))) return ['Domains', `${m[1]} · quick tunnel`];
  if (b === 'cf-tunnel') return ['Domains', 'Cloudflare tunnel'];
  if ((m = /^(.+)\.(out|err)$/.exec(b))) return ['Services', `${m[1]} · ${m[2] === 'out' ? 'output' : 'errors'}`];
  if (/^nginx-(access|error)$/.test(b)) return ['Services', b.replace('-', ' · ')];
  if (/^n8n-install/.test(b)) return ['Other', b];
  return ['Other', b];
};
function logSources() {
  const list = [];
  try {
    for (const f of fs.readdirSync(LOGS)) {
      if (!f.endsWith('.log')) continue;
      const st = fs.statSync(path.join(LOGS, f)); const [group, label] = LOG_LABELS(f);
      list.push({ id: f, group, label, size: st.size, mtime: st.mtimeMs });
    }
  } catch { /* ignore */ }
  for (const [id, file, group, label] of [['ssh', SSH_LOG, 'Security', 'SSH logins'], ['activity', ACTIVITY_FILE, 'Security', 'Panel activity']]) {
    try { const st = fs.statSync(file); list.push({ id, group, label, size: st.size, mtime: st.mtimeMs }); } catch { /* none */ }
  }
  if (DEMO && !list.length) list.push({ id: 'demo.log', group: 'Services', label: 'nginx · output', size: 4200, mtime: Date.now() });
  return list.sort((a, b) => a.group.localeCompare(b.group) || b.mtime - a.mtime);
}
function logPath(id) {
  if (id === 'ssh') return SSH_LOG; if (id === 'activity') return ACTIVITY_FILE;
  if (!/^[\w.-]+\.log$/.test(id)) return null;
  const p = path.join(LOGS, id); return fs.existsSync(p) ? p : null;
}

// ---------- visitor analytics ----------
function uaInfo(ua) {
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const device = /iPad|Tablet/.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/.test(ua) ? 'Mobile' : 'Desktop';
  return { browser, os, device };
}
const topN = (obj, n = 8) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ k, v }));
function demoRows(since, span) {
  const uas = ['Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile', 'Mozilla/5.0 (Windows NT 10.0) Chrome/120', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/605', 'Mozilla/5.0 (Macintosh; Mac OS X) Firefox/121', 'Googlebot/2.1'];
  const refs = ['https://www.google.com/', 'https://t.co/x', '', '', 'https://www.instagram.com/', 'https://news.ycombinator.com/'];
  return Array.from({ length: 1400 }, (_, i) => ({ t: since + Math.random() ** 0.8 * span, ip: `100.81.${i % 23}.${i % 41}`, path: ['/', '/about', '/blog/hello-world', '/contact', '/pricing', '/api/items', '/missing'][i % 7], status: [200, 200, 200, 304, 200, 200, 404, 500][i % 8], bytes: 1500 + (i * 97) % 40000, ref: refs[i % 6], ua: uas[i % 5], country: ['IN', 'IN', 'US', 'IN', 'DE', 'GB'][i % 6], rt: 0.01 + (i % 30) / 300, bot: i % 5 === 4 }));
}
function analytics(names, range) {
  const span = { '24h': 864e5, '7d': 7 * 864e5, '30d': 30 * 864e5 }[range] || 864e5;
  const since = Date.now() - span; const hourly = range === '24h';
  const nb = hourly ? 24 : Math.round(span / 864e5); const bucketMs = span / nb;
  const buckets = Array.from({ length: nb }, (_, i) => ({ t: since + (i + 1) * bucketMs, req: 0, ips: new Set(), bytes: 0 }));
  const acc = { pages: {}, refs: {}, browsers: {}, os: {}, devices: {}, countries: {}, notFound: {}, sites: {}, status: { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 } };
  let total = 0, bots = 0, bytes = 0, rtSum = 0, rtN = 0; const ips = new Set();
  for (const name of names) {
    const rows = DEMO ? demoRows(since, span) : parseAccess(path.join(LOGS, `site-${name}.access.log`), since, 16 * 1024 * 1024);
    acc.sites[name] = { req: 0, bytes: 0 };
    for (const r of rows) {
      if (r.bot) { bots++; continue; }
      total++; bytes += r.bytes; ips.add(r.ip);
      acc.sites[name].req++; acc.sites[name].bytes += r.bytes;
      const b = buckets[Math.min(nb - 1, Math.max(0, Math.floor((r.t - since) / bucketMs)))]; b.req++; b.ips.add(r.ip); b.bytes += r.bytes;
      const sk = `${String(r.status)[0]}xx`; acc.status[sk] = (acc.status[sk] || 0) + 1;
      const pth = r.path.split('?')[0]; acc.pages[pth] = (acc.pages[pth] || 0) + 1;
      if (r.status === 404) acc.notFound[pth] = (acc.notFound[pth] || 0) + 1;
      if (r.ref) { let h = r.ref; try { h = new URL(r.ref).hostname.replace(/^www\./, ''); } catch { /* keep */ } if (h && !h.startsWith('127.') && !h.startsWith('100.')) acc.refs[h] = (acc.refs[h] || 0) + 1; }
      const u = uaInfo(r.ua); acc.browsers[u.browser] = (acc.browsers[u.browser] || 0) + 1; acc.os[u.os] = (acc.os[u.os] || 0) + 1; acc.devices[u.device] = (acc.devices[u.device] || 0) + 1;
      if (r.country) acc.countries[r.country] = (acc.countries[r.country] || 0) + 1;
      if (r.rt !== null && r.rt !== undefined) { rtSum += r.rt; rtN++; }
    }
  }
  return {
    range, total, visitors: ips.size, bytes, bots, avgMs: rtN ? Math.round((rtSum / rtN) * 1000) : null,
    errors: acc.status['4xx'] + acc.status['5xx'], status: acc.status,
    series: buckets.map((b) => ({ t: b.t, req: b.req, visitors: b.ips.size, bytes: b.bytes })),
    pages: topN(acc.pages), refs: topN(acc.refs), browsers: topN(acc.browsers, 6), os: topN(acc.os, 6), devices: topN(acc.devices, 3), countries: topN(acc.countries, 8), notFound: topN(acc.notFound, 6),
    sites: Object.entries(acc.sites).map(([k, v]) => ({ name: k, ...v })).sort((a, b) => b.req - a.req),
  };
}
// keep access logs from filling the phone: trim anything over 20 MB to its last 8 MB (hourly)
setInterval(() => {
  try {
    for (const f of fs.readdirSync(LOGS)) {
      const p = path.join(LOGS, f); const st = fs.statSync(p);
      if (st.size > 20 * 1024 * 1024) fs.writeFileSync(p, tail(p, 1e9, 8 * 1024 * 1024).replace(/^[^\n]*\n/, ''));
    }
  } catch { /* ignore */ }
}, 3600e3).unref();

// ---------- battery & temperature (needs the Termux:API app) ----------
let battery = { ok: false, reason: 'checking', at: 0 };
const batHist = readJSON(path.join(DATA, 'battery.json'), []).filter((p) => p.t > Date.now() - KEEP_MS);
async function readBattery() {
  if (DEMO) { const x = Date.now() / 6e5; battery = { ok: true, percentage: Math.round(70 + 20 * Math.sin(x)), temperature: Math.round((31 + 4 * Math.sin(x * 1.3)) * 10) / 10, status: 'CHARGING', plugged: 'PLUGGED_AC', health: 'GOOD', current: -180000, voltage: 4120, at: Date.now() }; }
  else {
    const r = await run(path.join(PREFIX, 'bin/termux-battery-status'), [], { timeout: 8000 });
    if (!r.ok) { battery = { ok: false, reason: 'Install the Termux:API app (same store as Termux) and allow it to run.', at: Date.now() }; return; }
    try { battery = { ok: true, ...JSON.parse(r.stdout), at: Date.now() }; } catch { battery = { ok: false, reason: 'Could not read battery', at: Date.now() }; return; }
  }
  batHist.push({ t: Date.now(), p: battery.percentage, c: battery.temperature });
  while (batHist.length && batHist[0].t < Date.now() - KEEP_MS) batHist.shift();
  if (battery.temperature >= 45) notify('bad', `Phone is hot: ${battery.temperature}°C`, 'Unplug it or move it somewhere cooler. Heavy apps (n8n, builds) make it worse.', { key: 'hot', cooldown: 30 * 60e3 });
  else if (battery.temperature >= 41) notify('warn', `Phone is warm: ${battery.temperature}°C`, 'Keep an eye on it.', { key: 'warm', cooldown: 60 * 60e3, telegram: false });
  if (battery.percentage <= 15 && !/CHARGING|FULL/.test(battery.status)) notify('warn', `Battery low: ${battery.percentage}%`, 'Plug the phone in — when it dies, every site goes down.', { key: 'lowbat', cooldown: 30 * 60e3 });
}
readBattery(); setInterval(readBattery, 60000).unref();
setInterval(() => writeJSON(path.join(DATA, 'battery.json'), batHist), 10 * 60000).unref();

// ---------- built-in file manager ----------
const fileRoot = (u) => (can(u, 'admin') ? HOME : SITES_DIR);
function safePath(u, rel) {
  const root = fs.realpathSync(fileRoot(u));
  const p = path.resolve(root, String(rel || '').replace(/^\/+/, ''));
  if (p !== root && !p.startsWith(root + path.sep)) throw Object.assign(new Error('Outside your allowed folder'), { code: 403 });
  let real = p; try { real = fs.realpathSync(p); } catch { /* new file */ }
  if (real !== root && !real.startsWith(root + path.sep)) throw Object.assign(new Error('That link points outside your allowed folder'), { code: 403 });
  return { root, abs: p, rel: path.relative(root, p).split(path.sep).join('/') };
}
const isText = (buf) => !buf.subarray(0, 8000).includes(0);

// ---------- panel updates ----------
config.update = { repo: process.env.PANEL_REPO || '', branch: 'main', ...(config.update || {}) };
if (!config.update.repo && process.env.PANEL_REPO) config.update.repo = process.env.PANEL_REPO;
const PANEL_DIR = path.resolve(__dirname, '..');
const PANEL_BACKUPS = path.join(DATA, 'panel-backups');
let upgradable = null;

// ---------- recycle bin (File Manager deletes go here first) ----------
const TRASH = path.join(HOME, '.aru-trash');
const TRASH_DAYS = 30;
function moveToTrash(abs, by = '-') {
  const id = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
  const dir = path.join(TRASH, id); fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  let st = null; try { st = fs.statSync(abs); } catch { /* broken link */ }
  const size = st ? (st.isDirectory() ? dirSize(abs, 50000).size : st.size) : 0;
  fs.renameSync(abs, path.join(dir, 'payload'));
  writeJSON(path.join(dir, 'meta.json'), { id, name: path.basename(abs), rel: path.relative(HOME, abs).split(path.sep).join('/'), type: st && st.isDirectory() ? 'dir' : 'file', size, by, at: Date.now() });
  return id;
}
function trashItems(u) {
  let ids = []; try { ids = fs.readdirSync(TRASH); } catch { return []; }
  const devRoot = path.relative(HOME, SITES_DIR).split(path.sep).join('/') + '/';
  return ids.map((id) => readJSON(path.join(TRASH, id, 'meta.json'), null)).filter(Boolean)
    .filter((m) => can(u, 'admin') || m.rel.startsWith(devRoot))
    .map((m) => ({ ...m, expires: m.at + TRASH_DAYS * 864e5 })).sort((a, b) => b.at - a.at);
}
function trashItem(u, id) {
  if (!/^[a-z0-9]+-[a-f0-9]{6}$/.test(id)) throw new Error('Bad id');
  const m = trashItems(u).find((x) => x.id === id); if (!m) throw Object.assign(new Error('Not found'), { code: 'ENOENT' });
  return m;
}
setInterval(() => { // empty items older than 30 days
  let ids = []; try { ids = fs.readdirSync(TRASH); } catch { return; }
  for (const id of ids) { const m = readJSON(path.join(TRASH, id, 'meta.json'), null); if (!m || m.at < Date.now() - TRASH_DAYS * 864e5) fs.rmSync(path.join(TRASH, id), { recursive: true, force: true }); }
}, 3600e3).unref();

// ---------- storage cleanup ----------
let storageCache = null;
function sizeOf(p) { try { const st = fs.statSync(p); return st.isDirectory() ? dirSize(p, 200000).size : st.size; } catch { return 0; } }
function scanStorage() {
  if (storageCache && Date.now() - storageCache.t < 60000) return storageCache.v;
  const nm = []; try { for (const s of fs.readdirSync(SITES_DIR)) for (const sub of ['node_modules', 'src/node_modules']) { const p = path.join(SITES_DIR, s, sub); if (fs.existsSync(p)) nm.push({ site: s, size: sizeOf(p) }); } } catch { /* none */ }
  const cats = [
    { id: 'logs', label: 'Log files', desc: 'Website, service and deploy logs. Emptying keeps the files, so nothing breaks.', size: sizeOf(LOGS), action: 'Empty logs' },
    { id: 'trash', label: 'Recycle bin', desc: 'Files deleted in the File Manager (kept 30 days).', size: sizeOf(TRASH), action: 'Empty bin' },
    { id: 'npm', label: 'npm cache', desc: 'Downloaded packages from past installs. Safe to clear; re-downloads when needed.', size: sizeOf(path.join(HOME, '.npm')), action: 'Clear' },
    { id: 'pip', label: 'pip cache', desc: 'Python package downloads.', size: sizeOf(path.join(HOME, '.cache', 'pip')), action: 'Clear' },
    { id: 'apt', label: 'Package downloads', desc: 'Termux .deb files kept after installing.', size: sizeOf(path.join(PREFIX, 'var', 'cache', 'apt', 'archives')), action: 'Clear' },
    { id: 'tmp', label: 'Temporary files', desc: 'Files in $PREFIX/tmp older than a day.', size: sizeOf(path.join(PREFIX, 'tmp')), action: 'Clear old' },
    { id: 'backups', label: 'Backups', desc: 'Site and database backups — manage them on the Backups page.', size: sizeOf(BACKUPS), action: null },
    { id: 'node_modules', label: 'node_modules in sites', desc: nm.length ? nm.map((x) => `${x.site}: ${Math.round(x.size / 1048576)} MB`).join(' · ') : 'None', size: nm.reduce((a, x) => a + x.size, 0), action: null },
  ];
  // biggest files in the home folder
  const big = []; const stack = [HOME]; let n = 0;
  while (stack.length && n < 150000) {
    const d = stack.pop(); let ents = [];
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      const p = path.join(d, e.name); n++;
      if (e.isSymbolicLink()) continue;
      if (e.isDirectory()) { if (p !== TRASH && e.name !== '.git') stack.push(p); continue; }
      try { const st = fs.statSync(p); if (st.size >= 5 * 1048576) big.push({ rel: path.relative(HOME, p).split(path.sep).join('/'), size: st.size, mtime: st.mtimeMs }); } catch { /* skip */ }
    }
  }
  big.sort((a, b) => b.size - a.size);
  const v = { categories: cats, bigFiles: big.slice(0, 30), disk: diskInfo()[0] || null, scanned: n };
  storageCache = { t: Date.now(), v };
  return v;
}

// ---------- automatic IP blocking (panel + SSH) ----------
config.security = { autoBlock: true, maxFails: 5, windowMin: 10, blockMin: 60, permanentAfter: 3, sshBlock: true, allow: [], ...(config.security || {}) };
config.blocked = config.blocked || [];
const failLog = new Map(); // ip -> [timestamps]
const LOCAL_IP = (ip) => !ip || ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
const normIp = (ip) => String(ip || '').replace(/^::ffff:/, '');
function isBlocked(ip) {
  ip = normIp(ip); if (LOCAL_IP(ip)) return null;
  const b = config.blocked.find((x) => x.ip === ip);
  if (!b) return null;
  if (b.until && b.until < Date.now()) return null;
  return b;
}
function blockIp(ip, reason, minutes, source = 'auto') {
  ip = normIp(ip);
  if (LOCAL_IP(ip) || config.security.allow.includes(ip)) return false;
  const prev = config.blocked.find((x) => x.ip === ip);
  const strikes = (prev ? prev.strikes || 1 : 0) + 1;
  const permanent = minutes === 0 || (source === 'auto' && strikes >= config.security.permanentAfter);
  const entry = { ip, reason: String(reason).slice(0, 120), at: Date.now(), until: permanent ? 0 : Date.now() + (minutes || config.security.blockMin) * 60e3, strikes, source };
  config.blocked = config.blocked.filter((x) => x.ip !== ip).concat(entry).slice(-500);
  saveConfig(); syncSshBlocklist();
  activity(null, 'security.block', `${ip}: ${entry.reason}${permanent ? ' (permanent)' : ''}`);
  notify('bad', `Blocked ${ip}`, `${entry.reason}. ${permanent ? 'Blocked permanently.' : `Blocked for ${minutes || config.security.blockMin} min.`} Unblock in Security.`, { key: `block:${ip}`, cooldown: 30 * 60e3 });
  return true;
}
// returns true when this failure caused a block
function recordFailure(ip, kind, reason) {
  ip = normIp(ip);
  if (!config.security.autoBlock || LOCAL_IP(ip) || config.security.allow.includes(ip) || isBlocked(ip)) return false;
  const cut = Date.now() - config.security.windowMin * 60e3;
  const arr = (failLog.get(`${kind}:${ip}`) || []).filter((t) => t > cut); arr.push(Date.now()); failLog.set(`${kind}:${ip}`, arr);
  if (arr.length >= config.security.maxFails) { failLog.delete(`${kind}:${ip}`); return blockIp(ip, `${arr.length} ${reason}s in ${config.security.windowMin} min`, config.security.blockMin); }
  return false;
}
// the SSH listener only (not the per-connection sshd-session processes). On Termux its name is the full path.
const SSHD_RX = '(^|/)bin/sshd( |$)|^sshd( |$)';
const SSHD_BLOCK_FILE =path.join(PREFIX, 'etc', 'ssh', 'sshd_config.d', 'aru-blocklist.conf');
async function syncSshBlocklist() {
  if (DEMO) return;
  const ips = config.security.sshBlock ? config.blocked.filter((b) => !b.until || b.until > Date.now()).map((b) => b.ip).filter((ip) => /^[0-9a-f.:]+$/i.test(ip)) : [];
  try {
    if (!ips.length) { if (fs.existsSync(SSHD_BLOCK_FILE)) fs.rmSync(SSHD_BLOCK_FILE); }
    else { fs.mkdirSync(path.dirname(SSHD_BLOCK_FILE), { recursive: true }); fs.writeFileSync(SSHD_BLOCK_FILE, `# Written by Aru Phone Panel — blocked addresses\nMatch Address ${ips.join(',')}\n    DenyUsers *\n`); }
    const t = await run(path.join(PREFIX, 'bin', 'sshd'), ['-t']);
    if (!t.ok) { fs.rmSync(SSHD_BLOCK_FILE, { force: true }); return; }
    await run('pkill', ['-HUP', '-f', SSHD_RX]); // reload the listener; open sessions (sshd-session) stay connected
  } catch { /* sshd not installed */ }
}
setInterval(() => { // expire timed blocks
  const before = config.blocked.length;
  config.blocked = config.blocked.filter((b) => !b.until || b.until > Date.now() - 864e5); // keep 1 day for strike counting
  if (config.blocked.length !== before) saveConfig();
  syncSshBlocklist();
}, 5 * 60e3).unref();
// SSH brute force: count failed SSH logins per IP from the SSH log
let sshSeen = 0;
setInterval(() => {
  if (!config.security.autoBlock) return;
  const ev = sshEvents(3000).reverse(); // oldest first
  const fresh = ev.slice(Math.min(sshSeen, ev.length)); sshSeen = ev.length;
  for (const e of fresh) if (e.kind === 'failed' || e.kind === 'invalid') recordFailure(e.ip, 'ssh', 'failed SSH login');
}, 30000).unref();

// ---------- SSH keys (~/.ssh/authorized_keys) ----------
const AUTH_KEYS = DEMO ? path.join(DATA, 'demo_authorized_keys') : path.join(HOME, '.ssh', 'authorized_keys');
const KEY_RX = /^(?:(?:[a-z0-9-]+(?:="[^"]*")?,?)+\s+)?((?:ssh-(?:ed25519|rsa|dss)|ecdsa-sha2-nistp(?:256|384|521)|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com))\s+([A-Za-z0-9+/]+={0,3})(?:\s+(.*))?$/;
function fingerprint(b64) { return `SHA256:${crypto.createHash('sha256').update(Buffer.from(b64, 'base64')).digest('base64').replace(/=+$/, '')}`; }
function readKeys() {
  if (DEMO && !fs.existsSync(AUTH_KEYS)) fs.writeFileSync(AUTH_KEYS, `ssh-ed25519 ${crypto.randomBytes(51).toString('base64').slice(0, 68)} laptop@home\nssh-rsa ${crypto.randomBytes(270).toString('base64')} work-pc\n`);
  let txt = ''; try { txt = fs.readFileSync(AUTH_KEYS, 'utf8'); } catch { return []; }
  return txt.split('\n').map((line, i) => { const m = KEY_RX.exec(line.trim()); return m ? { line: i, type: m[1], key: m[2], comment: (m[3] || '').trim(), fp: fingerprint(m[2]), bits: m[1] === 'ssh-rsa' ? Math.round(Buffer.from(m[2], 'base64').length * 8 / 1.03 / 512) * 512 : null } : null; }).filter(Boolean);
}
function writeKeysFile(lines) {
  fs.mkdirSync(path.dirname(AUTH_KEYS), { recursive: true, mode: 0o700 });
  fs.writeFileSync(`${AUTH_KEYS}.tmp`, lines.join('\n').replace(/\n*$/, '\n'), { mode: 0o600 }); fs.renameSync(`${AUTH_KEYS}.tmp`, AUTH_KEYS);
}

// ---------- database import / export ----------
const DB_NAME_OK = (n) => /^[A-Za-z0-9_]{1,64}$/.test(n || '') && !SYSTEM_DBS.has(n);
async function importSql(j, db, file) {
  const gz = /\.gz$/i.test(file);
  jlog(j, `Creating database ${db} if it doesn't exist…`);
  if (!DEMO) {
    const c = await mariadb(`CREATE DATABASE IF NOT EXISTS \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    if (!c.ok) throw new Error(c.stderr.trim());
  }
  jlog(j, `Importing ${path.basename(file)} (${(fs.statSync(file).size / 1048576).toFixed(1)} MB)…`);
  const r = await sh(`${gz ? `gzip -dc ${shq(file)}` : `cat ${shq(file)}`} | ${shq(path.join(PREFIX, 'bin', 'mariadb'))} ${shq(db)}`, { onLine: (l) => jlog(j, l), timeout: 60 * 60e3 });
  if (!r.ok) throw new Error(`Import failed: ${r.out.trim().split('\n').slice(-2).join(' ')}`);
}

// ---------- Hermes Agent (Nous Research) — official Termux APT package ----------
const HERMES_HOME = process.env.HERMES_HOME || path.join(HOME, '.hermes');
const HERMES_ENV = path.join(HERMES_HOME, '.env');
const HERMES_BIN = path.join(PREFIX, 'bin', 'hermes');
const HERMES_KEY_URL = 'https://hermes-assets.nousresearch.com/releases/termux/canary/key.asc';
const HERMES_REPO = 'https://hermes-assets.nousresearch.com/releases/termux/canary hermes-canary main';
const HERMES_FPR = 'C572B5FDD1A29CCFA9A912B6840B0848E139156D'; // from the official Termux install page
const HERMES_PROVIDERS = { openrouter: 'OPENROUTER_API_KEY', openai: 'OPENAI_API_KEY', anthropic: 'ANTHROPIC_API_KEY', gemini: 'GOOGLE_API_KEY', deepseek: 'DEEPSEEK_API_KEY', xai: 'XAI_API_KEY' };
const hermesInstalled = () => DEMO ? !!config.demoHermes : fs.existsSync(HERMES_BIN);
function readEnvFile(f) {
  const out = {}; try { for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(l); if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch { /* none */ }
  return out;
}
function writeEnvVars(f, patch) {
  fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 });
  let lines = []; try { lines = fs.readFileSync(f, 'utf8').split('\n'); } catch { /* new */ }
  for (const [k, v] of Object.entries(patch)) {
    const i = lines.findIndex((l) => new RegExp(`^\\s*${k}\\s*=`).test(l));
    if (v === null) { if (i >= 0) lines.splice(i, 1); continue; }
    const line = `${k}=${v}`; if (i >= 0) lines[i] = line; else lines.push(line);
  }
  fs.writeFileSync(f, lines.filter((l) => l.trim() !== '').join('\n').replace(/\n*$/, '\n'), { mode: 0o600 });
}
async function installHermes(j) {
  if (DEMO) { for (const l of ['Checking architecture: aarch64', 'Downloading signing key…', `Fingerprint OK: ${HERMES_FPR}`, 'Adding repository…', 'apt-get update…', 'Installing hermes-agent…', 'hermes-agent 0.0.0-demo']) { jlog(j, l); await new Promise((r) => setTimeout(r, 400)); } config.demoHermes = true; saveConfig(); return; }
  const arch = (await sh('uname -m')).out.trim();
  if (arch !== 'aarch64') throw new Error(`Hermes' Termux package is only built for aarch64 phones (this one is ${arch}).`);
  jlog(j, 'Installing curl and gnupg…');
  if (!(await sh('DEBIAN_FRONTEND=noninteractive apt-get install -y -q curl gnupg', { onLine: (l) => jlog(j, l) })).ok) throw new Error('Could not install gnupg');
  const key = path.join(PREFIX, 'etc', 'apt', 'keyrings', 'hermes-agent.asc');
  jlog(j, 'Downloading the Hermes signing key…');
  if (!(await sh(`mkdir -p ${shq(path.dirname(key))} && curl -fsSL ${shq(HERMES_KEY_URL)} -o ${shq(key)}`, { onLine: (l) => jlog(j, l) })).ok) throw new Error('Could not download the signing key');
  const fp = (await sh(`gpg --show-keys --with-colons --with-fingerprint ${shq(key)} | awk -F: '/^fpr/{print $10; exit}'`)).out.trim();
  if (fp !== HERMES_FPR) { fs.rmSync(key, { force: true }); throw new Error(`Signing key fingerprint is ${fp || 'unreadable'}, expected ${HERMES_FPR}. Stopped for safety.`); }
  jlog(j, `Fingerprint matches the one published by Nous Research ✓`);
  fs.writeFileSync(path.join(PREFIX, 'etc', 'apt', 'sources.list.d', 'hermes-agent.list'), `deb [signed-by=${key}] ${HERMES_REPO}\n`);
  jlog(j, 'Refreshing package lists…');
  if (!(await sh('apt-get update -q', { onLine: (l) => jlog(j, l), timeout: 10 * 60e3 })).ok) throw new Error('apt-get update failed');
  jlog(j, 'Installing hermes-agent (this can take a few minutes)…');
  if (!(await sh('DEBIAN_FRONTEND=noninteractive apt-get install -y -q hermes-agent', { onLine: (l) => jlog(j, l), timeout: 30 * 60e3 })).ok) throw new Error('Installing hermes-agent failed — the Termux build is marked experimental by Nous Research. See the log.');
  const v = await sh(`${shq(HERMES_BIN)} --version`, { timeout: 60000 });
  if (!v.ok) throw new Error(`Installed, but "hermes --version" failed: ${v.out.trim().slice(-200)}`);
  jlog(j, `✓ ${v.out.trim().split('\n')[0]}`);
}

// ---------- HTTP plumbing ----------
function send(res, code, body, headers = {}) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  const data = isObj ? JSON.stringify(body) : body;
  res.writeHead(code, { 'Content-Type': isObj ? 'application/json' : 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(data);
}
function readBody(req, limit = 1e6) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks)) : {}); } catch { resolve({}); } });
  });
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) return send(res, 403, 'forbidden');
  fs.readFile(file, (err, data) => {
    if (err) return fs.readFile(path.join(PUBLIC, 'index.html'), (e2, d2) => e2 ? send(res, 404, 'not found') : send(res, 200, d2, { 'Content-Type': MIME['.html'] }));
    send(res, 200, data, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  });
}

// ---------- API ----------
const routes = [];
const route = (method, pattern, handler, open = false) => routes.push({ method, rx: new RegExp(`^${pattern}$`), handler, open });
// Which role a request needs. viewer < developer < admin. Your own account is always allowed.
const ROLE_RULES = [
  [/^\/api\/(me|logout|profile|username|password|2fa\/.*|sessions.*|notifications.*)$/, () => 'viewer'],
  [/^\/api\/(users|update|terminal|cron|alerts)(\/|$)/, () => 'admin'],
  [/^\/api\/domains\/token$/, () => 'admin'],
  [/^\/api\/watchdog$/, (m) => (m === 'GET' ? 'viewer' : 'admin')],
  [/^\/api\/(logs|files|security)(\/|$)/, () => 'developer'],
  [/^\/api\/backups\/[^/]+\/download$/, () => 'developer'],
  [/^\/api\/sites\/[^/]+\/(deploy-log|logs)$/, () => 'developer'],
  [/^\/api\/(storage|ssh-keys|ssh|hermes|ai)(\/|$)/, () => 'admin'],
  [/^\/api\/security\/(blocks|settings)/, () => 'admin'],
  [/^\/api\/trash(\/|$)/, () => 'developer'],
  [/^\/api\/databases\/[^/]+\/export$/, () => 'developer'],
];
function requiredRole(method, p) { for (const [rx, fn] of ROLE_RULES) if (rx.test(p)) return fn(method); return method === 'GET' ? 'viewer' : 'developer'; }
const DUMMY = { salt: '0'.repeat(32), hash: '0'.repeat(128) };
const checkPw = (u, pw) => typeof pw === 'string' && crypto.timingSafeEqual(Buffer.from(hashPassword(pw, u.salt), 'hex'), Buffer.from(u.hash, 'hex'));

route('POST', '/api/login', async (req, res) => {
  const ip = req.socket.remoteAddress;
  const f = loginFails.get(ip);
  if (f && f.until > Date.now()) return send(res, 429, { error: 'Too many attempts. Try again in a minute.' });
  const { username, password, code } = await readBody(req);
  const u = config.users.find((x) => x.username === username);
  const pwOk = checkPw(u || DUMMY, password) && !!u;
  req._user = String(username || '').slice(0, 40);
  const fail = (msg, what) => {
    const n = (f ? f.n : 0) + 1;
    loginFails.set(ip, { n, until: n >= 5 ? Date.now() + 60000 : 0 });
    activity(req, 'login.failed', `${String(username || '').slice(0, 40)}${what ? ` (${what})` : ''}`);
    if (config.alerts.failedLogin) notify('bad', 'Failed panel login', `From ${ip} as "${String(username || '').slice(0, 40)}"${what ? ` — ${what}` : ''}.`, { key: `loginfail:${ip}`, cooldown: 10 * 60e3 });
    if (recordFailure(ip, 'panel', 'failed panel login')) return send(res, 403, { error: 'Too many failed logins — this address is now blocked. Ask the owner to unblock it.' });
    return send(res, 401, { error: msg });
  };
  if (!pwOk) return fail('Wrong username or password');
  if (u.disabled) return fail('This account is disabled. Ask an admin.', 'disabled account');
  if (u.totp.enabled) {
    if (!code) return send(res, 401, { need2fa: true, error: 'Enter the 6-digit code from your authenticator app' });
    const clean = String(code).trim().toLowerCase();
    const step = checkTotp(u.totp.secret, clean, u.totp.lastStep || 0);
    if (step) { u.totp.lastStep = step; saveConfig(); }
    else {
      const idx = (u.totp.recovery || []).indexOf(sha256(clean.replace(/\s/g, '')));
      if (idx < 0) return fail('That code is not valid. Codes change every 30 seconds.', 'wrong 2FA code');
      u.totp.recovery.splice(idx, 1); saveConfig();
      activity(req, '2fa.recovery-used', `${u.totp.recovery.length} left`);
      notify('warn', `Recovery code used by ${u.username}`, `${u.totp.recovery.length} recovery codes left.`);
    }
  }
  loginFails.delete(ip);
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(token, { uid: u.id, exp: Date.now() + SESSION_MS, ip, ua: String(req.headers['user-agent'] || '').slice(0, 160), created: Date.now() });
  u.lastLogin = Date.now(); u.lastIp = ip; saveConfig();
  activity(req, 'login', '');
  send(res, 200, { ok: true }, { 'Set-Cookie': `pp_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}` });
}, true);

route('POST', '/api/logout', async (req, res) => {
  sessions.delete(getSession(req));
  send(res, 200, { ok: true }, { 'Set-Cookie': 'pp_session=; Path=/; Max-Age=0' });
});

route('GET', '/api/me', async (req, res) => { const u = req.user; send(res, 200, { id: u.id, user: u.username, role: u.role, owner: !!u.owner, mustChange: !!u.mustChange, host: HOST, version: VERSION, demo: DEMO, profile: u.profile, twoFactor: { enabled: !!u.totp.enabled, recoveryLeft: (u.totp.recovery || []).length }, unread: notifications.filter((n) => !n.read).length }); });

// --- two-factor setup (for the signed-in user) ---
const pendingTotps = new Map(); // uid -> {secret, exp}
route('POST', '/api/2fa/setup', async (req, res) => {
  const u = req.user; const { password } = await readBody(req);
  if (!checkPw(u, password)) return send(res, 400, { error: 'Password is wrong' });
  const p = { secret: b32enc(crypto.randomBytes(20)), exp: Date.now() + 10 * 60e3 }; pendingTotps.set(u.id, p);
  const label = encodeURIComponent(`Phone Panel:${u.username}`);
  send(res, 200, { secret: p.secret, uri: `otpauth://totp/${label}?secret=${p.secret}&issuer=Phone%20Panel&algorithm=SHA1&digits=6&period=30` });
});
route('POST', '/api/2fa/enable', async (req, res) => {
  const u = req.user; const { code } = await readBody(req); const p = pendingTotps.get(u.id);
  if (!p || p.exp < Date.now()) return send(res, 400, { error: 'Setup expired. Start again.' });
  const step = checkTotp(p.secret, code);
  if (!step) return send(res, 400, { error: 'Code does not match. Check the time on your phone is correct and try the newest code.' });
  const codes = Array.from({ length: 8 }, () => { const h = crypto.randomBytes(5).toString('hex'); return `${h.slice(0, 5)}-${h.slice(5)}`; });
  u.totp = { enabled: true, secret: p.secret, lastStep: step, recovery: codes.map((c) => sha256(c)), since: Date.now() };
  pendingTotps.delete(u.id); saveConfig();
  activity(req, '2fa.enable', '');
  notify('ok', `Two-step login on for ${u.username}`, 'Codes from an authenticator app are now required to sign in.', { telegram: true });
  send(res, 200, { ok: true, recovery: codes });
});
route('POST', '/api/2fa/disable', async (req, res) => {
  const u = req.user; const { password, code } = await readBody(req);
  if (!checkPw(u, password)) return send(res, 400, { error: 'Password is wrong' });
  if (u.totp.enabled && !checkTotp(u.totp.secret, code) && !(u.totp.recovery || []).includes(sha256(String(code || '').trim().toLowerCase()))) return send(res, 400, { error: 'Code is not valid' });
  u.totp = { enabled: false }; saveConfig();
  activity(req, '2fa.disable', '');
  notify('warn', `Two-step login off for ${u.username}`, 'Only a password is needed to sign in now.');
  send(res, 200, { ok: true });
});

// --- alerts & notifications ---
const alertsPublic = () => { const a = config.alerts; const t = a.telegram; return { ...a, telegram: { enabled: t.enabled, chatId: t.chatId, hasToken: !!t.token, tokenHint: t.token ? `…${t.token.slice(-4)}` : '' } }; };
route('GET', '/api/alerts', async (req, res) => send(res, 200, alertsPublic()));
route('PUT', '/api/alerts', async (req, res) => {
  const b = await readBody(req); const a = config.alerts;
  for (const k of ['siteDown', 'serviceDown', 'failedLogin', 'backupFail']) if (typeof b[k] === 'boolean') a[k] = b[k];
  for (const k of ['ramPct', 'diskPct']) if (Number.isFinite(+b[k]) && +b[k] >= 50 && +b[k] <= 99) a[k] = Math.round(+b[k]);
  if (b.telegram) {
    const t = b.telegram;
    if (typeof t.enabled === 'boolean') a.telegram.enabled = t.enabled;
    if (typeof t.chatId === 'string') { if (t.chatId && !/^-?\d{3,20}$/.test(t.chatId.trim())) return send(res, 400, { error: 'Chat ID should be a number, like 123456789' }); a.telegram.chatId = t.chatId.trim(); }
    if (typeof t.token === 'string' && t.token.trim()) { if (!/^\d{5,}:[\w-]{30,}$/.test(t.token.trim())) return send(res, 400, { error: 'That does not look like a bot token (it looks like 123456:ABC…)' }); a.telegram.token = t.token.trim(); }
  }
  saveConfig(); activity(req, 'alerts.update', '');
  send(res, 200, alertsPublic());
});
route('POST', '/api/alerts/test', async (req, res) => {
  const b = await readBody(req); const t = config.alerts.telegram;
  const token = (b.token && b.token.trim()) || t.token; const chatId = (b.chatId && b.chatId.trim()) || t.chatId;
  if (!token || !chatId) return send(res, 400, { error: 'Add the bot token and chat ID first' });
  const r = DEMO ? { ok: true } : await sendTelegram(`✅ <b>Phone Panel is connected</b>\nAlerts from ${escHtml(HOST)} will arrive here.`, { token, chatId });
  send(res, r.ok ? 200 : 400, r.ok ? { ok: true } : { error: `Telegram said: ${r.error || 'unknown error'}` });
});
route('GET', '/api/notifications', async (req, res) => send(res, 200, notifications.slice(0, 60)));
route('POST', '/api/notifications/read', async (req, res) => { notifications.forEach((n) => { n.read = true; }); writeJSON(NOTIF_FILE, notifications); send(res, 200, { ok: true }); });
route('DELETE', '/api/notifications', async (req, res) => { notifications = []; writeJSON(NOTIF_FILE, notifications); send(res, 200, { ok: true }); });

// --- uptime monitors ---
route('GET', '/api/monitors', async (req, res) => send(res, 200, monitorSummary()));
route('POST', '/api/monitors', async (req, res) => {
  const { name, url } = await readBody(req);
  let u; try { u = new URL(String(url || '').trim()); } catch { return send(res, 400, { error: 'Enter a full URL, like https://example.com' }); }
  if (!['http:', 'https:'].includes(u.protocol)) return send(res, 400, { error: 'Only http and https URLs can be monitored' });
  if (config.monitors.length >= 20) return send(res, 400, { error: 'Up to 20 custom monitors' });
  const m = { id: crypto.randomBytes(4).toString('hex'), name: String(name || u.hostname).trim().slice(0, 40), url: u.href };
  config.monitors.push(m); saveConfig(); activity(req, 'monitor.add', `${m.name} ${m.url}`);
  runMonitors().catch(() => {});
  send(res, 201, m);
});
route('DELETE', '/api/monitors/([a-f0-9]+)', async (req, res, [id]) => {
  config.monitors = config.monitors.filter((m) => m.id !== id); delete uptime[`url:${id}`]; saveConfig();
  activity(req, 'monitor.delete', id); send(res, 200, { ok: true });
});
route('POST', '/api/monitors/check', async (req, res) => { await runMonitors(); send(res, 200, monitorSummary()); });

// --- watchdog ---
route('GET', '/api/watchdog', async (req, res) => send(res, 200, { ...config.watchdog, maintenance: maintenance(), events: readActivity(300).filter((a) => a.action === 'watchdog.restart').slice(0, 20) }));
route('PUT', '/api/watchdog', async (req, res) => {
  const b = await readBody(req);
  if (typeof b.enabled === 'boolean') config.watchdog.enabled = b.enabled;
  if (Array.isArray(b.keepAlive)) config.watchdog.keepAlive = b.keepAlive.filter((x) => /^[\w.-]{1,40}$/.test(x)).slice(0, 40);
  if (typeof b.maintenance === 'boolean') { const f = path.join(DATA, 'maintenance'); if (b.maintenance) fs.writeFileSync(f, String(Date.now())); else fs.rmSync(f, { force: true }); }
  saveConfig(); activity(req, 'watchdog.update', `${config.watchdog.enabled ? 'on' : 'off'}${maintenance() ? ', maintenance' : ''}`);
  send(res, 200, { ...config.watchdog, maintenance: maintenance() });
});

// --- backup schedules ---
route('GET', '/api/schedules', async (req, res) => send(res, 200, config.schedules.map((s) => ({ ...s, label: scheduleLabel(s) }))));
route('POST', '/api/schedules', async (req, res) => {
  const { target, time, keep } = await readBody(req);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time || '')) return send(res, 400, { error: 'Pick a time like 02:30' });
  if (!(target === 'all' || /^(site|db):[\w-]+$/.test(target || ''))) return send(res, 400, { error: 'Pick what to back up' });
  const k = Math.max(1, Math.min(30, Math.round(+keep || 7)));
  const s = { id: crypto.randomBytes(4).toString('hex'), target, time, keep: k, enabled: true, created: Date.now() };
  config.schedules.push(s); saveConfig(); activity(req, 'schedule.add', `${scheduleLabel(s)} at ${time}, keep ${k}`);
  send(res, 201, s);
});
route('PUT', '/api/schedules/([a-f0-9]+)', async (req, res, [id]) => {
  const s = config.schedules.find((x) => x.id === id); if (!s) return send(res, 404, { error: 'Not found' });
  const b = await readBody(req); if (typeof b.enabled === 'boolean') s.enabled = b.enabled;
  saveConfig(); send(res, 200, s);
});
route('DELETE', '/api/schedules/([a-f0-9]+)', async (req, res, [id]) => {
  config.schedules = config.schedules.filter((x) => x.id !== id); saveConfig(); activity(req, 'schedule.delete', id); send(res, 200, { ok: true });
});
route('POST', '/api/schedules/([a-f0-9]+)/run', async (req, res, [id]) => {
  const s = config.schedules.find((x) => x.id === id); if (!s) return send(res, 404, { error: 'Not found' });
  send(res, 200, await runSchedule(s, true));
});

route('PUT', '/api/profile', async (req, res) => {
  const b = await readBody(req);
  const p = req.user.profile;
  if (b.displayName !== undefined) p.displayName = String(b.displayName).trim().slice(0, 40) || req.user.username;
  if (b.email !== undefined) p.email = String(b.email).trim().slice(0, 80);
  if (['teal', 'indigo', 'amber', 'rose', 'blue', 'green'].includes(b.accent)) p.accent = b.accent;
  if (['system', 'light', 'dark'].includes(b.theme)) p.theme = b.theme;
  if (['comfortable', 'compact'].includes(b.density)) p.density = b.density;
  if (typeof b.tourDone === 'boolean') p.tourDone = b.tourDone;
  saveConfig();
  send(res, 200, p);
});

route('POST', '/api/username', async (req, res) => {
  const u = req.user; const { password, username } = await readBody(req);
  if (!checkPw(u, password)) return send(res, 400, { error: 'Password is wrong' });
  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username || '')) return send(res, 400, { error: 'Username: 3-30 letters, numbers, . _ -' });
  if (config.users.some((x) => x.id !== u.id && x.username === username)) return send(res, 409, { error: 'That username is taken' });
  activity(req, 'account.username', `${u.username} → ${username}`);
  u.username = username; saveConfig();
  send(res, 200, { ok: true });
});

function setPassword(u, pw) { u.salt = crypto.randomBytes(16).toString('hex'); u.hash = hashPassword(pw, u.salt); u.pwChanged = Date.now(); }
const dropSessions = (uid, keep) => { for (const [k, s] of [...sessions]) if (s.uid === uid && k !== keep) sessions.delete(k); };
route('POST', '/api/password', async (req, res) => {
  const u = req.user; const { current, next } = await readBody(req);
  if (!checkPw(u, current)) return send(res, 400, { error: 'Current password is wrong' });
  if (typeof next !== 'string' || next.length < 8) return send(res, 400, { error: 'New password must be at least 8 characters' });
  setPassword(u, next); delete u.mustChange; saveConfig();
  dropSessions(u.id);
  if (u.owner) {
    const cred = path.join(DATA, 'credentials.txt');
    try { fs.writeFileSync(cred, fs.readFileSync(cred, 'utf8').split('\n').filter((l) => !l.startsWith('panel_password=')).join('\n'), { mode: 0o600 }); } catch { /* ignore */ }
  }
  activity(req, 'account.password', '');
  send(res, 200, { ok: true });
});

route('GET', '/api/sessions', async (req, res) => {
  const me = getSession(req); const all = can(req.user, 'admin');
  send(res, 200, [...sessions.entries()].filter(([, s]) => s.exp > Date.now() && (all || s.uid === req.user.id)).map(([tok, s]) => ({ id: tok.slice(0, 8), user: (userById(s.uid) || {}).username, ip: s.ip, ua: s.ua, created: s.created, current: tok === me })));
});
route('POST', '/api/sessions/revoke-others', async (req, res) => {
  const me = getSession(req); let n = 0;
  for (const [k, s] of [...sessions]) if (k !== me && s.uid === req.user.id) { sessions.delete(k); n++; }
  activity(req, 'account.sessions', `signed out ${n} other session(s)`);
  send(res, 200, { ok: true, revoked: n });
});

route('GET', '/api/overview', async (req, res) => {
  const svc = await services(); const sites = loadSites();
  const ssh = sshEvents(1000);
  send(res, 200, {
    host: HOST, device: os.hostname(), platform: `${os.type()} ${os.release()} (${os.arch()})`, node: process.version,
    uptime: os.uptime(), panelUptime: process.uptime(),
    memory: memInfo(), disks: diskInfo(), services: publicSvc(svc),
    sites: { total: sites.length, online: sites.filter((s) => s.enabled).length },
    ssh: { logins: ssh.filter((e) => e.kind === 'login').length, failed: ssh.filter((e) => e.kind === 'failed' || e.kind === 'invalid').length, last: ssh.find((e) => e.kind === 'login') || null },
    traffic: trafficFor(sites.map((s) => s.name), 24),
  });
});

route('GET', '/api/metrics', async (req, res) => {
  const range = { '1h': 3600e3, '6h': 6 * 3600e3, '24h': 24 * 3600e3 }[new URL(req.url, 'http://x').searchParams.get('range')] || 3600e3;
  const cut = Date.now() - range;
  send(res, 200, downsample(metrics.filter((p) => p.t >= cut), 90));
});

route('GET', '/api/services', async (req, res) => send(res, 200, publicSvc(await services())));
route('POST', '/api/services/([\\w.-]+)/(start|stop|restart)', async (req, res, [name, action]) => {
  const list = await services();
  if (!list.find((s) => s.name === name)) return send(res, 404, { error: 'Unknown service' });
  if (name === 'panel' && action === 'stop') return send(res, 400, { error: 'The panel cannot stop itself. Use "panel stop" in Termux.' });
  const r = DEMO ? { ok: true } : await pm2(action, name);
  // the watchdog leaves alone anything you stopped on purpose
  const us = new Set(config.watchdog.userStopped);
  if (action === 'stop') us.add(name); else us.delete(name);
  config.watchdog.userStopped = [...us]; saveConfig();
  activity(req, `service.${action}`, name);
  send(res, r.ok ? 200 : 500, r.ok ? { ok: true } : { error: r.stderr || r.stdout });
});
route('GET', '/api/services/([\\w.-]+)/logs', async (req, res, [name]) => {
  const s = (await services()).find((x) => x.name === name);
  if (!s) return send(res, 404, { error: 'Unknown service' });
  send(res, 200, { out: tail(s.outLog, 200), err: s.errLog === s.outLog ? '' : tail(s.errLog, 200) });
});

route('GET', '/api/sites', async (req, res) => {
  const sites = loadSites(); const svc = await services();
  const traffic = trafficFor(sites.map((s) => s.name), 24);
  send(res, 200, sites.map((s) => {
    const p = svc.find((x) => x.name === `site-${s.name}`);
    const { git, env, ...rest } = s;
    const safe = { ...rest, git: git ? { ...git, token: undefined, hasToken: !!git.token } : undefined, env: can(req.user, 'developer') ? env : undefined };
    return { ...safe, path: path.join(SITES_DIR, s.name), url: `http://${HOST}:${s.port}`, process: p ? p.status : (DEMO && s.type === 'node' ? 'online' : null), requests24h: traffic.perSite[s.name] || 0, ...dirSize(path.join(SITES_DIR, s.name)) };
  }));
});
route('POST', '/api/sites', async (req, res) => {
  const { name, type, startCommand } = await readBody(req);
  if (!NAME_RX.test(name || '')) return send(res, 400, { error: 'Name: 2-30 characters, lowercase letters, numbers and dashes' });
  if (!['static', 'php', 'node'].includes(type)) return send(res, 400, { error: 'Pick a site type' });
  const sites = loadSites();
  if (sites.find((s) => s.name === name)) return send(res, 409, { error: 'A site with this name already exists' });
  const used = new Set(sites.map((s) => s.port));
  let port = SITE_PORT_START; while (used.has(port)) port++;
  const site = { name, type, port, enabled: true, created: new Date().toISOString() };
  if (type === 'node') site.startCommand = (startCommand || 'node server.js').slice(0, 200);
  starterFiles(site);
  const r = await setSiteEnabled(site, true);
  if (!r.ok) { fs.rmSync(path.join(NGINX_SITES, `${name}.conf`), { force: true }); await reloadNginx(); return send(res, 500, { error: r.error }); }
  sites.push(site); saveSites(sites);
  activity(req, 'site.create', `${name} (${type})`);
  send(res, 201, site);
});
route('GET', '/api/sites/([a-z0-9-]+)/traffic', async (req, res, [name]) => send(res, 200, trafficFor([name], 24)));
route('POST', '/api/sites/([a-z0-9-]+)/(start|stop|restart)', async (req, res, [name, action]) => {
  const sites = loadSites();
  const site = sites.find((s) => s.name === name);
  if (!site) return send(res, 404, { error: 'Unknown site' });
  let r;
  if (action === 'restart') { r = site.type === 'node' ? await startNodeSite(site) : await reloadNginx(); r = { ok: r.ok, error: r.error || r.stderr }; }
  else r = await setSiteEnabled(site, action === 'start');
  saveSites(sites);
  activity(req, `site.${action}`, name);
  send(res, r.ok ? 200 : 500, r.ok ? { ok: true } : { error: r.error });
});
route('PUT', '/api/sites/([a-z0-9-]+)', async (req, res, [name]) => {
  const sites = loadSites();
  const site = sites.find((s) => s.name === name);
  if (!site) return send(res, 404, { error: 'Unknown site' });
  const { startCommand, root } = await readBody(req);
  if (site.type === 'node' && startCommand) site.startCommand = String(startCommand).slice(0, 200);
  if (site.type !== 'node' && root !== undefined) {
    if (!/^[\w./-]{1,100}$/.test(root) || root.includes('..')) return send(res, 400, { error: 'Invalid folder' });
    site.root = root;
  }
  const r = site.enabled ? await setSiteEnabled(site, true) : { ok: true };
  saveSites(sites);
  activity(req, 'site.update', name);
  send(res, r.ok ? 200 : 500, r.ok ? site : { error: r.error });
});
route('DELETE', '/api/sites/([a-z0-9-]+)', async (req, res, [name]) => {
  const sites = loadSites();
  const site = sites.find((s) => s.name === name);
  if (!site) return send(res, 404, { error: 'Unknown site' });
  fs.rmSync(path.join(NGINX_SITES, `${name}.conf`), { force: true });
  if (site.type === 'node' && !DEMO) await pm2('delete', `site-${name}`);
  await reloadNginx();
  saveSites(sites.filter((s) => s.name !== name));
  activity(req, 'site.delete', `${name} (files kept)`);
  send(res, 200, { ok: true, keptFiles: path.join(SITES_DIR, name) });
});
route('GET', '/api/sites/([a-z0-9-]+)/logs', async (req, res, [name]) => {
  send(res, 200, {
    access: tail(path.join(LOGS, `site-${name}.access.log`), 100),
    error: tail(path.join(LOGS, `site-${name}.error.log`), 100) + tail(path.join(LOGS, `site-${name}.err.log`), 100),
    out: tail(path.join(LOGS, `site-${name}.out.log`), 100),
  });
});

route('GET', '/api/databases', async (req, res) => send(res, 200, await listDatabases()));
route('POST', '/api/databases', async (req, res) => {
  const { name, withUser } = await readBody(req);
  if (!DB_RX.test(name || '')) return send(res, 400, { error: 'Name: start with a letter; lowercase letters, numbers and _' });
  if (SYSTEM_DBS.has(name)) return send(res, 400, { error: 'Reserved name' });
  let user = null, password = null;
  if (DEMO) { if (withUser) { user = `${name}_user`.slice(0, 32); password = randomPassword(18); } }
  else {
    let sql = `CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`;
    if (withUser) {
      user = `${name}_user`.slice(0, 32); password = randomPassword(18);
      sql += `CREATE USER '${user}'@'localhost' IDENTIFIED BY '${password}'; GRANT ALL PRIVILEGES ON \`${name}\`.* TO '${user}'@'localhost'; FLUSH PRIVILEGES;`;
    }
    const r = await mariadb(sql);
    if (!r.ok) return send(res, 400, { error: r.stderr.replace(/^ERROR \d+ \(\w+\)[^:]*: /, '').trim() });
  }
  activity(req, 'db.create', name + (user ? ` + user ${user}` : ''));
  send(res, 201, { name, user, password, host: 'localhost' });
});

route('GET', '/api/backups', async (req, res) => send(res, 200, listBackups()));
route('POST', '/api/backups', async (req, res) => {
  const { kind, name } = await readBody(req);
  if (kind === 'site' && !loadSites().find((s) => s.name === name)) return send(res, 400, { error: 'Unknown site' });
  if (kind === 'db' && !(await listDatabases()).find((d) => d.name === name)) return send(res, 400, { error: 'Unknown database' });
  if (!['site', 'db'].includes(kind)) return send(res, 400, { error: 'Pick what to back up' });
  const r = await createBackup(kind, name);
  activity(req, 'backup.create', r.ok ? r.file : `${kind} ${name} failed`);
  send(res, r.ok ? 201 : 500, r.ok ? r : { error: r.error });
});
route('GET', '/api/backups/([\\w.-]+)/download', async (req, res, [file]) => {
  if (!BACKUP_RX.test(file)) return send(res, 400, { error: 'Bad file' });
  const p = path.join(BACKUPS, file);
  if (!fs.existsSync(p)) return send(res, 404, { error: 'Not found' });
  res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Disposition': `attachment; filename="${file}"`, 'Content-Length': fs.statSync(p).size });
  fs.createReadStream(p).pipe(res);
});
route('DELETE', '/api/backups/([\\w.-]+)', async (req, res, [file]) => {
  if (!BACKUP_RX.test(file)) return send(res, 400, { error: 'Bad file' });
  fs.rmSync(path.join(BACKUPS, file), { force: true });
  activity(req, 'backup.delete', file);
  send(res, 200, { ok: true });
});

route('GET', '/api/apps', async (req, res) => {
  const svc = await services();
  send(res, 200, APPS.map((a) => {
    const s = svc.find((x) => x.name === a.pm2);
    return { ...a, url: `http://${HOST}:${a.port}`, installed: !!s, status: s ? s.status : 'not installed', memory: s ? s.memory : 0 };
  }));
});

route('GET', '/api/security', async (req, res) => {
  const ev = sshEvents(1000);
  send(res, 200, { events: ev.slice(0, 300), daily: sshDaily(ev, 7), activity: readActivity(150) });
});

// --- jobs ---
route('GET', '/api/jobs/([a-f0-9]+)', async (req, res, [id]) => { const j = jobs.get(id); if (!j) return send(res, 404, { error: 'Job not found' }); send(res, 200, j); });

// --- domains ---
route('GET', '/api/domains', async (req, res) => {
  const svc = await services(); const st = (n) => (svc.find((s) => s.name === n) || {}).status || null;
  const sites = loadSites();
  send(res, 200, {
    named: { hasToken: !!config.tunnel.token, status: DEMO && config.tunnel.token ? 'online' : st('cf-tunnel'), log: tail(path.join(LOGS, 'cf-tunnel.log'), 6) },
    domains: config.tunnel.domains,
    sites: sites.map((s) => ({ name: s.name, port: s.port, type: s.type, enabled: s.enabled, quick: config.tunnel.quick.includes(s.name), quickStatus: DEMO && config.tunnel.quick.includes(s.name) ? 'online' : st(`tunnel-${s.name}`), quickUrl: config.tunnel.quick.includes(s.name) ? quickUrl(s.name) : null })),
  });
});
route('POST', '/api/domains/quick/([a-z0-9-]+)', async (req, res, [name]) => {
  const { on } = await readBody(req); const site = loadSites().find((s) => s.name === name);
  if (!site) return send(res, 404, { error: 'Unknown site' });
  const q = new Set(config.tunnel.quick);
  if (on) { const r = await startQuickTunnel(site); if (!r.ok) return send(res, 500, { error: r.stderr || 'Could not start tunnel' }); q.add(name); }
  else { if (!DEMO) { await pm2('delete', `tunnel-${name}`); pm2save(); } q.delete(name); }
  config.tunnel.quick = [...q]; saveConfig();
  activity(req, on ? 'domain.share' : 'domain.unshare', name);
  send(res, 200, { ok: true });
});
route('PUT', '/api/domains/token', async (req, res) => {
  const { token } = await readBody(req); const t = String(token || '').trim().replace(/^.*--token\s+/, '').replace(/^.*TUNNEL_TOKEN=/, '');
  if (!/^[A-Za-z0-9+/=_-]{80,}$/.test(t)) return send(res, 400, { error: 'Paste the tunnel token from Cloudflare (the long text after --token)' });
  config.tunnel.token = t; saveConfig();
  const r = await startNamedTunnel();
  activity(req, 'domain.connect', 'Cloudflare tunnel');
  send(res, r.ok ? 200 : 500, r.ok ? { ok: true } : { error: r.stderr || 'Could not start cloudflared' });
});
route('DELETE', '/api/domains/token', async (req, res) => {
  config.tunnel.token = ''; saveConfig(); if (!DEMO) { await pm2('delete', 'cf-tunnel'); pm2save(); }
  activity(req, 'domain.disconnect', 'Cloudflare tunnel'); send(res, 200, { ok: true });
});
route('POST', '/api/domains/map', async (req, res) => {
  const { hostname, site } = await readBody(req); const h = String(hostname || '').trim().toLowerCase();
  if (!/^(?=.{3,253}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(h)) return send(res, 400, { error: 'Enter a domain like shop.example.com' });
  if (!loadSites().find((s) => s.name === site)) return send(res, 400, { error: 'Pick a website' });
  config.tunnel.domains = config.tunnel.domains.filter((d) => d.hostname !== h).concat({ hostname: h, site }); saveConfig();
  activity(req, 'domain.map', `${h} → ${site}`); send(res, 201, { ok: true });
});
route('DELETE', '/api/domains/map/([a-z0-9.-]+)', async (req, res, [h]) => { config.tunnel.domains = config.tunnel.domains.filter((d) => d.hostname !== h); saveConfig(); send(res, 200, { ok: true }); });

// --- GitHub deploy & env ---
route('PUT', '/api/sites/([a-z0-9-]+)/git', async (req, res, [name]) => {
  const sites = loadSites(); const site = sites.find((s) => s.name === name); if (!site) return send(res, 404, { error: 'Unknown site' });
  const b = await readBody(req);
  if (b.remove) { delete site.git; saveSites(sites); return send(res, 200, { ok: true }); }
  let u; try { u = new URL(String(b.repo || '').trim()); } catch { return send(res, 400, { error: 'Enter the repository URL, like https://github.com/you/project' }); }
  if (u.protocol !== 'https:') return send(res, 400, { error: 'Use the https:// clone URL' });
  const branch = String(b.branch || 'main').trim();
  if (!/^[\w./-]{1,100}$/.test(branch)) return send(res, 400, { error: 'Invalid branch name' });
  const output = String(b.output || '').trim();
  if (output && (!/^[\w./-]{1,100}$/.test(output) || output.includes('..'))) return send(res, 400, { error: 'Invalid output folder' });
  site.git = { ...(site.git || {}), repo: u.href.replace(/\/$/, ''), branch, build: String(b.build || '').slice(0, 300), output, auto: !!b.auto };
  if (typeof b.token === 'string' && b.token.trim()) site.git.token = b.token.trim();
  if (b.clearToken) delete site.git.token;
  if (site.type === 'node' && b.startCommand) site.startCommand = String(b.startCommand).slice(0, 200);
  saveSites(sites); activity(req, 'site.git', `${name} ← ${site.git.repo}`);
  send(res, 200, { ok: true });
});
route('POST', '/api/sites/([a-z0-9-]+)/deploy', async (req, res, [name]) => { const j = await deploySite(name); send(res, 202, { job: j.id }); });
route('GET', '/api/sites/([a-z0-9-]+)/deploy-log', async (req, res, [name]) => send(res, 200, { log: tail(path.join(LOGS, `deploy-${name}.log`), 300), running: deploying.has(name) }));
route('PUT', '/api/sites/([a-z0-9-]+)/env', async (req, res, [name]) => {
  const sites = loadSites(); const site = sites.find((s) => s.name === name); if (!site) return send(res, 404, { error: 'Unknown site' });
  const { vars } = await readBody(req); const env = {};
  for (const [k, v] of Object.entries(vars || {})) {
    if (!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(k)) return send(res, 400, { error: `"${k}" is not a valid name (letters, numbers, _)` });
    if (k === 'PORT') return send(res, 400, { error: 'PORT is set by the panel' });
    env[k] = String(v).slice(0, 4000);
  }
  site.env = env; saveSites(sites); writeEnvFiles(site);
  if (site.type === 'node' && site.enabled) await startNodeSite(site);
  activity(req, 'site.env', `${name}: ${Object.keys(env).length} variable(s)`);
  send(res, 200, { ok: true, restarted: site.type === 'node' && site.enabled });
});

// --- one-click apps ---
route('GET', '/api/oneclick', async (req, res) => send(res, 200, ONECLICK));
route('POST', '/api/oneclick', async (req, res) => {
  const { app, name } = await readBody(req);
  if (!ONECLICK.find((a) => a.id === app)) return send(res, 400, { error: 'Unknown app' });
  if (!NAME_RX.test(name || '')) return send(res, 400, { error: 'Name: 2-30 characters, lowercase letters, numbers and dashes' });
  if (loadSites().find((s) => s.name === name)) return send(res, 409, { error: 'A site with this name already exists' });
  const j = newJob(`Install ${app} as ${name}`);
  installApp(app, name, j).then((r) => { j.result = r; j.status = 'done'; jlog(j, '✓ Done'); notify('ok', `${ONECLICK.find((a) => a.id === app).name} installed`, `${name} → ${r.url}`, { telegram: false }); })
    .catch((e) => { j.status = 'failed'; jlog(j, `✗ ${e.message}`); });
  send(res, 202, { job: j.id });
});

// --- cron ---
const cronPublic = (j) => ({ ...j, next: j.enabled ? nextRun(j.schedule) : null, running: cronRunning.has(j.id) });
route('GET', '/api/cron', async (req, res) => send(res, 200, config.cron.map(cronPublic)));
route('POST', '/api/cron', async (req, res) => {
  const { name, command, schedule, notify: nt } = await readBody(req);
  try { parseCron(schedule); } catch (e) { return send(res, 400, { error: `Schedule: ${e.message}` }); }
  if (!String(command || '').trim()) return send(res, 400, { error: 'Enter a command' });
  const job = { id: crypto.randomBytes(4).toString('hex'), name: String(name || 'Job').trim().slice(0, 50), command: String(command).trim().slice(0, 1000), schedule: String(schedule).trim(), enabled: true, notify: nt !== false, created: Date.now() };
  config.cron.push(job); saveConfig(); activity(req, 'cron.add', `${job.name} (${job.schedule})`);
  send(res, 201, cronPublic(job));
});
route('PUT', '/api/cron/([a-f0-9]+)', async (req, res, [id]) => {
  const job = config.cron.find((x) => x.id === id); if (!job) return send(res, 404, { error: 'Not found' });
  const b = await readBody(req);
  if (b.schedule !== undefined) { try { parseCron(b.schedule); } catch (e) { return send(res, 400, { error: `Schedule: ${e.message}` }); } job.schedule = String(b.schedule).trim(); }
  if (typeof b.enabled === 'boolean') job.enabled = b.enabled;
  if (typeof b.notify === 'boolean') job.notify = b.notify;
  if (b.command !== undefined && String(b.command).trim()) job.command = String(b.command).trim().slice(0, 1000);
  if (b.name !== undefined) job.name = String(b.name).trim().slice(0, 50) || job.name;
  saveConfig(); send(res, 200, cronPublic(job));
});
route('DELETE', '/api/cron/([a-f0-9]+)', async (req, res, [id]) => { config.cron = config.cron.filter((x) => x.id !== id); saveConfig(); activity(req, 'cron.delete', id); send(res, 200, { ok: true }); });
route('POST', '/api/cron/([a-f0-9]+)/run', async (req, res, [id]) => { const job = config.cron.find((x) => x.id === id); if (!job) return send(res, 404, { error: 'Not found' }); runCron(job, true); send(res, 202, { ok: true }); });
route('GET', '/api/cron/([a-f0-9]+)/log', async (req, res, [id]) => send(res, 200, { log: tail(path.join(LOGS, `cron-${id}.log`), 300), running: cronRunning.has(id) }));
route('POST', '/api/cron/preview', async (req, res) => { const { schedule } = await readBody(req); try { parseCron(schedule); send(res, 200, { next: nextRun(schedule) }); } catch (e) { send(res, 400, { error: e.message }); } });

// --- logs ---
route('GET', '/api/logs', async (req, res) => send(res, 200, logSources()));
route('GET', '/api/logs/view', async (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams;
  const p = DEMO && q.get('file') === 'demo.log' ? null : logPath(q.get('file') || '');
  if (!p && !(DEMO && q.get('file') === 'demo.log')) return send(res, 404, { error: 'Log not found' });
  const lines = Math.min(5000, Math.max(50, +q.get('lines') || 500));
  const raw = DEMO && !p ? Array.from({ length: 120 }, (_, i) => `2026-12-03 19:${String(i % 60).padStart(2, '0')}:0${i % 10} ${['info', 'info', 'warn', 'error'][i % 4]} request ${i} GET /api/items 200 ${12 + i}ms`).join('\n') : tail(p, 20000, 2 * 1024 * 1024);
  let all = raw.split('\n');
  const needle = (q.get('q') || '').toLowerCase(); const level = q.get('level') || '';
  if (needle) all = all.filter((l) => l.toLowerCase().includes(needle));
  if (level === 'error') all = all.filter((l) => /error|fail|fatal|exception|crit|emerg|denied|✗/i.test(l));
  if (level === 'warn') all = all.filter((l) => /warn|error|fail|fatal|exception|crit/i.test(l));
  send(res, 200, { lines: all.slice(-lines), matched: all.length });
});
route('GET', '/api/logs/download', async (req, res) => {
  const id = new URL(req.url, 'http://x').searchParams.get('file') || ''; const p = logPath(id);
  if (!p) return send(res, 404, { error: 'Log not found' });
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Disposition': `attachment; filename="${path.basename(p)}"` });
  fs.createReadStream(p).pipe(res);
});

// --- web terminal ---
const ECOSYSTEM = path.join(PANEL_DIR, 'stack/ecosystem.config.js');
route('GET', '/api/terminal', async (req, res) => { const s = (await services()).find((x) => x.name === 'terminal'); send(res, 200, { status: DEMO ? 'online' : s ? s.status : 'not started' }); });
route('POST', '/api/terminal/(start|stop)', async (req, res, [action]) => {
  if (DEMO) return send(res, 200, { ok: true });
  const exists = (await services()).find((x) => x.name === 'terminal');
  const r = action === 'start' ? (exists ? await pm2('restart', 'terminal') : await pm2('start', ECOSYSTEM, '--only', 'terminal')) : await pm2('stop', 'terminal');
  pm2save(); activity(req, `terminal.${action}`, '');
  send(res, r.ok ? 200 : 500, r.ok ? { ok: true } : { error: r.stderr || r.stdout });
});

// --- users (admin) ---
const publicUser = (u) => ({ id: u.id, username: u.username, role: u.role, owner: !!u.owner, disabled: !!u.disabled, displayName: u.profile.displayName, email: u.profile.email, twoFactor: !!u.totp.enabled, created: u.created, lastLogin: u.lastLogin || null, lastIp: u.lastIp || null, sessions: [...sessions.values()].filter((s) => s.uid === u.id && s.exp > Date.now()).length });
const activeAdmins = () => config.users.filter((u) => u.role === 'admin' && !u.disabled).length;
route('GET', '/api/users', async (req, res) => send(res, 200, config.users.map(publicUser)));
route('POST', '/api/users', async (req, res) => {
  const { username, role, displayName } = await readBody(req);
  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username || '')) return send(res, 400, { error: 'Username: 3-30 letters, numbers, . _ -' });
  if (config.users.some((u) => u.username === username)) return send(res, 409, { error: 'That username is taken' });
  if (!ROLES[role]) return send(res, 400, { error: 'Pick a role' });
  const pw = randomPassword(14);
  const u = { id: `u${crypto.randomBytes(4).toString('hex')}`, username, role, profile: { displayName: String(displayName || username).slice(0, 40), email: '', accent: 'teal', theme: 'system', density: 'comfortable' }, totp: { enabled: false }, created: Date.now(), mustChange: true };
  setPassword(u, pw); config.users.push(u); saveConfig();
  activity(req, 'user.add', `${username} (${role})`);
  send(res, 201, { user: publicUser(u), password: pw });
});
route('PUT', '/api/users/([\\w]+)', async (req, res, [id]) => {
  const u = userById(id); if (!u) return send(res, 404, { error: 'User not found' });
  const b = await readBody(req); const out = {};
  const self = u.id === req.user.id;
  if (b.role !== undefined && b.role !== u.role) {
    if (!ROLES[b.role]) return send(res, 400, { error: 'Unknown role' });
    if (self) return send(res, 400, { error: "You can't change your own role" });
    if (u.owner) return send(res, 400, { error: "The owner account is always an admin" });
    if (u.role === 'admin' && activeAdmins() <= 1) return send(res, 400, { error: 'Keep at least one admin' });
    activity(req, 'user.role', `${u.username}: ${u.role} → ${b.role}`); u.role = b.role;
  }
  if (typeof b.disabled === 'boolean' && b.disabled !== !!u.disabled) {
    if (self || u.owner) return send(res, 400, { error: "This account can't be disabled" });
    if (b.disabled && u.role === 'admin' && activeAdmins() <= 1) return send(res, 400, { error: 'Keep at least one admin' });
    u.disabled = b.disabled; if (b.disabled) dropSessions(u.id);
    activity(req, b.disabled ? 'user.disable' : 'user.enable', u.username);
  }
  if (b.displayName !== undefined) u.profile.displayName = String(b.displayName).trim().slice(0, 40) || u.username;
  if (b.resetPassword) { if (self) return send(res, 400, { error: 'Change your own password in Settings' }); out.password = randomPassword(14); setPassword(u, out.password); u.mustChange = true; dropSessions(u.id); activity(req, 'user.reset-password', u.username); }
  if (b.reset2fa) { u.totp = { enabled: false }; activity(req, 'user.reset-2fa', u.username); }
  if (b.signOut) { dropSessions(u.id, getSession(req)); activity(req, 'user.signout', u.username); }
  saveConfig();
  send(res, 200, { user: publicUser(u), ...out });
});
route('DELETE', '/api/users/([\\w]+)', async (req, res, [id]) => {
  const u = userById(id); if (!u) return send(res, 404, { error: 'User not found' });
  if (u.id === req.user.id || u.owner) return send(res, 400, { error: "This account can't be deleted" });
  if (u.role === 'admin' && activeAdmins() <= 1) return send(res, 400, { error: 'Keep at least one admin' });
  config.users = config.users.filter((x) => x.id !== id); dropSessions(id); saveConfig();
  activity(req, 'user.delete', u.username); send(res, 200, { ok: true });
});

// --- file manager ---
const fileErr = (res, e) => send(res, e.code === 403 ? 403 : e.code === 'ENOENT' ? 404 : 400, { error: e.code === 'ENOENT' ? 'Not found' : e.message });
const qs = (req) => new URL(req.url, 'http://x').searchParams;
route('GET', '/api/files/list', async (req, res) => {
  try {
    const { abs, rel, root } = safePath(req.user, qs(req).get('path'));
    const ents = fs.readdirSync(abs, { withFileTypes: true }).map((e) => {
      let st = null; try { st = fs.statSync(path.join(abs, e.name)); } catch { /* broken link */ }
      return { name: e.name, type: st ? (st.isDirectory() ? 'dir' : 'file') : 'link', size: st ? st.size : 0, mtime: st ? st.mtimeMs : 0, link: e.isSymbolicLink() };
    }).sort((a, b) => (a.type === 'dir') === (b.type === 'dir') ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1);
    send(res, 200, { path: rel, root: can(req.user, 'admin') ? '~' : '~/sites', entries: ents, free: (() => { try { const s = fs.statfsSync(root); return s.bavail * s.bsize; } catch { return null; } })() });
  } catch (e) { fileErr(res, e); }
});
route('GET', '/api/files/read', async (req, res) => {
  try {
    const { abs } = safePath(req.user, qs(req).get('path')); const st = fs.statSync(abs);
    if (st.isDirectory()) return send(res, 400, { error: 'That is a folder' });
    if (st.size > 2 * 1024 * 1024) return send(res, 413, { error: 'File is larger than 2 MB — download it instead' });
    const buf = fs.readFileSync(abs);
    if (!isText(buf)) return send(res, 415, { error: 'Binary file — download it instead' });
    send(res, 200, { content: buf.toString('utf8'), size: st.size, mtime: st.mtimeMs });
  } catch (e) { fileErr(res, e); }
});
route('PUT', '/api/files/write', async (req, res) => {
  try {
    const { abs, rel } = safePath(req.user, qs(req).get('path'));
    const { content } = await readBody(req, 3 * 1024 * 1024);
    if (typeof content !== 'string') return send(res, 400, { error: 'No content' });
    fs.writeFileSync(abs, content); activity(req, 'file.save', rel);
    send(res, 200, { ok: true, size: Buffer.byteLength(content) });
  } catch (e) { fileErr(res, e); }
});
route('POST', '/api/files/upload', async (req, res) => {
  try {
    const q = qs(req); const name = String(q.get('name') || '');
    if (!name || /[/\\]/.test(name) || name === '.' || name === '..') return send(res, 400, { error: 'Bad file name' });
    const { abs: dir } = safePath(req.user, q.get('path'));
    const { abs, rel } = safePath(req.user, path.join(path.relative(fs.realpathSync(fileRoot(req.user)), dir), name));
    const tmp = `${abs}.uploading`; const out = fs.createWriteStream(tmp); let size = 0; const LIMIT = 500 * 1024 * 1024;
    req.on('data', (c) => { size += c.length; if (size > LIMIT) { req.destroy(); out.destroy(); fs.rmSync(tmp, { force: true }); } });
    req.pipe(out);
    out.on('finish', () => { if (size > LIMIT) return send(res, 413, { error: 'Max 500 MB per file' }); fs.renameSync(tmp, abs); activity(req, 'file.upload', rel); send(res, 201, { ok: true, size }); });
    out.on('error', (e) => send(res, 500, { error: e.message }));
  } catch (e) { fileErr(res, e); }
});
route('GET', '/api/files/download', async (req, res) => {
  try {
    const { abs } = safePath(req.user, qs(req).get('path')); const st = fs.statSync(abs); const base = path.basename(abs) || 'home';
    if (st.isDirectory()) {
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${base}.zip"` });
      const z = spawn(path.join(PREFIX, 'bin/zip'), ['-qr', '-', base, '-x', '*/node_modules/*'], { cwd: path.dirname(abs) }); z.stdout.pipe(res); z.on('error', () => res.end());
    } else {
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': st.size, 'Content-Disposition': `attachment; filename="${base.replace(/"/g, '')}"` });
      fs.createReadStream(abs).pipe(res);
    }
  } catch (e) { fileErr(res, e); }
});
route('POST', '/api/files/(mkdir|newfile|rename|delete|zip|unzip)', async (req, res, [op]) => {
  try {
    const b = await readBody(req); const u = req.user;
    const nameOk = (n) => typeof n === 'string' && n.length && n.length < 200 && !/[/\\]/.test(n) && n !== '.' && n !== '..';
    if (op === 'mkdir' || op === 'newfile') {
      if (!nameOk(b.name)) return send(res, 400, { error: 'Bad name' });
      const { abs, rel } = safePath(u, `${b.path || ''}/${b.name}`);
      if (fs.existsSync(abs)) return send(res, 409, { error: 'Something with that name already exists' });
      if (op === 'mkdir') fs.mkdirSync(abs); else fs.writeFileSync(abs, '');
      activity(req, `file.${op}`, rel); return send(res, 201, { ok: true, path: rel });
    }
    if (op === 'rename') {
      if (!nameOk(b.to)) return send(res, 400, { error: 'Bad name' });
      const from = safePath(u, b.path); if (!from.rel) return send(res, 400, { error: "Can't rename the root" });
      const to = safePath(u, path.posix.join(path.posix.dirname(from.rel), b.to));
      if (fs.existsSync(to.abs)) return send(res, 409, { error: 'Something with that name already exists' });
      fs.renameSync(from.abs, to.abs); activity(req, 'file.rename', `${from.rel} → ${to.rel}`); return send(res, 200, { ok: true });
    }
    if (op === 'delete') {
      const list = Array.isArray(b.paths) ? b.paths.slice(0, 500) : [];
      for (const p of list) { const t = safePath(u, p); if (!t.rel) return send(res, 400, { error: "Can't delete the root folder" }); }
      const permanent = b.permanent === true;
      for (const p of list) { const t = safePath(u, p); if (permanent) fs.rmSync(t.abs, { recursive: true, force: true }); else moveToTrash(t.abs, req.user.username); }
      activity(req, permanent ? 'file.delete' : 'file.trash', list.slice(0, 5).join(', ') + (list.length > 5 ? ` +${list.length - 5}` : '')); return send(res, 200, { ok: true, trashed: !permanent });
    }
    if (op === 'zip') {
      const dir = safePath(u, b.path); const names = (b.names || []).filter(nameOk);
      if (!names.length) return send(res, 400, { error: 'Pick files to zip' });
      const outName = nameOk(b.out) ? b.out : `archive-${Date.now()}.zip`;
      const r = await run(path.join(PREFIX, 'bin/zip'), ['-qr', outName, ...names, '-x', '*/node_modules/*'], { cwd: dir.abs, timeout: 10 * 60e3 });
      if (!r.ok) return send(res, 500, { error: r.stderr.trim() || 'zip failed' });
      activity(req, 'file.zip', `${dir.rel}/${outName}`); return send(res, 201, { ok: true, name: outName });
    }
    if (op === 'unzip') {
      const f = safePath(u, b.path); const dir = path.dirname(f.abs); const base = path.basename(f.abs).replace(/\.(zip|tar\.gz|tgz|tar)$/i, '');
      const dest = path.join(dir, base); fs.mkdirSync(dest, { recursive: true });
      const isZip = /\.zip$/i.test(f.abs);
      const r = isZip ? await run(path.join(PREFIX, 'bin/unzip'), ['-q', '-o', f.abs, '-d', dest], { timeout: 10 * 60e3 }) : await run(path.join(PREFIX, 'bin/tar'), ['-xf', f.abs, '-C', dest], { timeout: 10 * 60e3 });
      if (!r.ok) return send(res, 500, { error: r.stderr.trim() || 'extract failed' });
      // refuse archives that unpack links pointing outside the allowed folder
      try { safePath(u, path.relative(fs.realpathSync(fileRoot(u)), dest)); } catch (e) { fs.rmSync(dest, { recursive: true, force: true }); throw e; }
      activity(req, 'file.unzip', f.rel); return send(res, 201, { ok: true, folder: base });
    }
  } catch (e) { fileErr(res, e); }
});

// --- analytics ---
route('GET', '/api/analytics', async (req, res) => {
  const q = qs(req); const sites = loadSites().map((s) => s.name); const site = q.get('site');
  send(res, 200, { siteNames: sites, ...analytics(site && sites.includes(site) ? [site] : sites, q.get('range') || '7d') });
});

// --- device ---
route('GET', '/api/device', async (req, res) => { if (Date.now() - battery.at > 30000) await readBattery(); send(res, 200, { battery, history: downsample(batHist.map((p) => ({ t: p.t, ram: p.p, swap: p.c })), 72).map((p) => ({ t: p.t, p: Math.round(p.ram), c: Math.round(p.swap * 10) / 10 })) }); });

// --- updates (admin) ---
const listPanelBackups = () => { try { return fs.readdirSync(PANEL_BACKUPS).filter((f) => f.endsWith('.tar.gz')).sort().reverse().slice(0, 10).map((f) => ({ file: f, size: fs.statSync(path.join(PANEL_BACKUPS, f)).size })); } catch { return []; } };
route('GET', '/api/update', async (req, res) => send(res, 200, { version: VERSION, node: process.version, repo: config.update.repo, branch: config.update.branch, upgradable, backups: listPanelBackups() }));
route('PUT', '/api/update', async (req, res) => {
  const b = await readBody(req);
  if (b.repo) { try { const u = new URL(b.repo); if (u.protocol !== 'https:') throw new Error(); } catch { return send(res, 400, { error: 'Use an https:// git URL' }); } }
  config.update.repo = String(b.repo || '').trim(); config.update.branch = String(b.branch || 'main').trim() || 'main'; saveConfig();
  send(res, 200, { ok: true });
});
route('POST', '/api/update/check', async (req, res) => {
  const j = newJob('Check for package updates');
  (async () => {
    jlog(j, 'Refreshing package lists (apt update)…');
    await sh('DEBIAN_FRONTEND=noninteractive apt-get update -q', { onLine: (l) => jlog(j, l), timeout: 5 * 60e3 });
    const r = DEMO ? { out: 'nginx/stable 1.31.3 aarch64 [upgradable from: 1.31.2]\nphp/stable 8.5.2 aarch64 [upgradable from: 8.5.1]' } : await sh('apt list --upgradable 2>/dev/null');
    upgradable = { at: Date.now(), list: r.out.split('\n').map((l) => /^([^/\s]+)\/\S+ (\S+) \S+ \[upgradable from: ([^\]]+)\]/.exec(l)).filter(Boolean).map((m) => ({ name: m[1], to: m[2], from: m[3] })) };
    jlog(j, `${upgradable.list.length} package(s) can be updated`); j.result = upgradable; j.status = 'done';
  })().catch((e) => { j.status = 'failed'; jlog(j, e.message); });
  send(res, 202, { job: j.id });
});
route('POST', '/api/update/packages', async (req, res) => {
  const j = newJob('Update Termux packages');
  (async () => {
    fs.writeFileSync(path.join(DATA, 'maintenance'), 'pkg upgrade');
    jlog(j, 'Maintenance mode on (watchdog paused). Upgrading packages — this can take a while…');
    const r = await sh('DEBIAN_FRONTEND=noninteractive apt-get -y -q -o Dpkg::Options::=--force-confold upgrade', { onLine: (l) => jlog(j, l), timeout: 60 * 60e3 });
    jlog(j, 'Restarting web services…');
    if (!DEMO) for (const s of ['php-fpm', 'nginx', 'mariadb']) await pm2('restart', s);
    fs.rmSync(path.join(DATA, 'maintenance'), { force: true }); upgradable = null;
    if (!r.ok) throw new Error(`apt exited with ${r.code}`);
    jlog(j, '✓ Packages updated'); j.status = 'done'; activity(null, 'update.packages', 'ok');
    notify('ok', 'Termux packages updated', '', { telegram: false });
  })().catch((e) => { fs.rmSync(path.join(DATA, 'maintenance'), { force: true }); j.status = 'failed'; jlog(j, `✗ ${e.message}`); notify('bad', 'Package update failed', e.message); });
  activity(req, 'update.packages', 'started');
  send(res, 202, { job: j.id });
});
async function backupPanel() {
  fs.mkdirSync(PANEL_BACKUPS, { recursive: true });
  const f = `panel-${VERSION}-${stamp()}.tar.gz`;
  const r = await run(path.join(PREFIX, 'bin/tar'), ['-czf', path.join(PANEL_BACKUPS, f), '-C', PANEL_DIR, 'panel', 'stack'], { timeout: 120000 });
  if (!r.ok && !DEMO) throw new Error(`Backup failed: ${r.stderr}`);
  for (const old of listPanelBackups().slice(5)) fs.rmSync(path.join(PANEL_BACKUPS, old.file), { force: true });
  return f;
}
const restartPanelSoon = () => { if (!DEMO) setTimeout(() => pm2('restart', 'panel'), 1500); };
route('POST', '/api/update/panel', async (req, res) => {
  if (!config.update.repo) return send(res, 400, { error: 'Set the panel repository first' });
  const j = newJob('Update Aru Phone Panel');
  (async () => {
    jlog(j, 'Backing up the current panel…'); const bk = await backupPanel(); jlog(j, `Saved ${bk}`);
    if (!DEMO && fs.existsSync(path.join(PANEL_DIR, '.git'))) {
      // installed with install.sh → it's a git checkout: fast-forward to the newest version
      const g = (cmd) => sh(cmd, { cwd: PANEL_DIR, onLine: (l) => jlog(j, l), timeout: 10 * 60e3 });
      const before = (await sh('git rev-parse --short HEAD', { cwd: PANEL_DIR })).out.trim();
      jlog(j, `Fetching ${config.update.branch} from ${config.update.repo}…`);
      if (!(await g(`git remote set-url origin ${shq(config.update.repo)} && git fetch --depth 1 origin ${shq(config.update.branch)}`)).ok) throw new Error('Download failed');
      const after = (await sh('git rev-parse --short FETCH_HEAD', { cwd: PANEL_DIR })).out.trim();
      if (before === after) { jlog(j, `Already up to date (${before}).`); j.status = 'done'; return; }
      if (!(await g('git reset --hard FETCH_HEAD')).ok) throw new Error('Could not apply the update');
      const chk = await run(process.execPath, ['--check', path.join(PANEL_DIR, 'panel', 'server.js')]);
      if (!chk.ok) {
        await run(path.join(PREFIX, 'bin/tar'), ['-xzf', path.join(PANEL_BACKUPS, bk), '-C', PANEL_DIR]);
        throw new Error(`New version has a syntax error — rolled back:\n${chk.stderr}`);
      }
      await sh(`cp ${shq(path.join(PANEL_DIR, 'bin', 'panel'))} ${shq(path.join(PREFIX, 'bin', 'panel'))} && chmod +x ${shq(path.join(PREFIX, 'bin', 'panel'))}`);
      jlog(j, `✓ Updated ${before} → ${after}. The panel restarts in a moment — reload the page.`); j.status = 'done';
      activity(null, 'update.panel', `${before} → ${after}`); restartPanelSoon(); return;
    }
    const tmp = path.join(PREFIX, 'tmp', 'panel-update');
    jlog(j, `Downloading ${config.update.repo} (${config.update.branch})…`);
    const c = await sh(`rm -rf ${shq(tmp)} && git clone --depth 1 -b ${shq(config.update.branch)} ${shq(config.update.repo)} ${shq(tmp)}`, { onLine: (l) => jlog(j, l), timeout: 10 * 60e3 });
    if (!c.ok) throw new Error('Download failed');
    const srcDir = DEMO ? '' : fs.existsSync(path.join(tmp, 'panel', 'server.js')) ? tmp : null;
    if (srcDir === null) throw new Error('That repository has no panel/server.js');
    if (!DEMO) {
      const chk = await run(process.execPath, ['--check', path.join(srcDir, 'panel', 'server.js')]);
      if (!chk.ok) throw new Error(`New version has a syntax error — not installed:\n${chk.stderr}`);
      const cp = await sh(`cp -r ${shq(path.join(srcDir, 'panel'))}/. ${shq(path.join(PANEL_DIR, 'panel'))}/ && rm -rf ${shq(tmp)}`);
      if (!cp.ok) throw new Error('Copy failed');
    }
    jlog(j, '✓ Installed. The panel restarts in a moment — reload the page.'); j.status = 'done';
    activity(null, 'update.panel', bk); restartPanelSoon();
  })().catch((e) => { j.status = 'failed'; jlog(j, `✗ ${e.message}`); });
  send(res, 202, { job: j.id });
});
route('POST', '/api/update/rollback', async (req, res) => {
  const { file } = await readBody(req);
  if (!/^panel-[\w.-]+\.tar\.gz$/.test(file || '') || !fs.existsSync(path.join(PANEL_BACKUPS, file))) return send(res, 400, { error: 'Backup not found' });
  const r = DEMO ? { ok: true } : await run(path.join(PREFIX, 'bin/tar'), ['-xzf', path.join(PANEL_BACKUPS, file), '-C', PANEL_DIR], { timeout: 120000 });
  if (!r.ok) return send(res, 500, { error: r.stderr });
  activity(req, 'update.rollback', file); restartPanelSoon();
  send(res, 200, { ok: true });
});
route('POST', '/api/update/backup', async (req, res) => { const f = await backupPanel(); activity(req, 'update.backup', f); send(res, 201, { file: f }); });

// --- raw uploads (used by DB import and backup upload) ---
function streamUpload(req, dest, limit = 500 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const tmp = `${dest}.part`; const out = fs.createWriteStream(tmp, { mode: 0o600 }); let size = 0; let over = false;
    req.on('data', (c) => { size += c.length; if (size > limit && !over) { over = true; req.unpipe(out); out.destroy(); fs.rmSync(tmp, { force: true }); reject(new Error(`File is larger than ${Math.round(limit / 1048576)} MB`)); } });
    req.pipe(out);
    out.on('finish', () => { if (over) return; fs.renameSync(tmp, dest); resolve(size); });
    out.on('error', reject);
  });
}

// --- recycle bin ---
route('GET', '/api/trash', async (req, res) => { const items = trashItems(req.user); send(res, 200, { items, total: items.reduce((a, x) => a + x.size, 0), days: TRASH_DAYS }); });
route('POST', '/api/trash/([a-z0-9-]+)/restore', async (req, res, [id]) => {
  try {
    const m = trashItem(req.user, id);
    let dest = path.join(HOME, m.rel);
    if (fs.existsSync(dest)) { const ext = path.extname(dest); dest = `${dest.slice(0, dest.length - ext.length)} (restored ${new Date().toISOString().slice(0, 10)})${ext}`; }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.renameSync(path.join(TRASH, id, 'payload'), dest); fs.rmSync(path.join(TRASH, id), { recursive: true, force: true });
    activity(req, 'trash.restore', path.relative(HOME, dest)); storageCache = null;
    send(res, 200, { ok: true, restoredTo: path.relative(HOME, dest).split(path.sep).join('/') });
  } catch (e) { fileErr(res, e); }
});
route('DELETE', '/api/trash/([a-z0-9-]+)', async (req, res, [id]) => { try { trashItem(req.user, id); fs.rmSync(path.join(TRASH, id), { recursive: true, force: true }); activity(req, 'trash.delete', id); storageCache = null; send(res, 200, { ok: true }); } catch (e) { fileErr(res, e); } });
route('DELETE', '/api/trash', async (req, res) => { const items = trashItems(req.user); for (const m of items) fs.rmSync(path.join(TRASH, m.id), { recursive: true, force: true }); activity(req, 'trash.empty', `${items.length} item(s)`); storageCache = null; send(res, 200, { ok: true, removed: items.length }); });

// --- storage cleanup (admin) ---
route('GET', '/api/storage', async (req, res) => { if (qs(req).get('fresh')) storageCache = null; send(res, 200, scanStorage()); });
route('POST', '/api/storage/clean', async (req, res) => {
  const { id } = await readBody(req); const before = (scanStorage().categories.find((c) => c.id === id) || {}).size || 0;
  if (DEMO) { storageCache = null; return send(res, 200, { ok: true, freed: before }); }
  if (id === 'logs') { for (const f of fs.readdirSync(LOGS)) if (f.endsWith('.log')) fs.truncateSync(path.join(LOGS, f), 0); }
  else if (id === 'trash') fs.rmSync(TRASH, { recursive: true, force: true });
  else if (id === 'npm') await sh('npm cache clean --force', { timeout: 5 * 60e3 });
  else if (id === 'pip') fs.rmSync(path.join(HOME, '.cache', 'pip'), { recursive: true, force: true });
  else if (id === 'apt') await sh('apt-get clean', { timeout: 5 * 60e3 });
  else if (id === 'tmp') { const t = path.join(PREFIX, 'tmp'); for (const f of fs.readdirSync(t)) { try { const p = path.join(t, f); if (fs.lstatSync(p).mtimeMs < Date.now() - 864e5) fs.rmSync(p, { recursive: true, force: true }); } catch { /* busy */ } } }
  else return send(res, 400, { error: 'Nothing to clean there' });
  storageCache = null; const after = (scanStorage().categories.find((c) => c.id === id) || {}).size || 0;
  activity(req, 'storage.clean', `${id}: freed ${Math.round((before - after) / 1048576)} MB`);
  send(res, 200, { ok: true, freed: Math.max(0, before - after) });
});

// --- IP blocks (admin) ---
route('GET', '/api/security/blocks', async (req, res) => send(res, 200, { settings: config.security, blocked: config.blocked.map((b) => ({ ...b, active: !b.until || b.until > Date.now() })).reverse(), myIp: normIp(req.socket.remoteAddress) }));
route('POST', '/api/security/blocks', async (req, res) => {
  const { ip, minutes, reason } = await readBody(req); const clean = normIp(String(ip || '').trim());
  if (!/^(\d{1,3}\.){3}\d{1,3}$|^[0-9a-f:]{3,39}$/i.test(clean)) return send(res, 400, { error: 'Enter an IP address like 203.0.113.7' });
  if (clean === normIp(req.socket.remoteAddress)) return send(res, 400, { error: "That's your own address — you'd lock yourself out" });
  if (!blockIp(clean, reason || 'blocked by an admin', Number(minutes) || 0, 'manual')) return send(res, 400, { error: 'That address is on the allow list or local' });
  send(res, 201, { ok: true });
});
route('DELETE', '/api/security/blocks/([0-9a-fA-F.:]+)', async (req, res, [ip]) => { config.blocked = config.blocked.filter((b) => b.ip !== ip); saveConfig(); syncSshBlocklist(); activity(req, 'security.unblock', ip); send(res, 200, { ok: true }); });
route('PUT', '/api/security/settings', async (req, res) => {
  const b = await readBody(req); const s = config.security;
  if (typeof b.autoBlock === 'boolean') s.autoBlock = b.autoBlock;
  if (typeof b.sshBlock === 'boolean') { s.sshBlock = b.sshBlock; syncSshBlocklist(); }
  for (const [k, lo, hi] of [['maxFails', 3, 50], ['windowMin', 1, 1440], ['blockMin', 5, 10080], ['permanentAfter', 2, 20]]) if (Number.isFinite(+b[k])) s[k] = Math.max(lo, Math.min(hi, Math.round(+b[k])));
  if (Array.isArray(b.allow)) s.allow = [...new Set(b.allow.map((x) => normIp(String(x).trim())).filter((x) => /^[0-9a-f.:]{3,39}$/i.test(x)))].slice(0, 50);
  saveConfig(); activity(req, 'security.settings', `auto-block ${s.autoBlock ? 'on' : 'off'}`);
  send(res, 200, s);
});

// --- SSH keys (admin) ---
route('GET', '/api/ssh-keys', async (req, res) => {
  const running = DEMO ? true : (await run('pgrep', ['-f', SSHD_RX])).ok;
  send(res, 200, { keys: readKeys().map(({ line, key, ...k }) => ({ ...k, short: `${key.slice(0, 12)}…${key.slice(-10)}` })), sshd: running, port: 8022, user: DEMO ? 'u0_a123' : os.userInfo().username, host: HOST });
});
route('POST', '/api/ssh-keys', async (req, res) => {
  const { key, label } = await readBody(req); const m = KEY_RX.exec(String(key || '').trim().replace(/\s+/g, ' '));
  if (!m) return send(res, 400, { error: "That doesn't look like a public key. It starts with ssh-ed25519, ssh-rsa or ecdsa-… (paste the .pub file, never the private key)" });
  if (/PRIVATE KEY/.test(key)) return send(res, 400, { error: 'That is a PRIVATE key — never share it. Paste the .pub file instead.' });
  const fp = fingerprint(m[2]);
  if (readKeys().some((k) => k.fp === fp)) return send(res, 409, { error: 'This key is already added' });
  const comment = String(label || m[3] || 'added-from-panel').replace(/[\r\n]/g, ' ').trim().slice(0, 60);
  let lines = []; try { lines = fs.readFileSync(AUTH_KEYS, 'utf8').split('\n').filter(Boolean); } catch { /* new file */ }
  writeKeysFile([...lines, `${m[1]} ${m[2]} ${comment}`]);
  activity(req, 'ssh.key-add', `${comment} ${fp}`);
  send(res, 201, { ok: true, fp });
});
route('DELETE', '/api/ssh-keys', async (req, res) => {
  const fp = qs(req).get('fp'); const keys = readKeys(); const k = keys.find((x) => x.fp === fp);
  if (!k) return send(res, 404, { error: 'Key not found' });
  const lines = fs.readFileSync(AUTH_KEYS, 'utf8').split('\n'); lines.splice(k.line, 1); writeKeysFile(lines.filter(Boolean));
  activity(req, 'ssh.key-remove', `${k.comment} ${k.fp}`);
  send(res, 200, { ok: true, left: keys.length - 1 });
});
route('POST', '/api/ssh/(start|stop)', async (req, res, [a]) => {
  const r = DEMO ? { ok: true } : a === 'start' ? await run(path.join(PREFIX, 'bin', 'sshd'), []) : await run('pkill', ['-f', SSHD_RX]);
  activity(req, `ssh.${a}`, ''); send(res, r.ok || a === 'stop' ? 200 : 500, r.ok || a === 'stop' ? { ok: true } : { error: r.stderr || 'Could not start sshd' });
});

// --- database export / import ---
route('GET', '/api/databases/([A-Za-z0-9_]+)/export', async (req, res, [db]) => {
  if (!DB_NAME_OK(db)) return send(res, 400, { error: 'Bad database name' });
  const fname = `${db}-${stamp()}.sql.gz`;
  res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Disposition': `attachment; filename="${fname}"` });
  if (DEMO) return res.end(require('zlib').gzipSync(`-- demo dump of ${db}\n`));
  const dump = spawn(path.join(PREFIX, 'bin', 'mariadb-dump'), ['--single-transaction', '--routines', '--triggers', db]);
  const gz = spawn('gzip', ['-c']); dump.stdout.pipe(gz.stdin); gz.stdout.pipe(res);
  activity(req, 'db.export', db);
});
route('POST', '/api/databases/([A-Za-z0-9_]+)/import', async (req, res, [db]) => {
  if (!DB_NAME_OK(db)) return send(res, 400, { error: 'Database name: letters, numbers and _' });
  const name = String(qs(req).get('file') || 'upload.sql');
  if (!/\.(sql|sql\.gz)$/i.test(name)) return send(res, 400, { error: 'Upload a .sql or .sql.gz file' });
  const tmp = path.join(DEMO ? DATA : path.join(PREFIX, 'tmp'), `import-${Date.now()}${/\.gz$/i.test(name) ? '.sql.gz' : '.sql'}`);
  try { await streamUpload(req, tmp); } catch (e) { return send(res, 413, { error: e.message }); }
  const j = newJob(`Import into ${db}`);
  importSql(j, db, tmp).then(() => { j.status = 'done'; jlog(j, `✓ Imported into ${db}`); activity(null, 'db.import', `${name} → ${db}`); })
    .catch((e) => { j.status = 'failed'; jlog(j, `✗ ${e.message}`); }).finally(() => fs.rmSync(tmp, { force: true }));
  send(res, 202, { job: j.id });
});

// --- backup restore + upload ---
route('POST', '/api/backups/([\\w.-]+)/restore', async (req, res, [file]) => {
  if (!BACKUP_RX.test(file) || !fs.existsSync(path.join(BACKUPS, file))) return send(res, 404, { error: 'Backup not found' });
  const kind = file.includes('-db-') ? 'db' : 'site'; const name = file.replace(/-(site|db)-.*$/, '');
  const j = newJob(`Restore ${name}`);
  (async () => {
    const src = path.join(BACKUPS, file);
    if (kind === 'site') {
      const dir = path.join(SITES_DIR, name);
      if (fs.existsSync(dir)) { jlog(j, `Moving the current ~/sites/${name} to the recycle bin (you can get it back)…`); if (!DEMO) moveToTrash(dir, req.user.username); }
      jlog(j, `Extracting ${file}…`);
      if (!DEMO) { const r = await run(path.join(PREFIX, 'bin', 'tar'), ['-xzf', src, '-C', SITES_DIR], { timeout: 30 * 60e3 }); if (!r.ok) throw new Error(r.stderr.trim() || 'extract failed'); }
      const site = loadSites().find((s) => s.name === name);
      if (site && site.enabled) { jlog(j, 'Restarting the site…'); await setSiteEnabled(site, true); }
      else if (!site) jlog(j, `Files restored. No website named "${name}" exists — create one with that name to serve them.`);
    } else {
      jlog(j, `Restoring database ${name} from ${file} (existing tables are replaced)…`);
      if (!DEMO) { const r = await sh(`gzip -dc ${shq(src)} | ${shq(path.join(PREFIX, 'bin', 'mariadb'))}`, { onLine: (l) => jlog(j, l), timeout: 60 * 60e3 }); if (!r.ok) throw new Error(`Restore failed: ${r.out.trim().split('\n').slice(-2).join(' ')}`); }
    }
    jlog(j, '✓ Restored'); j.status = 'done';
    activity(null, 'backup.restore', file); notify('ok', `Restored ${name}`, file, { telegram: false });
  })().catch((e) => { j.status = 'failed'; jlog(j, `✗ ${e.message}`); });
  send(res, 202, { job: j.id });
});
route('POST', '/api/backups/upload', async (req, res) => {
  const name = String(qs(req).get('name') || '');
  if (!BACKUP_RX.test(name)) return send(res, 400, { error: 'Backup files are named like mysite-site-20261204-023000.tar.gz or mydb-db-20261204-023000.sql.gz' });
  if (fs.existsSync(path.join(BACKUPS, name))) return send(res, 409, { error: 'A backup with that name already exists' });
  try { const size = await streamUpload(req, path.join(BACKUPS, name), 2 * 1024 * 1024 * 1024); activity(req, 'backup.upload', name); send(res, 201, { ok: true, size }); } catch (e) { send(res, 413, { error: e.message }); }
});

// --- deploy rollback ---
route('POST', '/api/sites/([a-z0-9-]+)/rollback', async (req, res, [name]) => { const { sha } = await readBody(req); const j = await deploySite(name, 'rollback', String(sha || '')); activity(req, 'site.rollback', `${name} → ${String(sha).slice(0, 7)}`); send(res, 202, { job: j.id }); });
route('POST', '/api/sites/([a-z0-9-]+)/resume', async (req, res, [name]) => {
  const sites = loadSites(); const s = sites.find((x) => x.name === name); if (!s || !s.git) return send(res, 404, { error: 'Unknown site' });
  delete s.git.pinned; saveSites(sites); activity(req, 'site.resume', name); send(res, 200, { ok: true });
});

// --- Hermes Agent (admin) ---
const hermesStatus = async () => {
  const svc = (await services()).find((s) => s.name === 'hermes-gateway');
  const env = readEnvFile(HERMES_ENV); const prov = Object.entries(HERMES_PROVIDERS).find(([, k]) => env[k]);
  let version = null; if (hermesInstalled()) version = DEMO ? 'hermes-agent 0.0.0-demo' : ((await sh(`${shq(HERMES_BIN)} --version`, { timeout: 30000 })).out.trim().split('\n')[0] || null);
  return {
    installed: hermesInstalled(), version, arch: DEMO ? 'aarch64' : os.arch(),
    provider: prov ? prov[0] : null, keyHint: prov ? `…${env[prov[1]].slice(-4)}` : '',
    telegram: { hasToken: !!env.TELEGRAM_BOT_TOKEN, allowed: env.TELEGRAM_ALLOWED_USERS || '' },
    gateway: DEMO ? (config.demoGateway ? 'online' : 'stopped') : svc ? svc.status : 'not started',
    providers: Object.keys(HERMES_PROVIDERS),
  };
};
route('GET', '/api/hermes', async (req, res) => send(res, 200, await hermesStatus()));
route('POST', '/api/hermes/install', async (req, res) => {
  const j = newJob('Install Hermes Agent');
  installHermes(j).then(() => { j.status = 'done'; activity(null, 'hermes.install', ''); notify('ok', 'Hermes Agent installed', 'Add an API key in Apps → Hermes Agent.', { telegram: false }); })
    .catch((e) => { j.status = 'failed'; jlog(j, `✗ ${e.message}`); });
  send(res, 202, { job: j.id });
});
route('PUT', '/api/hermes/config', async (req, res) => {
  const b = await readBody(req); const patch = {};
  if (b.provider !== undefined) {
    if (!HERMES_PROVIDERS[b.provider]) return send(res, 400, { error: 'Pick a provider' });
    if (typeof b.apiKey === 'string' && b.apiKey.trim()) {
      if (/\s/.test(b.apiKey.trim()) || b.apiKey.trim().length < 16) return send(res, 400, { error: "That doesn't look like an API key" });
      for (const k of Object.values(HERMES_PROVIDERS)) patch[k] = null; // one active provider key at a time
      patch[HERMES_PROVIDERS[b.provider]] = b.apiKey.trim();
    }
  }
  if (typeof b.telegramToken === 'string' && b.telegramToken.trim()) { if (!/^\d{5,}:[\w-]{30,}$/.test(b.telegramToken.trim())) return send(res, 400, { error: 'Telegram bot token looks like 123456:ABC…' }); patch.TELEGRAM_BOT_TOKEN = b.telegramToken.trim(); }
  if (typeof b.telegramUsers === 'string') {
    const ids = b.telegramUsers.split(/[\s,]+/).filter(Boolean);
    if (ids.some((x) => !/^\d{3,20}$/.test(x))) return send(res, 400, { error: 'Telegram user IDs are numbers, separated by commas' });
    patch.TELEGRAM_ALLOWED_USERS = ids.length ? ids.join(',') : null;
  }
  if (b.removeTelegram) { patch.TELEGRAM_BOT_TOKEN = null; patch.TELEGRAM_ALLOWED_USERS = null; }
  patch.GATEWAY_ALLOW_ALL_USERS = null; patch.TELEGRAM_ALLOW_ALL_USERS = null; // never allow strangers to a bot with terminal access
  writeEnvVars(HERMES_ENV, patch);
  activity(req, 'hermes.config', Object.keys(patch).filter((k) => patch[k] !== null).join(', '));
  send(res, 200, await hermesStatus());
});
route('POST', '/api/hermes/test', async (req, res) => {
  if (!hermesInstalled()) return send(res, 400, { error: 'Install Hermes first' });
  if (DEMO) return send(res, 200, { ok: true, reply: 'OK — Hermes is working (demo).' });
  const r = await sh(`${shq(HERMES_BIN)} -z ${shq('Reply with exactly: OK, Hermes is working.')}`, { timeout: 120000, env: { HERMES_QUIET: '1' } });
  send(res, r.ok ? 200 : 400, r.ok ? { ok: true, reply: r.out.trim().slice(-400) } : { error: r.out.trim().slice(-400) || 'Hermes did not answer' });
});
route('POST', '/api/hermes/gateway/(start|stop)', async (req, res, [a]) => {
  if (!hermesInstalled()) return send(res, 400, { error: 'Install Hermes first' });
  const env = readEnvFile(HERMES_ENV);
  if (a === 'start' && (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_ALLOWED_USERS)) return send(res, 400, { error: 'Add a Telegram bot token and your Telegram user ID first' });
  if (DEMO) { config.demoGateway = a === 'start'; saveConfig(); return send(res, 200, { ok: true }); }
  let r;
  if (a === 'start') { await pm2('delete', 'hermes-gateway'); r = await pm2('start', HERMES_BIN, '--interpreter', 'none', '--name', 'hermes-gateway', '--output', path.join(LOGS, 'hermes-gateway.out.log'), '--error', path.join(LOGS, 'hermes-gateway.err.log'), '--', 'gateway', 'run'); }
  else r = await pm2('stop', 'hermes-gateway');
  pm2save(); activity(req, `hermes.gateway-${a}`, '');
  send(res, r.ok ? 200 : 500, r.ok ? { ok: true } : { error: r.stderr || r.stdout });
});
route('POST', '/api/hermes/uninstall', async (req, res) => {
  if (!DEMO) { await pm2('delete', 'hermes-gateway'); pm2save(); const r = await sh('DEBIAN_FRONTEND=noninteractive apt-get remove -y -q hermes-agent', { timeout: 10 * 60e3 }); if (!r.ok) return send(res, 500, { error: r.out.slice(-300) }); }
  else { config.demoHermes = false; config.demoGateway = false; saveConfig(); }
  activity(req, 'hermes.uninstall', 'settings in ~/.hermes kept'); send(res, 200, { ok: true });
});

// ---------- AI Chat (Hermes, streamed) ----------
// Each panel chat maps to one Hermes session. We keep our own copy of the transcript so the page
// can show history instantly; Hermes keeps its own memory/tools context via --resume <session>.
const AI_FILE = path.join(DATA, 'ai-chats.json');
let aiChats = readJSON(AI_FILE, []);
const saveAi = () => writeJSON(AI_FILE, aiChats);
const aiRuns = new Map(); // chatId -> child process
const AI_CONTEXT = `(Context for you, not from the user: you are running on an Android phone inside Termux, managed by "Aru Phone Panel". Websites live in ~/sites/<name>, panel data in ~/panel-data, backups in ~/backups. Services run under pm2 (nginx, php-fpm, mariadb, panel…). Prefer short, practical answers. Ask before deleting anything.)\n\n`;
const aiPublic = (c) => ({ id: c.id, title: c.title, created: c.created, updated: c.updated, count: c.messages.length, running: aiRuns.has(c.id), model: c.model || null });
function demoStream(prompt, emit, done) {
  const sid = `demo_${Date.now()}`;
  const reply = /disk|storage|space/i.test(prompt)
    ? 'Here is how storage looks on this phone:\n\n| Where | Used |\n|---|---|\n| `~/sites` | 41 MB |\n| `~/.npm` | **1.2 GB** |\n| `~/backups` | 18 MB |\n\nThe npm cache is the biggest thing. You can clear it safely with:\n\n```bash\nnpm cache clean --force\n```\n\nOr use **Storage → npm cache → Clear** in the panel.'
    : `Sure! I checked the phone for you.\n\n- **nginx**, **php-fpm** and **mariadb** are running\n- 3 websites are configured, 2 are online\n- Memory use is about **58%**\n\nAnything you want me to change?`;
  const evs = [{ type: 'system', subtype: 'init', model: 'openrouter/demo-model', session_id: sid }, { type: 'tool_use', name: 'terminal', input: { command: /disk|storage|space/i.test(prompt) ? 'du -sh ~/sites ~/.npm ~/backups' : 'pm2 jlist | head' } }, { type: 'tool_result', name: 'terminal', output: /disk|storage|space/i.test(prompt) ? '41M\t/home/sites\n1.2G\t/home/.npm\n18M\t/home/backups' : 'nginx online\nphp-fpm online\nmariadb online' }];
  const words = reply.split(/(?<=\s)/); let i = 0;
  const tick = () => {
    if (evs.length) { emit(evs.shift()); return setTimeout(tick, 350); }
    if (i < words.length) { emit({ type: 'text', text: words.slice(i, i + 3).join('') }); i += 3; return setTimeout(tick, 45); }
    emit({ type: 'result', session_id: sid, exit_code: 0, text: reply, duration_ms: 2100, tokens: { input: 820, output: 140 } }); done(0);
  };
  setTimeout(tick, 300);
  return { kill: () => done(130) };
}
route('GET', '/api/ai/status', async (req, res) => { const h = await hermesStatus(); send(res, 200, { installed: h.installed, provider: h.provider, version: h.version, ready: h.installed && !!h.provider }); });
route('GET', '/api/ai/chats', async (req, res) => send(res, 200, aiChats.map(aiPublic).sort((a, b) => b.updated - a.updated)));
route('GET', '/api/ai/chats/([a-f0-9]+)', async (req, res, [id]) => { const c = aiChats.find((x) => x.id === id); if (!c) return send(res, 404, { error: 'Chat not found' }); send(res, 200, { ...aiPublic(c), messages: c.messages }); });
route('PUT', '/api/ai/chats/([a-f0-9]+)', async (req, res, [id]) => { const c = aiChats.find((x) => x.id === id); if (!c) return send(res, 404, { error: 'Chat not found' }); const { title } = await readBody(req); if (title) c.title = String(title).slice(0, 80); saveAi(); send(res, 200, aiPublic(c)); });
route('DELETE', '/api/ai/chats/([a-f0-9]+)', async (req, res, [id]) => {
  const c = aiChats.find((x) => x.id === id); if (!c) return send(res, 404, { error: 'Chat not found' });
  const p = aiRuns.get(id); if (p) p.kill('SIGINT');
  aiChats = aiChats.filter((x) => x.id !== id); saveAi();
  if (c.sessionId && !DEMO && hermesInstalled()) sh(`${shq(HERMES_BIN)} sessions delete ${shq(c.sessionId)} --yes`, { timeout: 30000 }).catch(() => {});
  activity(req, 'ai.delete', c.title); send(res, 200, { ok: true });
});
route('POST', '/api/ai/chats/([a-f0-9]+)/stop', async (req, res, [id]) => { const p = aiRuns.get(id); if (p) p.kill('SIGINT'); send(res, 200, { ok: !!p }); });
route('POST', '/api/ai/chat', async (req, res) => {
  const { chatId, message, yolo } = await readBody(req, 200000);
  const text = String(message || '').trim();
  if (!text) return send(res, 400, { error: 'Type a message' });
  if (!hermesInstalled()) return send(res, 400, { error: 'Install Hermes Agent first (Apps → Hermes Agent)' });
  if (!DEMO && !Object.values(HERMES_PROVIDERS).some((k) => readEnvFile(HERMES_ENV)[k])) return send(res, 400, { error: 'Add an AI provider API key first (Apps → Hermes Agent)' });
  let chat = chatId && aiChats.find((x) => x.id === chatId);
  if (chatId && !chat) return send(res, 404, { error: 'Chat not found' });
  if (chat && aiRuns.has(chat.id)) return send(res, 409, { error: 'Hermes is still answering in this chat' });
  if (!chat) { chat = { id: crypto.randomBytes(6).toString('hex'), title: text.replace(/\s+/g, ' ').slice(0, 60), created: Date.now(), updated: Date.now(), messages: [] }; aiChats.push(chat); }
  const first = !chat.sessionId;
  chat.messages.push({ role: 'user', text, at: Date.now() });
  const reply = { role: 'assistant', text: '', tools: [], at: Date.now(), status: 'running' };
  chat.messages.push(reply); chat.updated = Date.now(); saveAi();

  res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  const out = (o) => { try { res.write(`${JSON.stringify(o)}\n`); } catch { /* browser left — keep going, history is saved */ } };
  out({ type: 'chat', chat: aiPublic(chat) });
  let stderr = ''; let gotResult = false;
  const handle = (ev) => {
    if (!ev || typeof ev !== 'object') return;
    if (ev.type === 'system' && ev.session_id) { chat.sessionId = ev.session_id; if (ev.model) chat.model = ev.model; }
    else if (ev.type === 'text') reply.text += String(ev.text ?? ev.delta ?? ev.content ?? '');
    else if (ev.type === 'tool_use') reply.tools.push({ name: String(ev.name || ev.tool || 'tool'), input: ev.input ?? ev.args ?? ev.arguments ?? null, output: null });
    else if (ev.type === 'tool_result') { const t = [...reply.tools].reverse().find((x) => x.output === null) || reply.tools[reply.tools.length - 1]; const o = ev.output ?? ev.content ?? ev.result ?? ''; if (t) t.output = (typeof o === 'string' ? o : JSON.stringify(o)).slice(0, 4000); }
    else if (ev.type === 'result') { gotResult = true; if (ev.session_id) chat.sessionId = ev.session_id; if (!reply.text && ev.text) reply.text = String(ev.text); if (ev.error) reply.error = String(ev.error).slice(0, 500); reply.tokens = ev.tokens || null; reply.ms = ev.duration_ms || null; }
    out(ev);
  };
  const finish = (code) => {
    aiRuns.delete(chat.id);
    if (!gotResult && code !== 0) reply.error = code === 130 ? 'Stopped' : (stderr.trim().split('\n').slice(-3).join(' ').slice(0, 500) || `Hermes exited with code ${code}`);
    reply.status = reply.error ? (code === 130 ? 'stopped' : 'error') : 'done';
    chat.updated = Date.now(); saveAi();
    out({ type: 'done', status: reply.status, error: reply.error || null, chat: aiPublic(chat) });
    try { res.end(); } catch { /* closed */ }
  };
  if (DEMO) { const p = demoStream(text, handle, finish); aiRuns.set(chat.id, { kill: p.kill }); return; }
  const args = ['chat', '-q', first ? AI_CONTEXT + text : text, '--format', 'stream-json'];
  if (chat.sessionId) args.push('--resume', chat.sessionId);
  if (yolo === true) args.push('--yolo');
  const p = spawn(HERMES_BIN, args, { cwd: HOME, env: { ...process.env, HERMES_QUIET: '1' } });
  aiRuns.set(chat.id, p);
  let buf = '';
  p.stdout.on('data', (d) => { buf += d; const lines = buf.split('\n'); buf = lines.pop(); for (const l of lines) { if (!l.trim()) continue; try { handle(JSON.parse(l)); } catch { reply.text += `${l}\n`; out({ type: 'text', text: `${l}\n` }); } } });
  p.stderr.on('data', (d) => { stderr = (stderr + d).slice(-4000); });
  const killer = setTimeout(() => p.kill('SIGINT'), 15 * 60e3);
  p.on('close', (code) => { clearTimeout(killer); if (buf.trim()) { try { handle(JSON.parse(buf)); } catch { /* partial */ } } finish(code ?? 1); });
  p.on('error', (e) => { stderr += e.message; });
  if (first) activity(req, 'ai.chat', chat.title);
});

// ---------- server ----------
const TTYD_PORT = 7681;
const sameOrigin = (req) => { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch { return false; } };
function proxyTerminal(req, res) {
  if (!can(sessionUser(req), 'admin')) return send(res, 401, 'Sign in to the panel as an admin first');
  const p = http.request({ host: '127.0.0.1', port: TTYD_PORT, method: req.method, path: req.url, headers: { ...req.headers, host: `127.0.0.1:${TTYD_PORT}` } }, (r) => {
    const h = { ...r.headers, 'x-frame-options': 'SAMEORIGIN' };
    res.writeHead(r.statusCode, h); r.pipe(res);
  });
  p.on('error', () => send(res, 502, 'Terminal is not running. Start it from the Terminal page.'));
  req.pipe(p);
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const blk = isBlocked(req.socket.remoteAddress);
  if (blk) { res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(`<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:system-ui;display:grid;place-items:center;min-height:90vh;background:#121211;color:#edebe5"><div style="text-align:center;max-width:420px;padding:20px"><h1 style="margin:0 0 8px">Access blocked</h1><p style="color:#9a968c">Too many failed sign-ins came from this address (${escHtml(req.socket.remoteAddress)}). ${blk.until ? `Try again after ${new Date(blk.until).toLocaleTimeString()}.` : 'Ask the owner to unblock it.'}</p><p style="color:#6d6a62;font-size:13px">Owner: run <code>panel unblock all</code> in Termux.</p></div>`); }
  if (url.pathname === '/terminal' || url.pathname.startsWith('/terminal/')) return proxyTerminal(req, res);
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  if (!url.pathname.startsWith('/api/')) return serveStatic(req, res);
  for (const r of routes) {
    const m = r.method === req.method && r.rx.exec(url.pathname);
    if (!m) continue;
    if (!r.open) {
      req.user = sessionUser(req);
      if (!req.user) return send(res, 401, { error: 'Login required' });
      const need = requiredRole(req.method, url.pathname);
      if (!can(req.user, need)) return send(res, 403, { error: `Your role (${req.user.role}) can't do this. Ask an admin.` });
    }
    if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'phone-panel') return send(res, 403, { error: 'Bad request' });
    try { return await r.handler(req, res, m.slice(1)); }
    catch (e) { console.error(e); return send(res, 500, { error: e.message }); }
  }
  send(res, 404, { error: 'Not found' });
});
// WebSocket for the terminal: only for signed-in sessions from this panel's own pages
server.on('upgrade', (req, socket, head) => {
  if (!req.url.startsWith('/terminal/') || isBlocked(req.socket.remoteAddress) || !can(sessionUser(req), 'admin') || !sameOrigin(req)) { socket.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; }
  const up = require('net').connect(TTYD_PORT, '127.0.0.1', () => {
    const lines = [`${req.method} ${req.url} HTTP/1.1`];
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      const k = req.rawHeaders[i]; const v = k.toLowerCase() === 'host' ? `127.0.0.1:${TTYD_PORT}` : k.toLowerCase() === 'origin' ? `http://127.0.0.1:${TTYD_PORT}` : req.rawHeaders[i + 1];
      lines.push(`${k}: ${v}`);
    }
    up.write(`${lines.join('\r\n')}\r\n\r\n`); if (head && head.length) up.write(head);
    up.pipe(socket); socket.pipe(up);
  });
  up.on('error', () => socket.destroy()); socket.on('error', () => up.destroy());
});
server.listen(PORT, BIND_HOST, () => console.log(`Aru Phone Panel ${VERSION} on http://${HOST}:${PORT}${DEMO ? ' (demo data)' : ''}`));
