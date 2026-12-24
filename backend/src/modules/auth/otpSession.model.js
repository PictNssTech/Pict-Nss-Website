const mongoose = require('mongoose');

const otpSessionSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true
    },
    tempAuthId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    otpHash: {
      type: String,
      required: true
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: '10m' } // MongoDB TTL index to auto-delete expired sessions
    },
    attemptCount: {
      type: Number,
      default: 0
    },
    maxAttempts: {
      type: Number,
      default: 5
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedAt: {
      type: Date
    },
    ip: String,
    userAgent: String
  },
  {
    timestamps: true
  }
);

const OtpSession = mongoose.model('OtpSession', otpSessionSchema);

module.exports = OtpSession;
