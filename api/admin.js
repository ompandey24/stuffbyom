// Online admin (runs on Vercel). Same screen as the PC admin, but your content lives in your PRIVATE GitHub repository:
//   - saving = a commit to data/site.json, then Vercel rebuilds the website by itself (about 1 minute)
//   - pictures you upload are committed to public/uploads
//   - the password lock is stored in data/auth.json (only a scrambled hash, never the password)
// Needs these settings in Vercel (see HOSTING-GUIDE.txt): GITHUB_TOKEN, GITHUB_REPO, SESSION_SECRET

const crypto = require('crypto');
const auth = require('../admin/auth.js');

const TOKEN = process.env.GITHUB_TOKEN || '';
const REPO = process.env.GITHUB_REPO || '';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const SECRET = process.env.SESSION_SECRET || '';
const API = process.env.GITHUB_API_BASE || 'https://api.github.com';
const SESSION_MS = 12 * 60 * 60 * 1000;
const IMG_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif'];
const MAX_UPLOAD = 4 * 1024 * 1024; // Vercel functions accept about 4.5 MB per request

// ---------- GitHub ----------
async function gh(method, path, body) {
  const r = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'website-admin', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text(); let j = null; try { j = JSON.parse(text); } catch {}
  if (!r.ok) { const e = new Error((j && j.message) || text || String(r.status)); e.status = r.status; throw e; }
  return j;
}
const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
async function getFile(p, ref) {
  const j = await gh('GET', `/repos/${REPO}/contents/${enc(p)}?ref=${encodeURIComponent(ref || BRANCH)}`);
  let buf;
  if (j.content) buf = Buffer.from(j.content, 'base64');
  else buf = Buffer.from((await gh('GET', `/repos/${REPO}/git/blobs/${j.sha}`)).content, 'base64'); // bigger than 1 MB
  return { sha: j.sha, buf };
}
const getFileOpt = async (p, ref) => { try { return await getFile(p, ref); } catch (e) { if (e.status === 404) return null; throw e; } };
const putFile = (p, buf, message, sha) => gh('PUT', `/repos/${REPO}/contents/${enc(p)}`, { message, content: buf.toString('base64'), branch: BRANCH, ...(sha ? { sha } : {}) });

// ---------- password data (data/auth.json in the repo) ----------
let authCache = { at: 0, v: null };
async function getAuth(fresh) {
  if (!fresh && Date.now() - authCache.at < 15000) return authCache.v;
  const f = await getFileOpt('data/auth.json');
  authCache = { at: Date.now(), v: f ? JSON.parse(f.buf.toString('utf8')) : null };
  return authCache.v;
}
async function saveAuth(a) {
  const f = await getFileOpt('data/auth.json');
  await putFile('data/auth.json', Buffer.from(JSON.stringify(a, null, 2)), 'Update admin lock [skip ci]', f && f.sha);
  authCache = { at: Date.now(), v: a };
}

// ---------- login cookie (signed, nothing stored on the server) ----------
const mac = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const makeSession = (a) => { const p = Buffer.from(JSON.stringify({ e: Date.now() + SESSION_MS, v: (a && a.changedAt) || 0 })).toString('base64url'); return p + '.' + mac(p); };
function sessionOk(req, a) {
  const m = /(?:^|;\s*)adm=([\w.-]+)/.exec(req.headers.cookie || ''); if (!m || !a) return false;
  const [p, s] = m[1].split('.'); if (!p || !s || !same(s, mac(p))) return false;
  let d; try { d = JSON.parse(Buffer.from(p, 'base64url').toString()); } catch { return false; }
  return d.e > Date.now() && d.v === (a.changedAt || 0); // changing the password logs everybody else out
}
const seal = (o) => { const p = Buffer.from(JSON.stringify({ ...o, e: Date.now() + 15 * 60 * 1000 })).toString('base64url'); return p + '.' + mac(p); };
const unseal = (t) => { const [p, s] = String(t || '').split('.'); if (!p || !s || !same(s, mac(p))) return null; try { const d = JSON.parse(Buffer.from(p, 'base64url').toString()); return d.e > Date.now() ? d : null; } catch { return null; } };
const cookieHeader = (req, val, maxAge) => `adm=${val}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${(req.headers['x-forwarded-proto'] || '').includes('https') ? '; Secure' : ''}`;

// best-effort brake against guessing (the password is long and random, so guessing is hopeless anyway)
let fails = 0, lockUntil = 0;
const lockLeft = () => Math.max(0, Math.ceil((lockUntil - Date.now()) / 60000));
const wrong = () => { fails++; if (fails % 5 === 0) lockUntil = Date.now() + 15 * 60 * 1000 * 2 ** Math.min(fails / 5 - 1, 4); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const send = (res, code, body, extra = {}) => {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Referrer-Policy', 'no-referrer');
  for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
};
const jsonBody = (req) => { const b = req.body; if (b && typeof b === 'object' && !Buffer.isBuffer(b)) return b; try { return JSON.parse(Buffer.isBuffer(b) ? b.toString('utf8') : b || '{}'); } catch { return {}; } };

function validateSite(next, cur) {
  if (!next || typeof next !== 'object' || Array.isArray(next)) return 'Not an object';
  for (const k of Object.keys(cur)) if (!(k in next)) return `Missing section "${k}"`;
  if (!Array.isArray(next.reels) || !Array.isArray(next.longs)) return 'Videos must be lists';
  if (!Array.isArray(next.hero && next.hero.phones) || next.hero.phones.length < 3) return 'The hero needs 3 phone images';
  return null;
}

module.exports = async (req, res) => {
  try {
    const p = '/api/' + String((req.query && req.query.path) || '').replace(/^\/+/, '');
    const mutating = req.method !== 'GET' && req.method !== 'HEAD';
    if (!TOKEN || !REPO || !SECRET) return send(res, 500, { error: 'The online admin is not set up yet. In Vercel add GITHUB_TOKEN, GITHUB_REPO and SESSION_SECRET (see HOSTING-GUIDE.txt).' });
    if (mutating) {
      const o = req.headers.origin; let okOrigin = true;
      if (o) { try { okOrigin = new URL(o).host === req.headers.host; } catch { okOrigin = false; } }
      if (!okOrigin || req.headers['x-admin'] !== '1') return send(res, 403, { error: 'Forbidden' });
    }
    const A = await getAuth(false);

    if (p === '/api/auth-status' && req.method === 'GET') return send(res, 200, { hosted: true, authed: sessionOk(req, A), totp: !!(A && A.totp), lockedMin: lockLeft() });
    if (p === '/api/login' && req.method === 'POST') {
      if (lockLeft() > 0) return send(res, 429, { error: `Too many wrong tries. Locked for ${lockLeft()} more minute(s).`, lockedMin: lockLeft() });
      const b = jsonBody(req); const fresh = await getAuth(true);
      if (!fresh) return send(res, 500, { error: 'The admin lock file (data/auth.json) is missing in your GitHub repository. See HOSTING-GUIDE.txt.' });
      let ok = !!fresh && auth.check(b.password, fresh);
      if (ok && fresh.totp) ok = auth.totpOk(fresh.totp, b.code);
      if (!ok) { wrong(); await sleep(800); return send(res, 401, { error: fresh && fresh.totp ? 'Wrong password or code.' : 'Wrong password.', lockedMin: lockLeft() }); }
      fails = 0;
      return send(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(req, makeSession(fresh), SESSION_MS / 1000) });
    }
    if (!p.startsWith('/api/') || !sessionOk(req, A)) return send(res, 401, { error: 'Please log in', auth: true });
    if (p === '/api/logout' && req.method === 'POST') return send(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(req, '', 0) });

    // ----- password and 2-step -----
    if (p === '/api/change-password' && req.method === 'POST') {
      const b = jsonBody(req);
      if (lockLeft() > 0) return send(res, 429, { error: `Locked for ${lockLeft()} more minute(s).` });
      if (!auth.check(b.current, A) || (A.totp && !auth.totpOk(A.totp, b.code))) { wrong(); await sleep(800); return send(res, 401, { error: A.totp ? 'Current password or code is wrong.' : 'Current password is wrong.' }); }
      if (!auth.strongEnough(b.next)) return send(res, 400, { error: 'The new password must have at least 10 characters.' });
      if (b.next === b.current) return send(res, 400, { error: 'The new password is the same as the old one.' });
      const n = auth.withPassword(b.next, A); await saveAuth(n); fails = 0;
      return send(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(req, makeSession(n), SESSION_MS / 1000) });
    }
    if (p === '/api/2fa/setup' && req.method === 'POST') {
      const b = jsonBody(req);
      if (!auth.check(b.password, A)) { wrong(); await sleep(800); return send(res, 401, { error: 'Password is wrong.' }); }
      const secret = auth.newSecret();
      return send(res, 200, { secret, uri: auth.otpUri(secret), token: seal({ s: secret }) });
    }
    if (p === '/api/2fa/enable' && req.method === 'POST') {
      const b = jsonBody(req); const t = unseal(b.token);
      if (!t || !auth.totpOk(t.s, b.code)) { await sleep(500); return send(res, 400, { error: 'That code is not right. Check the code in your app and try again.' }); }
      await saveAuth({ ...A, totp: t.s });
      return send(res, 200, { ok: true });
    }
    if (p === '/api/2fa/disable' && req.method === 'POST') {
      const b = jsonBody(req);
      if (!auth.check(b.password, A) || !A.totp || !auth.totpOk(A.totp, b.code)) { wrong(); await sleep(800); return send(res, 401, { error: 'Password or code is wrong.' }); }
      const n = { ...A }; delete n.totp; await saveAuth(n);
      return send(res, 200, { ok: true });
    }

    // ----- website content -----
    if (p === '/api/site' && req.method === 'GET') { const f = await getFile('data/site.json'); return send(res, 200, JSON.parse(f.buf.toString('utf8'))); }
    if (p === '/api/site' && req.method === 'PUT') {
      const next = jsonBody(req); const f = await getFile('data/site.json');
      const bad = validateSite(next, JSON.parse(f.buf.toString('utf8')));
      if (bad) return send(res, 400, { error: bad });
      await putFile('data/site.json', Buffer.from(JSON.stringify(next, null, 2)), 'Update website content (admin)', f.sha);
      return send(res, 200, { ok: true, at: Date.now() });
    }
    if (p === '/api/backups' && req.method === 'GET') {
      const list = await gh('GET', `/repos/${REPO}/commits?path=${encodeURIComponent('data/site.json')}&sha=${encodeURIComponent(BRANCH)}&per_page=30`);
      return send(res, 200, list.map((c) => ({ name: c.sha, date: c.commit.committer.date, label: c.commit.message.split('\n')[0].slice(0, 60), size: 0 })));
    }
    if (p === '/api/restore' && req.method === 'POST') {
      const { name } = jsonBody(req);
      if (!/^[0-9a-f]{40}$/.test(name || '')) return send(res, 400, { error: 'Bad version' });
      const old = await getFile('data/site.json', name); const cur = await getFile('data/site.json');
      await putFile('data/site.json', old.buf, 'Restore an earlier version of the website content', cur.sha);
      return send(res, 200, { ok: true });
    }

    // ----- pictures -----
    if (p === '/api/upload' && req.method === 'POST') {
      const raw = String((req.query && req.query.name) || 'file');
      const ext = (raw.match(/\.[A-Za-z0-9]+$/) || [''])[0].toLowerCase();
      if (!IMG_EXT.includes(ext)) return send(res, 400, { error: 'Online you can upload pictures (JPG, PNG, WEBP, GIF, SVG). For videos paste a YouTube or Google Drive link.' });
      const buf = Buffer.isBuffer(req.body) ? req.body : null;
      if (!buf || !buf.length) return send(res, 400, { error: 'No file received' });
      if (buf.length > MAX_UPLOAD) return send(res, 413, { error: 'This picture is too big (limit about 4 MB).' });
      const base = raw.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'file';
      const name = `${base}-${Date.now().toString(36)}${ext}`;
      await putFile(`public/uploads/${name}`, buf, `Upload picture ${name} [skip ci]`);
      return send(res, 200, { url: '/uploads/' + name, name, size: buf.length });
    }
    if (p === '/api/media' && req.method === 'GET') {
      let items = []; try { items = await gh('GET', `/repos/${REPO}/contents/public/uploads?ref=${encodeURIComponent(BRANCH)}`); } catch (e) { if (e.status !== 404) throw e; }
      const siteText = (await getFile('data/site.json')).buf.toString('utf8');
      return send(res, 200, items.filter((i) => i.type === 'file' && IMG_EXT.includes(((i.name.match(/\.[^.]+$/) || [''])[0]).toLowerCase())).map((i) => ({ name: i.name, url: '/uploads/' + i.name, size: i.size, used: siteText.includes('/uploads/' + i.name), time: 0 })).reverse());
    }
    if (p === '/api/media/delete' && req.method === 'POST') {
      const { name } = jsonBody(req);
      if (!name || !/^[\w.-]+$/.test(name)) return send(res, 400, { error: 'Bad name' });
      if ((await getFile('data/site.json')).buf.toString('utf8').includes('/uploads/' + name)) return send(res, 409, { error: 'This file is still used on the website. Remove it there first.' });
      const f = await getFileOpt(`public/uploads/${name}`); if (!f) return send(res, 200, { ok: true });
      await gh('DELETE', `/repos/${REPO}/contents/${enc('public/uploads/' + name)}`, { message: `Delete picture ${name} [skip ci]`, sha: f.sha, branch: BRANCH });
      return send(res, 200, { ok: true });
    }

    if (p === '/api/info' && req.method === 'GET') return send(res, 200, { hosted: true, unpublished: false, building: false });
    return send(res, 404, { error: 'Not found' });
  } catch (e) {
    return send(res, e.status === 401 || e.status === 403 ? 502 : 500, { error: e.message });
  }
};
