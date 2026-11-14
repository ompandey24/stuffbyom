// Password + 2-step verification helpers for the admin panel. No packages needed.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const FILE = process.env.ADMIN_AUTH_FILE || path.join(__dirname, 'auth.json');
const load = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return null; } };
const save = (a) => { const tmp = FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(a, null, 2)); fs.renameSync(tmp, FILE); };

const hash = (pw, saltHex) => crypto.scryptSync(String(pw), Buffer.from(saltHex, 'hex'), 64).toString('hex');
function check(pw, a) {
  if (!a || !a.salt || !a.hash || typeof pw !== 'string' || pw.length > 200) return false;
  const x = Buffer.from(hash(pw, a.salt), 'hex'), y = Buffer.from(a.hash, 'hex');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function withPassword(pw, old) {
  const salt = crypto.randomBytes(16).toString('hex');
  return { ...(old || {}), salt, hash: hash(pw, salt), changedAt: Date.now() };
}
function generatePassword() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const part = () => Array.from({ length: 4 }, () => abc[crypto.randomInt(abc.length)]).join('');
  return [part(), part(), part(), part()].join('-');
}
const strongEnough = (pw) => typeof pw === 'string' && pw.length >= 10 && pw.length <= 200;

// ---- authenticator-app codes (TOTP, works with Google Authenticator, Microsoft Authenticator, Authy...) ----
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const b32enc = (buf) => { let bits = ''; for (const b of buf) bits += b.toString(2).padStart(8, '0'); let o = ''; for (let i = 0; i < bits.length; i += 5) o += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return o; };
const b32dec = (s) => { let bits = ''; for (const c of String(s).toUpperCase()) { const v = B32.indexOf(c); if (v >= 0) bits += v.toString(2).padStart(5, '0'); } const by = []; for (let i = 0; i + 8 <= bits.length; i += 8) by.push(parseInt(bits.slice(i, i + 8), 2)); return Buffer.from(by); };
const newSecret = () => b32enc(crypto.randomBytes(20));
function hotp(secret, counter) {
  const buf = Buffer.alloc(8); buf.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac('sha1', b32dec(secret)).update(buf).digest();
  const o = h[19] & 15;
  return String(((h[o] & 0x7f) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1000000).padStart(6, '0');
}
const lastStep = { v: 0 };
function totpOk(secret, code) {
  const c = String(code || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(c)) return false;
  const step = Math.floor(Date.now() / 30000);
  for (const d of [-1, 0, 1]) {
    if (hotp(secret, step + d) === c) { if (step + d <= lastStep.v) return false; lastStep.v = step + d; return true; }
  }
  return false;
}
const otpUri = (secret) => `otpauth://totp/Website%20Admin?secret=${secret}&issuer=Website%20Admin&algorithm=SHA1&digits=6&period=30`;

module.exports = { FILE, load, save, check, withPassword, generatePassword, strongEnough, newSecret, totpOk, otpUri, hotp };
