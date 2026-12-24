const ApiError = require('../utils/apiError');
const { verifyAccessToken } = require('../services/token.service');
const Admin = require('../modules/auth/admin.model');

const verifyAdminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Unauthorized request. No token provided.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new ApiError(401, 'Invalid Bearer token format.');
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new ApiError(401, 'Access token has expired. Please refresh session.');
      }
      throw new ApiError(401, 'Invalid access token.');
    }

    // Attach admin to request
    req.admin = decoded;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  verifyAdminAuth
};
