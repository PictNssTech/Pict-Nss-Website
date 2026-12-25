const ApiError = require('../utils/apiError');

// Rejects missing fields and non-strings, so objects such as { "$ne": null }
// can never reach a MongoDB query.
const requireStrings = (...fields) => (req, res, next) => {
  const invalid = fields.filter((field) => typeof req.body?.[field] !== 'string' || !req.body[field].trim());
  if (invalid.length) {
    return next(new ApiError(400, `Missing or invalid: ${invalid.join(', ')}`));
  }
  return next();
};

module.exports = requireStrings;
