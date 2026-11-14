// Builds the public website for hosting (Vercel runs this): the static site plus the admin screen at /admin.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

const r = spawnSync('npx next build', { cwd: root, shell: true, stdio: 'inherit', env: { ...process.env, EXPORT: '1' } });
if (r.status !== 0) process.exit(r.status || 1);

const out = path.join(root, 'out');
fs.mkdirSync(path.join(out, 'admin'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'index.html'), path.join(out, 'admin', 'index.html'));
fs.copyFileSync(path.join(root, 'src', 'app', 'fonts', 'zt-nature-medium.ttf'), path.join(out, 'zt-nature.ttf'));
console.log('Website + admin screen are ready in /out');
