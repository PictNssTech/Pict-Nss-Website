const ApiError = require('../utils/apiError');

const requireRole = (...roles) => (req, res, next) =>
  next(roles.includes(req.admin.role) ? undefined : new ApiError(403, 'Your account does not have access to this.'));

module.exports = requireRole;
