const express = require('express');
const AuditLog = require('./auditLog.model');
const ApiResponse = require('../../utils/apiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const requireRole = require('../../middlewares/role.middleware');

const PAGE_SIZE = 50;
const router = express.Router();

// GET /api/v1/admin/audit-logs?page=1
router.get('/', requireRole('super_admin'), asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const [items, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE),
    AuditLog.countDocuments()
  ]);
  res.json(new ApiResponse(200, { items, total, page, limit: PAGE_SIZE }));
}));

module.exports = router;
