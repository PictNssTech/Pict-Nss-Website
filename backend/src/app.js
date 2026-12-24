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
const auditRoutes = require('./modules/audit/audit.routes');
const contentModules = require('./modules');

const app = express();

// Without this, everyone behind a hosting proxy would share one rate limit
app.set('trust proxy', env.TRUST_PROXY);
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) }));
app.use(express.json({ limit: '1mb' }));
if (env.LOG_REQUESTS) app.use(morgan('dev'));

app.get(`${env.API_PREFIX}/health`, (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  const status = dbUp ? 200 : 503;
  res
    .status(status)
    .json(new ApiResponse(status, { database: dbUp ? 'connected' : 'disconnected' }, dbUp ? 'OK' : 'Database unavailable'));
});

const publicApi = `${env.API_PREFIX}/public`;
app.use(publicApi, publicRateLimiter);
contentModules.forEach(({ name, publicRoutes }) => app.use(`${publicApi}/${name}`, publicRoutes));

const adminApi = `${env.API_PREFIX}/admin`;
app.use(adminApi, apiRateLimiter);
app.use(`${adminApi}/auth`, authRoutes);
app.use(adminApi, verifyAdminAuth); // everything below needs a signed-in admin
contentModules.forEach(({ name, adminRoutes, uploadRoute }) => {
  app.use(`${adminApi}/${name}`, adminRoutes);
  app.post(`${adminApi}/uploads/${name}`, uploadRoute);
});
app.use(`${adminApi}/audit-logs`, auditRoutes);

// Files saved locally while Cloudinary is not set up (development only)
if (env.NODE_ENV === 'development') {
  app.use(
    '/uploads',
    helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }),
    express.static(env.UPLOADS_DIR, { index: false })
  );
}

app.use((req, res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.path}`)));
app.use(errorHandler);

module.exports = app;
