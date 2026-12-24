// Passes errors from async route handlers to the error middleware
const asyncHandler = (handler) => (req, res, next) => handler(req, res, next).catch(next);

module.exports = asyncHandler;
