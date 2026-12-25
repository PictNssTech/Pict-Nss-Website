const express = require('express');
const controller = require('./auth.controller');
const { verifyAdminAuth } = require('../../middlewares/auth.middleware');
const { authRateLimiter } = require('../../middlewares/rateLimit.middleware');
const requireStrings = require('../../middlewares/requireStrings.middleware');

const router = express.Router();

router.post('/login', authRateLimiter, requireStrings('email', 'password'), controller.login);
router.post('/verify-otp', authRateLimiter, requireStrings('tempAuthId', 'otp'), controller.verifyOtp);
router.post('/resend-otp', authRateLimiter, requireStrings('tempAuthId'), controller.resendOtp);
router.post('/refresh', requireStrings('refreshToken'), controller.refreshAccessToken);
router.post('/logout', requireStrings('refreshToken'), controller.logout);
router.get('/me', verifyAdminAuth, controller.getProfile);

module.exports = router;
