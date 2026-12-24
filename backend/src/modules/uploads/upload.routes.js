const express = require('express');
const ApiError = require('../../utils/apiError');
const ApiResponse = require('../../utils/apiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const receiveImages = require('../../middlewares/upload.middleware');
const { uploadImages } = require('../../services/media.service');
const { IMAGE_FOLDER: activities } = require('../activities/activity.model');

const FOLDERS = new Map([['activities', activities]]);

const router = express.Router();

// POST /api/v1/admin/uploads/:module (multipart field: images)
router.post(
  '/:module',
  (req, res, next) =>
    next(FOLDERS.has(req.params.module) ? undefined : new ApiError(404, 'Uploads are not available for this module.')),
  receiveImages,
  asyncHandler(async (req, res) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const assets = await uploadImages(req.files, FOLDERS.get(req.params.module), baseUrl);
    res.status(201).json(new ApiResponse(201, assets, 'Images uploaded.'));
  })
);

module.exports = router;
