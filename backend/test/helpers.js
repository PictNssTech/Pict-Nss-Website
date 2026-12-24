/**
 * Test setup. Uses its own database, which is deleted afterwards.
 * Set TEST_MONGODB_SERVER to use a MongoDB other than the local one.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const server = process.env.TEST_MONGODB_SERVER || 'mongodb://127.0.0.1:27017';
const uploads = fs.mkdtempSync(path.join(os.tmpdir(), 'pict-nss-test-'));

// Values set here win over backend/.env, so real services are never touched
Object.assign(process.env, {
  NODE_ENV: 'development',
  API_PREFIX: '/api/v1',
  MONGODB_URI: `${server}/pict_nss_test_${process.pid}`,
  JWT_ACCESS_SECRET: 'test-access-secret',
  JWT_REFRESH_SECRET: 'test-refresh-secret',
  ADMIN_BOOTSTRAP_EMAIL: 'admin@example.test',
  ADMIN_BOOTSTRAP_PASSWORD: 'test-password-1',
  ADMIN_ALLOWED_EMAILS: 'admin@example.test,editor@example.test,missing@example.test',
  OTP_MAX_ATTEMPTS: '5',
  SMTP_USER: '',
  SMTP_PASS: '',
  CLOUDINARY_URL: '',
  CLOUDINARY_CLOUD_NAME: '',
  CLOUDINARY_API_KEY: '',
  CLOUDINARY_API_SECRET: '',
  UPLOADS_DIR: uploads,
  LOG_REQUESTS: 'false'
});

const mongoose = require('mongoose');

const EMAIL = process.env.ADMIN_BOOTSTRAP_EMAIL;
const PASSWORD = process.env.ADMIN_BOOTSTRAP_PASSWORD;

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);
const PDF = Buffer.from('%PDF-1.4\n%%EOF');
const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.alloc(12)]);

const start = async () => {
  const app = require('../src/app');
  await require('../src/config/db')();
  await Promise.all(Object.values(mongoose.models).map((Model) => Model.init()));
  const listener = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${listener.address().port}/api/v1`;

  const call = async (method, url, body, token) => {
    const isForm = body instanceof FormData;
    const res = await fetch(base + url, {
      method,
      headers: {
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: isForm ? body : body && JSON.stringify(body)
    });
    return { status: res.status, ...(await res.json()) };
  };

  const login = async (email = EMAIL, password = PASSWORD) => {
    const first = await call('POST', '/admin/auth/login', { email, password });
    const second = await call('POST', '/admin/auth/verify-otp', {
      tempAuthId: first.data.tempAuthId,
      otp: first.data.demoOtp
    });
    return second.data;
  };

  const upload = (module, token, ...files) => {
    const form = new FormData();
    files.forEach(([buffer, name]) => form.append('files', new Blob([buffer]), name));
    return call('POST', `/admin/uploads/${module}`, form, token);
  };

  const storedFiles = () =>
    fs.readdirSync(uploads, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).length;

  const stop = async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    listener.closeAllConnections();
    await new Promise((resolve) => listener.close(resolve));
    fs.rmSync(uploads, { recursive: true, force: true });
  };

  return { call, login, upload, storedFiles, stop };
};

module.exports = { start, EMAIL, PASSWORD, PNG, PDF, MP4 };
