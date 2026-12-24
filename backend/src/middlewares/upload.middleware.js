const multer = require('multer');
const ApiError = require('../utils/apiError');

const MAX_FILES = 10;
const MAX_MB = 10;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: MAX_FILES, fileSize: MAX_MB * 1024 * 1024 }
}).array('images', MAX_FILES);

const messages = {
  LIMIT_FILE_SIZE: `Each image must be ${MAX_MB} MB or smaller.`,
  LIMIT_FILE_COUNT: `You can upload up to ${MAX_FILES} images at a time.`
};

const receiveImages = (req, res, next) =>
  upload(req, res, (err) => {
    if (err) return next(new ApiError(400, messages[err.code] || `Upload failed: ${err.message}`));
    if (!req.files?.length) return next(new ApiError(400, 'Choose at least one image.'));
    return next();
  });

module.exports = receiveImages;
