const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const cloudinary = require('../config/cloudinary');
const env = require('../config/env');
const ApiError = require('../utils/apiError');
const detectImageType = require('../utils/imageType');

const UPLOADS_DIR = path.join(__dirname, '../../uploads');
const LOCAL_PREFIX = 'local:';

const useCloudinary = Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);

const uploadToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (err, result) => {
      if (err) return reject(new ApiError(502, `Cloudinary upload failed: ${err.message}`));
      return resolve({
        // Let Cloudinary serve a compressed version in the best format per browser
        url: result.secure_url.replace('/upload/', '/upload/f_auto,q_auto/'),
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes,
        width: result.width,
        height: result.height
      });
    });
    stream.end(buffer);
  });

// Development stand-in used until Cloudinary keys are added to .env
const saveLocally = async (buffer, folder, format, baseUrl) => {
  const name = `${folder}/${crypto.randomUUID()}.${format}`;
  const target = path.join(UPLOADS_DIR, name);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, buffer);
  return { url: `${baseUrl}/uploads/${name}`, publicId: LOCAL_PREFIX + name, format, bytes: buffer.length };
};

const deleteImage = async (publicId) => {
  if (publicId.startsWith(LOCAL_PREFIX)) {
    const target = path.resolve(UPLOADS_DIR, publicId.slice(LOCAL_PREFIX.length));
    if (target.startsWith(UPLOADS_DIR + path.sep)) await fs.rm(target, { force: true });
  } else {
    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  }
};

// The record is already saved or deleted by now, so a failed cleanup is logged
// instead of failing the request.
const deleteImages = async (publicIds) => {
  const results = await Promise.allSettled(publicIds.map(deleteImage));
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      console.error(`[Media] Could not delete ${publicIds[i]}:`, result.reason?.message || result.reason);
    }
  });
};

const uploadImages = async (files, folder, baseUrl) => {
  if (!useCloudinary && env.NODE_ENV !== 'development') {
    throw new ApiError(503, 'Image uploads are not available because Cloudinary is not configured.');
  }

  const formats = files.map((file) => detectImageType(file.buffer));
  const invalid = files.filter((file, i) => !formats[i]).map((file) => file.originalname);
  if (invalid.length) {
    throw new ApiError(400, `Only JPG, PNG and WebP images are allowed: ${invalid.join(', ')}`);
  }

  const results = await Promise.allSettled(
    files.map((file, i) =>
      useCloudinary ? uploadToCloudinary(file.buffer, folder) : saveLocally(file.buffer, folder, formats[i], baseUrl)
    )
  );
  const failed = results.find((result) => result.status === 'rejected');
  if (failed) {
    // All or nothing: do not leave half a batch behind
    await deleteImages(results.filter((r) => r.status === 'fulfilled').map((r) => r.value.publicId));
    throw failed.reason;
  }
  return results.map((result) => result.value);
};

module.exports = { UPLOADS_DIR, LOCAL_PREFIX, uploadImages, deleteImages };
