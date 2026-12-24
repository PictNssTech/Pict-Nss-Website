const ApiError = require('../../utils/apiError');
const { LOCAL_PREFIX } = require('../../services/media.service');
const { IMAGE_FOLDER } = require('./activity.model');

const TEXT_LIMITS = {
  dateText: 100,
  location: 300,
  shortDescription: 500,
  description: 20000,
  objective: 5000,
  outcome: 5000
};
const MAX_GALLERY = 60;

const parseIsoDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  // The second check rejects dates that roll over, such as 2027-02-31
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? date : null;
};

const parseAsset = (value) => {
  if (!value || typeof value.url !== 'string' || !/^https?:\/\//.test(value.url) || value.url.length > 2000) return null;
  const asset = { url: value.url };
  if (value.publicId) {
    // Limits what a later delete can touch to this module's own uploads
    const allowed = [`${IMAGE_FOLDER}/`, `${LOCAL_PREFIX}${IMAGE_FOLDER}/`];
    if (typeof value.publicId !== 'string' || !allowed.some((prefix) => value.publicId.startsWith(prefix))) return null;
    asset.publicId = value.publicId;
  }
  if (typeof value.format === 'string') asset.format = value.format;
  ['bytes', 'width', 'height'].forEach((key) => {
    if (Number.isFinite(value[key])) asset[key] = value[key];
  });
  return asset;
};

// Returns only known, checked fields. With partial = true, missing fields are left alone.
const validateActivity = (body, { partial = false } = {}) => {
  const input = body && typeof body === 'object' ? body : {};
  const data = {};
  const errors = [];
  const has = (key) => input[key] !== undefined;
  const required = (key) => has(key) || !partial;

  if (required('title')) {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    if (title.length < 3 || title.length > 200) errors.push('Title must be 3 to 200 characters.');
    data.title = title;
  }
  if (required('eventDate')) {
    data.eventDate = parseIsoDate(input.eventDate);
    if (!data.eventDate) errors.push('Enter a valid date (YYYY-MM-DD).');
  }
  if (required('year')) {
    data.year = Number(input.year);
    if (!Number.isInteger(data.year) || data.year < 2000 || data.year > 2100) {
      errors.push('Year must be between 2000 and 2100.');
    }
  }
  Object.entries(TEXT_LIMITS).forEach(([key, max]) => {
    if (!has(key)) return;
    if (typeof input[key] !== 'string' || input[key].length > max) {
      errors.push(`${key} must be text of up to ${max} characters.`);
    } else {
      data[key] = input[key].trim();
    }
  });
  if (has('volunteers')) {
    const empty = input.volunteers === null || input.volunteers === '';
    data.volunteers = empty ? null : Number(input.volunteers);
    if (!empty && (!Number.isInteger(data.volunteers) || data.volunteers < 0)) {
      errors.push('Volunteers must be a whole number.');
    }
  }
  if (has('thumbnail')) {
    data.thumbnail = input.thumbnail === null ? null : parseAsset(input.thumbnail);
    if (input.thumbnail !== null && !data.thumbnail) errors.push('The cover image is not valid.');
  }
  if (has('gallery')) {
    const gallery = Array.isArray(input.gallery) ? input.gallery.map(parseAsset) : [null];
    if (gallery.length > MAX_GALLERY) errors.push(`The gallery can hold up to ${MAX_GALLERY} images.`);
    if (gallery.includes(null)) errors.push('One or more gallery images are not valid.');
    data.gallery = gallery;
  }
  if (has('isPublished')) {
    if (typeof input.isPublished !== 'boolean') errors.push('isPublished must be true or false.');
    data.isPublished = input.isPublished;
  }

  if (errors.length) throw new ApiError(400, errors.join(' '), errors);
  return data;
};

module.exports = { validateActivity, parseIsoDate };
