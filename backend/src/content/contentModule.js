const express = require('express');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const receiveFiles = require('../middlewares/upload.middleware');
const requireStrings = require('../middlewares/requireStrings.middleware');
const { KINDS, uploadFiles, deleteFiles } = require('../services/media.service');
const { recordChange } = require('../modules/audit/audit.service');
const { z, parseIsoDate } = require('./fields');

const MAX_PAGE_SIZE = 1000;
const NEWEST_FIRST = { eventDate: -1, _id: -1 };
const INTERNAL_FIELDS = ['_id', '__v', 'slug', 'createdBy', 'createdAt', 'updatedAt'];

const send = (res, status, data, message) => res.status(status).json(new ApiResponse(status, data, message));

// Lets "2026-27" match "2026–27", since the long dash is hard to type
const comparable = (text) => text.trim().toLowerCase().replace(/[–—]/g, '-');

const slugWords = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 80)
    .replace(/^_+|_+$/g, '');

// Collects every uploaded file inside a record, however deeply nested
const uploadedAssets = (value) => {
  if (!value || typeof value !== 'object' || value instanceof Date) return [];
  if (value.publicId) return [value];
  return Object.values(value).flatMap(uploadedAssets);
};

/**
 * Creates the admin and public routes for one kind of content.
 *
 *   name         URL name, e.g. "activities"
 *   singular     used in messages, e.g. "Activity"
 *   Model        mongoose model made with contentSchema()
 *   fields       zod fields accepted from the admin panel
 *   derive       optional (data) => stored values worked out from the sent ones
 *   sort         order of the records, newest first by default
 *   check        optional rule that needs several fields; returns an error message
 *   present      (doc) => what the website pages use
 *   assetPaths   fields that hold uploaded files
 *   uploadKinds  allowed uploads: image, video, pdf
 *   searchFields fields searched by ?search=
 *   filters      extra exact-match query filters, e.g. ["category"]
 *   makeSlug     (data) => public id for a new record
 *   extendAdmin  optional (router, helpers) => adds routes of its own
 */
const createContentModule = ({
  name,
  singular,
  Model,
  fields,
  derive = () => ({}),
  sort = NEWEST_FIRST,
  check = () => null,
  present,
  assetPaths,
  uploadKinds = ['image'],
  searchFields = ['title'],
  filters = [],
  makeSlug = (data) => `${data.year}_${slugWords(data.title) || slugWords(singular)}`,
  extendAdmin
}) => {
  const folder = `pictnss/${name}`;
  const createShape = z.object(fields);
  const updateShape = createShape.partial();

  const validate = (shape, body) => {
    const result = shape.safeParse(body ?? {});
    if (result.success) return { ...result.data, ...derive(result.data) };
    const errors = result.error.issues.map((issue) => `${issue.path.join('.') || 'Request'} ${issue.message}`);
    throw new ApiError(400, `${errors.join('. ')}.`, errors);
  };

  const applyCheck = (doc) => {
    const problem = check(doc);
    if (problem) throw new ApiError(400, problem, [problem]);
  };

  const presentPublic = (doc) => ({
    id: doc.slug,
    _id: doc._id,
    year: doc.year,
    title: doc.title,
    date: doc.displayDate,
    eventDate: doc.eventDate.toISOString().slice(0, 10),
    ...present(doc)
  });

  // "form" holds the stored values exactly as the admin form sends them back
  const presentAdmin = (doc) => {
    const form = JSON.parse(JSON.stringify(doc.toObject()), (key, value) =>
      typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T00:00:00\.000Z$/.test(value) ? value.slice(0, 10) : value
    );
    INTERNAL_FIELDS.forEach((key) => delete form[key]);
    return { ...presentPublic(doc), isPublished: doc.isPublished, form };
  };

  // Accepts the public id (slug) or the MongoDB _id
  const findRecord = async (id, filter = {}) => {
    const match = /^[0-9a-f]{24}$/i.test(id) ? { $or: [{ slug: id }, { _id: id }] } : { slug: id };
    const doc = await Model.findOne({ ...match, ...filter });
    if (!doc) throw new ApiError(404, `${singular} not found.`);
    return doc;
  };

  const createRecord = async (data) => {
    const base = makeSlug(data);
    for (let n = 1; n <= 50; n += 1) {
      const doc = new Model({ ...data, slug: n === 1 ? base : `${base}_${n}` });
      applyCheck(doc);
      try {
        return await doc.save();
      } catch (err) {
        if (err.code !== 11000) throw err; // 11000: this slug is taken, try the next
      }
    }
    throw new ApiError(409, 'Too many records share this title and year. Please change the title.');
  };

  // Deletes uploaded files from storage once no record uses them any more
  const cleanUpFiles = async (assets) => {
    const candidates = new Map(assets.map((item) => [item.publicId, item]));
    if (!candidates.size) return;
    const ids = [...candidates.keys()];
    const inUse = await Model.find({ $or: assetPaths.map((path) => ({ [`${path}.publicId`]: { $in: ids } })) });
    inUse.flatMap((doc) => uploadedAssets(doc.toObject())).forEach((item) => candidates.delete(item.publicId));
    await deleteFiles([...candidates.values()]);
  };

  const log = (req, action, docs) => recordChange(req.admin, action, name, docs);

  const removeRecords = async (req, docs) => {
    await Model.deleteMany({ _id: { $in: docs.map((doc) => doc._id) } });
    await cleanUpFiles(docs.flatMap((doc) => uploadedAssets(doc.toObject())));
    await log(req, 'delete', docs);
    return { deletedIds: docs.map((doc) => doc.slug) };
  };

  // --- Admin ---

  const adminRoutes = express.Router();

  adminRoutes.get('/', asyncHandler(async (req, res) => {
    const docs = await Model.find().sort(sort);
    send(res, 200, docs.map(presentAdmin));
  }));

  adminRoutes.post('/', asyncHandler(async (req, res) => {
    const doc = await createRecord({ ...validate(createShape, req.body), createdBy: req.admin.id });
    await log(req, 'create', [doc]);
    send(res, 201, presentAdmin(doc), `${singular} created.`);
  }));

  extendAdmin?.(adminRoutes, { validate, folder, log, presentAdmin, send, asyncHandler });

  // Must stay above /:id, or "by-title-date" would be read as an id.
  // Body: { title, date }  (date: YYYY-MM-DD, or as shown on the site)
  adminRoutes.delete('/by-title-date', requireStrings('title', 'date'), asyncHandler(async (req, res) => {
    const title = comparable(req.body.title);
    const date = comparable(req.body.date);
    const isoDate = parseIsoDate(date);

    const matches = (await Model.find()).filter(
      (doc) =>
        comparable(doc.title) === title &&
        (isoDate ? doc.eventDate.getTime() === isoDate.getTime() : comparable(doc.displayDate) === date)
    );
    if (!matches.length) throw new ApiError(404, 'No record matches that title and date.');
    if (matches.length > 1 && req.query.force !== 'true') {
      throw new ApiError(409, `${matches.length} records match that title and date.`, matches.map((doc) => doc.slug));
    }
    send(res, 200, await removeRecords(req, matches), `${singular} deleted.`);
  }));

  adminRoutes.get('/:id', asyncHandler(async (req, res) => {
    send(res, 200, presentAdmin(await findRecord(req.params.id)));
  }));

  adminRoutes.patch('/:id', asyncHandler(async (req, res) => {
    const data = validate(updateShape, req.body);
    const doc = await findRecord(req.params.id);
    const before = uploadedAssets(doc.toObject());
    doc.set(data);
    applyCheck(doc);
    await doc.save();
    await cleanUpFiles(before);
    await log(req, 'update', [doc]);
    send(res, 200, presentAdmin(doc), `${singular} updated.`);
  }));

  adminRoutes.delete('/:id', asyncHandler(async (req, res) => {
    send(res, 200, await removeRecords(req, [await findRecord(req.params.id)]), `${singular} deleted.`);
  }));

  // POST /api/v1/admin/uploads/<name>  (multipart field: files)
  const uploadRoute = [
    receiveFiles(Math.max(...uploadKinds.map((kind) => KINDS[kind].maxMb))),
    asyncHandler(async (req, res) => {
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      send(res, 201, await uploadFiles(req.files, { folder, kinds: uploadKinds, baseUrl }), 'Files uploaded.');
    })
  ];

  // --- Public ---

  const publicRoutes = express.Router();

  const positiveInt = (value, fallback, max) => {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? Math.min(number, max) : fallback;
  };

  // ?year= &search= &page= &limit=
  publicRoutes.get('/', asyncHandler(async (req, res) => {
    const { year, search } = req.query;
    const filter = { isPublished: true };

    if (year !== undefined) {
      if (typeof year !== 'string' || !/^\d{4}$/.test(year)) throw new ApiError(400, 'Year must have four digits.');
      filter.year = Number(year);
    }
    filters.forEach((key) => {
      if (typeof req.query[key] === 'string') filter[key] = req.query[key];
    });
    if (typeof search === 'string' && search.trim()) {
      const pattern = search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = searchFields.map((key) => ({ [key]: { $regex: pattern, $options: 'i' } }));
    }

    const limit = positiveInt(req.query.limit, 20, MAX_PAGE_SIZE);
    const page = positiveInt(req.query.page, 1, 100000);
    const [docs, total] = await Promise.all([
      Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
      Model.countDocuments(filter)
    ]);
    send(res, 200, { items: docs.map(presentPublic), total, page, limit });
  }));

  publicRoutes.get('/years', asyncHandler(async (req, res) => {
    const years = await Model.distinct('year', { isPublished: true });
    send(res, 200, years.sort((a, b) => b - a));
  }));

  // The values the public list can be filtered by, and how many records there are, e.g.
  // { year: [2026], category: ["General"], total: 5, counts: { category: { General: 5 } } }
  if (filters.length) {
    publicRoutes.get('/filters', asyncHandler(async (req, res) => {
      const published = { isPublished: true };
      const [year, total, ...groups] = await Promise.all([
        Model.distinct('year', published),
        Model.countDocuments(published),
        ...filters.map((key) =>
          Model.aggregate([{ $match: published }, { $group: { _id: `$${key}`, count: { $sum: 1 } } }, { $sort: { _id: 1 } }])
        )
      ]);
      const named = groups.map((group) => group.filter(({ _id }) => _id));
      const values = Object.fromEntries(filters.map((key, index) => [key, named[index].map(({ _id }) => _id)]));
      const counts = Object.fromEntries(
        filters.map((key, index) => [key, Object.fromEntries(named[index].map(({ _id, count }) => [_id, count]))])
      );
      send(res, 200, { year: year.sort((a, b) => b - a), ...values, total, counts });
    }));
  }

  publicRoutes.get('/:id', asyncHandler(async (req, res) => {
    send(res, 200, presentPublic(await findRecord(req.params.id, { isPublished: true })));
  }));

  return { name, Model, adminRoutes, publicRoutes, uploadRoute };
};

module.exports = { createContentModule, slugWords };
