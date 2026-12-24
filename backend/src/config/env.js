const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

// Secrets have no fallback: a default committed to the code would be public.
const required = (name) => {
  // <...> is a placeholder copied from .env.example
  if (!process.env[name] || /^<.*>$/.test(process.env[name])) {
    throw new Error(`${name} is not set. Copy backend/.env.example to backend/.env and fill it in.`);
  }
  return process.env[name];
};

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'production',
  API_PREFIX: process.env.API_PREFIX || '/api/v1',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/pict_nss',
  JWT_ACCESS_SECRET: required('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  JWT_ACCESS_EXPIRES: process.env.JWT_ACCESS_EXPIRES || '15m',
  JWT_REFRESH_EXPIRES: process.env.JWT_REFRESH_EXPIRES || '7d',
  ADMIN_BOOTSTRAP_EMAIL: process.env.ADMIN_BOOTSTRAP_EMAIL || 'admin@pictnss.com',
  ADMIN_BOOTSTRAP_PASSWORD: required('ADMIN_BOOTSTRAP_PASSWORD'),
  ADMIN_ALLOWED_EMAILS: (process.env.ADMIN_ALLOWED_EMAILS || 'admin@pictnss.com,nss@pict.edu,editor@pictnss.com')
    .split(',')
    .map((e) => e.trim().toLowerCase()),
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  MAIL_FROM: process.env.MAIL_FROM || 'PICT NSS Admin <no-reply@pictnss.com>',
  OTP_EXPIRY_MINUTES: Number(process.env.OTP_EXPIRY_MINUTES) || 5,
  OTP_MAX_ATTEMPTS: Number(process.env.OTP_MAX_ATTEMPTS) || 5,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  UPLOADS_DIR: process.env.UPLOADS_DIR || path.join(__dirname, '../../uploads'),
  TRUST_PROXY: Number(process.env.TRUST_PROXY) || 0,
  LOG_REQUESTS: process.env.LOG_REQUESTS !== 'false',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  RATE_LIMIT_MAX: Number(process.env.RATE_LIMIT_MAX) || 100
};
