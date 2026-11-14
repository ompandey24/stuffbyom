// Admin panel server. No packages needed, only Node.
// Run it with Open-Admin.bat (or: node admin/server.js) and open http://localhost:4100
// It edits data/site.json, saves uploaded photos/videos to public/uploads, and can publish the final website.

const http = require('http');
const fs = require('fs');
const path = require('path');
const net = require('net');
const { spawn, exec } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data', 'site.json');
const BACKUPS = path.join(ROOT, 'data', 'backups');
const PUBLIC = path.join(ROOT, 'public');
const UPLOADS = path.join(PUBLIC, 'uploads');
const OUT = path.join(ROOT, 'out');
const PORT = Number(process.env.ADMIN_PORT) || 4100;
const DEV_PORT = Number(process.env.DEV_PORT) || 3900;
const DELIVERY = process.env.DELIVERY_DIR || path.join(ROOT, '..', 'Portfolio-Delivery', 'website');
const KEEP_IN_DELIVERY = ['serve.js', 'device-preview.html'];
const MAX_UPLOAD = 1024 * 1024 * 1024; // 1 GB
const ALLOWED = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif', '.mp4', '.webm', '.mov', '.m4v'];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif',
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.ttf': 'font/ttf', '.otf': 'font/otf',
};

fs.mkdirSync(UPLOADS, { recursive: true });
fs.mkdirSync(BACKUPS, { recursive: true });

const auth = require('./auth');
const crypto = require('crypto');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- login sessions ----------
const SESSION_MS = 8 * 60 * 60 * 1000; // logged out after 8 hours without use
const SESS_FILE = path.join(__dirname, 'sessions.json');
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
// logins are remembered across restarts, so a restart never throws you back to the login screen
const sessions = new Map(); // sha256(token) -> expiry
try { for (const [k, e] of Object.entries(JSON.parse(fs.readFileSync(SESS_FILE, 'utf8')))) if (e > Date.now()) sessions.set(k, e); } catch {}
let lastPersist = 0;
const persist = () => { lastPersist = Date.now(); try { fs.writeFileSync(SESS_FILE, JSON.stringify(Object.fromEntries(sessions))); } catch {} };
const cookieOf = (req) => { const m = /(?:^|;\s*)adm=([\w-]+)/.exec(req.headers.cookie || ''); return m ? m[1] : ''; };
function isAuthed(req) {
  const t = cookieOf(req); const k = t && sha(t); const e = k && sessions.get(k);
  if (!e) return false;
  if (e < Date.now()) { sessions.delete(k); persist(); return false; }
  sessions.set(k, Date.now() + SESSION_MS);
  if (Date.now() - lastPersist > 60000) persist();
  return true;
}
let fails = 0, lockUntil = 0;
const lockLeft = () => Math.max(0, Math.ceil((lockUntil - Date.now()) / 60000));
const wrong = () => { fails++; if (fails % 5 === 0) lockUntil = Date.now() + 15 * 60 * 1000 * 2 ** Math.min(fails / 5 - 1, 4); };
let pendingTotp = null;

const send = (res, code, body, type = 'application/json', extra = {}) => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...extra });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const readBody = (req, limit = 8 * 1024 * 1024) =>
  new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > limit) { reject(new Error('Too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

const stamp = () => new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
let lastBackup = 0;
function backup(force) {
  if (!fs.existsSync(DATA)) return;
  if (!force && Date.now() - lastBackup < 2 * 60 * 1000) return;
  lastBackup = Date.now();
  fs.copyFileSync(DATA, path.join(BACKUPS, `site-${stamp()}.json`));
  const files = fs.readdirSync(BACKUPS).filter((f) => /^site-.*\.json$/.test(f)).sort();
  while (files.length > 40) fs.unlinkSync(path.join(BACKUPS, files.shift()));
}

function validate(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return 'Not an object';
  const cur = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  for (const k of Object.keys(cur)) if (!(k in obj)) return `Missing section "${k}"`;
  if (!Array.isArray(obj.reels) || !Array.isArray(obj.longs)) return 'Videos must be lists';
  if (!Array.isArray(obj.hero?.phones) || obj.hero.phones.length < 3) return 'The hero needs 3 phone images';
  return null;
}

const used = (name) => fs.readFileSync(DATA, 'utf8').includes('/uploads/' + name);

// ---------- publish (build the final website) ----------
const job = { running: false, ok: null, log: '', startedAt: 0, finishedAt: 0, step: '' };
function publish() {
  if (job.running) return;
  Object.assign(job, { running: true, ok: null, log: '', startedAt: Date.now(), finishedAt: 0, step: 'Building the website...' });
  try { fs.rmSync(OUT, { recursive: true, force: true }); } catch {}
  const child = spawn('npx next build', { cwd: ROOT, shell: true, env: { ...process.env, EXPORT: '1', NEXT_TELEMETRY_DISABLED: '1' } });
  const add = (d) => { job.log = (job.log + d.toString()).slice(-6000); };
  child.stdout.on('data', add);
  child.stderr.on('data', add);
  child.on('close', (code) => {
    if (code !== 0 || !fs.existsSync(path.join(OUT, 'index.html'))) {
      Object.assign(job, { running: false, ok: false, finishedAt: Date.now(), step: 'Build failed. Nothing was changed in the delivery folder.' });
      return;
    }
    try {
      job.step = 'Copying to the delivery folder...';
      fs.mkdirSync(DELIVERY, { recursive: true });
      for (const f of fs.readdirSync(DELIVERY)) if (!KEEP_IN_DELIVERY.includes(f)) fs.rmSync(path.join(DELIVERY, f), { recursive: true, force: true });
      fs.cpSync(OUT, DELIVERY, { recursive: true });
      Object.assign(job, { running: false, ok: true, finishedAt: Date.now(), step: 'Published' });
    } catch (e) {
      Object.assign(job, { running: false, ok: false, finishedAt: Date.now(), step: 'Copy failed: ' + e.message });
    }
  });
}

// ---------- live preview (the normal dev server) ----------
let devChild = null;
const portOpen = (port) => new Promise((resolve) => {
  const s = net.connect({ port, host: '127.0.0.1' }, () => { s.destroy(); resolve(true); });
  s.on('error', () => resolve(false));
  s.setTimeout(800, () => { s.destroy(); resolve(false); });
});
let devStarted = 0;
async function ensureDev() {
  if (await portOpen(DEV_PORT)) return;
  if (Date.now() - devStarted < 90000) return; // still starting up
  devStarted = Date.now();
  console.log(`  Starting the live website on port ${DEV_PORT}...`);
  devChild = spawn(`npm run dev -- -p ${DEV_PORT}`, { cwd: ROOT, shell: true, stdio: 'ignore', windowsHide: true });
}
function stopDev() {
  if (devChild && devChild.pid) { try { exec(`taskkill /pid ${devChild.pid} /t /f`, () => {}); } catch {} }
}

// ---------- request handling ----------
const okHost = (h) => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(h || '');
const okOrigin = (o) => !o || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);

function serveFile(res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found', 'text/plain');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}
const inside = (base, target) => { const r = path.relative(base, target); return r && !r.startsWith('..') && !path.isAbsolute(r); };

const server = http.createServer(async (req, res) => {
  try {
    if (!okHost(req.headers.host)) return send(res, 403, { error: 'Forbidden' });
    const url = new URL(req.url, 'http://localhost');
    const p = decodeURIComponent(url.pathname);
    const mutating = req.method !== 'GET' && req.method !== 'HEAD';
    if (mutating && (!okOrigin(req.headers.origin) || req.headers['x-admin'] !== '1')) return send(res, 403, { error: 'Forbidden' });

    if (p === '/' || p === '/index.html') return serveFile(res, path.join(__dirname, 'index.html'));
    if (p === '/zt-nature.ttf') return serveFile(res, path.join(ROOT, 'src', 'app', 'fonts', 'zt-nature-medium.ttf'));

    // ----- login (everything under /api needs it, except these two) -----
    const A = auth.load();
    if (p === '/api/auth-status' && req.method === 'GET') return send(res, 200, { authed: isAuthed(req), totp: !!(A && A.totp), lockedMin: lockLeft() });
    if (p === '/api/login' && req.method === 'POST') {
      if (lockLeft() > 0) return send(res, 429, { error: `Too many wrong tries. This is locked for ${lockLeft()} more minute(s).`, lockedMin: lockLeft() });
      let b = {}; try { b = JSON.parse(await readBody(req, 4096)); } catch {}
      let ok = !!A && auth.check(b.password, A);
      if (ok && A.totp) ok = auth.totpOk(A.totp, b.code);
      if (!ok) { wrong(); await sleep(800); return send(res, 401, { error: A && A.totp ? 'Wrong password or code.' : 'Wrong password.', lockedMin: lockLeft() }); }
      fails = 0;
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(sha(token), Date.now() + SESSION_MS); persist();
      return send(res, 200, { ok: true }, 'application/json', { 'Set-Cookie': `adm=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}` });
    }
    if (p.startsWith('/api/') && !isAuthed(req)) return send(res, 401, { error: 'Please log in', auth: true });
    if (p === '/api/logout' && req.method === 'POST') { sessions.delete(sha(cookieOf(req))); persist(); return send(res, 200, { ok: true }, 'application/json', { 'Set-Cookie': 'adm=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' }); }

    if (p === '/api/change-password' && req.method === 'POST') {
      if (lockLeft() > 0) return send(res, 429, { error: `Locked for ${lockLeft()} more minute(s).` });
      const b = JSON.parse(await readBody(req, 4096));
      if (!auth.check(b.current, A) || (A.totp && !auth.totpOk(A.totp, b.code))) { wrong(); await sleep(800); return send(res, 401, { error: A.totp ? 'Current password or code is wrong.' : 'Current password is wrong.' }); }
      if (!auth.strongEnough(b.next)) return send(res, 400, { error: 'The new password must have at least 10 characters.' });
      if (b.next === b.current) return send(res, 400, { error: 'The new password is the same as the old one.' });
      auth.save(auth.withPassword(b.next, A));
      const keep = sha(cookieOf(req)); for (const t of [...sessions.keys()]) if (t !== keep) sessions.delete(t); persist(); // everyone else is logged out
      fails = 0; return send(res, 200, { ok: true });
    }
    if (p === '/api/2fa/setup' && req.method === 'POST') {
      const b = JSON.parse(await readBody(req, 4096));
      if (!auth.check(b.password, A)) { wrong(); await sleep(800); return send(res, 401, { error: 'Password is wrong.' }); }
      pendingTotp = auth.newSecret();
      return send(res, 200, { secret: pendingTotp, uri: auth.otpUri(pendingTotp) });
    }
    if (p === '/api/2fa/enable' && req.method === 'POST') {
      const b = JSON.parse(await readBody(req, 4096));
      if (!pendingTotp || !auth.totpOk(pendingTotp, b.code)) { await sleep(500); return send(res, 400, { error: 'That code is not right. Check the code in your app and try again.' }); }
      auth.save({ ...A, totp: pendingTotp }); pendingTotp = null;
      return send(res, 200, { ok: true });
    }
    if (p === '/api/2fa/disable' && req.method === 'POST') {
      const b = JSON.parse(await readBody(req, 4096));
      if (!auth.check(b.password, A) || !A.totp || !auth.totpOk(A.totp, b.code)) { wrong(); await sleep(800); return send(res, 401, { error: 'Password or code is wrong.' }); }
      const n = { ...A }; delete n.totp; auth.save(n);
      return send(res, 200, { ok: true });
    }

    if (p === '/api/site' && req.method === 'GET') return send(res, 200, fs.readFileSync(DATA, 'utf8'));
    if (p === '/api/site' && req.method === 'PUT') {
      let obj;
      try { obj = JSON.parse(await readBody(req)); } catch { return send(res, 400, { error: 'That is not valid data' }); }
      const bad = validate(obj);
      if (bad) return send(res, 400, { error: bad });
      backup(false);
      const tmp = DATA + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(obj, null, 2));
      fs.renameSync(tmp, DATA);
      return send(res, 200, { ok: true, at: Date.now() });
    }

    if (p === '/api/backups' && req.method === 'GET') {
      const list = fs.readdirSync(BACKUPS).filter((f) => /^site-.*\.json$/.test(f)).sort().reverse().map((f) => ({ name: f, size: fs.statSync(path.join(BACKUPS, f)).size }));
      return send(res, 200, list);
    }
    if (p === '/api/restore' && req.method === 'POST') {
      const { name } = JSON.parse(await readBody(req));
      if (!/^site-[\w-]+\.json$/.test(name)) return send(res, 400, { error: 'Bad name' });
      const file = path.join(BACKUPS, name);
      if (!fs.existsSync(file)) return send(res, 404, { error: 'Not found' });
      backup(true);
      fs.copyFileSync(file, DATA);
      return send(res, 200, { ok: true });
    }

    if (p === '/api/upload' && req.method === 'POST') {
      const raw = url.searchParams.get('name') || 'file';
      const ext = path.extname(raw).toLowerCase();
      if (!ALLOWED.includes(ext)) return send(res, 400, { error: 'This file type is not allowed. Use JPG, PNG, WEBP, GIF, SVG, MP4, WEBM or MOV.' });
      const base = path.basename(raw, path.extname(raw)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'file';
      const name = `${base}-${Date.now().toString(36)}${ext}`;
      const dest = path.join(UPLOADS, name);
      let n = 0, failed = false;
      const out = fs.createWriteStream(dest);
      req.on('data', (c) => { n += c.length; if (n > MAX_UPLOAD && !failed) { failed = true; req.destroy(); out.destroy(); fs.rm(dest, () => {}); send(res, 413, { error: 'File is too big (limit 1 GB)' }); } });
      req.pipe(out);
      out.on('finish', () => { if (!failed) send(res, 200, { url: '/uploads/' + name, name, size: n }); });
      out.on('error', () => { if (!failed) send(res, 500, { error: 'Could not save the file' }); });
      return;
    }

    if (p === '/api/media' && req.method === 'GET') {
      const list = fs.readdirSync(UPLOADS).filter((f) => ALLOWED.includes(path.extname(f).toLowerCase())).map((f) => {
        const st = fs.statSync(path.join(UPLOADS, f));
        return { name: f, url: '/uploads/' + f, size: st.size, used: used(f), time: st.mtimeMs };
      }).sort((a, b) => b.time - a.time);
      return send(res, 200, list);
    }
    if (p === '/api/media/delete' && req.method === 'POST') {
      const { name } = JSON.parse(await readBody(req));
      if (!name || name !== path.basename(name)) return send(res, 400, { error: 'Bad name' });
      if (used(name)) return send(res, 409, { error: 'This file is still used on the website. Remove it there first.' });
      const file = path.join(UPLOADS, name);
      if (inside(UPLOADS, file)) fs.rmSync(file, { force: true });
      return send(res, 200, { ok: true });
    }

    if (p === '/api/info' && req.method === 'GET') {
      let unpublished = true;
      try { unpublished = fs.statSync(DATA).mtimeMs > fs.statSync(path.join(DELIVERY, 'index.html')).mtimeMs + 500; } catch {}
      return send(res, 200, { devUp: await portOpen(DEV_PORT), devPort: DEV_PORT, delivery: path.resolve(DELIVERY), root: ROOT, unpublished, building: job.running });
    }
    if (p === '/api/publish' && req.method === 'POST') { publish(); return send(res, 200, { started: true }); }
    if (p === '/api/publish/status' && req.method === 'GET') return send(res, 200, job);
    if (p === '/api/open-folder' && req.method === 'POST') { exec(`explorer "${path.resolve(DELIVERY)}"`); return send(res, 200, { ok: true }); }

    // files from /public (uploads, emoji ...) so the admin can show previews
    if (req.method === 'GET') {
      const file = path.join(PUBLIC, p);
      if (inside(PUBLIC, file)) return serveFile(res, file);
    }
    send(res, 404, 'Not found', 'text/plain');
  } catch (e) {
    send(res, 500, { error: e.message });
  }
});

if (!auth.load()) {
  console.log('');
  console.log('  The admin password has not been set on this PC yet.');
  console.log('  Run Reset-Admin-Password.bat first, then start the admin again.');
  console.log('');
  process.exit(4);
}
server.listen(PORT, '127.0.0.1', async () => {
  console.log('');
  console.log('  Admin panel ........ http://localhost:' + PORT);
  console.log('  Live website ....... http://localhost:' + DEV_PORT + '   (changes show here at once)');
  console.log('  Final website ...... http://localhost:' + (Number(process.env.STATIC_PORT) || 4000) + '   (updates by itself a little after you stop editing)');
  console.log('');
  console.log('  Keep this window open while you work. Close it to stop everything.');
  console.log('');
  await ensureDev();
});
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { console.log(`
  The admin is already running (port ${PORT}). Open http://localhost:${PORT}
`); process.exit(3); }
  console.log(e.message);
  process.exit(1);
});

// ---------- the final website, served from the delivery folder ----------
const STATIC_PORT = Number(process.env.STATIC_PORT) || 4000;
const finalSite = http.createServer((req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const root = path.resolve(DELIVERY);
    const file = path.resolve(root, '.' + p);
    if (file !== root && !inside(root, file)) return send(res, 403, 'Forbidden', 'text/plain');
    const tryFiles = [file, path.join(file, 'index.html'), file + '.html', path.join(root, '404.html')];
    for (const f of tryFiles) {
      if (fs.existsSync(f) && fs.statSync(f).isFile()) {
        res.writeHead(f.endsWith('404.html') && f !== file ? 404 : 200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        return fs.createReadStream(f).pipe(res);
      }
    }
    send(res, 404, 'Not found', 'text/plain');
  } catch { send(res, 500, 'Error', 'text/plain'); }
});
finalSite.on('error', () => console.log(`  (Port ${STATIC_PORT} is busy, the final website is served by something else, that is fine.)`));
finalSite.listen(STATIC_PORT, '127.0.0.1');
setInterval(() => { ensureDev().catch(() => {}); }, 10000);
process.on('SIGINT', () => { stopDev(); process.exit(0); });
process.on('exit', stopDev);
