const Admin = require('./admin.model');
const RefreshToken = require('./refreshToken.model');
const env = require('../../config/env');
const ApiError = require('../../utils/apiError');
const ApiResponse = require('../../utils/apiResponse');
const { createOtpSession, verifyOtpCode } = require('../../services/otp.service');
const OtpSession = require('./otpSession.model');
const { sendOtpEmail, isMailConfigured } = require('../../config/mailer');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken
} = require('../../services/token.service');

const isAllowedEmail = (email) => env.ADMIN_ALLOWED_EMAILS.includes(email.toLowerCase());

// Creates an OTP session, sends the code and builds the response body
const issueOtp = async (admin, req) => {
  const session = await createOtpSession(admin._id, admin.email, req.ip, req.headers['user-agent']);
  await sendOtpEmail(admin.email, session.otpCode, admin.name);

  return {
    tempAuthId: session.tempAuthId,
    email: admin.email,
    expiresInMinutes: env.OTP_EXPIRY_MINUTES,
    // Only when developing without email set up, so login can still be tested
    ...(env.NODE_ENV === 'development' && !isMailConfigured && { demoOtp: session.otpCode })
  };
};

// 1. POST /api/v1/admin/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail || !password) {
      throw new ApiError(400, 'Email and password are required.');
    }

    // Security check: Email must be in ADMIN_ALLOWED_EMAILS
    if (!isAllowedEmail(cleanEmail)) {
      throw new ApiError(403, 'Unauthorized account. Only designated PICT NSS administrative emails are permitted.');
    }

    let admin = await Admin.findOne({ email: cleanEmail });
    if (!admin) {
      // Auto-bootstrap default admin if database is freshly initialized
      if (cleanEmail === env.ADMIN_BOOTSTRAP_EMAIL.toLowerCase()) {
        const passwordHash = await Admin.hashPassword(env.ADMIN_BOOTSTRAP_PASSWORD);
        admin = await Admin.create({
          email: cleanEmail,
          passwordHash,
          name: 'PICT NSS SUPER ADMIN',
          role: 'super_admin'
        });
      } else {
        throw new ApiError(401, 'Invalid administrative credentials.');
      }
    }

    if (!admin.isActive) {
      throw new ApiError(403, 'This administrator account has been deactivated.');
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid administrative credentials.');
    }

    // Password is valid -> Generate OTP & dispatch via email
    const data = await issueOtp(admin, req);

    return res.status(200).json(
      new ApiResponse(
        200,
        data,
        `Verification code sent to ${admin.email}. Please verify OTP to continue.`
      )
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/admin/auth/resend-otp
const resendOtp = async (req, res, next) => {
  try {
    const session = await OtpSession.findOne({ tempAuthId: req.body.tempAuthId, isVerified: false });
    const admin = session && (await Admin.findById(session.adminId));
    if (!admin || !admin.isActive || !isAllowedEmail(admin.email)) {
      throw new ApiError(400, 'Login session expired. Please sign in again.');
    }

    const data = await issueOtp(admin, req);
    return res.status(200).json(new ApiResponse(200, data, `A new code was sent to ${admin.email}.`));
  } catch (error) {
    next(error);
  }
};

// 2. POST /api/v1/admin/auth/verify-otp
const verifyOtp = async (req, res, next) => {
  try {
    const { tempAuthId, otp } = req.body;
    if (!tempAuthId || !otp) {
      throw new ApiError(400, 'Temporary session ID and 6-digit OTP are required.');
    }

    const session = await verifyOtpCode(tempAuthId, String(otp).trim());
    const admin = await Admin.findById(session.adminId);
    if (!admin || !admin.isActive) {
      throw new ApiError(403, 'This administrator account is not active.');
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    // Issue tokens
    const accessToken = generateAccessToken(admin);
    const refreshToken = generateRefreshToken(admin);

    // Save refresh token to DB
    await RefreshToken.create({
      adminId: admin._id,
      token: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          admin: {
            id: admin._id,
            email: admin.email,
            name: admin.name,
            role: admin.role
          },
          accessToken,
          refreshToken
        },
        'Admin authentication successful.'
      )
    );
  } catch (error) {
    next(error);
  }
};

// 3. POST /api/v1/admin/auth/refresh
const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new ApiError(400, 'Refresh token is required.');
    }

    // Revoke while reading, so a refresh token can only be exchanged once
    const storedToken = await RefreshToken.findOneAndUpdate(
      { token: hashToken(refreshToken), isRevoked: false },
      { isRevoked: true }
    );
    if (!storedToken) {
      throw new ApiError(401, 'Invalid or revoked refresh token.');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw new ApiError(401, 'Refresh token has expired.');
    }

    const admin = await Admin.findById(decoded.id);
    if (!admin || !admin.isActive || !isAllowedEmail(admin.email)) {
      throw new ApiError(401, 'Admin account no longer active.');
    }

    // Rotate refresh token
    const newAccessToken = generateAccessToken(admin);
    const newRefreshToken = generateRefreshToken(admin);

    await RefreshToken.create({
      adminId: admin._id,
      token: hashToken(newRefreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken
        },
        'Access token renewed successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

// 4. POST /api/v1/admin/auth/logout
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await RefreshToken.updateMany({ token: hashToken(refreshToken) }, { isRevoked: true });
    }
    return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
  } catch (error) {
    next(error);
  }
};

// 5. GET /api/v1/admin/auth/me (Get profile of logged-in admin)
const getProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-passwordHash');
    if (!admin) {
      throw new ApiError(404, 'Admin not found.');
    }
    return res.status(200).json(new ApiResponse(200, admin, 'Profile retrieved.'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  verifyOtp,
  resendOtp,
  refreshAccessToken,
  logout,
  getProfile
};
