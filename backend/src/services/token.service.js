const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateAccessToken = (admin) => {
  return jwt.sign(
    {
      id: admin._id || admin.id,
      email: admin.email,
      role: admin.role,
      name: admin.name
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES }
  );
};

const generateRefreshToken = (admin) => {
  return jwt.sign(
    {
      id: admin._id || admin.id,
      email: admin.email
    },
    env.JWT_REFRESH_SECRET,
    // A unique id keeps two tokens issued in the same second from colliding
    { expiresIn: env.JWT_REFRESH_EXPIRES, jwtid: crypto.randomUUID() }
  );
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
};

// Only this fingerprint is stored, so a leaked database cannot be used to sign in
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  hashToken,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
};
