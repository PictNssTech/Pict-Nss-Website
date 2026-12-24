const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const env = require('./config/env');
const ApiError = require('./utils/apiError');
const ApiResponse = require('./utils/apiResponse');
const errorHandler = require('./middlewares/error.middleware');
const { verifyAdminAuth } = require('./middlewares/auth.middleware');
const { apiRateLimiter, publicRateLimiter } = require('./middlewares/rateLimit.middleware');
const authRoutes = require('./modules/auth/auth.routes');
const activityRoutes = require('./modules/activities/activity.routes');
const uploadRoutes = require('./modules/uploads/upload.routes');
const { UPLOADS_DIR } = require('./services/media.service');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) }));
app.use(express.json({ limit: '1mb' }));
if (env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get(`${env.API_PREFIX}/health`, (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  const status = dbUp ? 200 : 503;
  res
    .status(status)
    .json(new ApiResponse(status, { database: dbUp ? 'connected' : 'disconnected' }, dbUp ? 'OK' : 'Database unavailable'));
});

const publicApi = `${env.API_PREFIX}/public`;
app.use(publicApi, publicRateLimiter);
app.use(`${publicApi}/activities`, activityRoutes.publicRoutes);

const adminApi = `${env.API_PREFIX}/admin`;
app.use(adminApi, apiRateLimiter);
app.use(`${adminApi}/auth`, authRoutes);
app.use(adminApi, verifyAdminAuth); // everything below needs a signed-in admin
app.use(`${adminApi}/activities`, activityRoutes.adminRoutes);
app.use(`${adminApi}/uploads`, uploadRoutes);

// Images saved locally while Cloudinary is not set up (development only)
if (env.NODE_ENV === 'development') {
  app.use(
    '/uploads',
    helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }),
    express.static(UPLOADS_DIR, { index: false })
  );
}

app.use((req, res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.path}`)));
app.use(errorHandler);

module.exports = app;
