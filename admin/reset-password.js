// Set a new admin password from this PC (use it if you forgot the password or lost your authenticator app).
//   node admin/reset-password.js                       asks you to type a new password
//   node admin/reset-password.js --generate file.txt   makes a random password, saves only its lock in auth.json
//                                                      and writes the password itself into file.txt (nothing is printed)
const readline = require('readline');
const fs = require('fs');
const auth = require('./auth');

const gi = process.argv.indexOf('--generate');
if (gi > -1) {
  const out = process.argv[gi + 1];
  if (!out) { console.log('Give a file name for the password.'); process.exit(1); }
  const pw = auth.generatePassword();
  auth.save(auth.withPassword(pw, { ...(auth.load() || {}), totp: undefined }));
  fs.writeFileSync(out, 'Website admin password\r\n' + pw + '\r\n');
  console.log('New password created and written to: ' + out);
  process.exit(0);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let muted = false;
rl._writeToOutput = (s) => { if (!muted) rl.output.write(s); else if (/[\r\n]/.test(s)) rl.output.write('\n'); };
const ask = (q, hide) => new Promise((r) => { rl.question(q, (a) => { muted = false; r(a); }); muted = !!hide; });

(async () => {
  console.log('\n  Set a new admin password\n');
  const a = await ask('  New password (at least 10 characters): ', true);
  if (!auth.strongEnough(a)) { console.log('\n  Too short. Nothing was changed.'); process.exit(1); }
  const b = await ask('  Type it again: ', true);
  if (a !== b) { console.log('\n  The two passwords are different. Nothing was changed.'); process.exit(1); }
  const cur = auth.load() || {};
  let keep2 = false;
  if (cur.totp) { const y = await ask('  2-step verification is ON. Turn it off? (y = turn off, n = keep) '); keep2 = !/^y/i.test(y.trim()); }
  const next = auth.withPassword(a, cur);
  if (!keep2) delete next.totp;
  auth.save(next);
  console.log('\n  Done. The new password is active. Start Open-Admin.bat and log in.\n');
  rl.close();
})();
