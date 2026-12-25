const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const cloudinary = require('../config/cloudinary');
const env = require('../config/env');
const ApiError = require('../utils/apiError');
const detectFileType = require('../utils/fileType');

const UPLOADS_DIR = path.resolve(env.UPLOADS_DIR);
const LOCAL_PREFIX = 'local:';
const KINDS = {
  image: { label: 'JPG, PNG or WebP images', maxMb: 10 },
  video: { label: 'MP4 videos', maxMb: 40 },
  pdf: { label: 'PDF files', maxMb: 10 }
};

const useCloudinary = Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);

const uploadToCloudinary = (file, folder) =>
  new Promise((resolve, reject) => {
    // Cloudinary treats a PDF as an image
    const resourceType = file.kind === 'video' ? 'video' : 'image';
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: resourceType }, (err, result) => {
      if (err) return reject(new ApiError(502, `Cloudinary upload failed: ${err.message}`));
      return resolve({
        // Let Cloudinary serve a compressed version in the best format per browser
        url: file.kind === 'pdf' ? result.secure_url : result.secure_url.replace('/upload/', '/upload/f_auto,q_auto/'),
        publicId: result.public_id,
        resourceType,
        format: file.format,
        bytes: file.buffer.length
      });
    });
    stream.end(file.buffer);
  });

// Development stand-in used until Cloudinary keys are added to .env
const saveLocally = async (file, folder, baseUrl) => {
  const name = `${folder}/${crypto.randomUUID()}.${file.format}`;
  const target = path.join(UPLOADS_DIR, name);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, file.buffer);
  return {
    url: `${baseUrl}/uploads/${name}`,
    publicId: LOCAL_PREFIX + name,
    resourceType: file.kind === 'video' ? 'video' : 'image',
    format: file.format,
    bytes: file.buffer.length
  };
};

const deleteOne = async ({ publicId, resourceType }) => {
  if (publicId.startsWith(LOCAL_PREFIX)) {
    const target = path.resolve(UPLOADS_DIR, publicId.slice(LOCAL_PREFIX.length));
    if (target.startsWith(UPLOADS_DIR + path.sep)) await fs.rm(target, { force: true });
  } else {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType || 'image', invalidate: true });
  }
};

// The record is already saved or deleted by now, so a failed cleanup is logged
// instead of failing the request.
const deleteFiles = async (assets) => {
  const results = await Promise.allSettled(assets.map(deleteOne));
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      console.error(`[Media] Could not delete ${assets[i].publicId}:`, result.reason?.message || result.reason);
    }
  });
};

const uploadFiles = async (files, { folder, kinds, baseUrl }) => {
  if (!useCloudinary && env.NODE_ENV !== 'development') {
    throw new ApiError(503, 'Uploads are not available because Cloudinary is not configured.');
  }

  const checked = files.map((file) => ({ ...file, ...detectFileType(file.buffer) }));
  const problems = checked.flatMap((file) => {
    if (!kinds.includes(file.kind)) return `${file.originalname}: use ${kinds.map((k) => KINDS[k].label).join(' or ')}.`;
    const { maxMb } = KINDS[file.kind];
    return file.buffer.length > maxMb * 1024 * 1024 ? `${file.originalname}: must be ${maxMb} MB or smaller.` : [];
  });
  if (problems.length) throw new ApiError(400, problems.join(' '), problems);

  const results = await Promise.allSettled(
    checked.map((file) => (useCloudinary ? uploadToCloudinary(file, folder) : saveLocally(file, folder, baseUrl)))
  );
  const failed = results.find((result) => result.status === 'rejected');
  if (failed) {
    // All or nothing: do not leave half a batch behind
    await deleteFiles(results.filter((r) => r.status === 'fulfilled').map((r) => r.value));
    throw failed.reason;
  }
  return results.map((result) => result.value);
};

module.exports = { LOCAL_PREFIX, KINDS, uploadFiles, deleteFiles };
