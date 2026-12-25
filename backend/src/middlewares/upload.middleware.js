const multer = require('multer');
const ApiError = require('../utils/apiError');

const MAX_FILES = 10;
const MAX_REQUEST_MB = 60; // files are held in memory while they are checked

// The media service checks the exact limit for each kind of file
const receiveFiles = (maxMb) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { files: MAX_FILES, fileSize: maxMb * 1024 * 1024 }
  }).array('files', MAX_FILES);

  const messages = {
    LIMIT_FILE_SIZE: `Each file must be ${maxMb} MB or smaller.`,
    LIMIT_FILE_COUNT: `You can upload up to ${MAX_FILES} files at a time.`
  };

  return (req, res, next) => {
    if (Number(req.headers['content-length']) > MAX_REQUEST_MB * 1024 * 1024) {
      return next(new ApiError(413, `Upload at most ${MAX_REQUEST_MB} MB at a time.`));
    }
    return upload(req, res, (err) => {
      if (err) return next(new ApiError(400, messages[err.code] || `Upload failed: ${err.message}`));
      if (!req.files?.length) return next(new ApiError(400, 'Choose at least one file.'));
      return next();
    });
  };
};

module.exports = receiveFiles;
