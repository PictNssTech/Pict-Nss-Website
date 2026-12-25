const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const { start } = require('./helpers');

let api;
before(async () => { api = await start(); });
after(() => api.stop());

const post = (url, body) => api.call('POST', `/admin/auth${url}`, body);

const runAdmin = (args, input = '') =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(__dirname, '../src/scripts/admin.js'), ...args], { env: process.env });
    let output = '';
    child.stdout.on('data', (d) => { output += d; });
    child.stderr.on('data', (d) => { output += d; });
    child.on('close', (code) => resolve({ code, output }));
    child.stdin.end(input);
  });

test('the admin command creates, changes and deactivates accounts', async () => {
  const editor = 'editor@example.test';
  assert.match((await runAdmin(['create', 'x@evil.test'], 'long-password-1\n')).output, /ADMIN_ALLOWED_EMAILS/);
  assert.match((await runAdmin(['create', editor], 'short\n')).output, /at least 10/);
  assert.equal((await runAdmin(['create', editor], 'long-password-1\n')).code, 0);

  const session = await api.login(editor, 'long-password-1');
  assert.equal(session.admin.role, 'editor');
  assert.equal((await api.call('GET', '/admin/audit-logs', null, session.accessToken)).status, 403);

  assert.equal((await runAdmin(['password', editor], 'long-password-2\n')).code, 0);
  assert.equal((await post('/refresh', { refreshToken: session.refreshToken })).status, 401);
  assert.equal((await post('/login', { email: editor, password: 'long-password-1' })).status, 401);

  const current = await api.login(editor, 'long-password-2');
  assert.equal((await api.call('GET', '/admin/activities', null, current.accessToken)).status, 200);
  assert.equal((await runAdmin(['deactivate', editor])).code, 0);
  assert.equal((await api.call('GET', '/admin/activities', null, current.accessToken)).status, 401);
  assert.equal((await post('/login', { email: editor, password: 'long-password-2' })).status, 403);
});
