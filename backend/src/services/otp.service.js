const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const OtpSession = require('../modules/auth/otpSession.model');
const env = require('../config/env');
const ApiError = require('../utils/apiError');

const generateOtpCode = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const createOtpSession = async (adminId, email, ip, userAgent) => {
  const otpCode = generateOtpCode();
  const tempAuthId = 'otp_' + Date.now() + '_' + crypto.randomBytes(8).toString('hex');
  const otpHash = await bcrypt.hash(otpCode, 10);
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  // Invalidate any existing pending sessions for this admin
  await OtpSession.deleteMany({ adminId });

  const session = await OtpSession.create({
    adminId,
    email,
    tempAuthId,
    otpHash,
    expiresAt,
    attemptCount: 0,
    maxAttempts: env.OTP_MAX_ATTEMPTS,
    isVerified: false,
    ip,
    userAgent
  });

  return {
    tempAuthId,
    otpCode,
    expiresAt
  };
};

const verifyOtpCode = async (tempAuthId, enteredOtp) => {
  // Count the attempt atomically before checking the code, so parallel guesses
  // cannot get past the attempt limit.
  const session = await OtpSession.findOneAndUpdate(
    { tempAuthId, isVerified: false },
    { $inc: { attemptCount: 1 } },
    { returnDocument: 'after' }
  );
  if (!session) {
    throw new ApiError(400, 'Invalid or expired OTP session. Please start login again.');
  }

  if (new Date() > session.expiresAt) {
    await OtpSession.deleteOne({ _id: session._id });
    throw new ApiError(400, 'OTP has expired. Please request a new verification code.');
  }

  if (session.attemptCount > session.maxAttempts) {
    await OtpSession.deleteOne({ _id: session._id });
    throw new ApiError(429, 'Maximum OTP verification attempts exceeded. Please start login again.');
  }

  const isMatch = await bcrypt.compare(enteredOtp, session.otpHash);

  if (!isMatch) {
    const remaining = session.maxAttempts - session.attemptCount;
    throw new ApiError(400, `Invalid OTP code. (${remaining} attempt${remaining === 1 ? '' : 's'} remaining)`);
  }

  // Claim the session so a code can only ever be used once.
  const claimed = await OtpSession.findOneAndUpdate(
    { _id: session._id, isVerified: false },
    { isVerified: true, verifiedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!claimed) {
    throw new ApiError(400, 'This code has already been used. Please start login again.');
  }
  return claimed;
};

module.exports = {
  generateOtpCode,
  createOtpSession,
  verifyOtpCode
};
