const Activity = require('./activity.model');
const { validateActivity, parseIsoDate } = require('./activity.validator');
const { deleteImages } = require('../../services/media.service');
const ApiError = require('../../utils/apiError');
const ApiResponse = require('../../utils/apiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const NEWEST_FIRST = { eventDate: -1, _id: -1 };

const send = (res, status, data, message) => res.status(status).json(new ApiResponse(status, data, message));

// Accepts the public id (slug) or the MongoDB _id
const findActivity = async (id, filter = {}) => {
  const match = /^[0-9a-f]{24}$/i.test(id) ? { $or: [{ slug: id }, { _id: id }] } : { slug: id };
  const activity = await Activity.findOne({ ...match, ...filter });
  if (!activity) throw new ApiError(404, 'Activity not found.');
  return activity;
};

const makeSlug = (year, title) => {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 80)
    .replace(/^_+|_+$/g, '');
  return `${year}_${words || 'activity'}`;
};

const createWithUniqueSlug = async (data) => {
  const base = makeSlug(data.year, data.title);
  for (let n = 1; n <= 50; n += 1) {
    try {
      return await Activity.create({ ...data, slug: n === 1 ? base : `${base}_${n}` });
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
  }
  throw new ApiError(409, 'Too many activities share this title and year. Please change the title.');
};

const uploadedIds = (activity) =>
  [activity.thumbnail, ...activity.gallery].map((asset) => asset?.publicId).filter(Boolean);

// Deletes uploaded images from storage once no activity uses them any more
const cleanUpImages = async (publicIds) => {
  const candidates = [...new Set(publicIds)];
  if (!candidates.length) return;
  const stillUsed = await Activity.find({
    $or: [{ 'thumbnail.publicId': { $in: candidates } }, { 'gallery.publicId': { $in: candidates } }]
  });
  const keep = new Set(stillUsed.flatMap(uploadedIds));
  await deleteImages(candidates.filter((id) => !keep.has(id)));
};

// --- Admin ---

const adminList = asyncHandler(async (req, res) => {
  const activities = await Activity.find().sort(NEWEST_FIRST);
  send(res, 200, activities.map((a) => a.toAdmin()));
});

const adminGet = asyncHandler(async (req, res) => {
  send(res, 200, (await findActivity(req.params.id)).toAdmin());
});

const create = asyncHandler(async (req, res) => {
  const activity = await createWithUniqueSlug({ ...validateActivity(req.body), createdBy: req.admin.id });
  send(res, 201, activity.toAdmin(), 'Activity created.');
});

const update = asyncHandler(async (req, res) => {
  const data = validateActivity(req.body, { partial: true });
  const activity = await findActivity(req.params.id);
  const before = uploadedIds(activity);
  activity.set(data);
  await activity.save();
  await cleanUpImages(before);
  send(res, 200, activity.toAdmin(), 'Activity updated.');
});

const removeById = asyncHandler(async (req, res) => {
  const activity = await findActivity(req.params.id);
  await activity.deleteOne();
  await cleanUpImages(uploadedIds(activity));
  send(res, 200, { deletedIds: [activity.slug] }, 'Activity deleted.');
});

// DELETE /by-title-date  { title, date }  (date: YYYY-MM-DD or as shown on the site)
const removeByTitleDate = asyncHandler(async (req, res) => {
  const title = req.body.title.trim().toLowerCase();
  const date = req.body.date.trim().toLowerCase();
  const isoDate = parseIsoDate(date);

  const matches = (await Activity.find()).filter(
    (a) =>
      a.title.trim().toLowerCase() === title &&
      (isoDate ? a.eventDate.getTime() === isoDate.getTime() : a.displayDate.toLowerCase() === date)
  );
  const ids = matches.map((a) => a.slug);

  if (!matches.length) throw new ApiError(404, 'No activity matches that title and date.');
  if (matches.length > 1 && req.query.force !== 'true') {
    throw new ApiError(409, `${matches.length} activities match that title and date.`, ids);
  }

  await Activity.deleteMany({ _id: { $in: matches.map((a) => a._id) } });
  await cleanUpImages(matches.flatMap(uploadedIds));
  send(res, 200, { deletedIds: ids }, 'Activity deleted.');
});

// --- Public ---

const positiveInt = (value, fallback, max) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? Math.min(number, max) : fallback;
};

const publicList = asyncHandler(async (req, res) => {
  const { year, search } = req.query;
  const filter = { isPublished: true };

  if (year !== undefined) {
    if (typeof year !== 'string' || !/^\d{4}$/.test(year)) throw new ApiError(400, 'Year must have four digits.');
    filter.year = Number(year);
  }
  if (typeof search === 'string' && search.trim()) {
    const pattern = search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ['title', 'location', 'shortDescription'].map((key) => ({ [key]: { $regex: pattern, $options: 'i' } }));
  }

  const limit = positiveInt(req.query.limit, 20, 100);
  const page = positiveInt(req.query.page, 1, 100000);
  const [activities, total] = await Promise.all([
    Activity.find(filter).sort(NEWEST_FIRST).skip((page - 1) * limit).limit(limit),
    Activity.countDocuments(filter)
  ]);
  send(res, 200, { items: activities.map((a) => a.toPublic()), total, page, limit });
});

const publicYears = asyncHandler(async (req, res) => {
  const years = await Activity.distinct('year', { isPublished: true });
  send(res, 200, years.sort((a, b) => b - a));
});

const publicGet = asyncHandler(async (req, res) => {
  send(res, 200, (await findActivity(req.params.id, { isPublished: true })).toPublic());
});

module.exports = {
  adminList, adminGet, create, update, removeById, removeByTitleDate, publicList, publicYears, publicGet
};
