const ApiError = require('../utils/apiError');

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || (error.name === 'ValidationError' ? 400 : 500);
    if (statusCode >= 500) console.error(err);
    // Internal details stay in the server log outside development
    const message =
      statusCode >= 500 && process.env.NODE_ENV !== 'development'
        ? 'Internal Server Error'
        : error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, Array.isArray(error.errors) ? error.errors : [], err.stack);
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  };

  return res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
