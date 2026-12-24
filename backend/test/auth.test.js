const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, EMAIL, PASSWORD } = require('./helpers');

let api;
before(async () => { api = await start(); });
after(() => api.stop());

const post = (url, body) => api.call('POST', `/admin/auth${url}`, body);

test('login rejects unknown emails, wrong passwords and query objects', async () => {
  assert.equal((await post('/login', { email: 'x@evil.test', password: PASSWORD })).status, 403);
  assert.equal((await post('/login', { email: EMAIL, password: 'wrong' })).status, 401);
  assert.equal((await post('/login', { email: { $ne: null }, password: PASSWORD })).status, 400);
});

test('an OTP works once, and resending replaces it', async () => {
  const first = (await post('/login', { email: EMAIL, password: PASSWORD })).data;
  const second = (await post('/resend-otp', { tempAuthId: first.tempAuthId })).data;
  assert.equal((await post('/verify-otp', { tempAuthId: first.tempAuthId, otp: first.demoOtp })).status, 400);

  const otp = { tempAuthId: second.tempAuthId, otp: second.demoOtp };
  assert.equal((await post('/verify-otp', otp)).status, 200);
  assert.equal((await post('/verify-otp', otp)).status, 400);
});

test('five wrong codes lock the login', async () => {
  const { tempAuthId, demoOtp } = (await post('/login', { email: EMAIL, password: PASSWORD })).data;
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await post('/verify-otp', { tempAuthId, otp: '000000' })).status, 400);
  }
  assert.equal((await post('/verify-otp', { tempAuthId, otp: demoOtp })).status, 429);
});

test('refresh tokens rotate, and logout ends the session', async () => {
  const { refreshToken } = await api.login();
  const results = await Promise.all([1, 2].map(() => post('/refresh', { refreshToken })));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 401]);

  const next = results.find((r) => r.status === 200).data.refreshToken;
  await post('/logout', { refreshToken: next });
  assert.equal((await post('/refresh', { refreshToken: next })).status, 401);
});

test('the profile needs a token and never contains the password hash', async () => {
  assert.equal((await api.call('GET', '/admin/auth/me')).status, 401);
  const { accessToken } = await api.login();
  const me = await api.call('GET', '/admin/auth/me', null, accessToken);
  assert.equal(me.data.email, EMAIL);
  assert.equal(me.data.passwordHash, undefined);
});

test('repeated failed logins are rate limited', async () => {
  let last;
  for (let i = 0; i < 20; i += 1) last = await post('/login', { email: EMAIL, password: 'wrong' });
  assert.equal(last.status, 429);
});
