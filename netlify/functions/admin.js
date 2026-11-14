// Netlify wrapper around the online admin (api/admin.js). Netlify and Vercel call functions a little differently,
// so this turns a Netlify request into the same shape and hands it to the same code.
const handler = require('../../api/admin.js');

exports.handler = async (event) => {
  const headers = {};
  for (const [k, v] of Object.entries(event.headers || {})) headers[k.toLowerCase()] = v;
  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64') : Buffer.from(event.body || '', 'utf8');
  let body = raw;
  if ((headers['content-type'] || '').includes('json')) { try { body = raw.length ? JSON.parse(raw.toString('utf8')) : {}; } catch { body = {}; } }
  const req = { method: event.httpMethod, headers, query: { ...(event.queryStringParameters || {}) }, body };

  return new Promise((resolve) => {
    const out = {}; const cookies = [];
    const res = {
      statusCode: 200,
      setHeader(k, v) { if (String(k).toLowerCase() === 'set-cookie') cookies.push(v); else out[k] = v; },
      end(b) { resolve({ statusCode: res.statusCode, headers: out, ...(cookies.length ? { multiValueHeaders: { 'Set-Cookie': cookies } } : {}), body: b || '' }); },
    };
    handler(req, res).catch((e) => resolve({ statusCode: 500, body: JSON.stringify({ error: e.message }) }));
  });
};
