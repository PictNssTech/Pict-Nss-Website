const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { start, EMAIL, PASSWORD } = require('./helpers');

let api;
before(async () => { api = await start(); });
after(() => api.stop());

const post = (url, body) => api.call('POST', `/admin/auth${url}`, body);

test('an expired code is refused, and a new one can be sent', async () => {
  const { tempAuthId, demoOtp } = (await post('/login', { email: EMAIL, password: PASSWORD })).data;
  await mongoose.model('OtpSession').updateOne({ tempAuthId }, { expiresAt: new Date(Date.now() - 1000) });
  assert.equal((await post('/verify-otp', { tempAuthId, otp: demoOtp })).status, 400);

  const renewed = (await post('/resend-otp', { tempAuthId })).data;
  assert.equal((await post('/verify-otp', { tempAuthId: renewed.tempAuthId, otp: renewed.demoOtp })).status, 200);
});
