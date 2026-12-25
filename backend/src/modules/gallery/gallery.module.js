const mongoose = require('mongoose');
const { createContentModule } = require('../../content/contentModule');
const { contentSchema, assetSchema } = require('../../content/contentSchema');
const { z, baseFields, listOf, asset } = require('../../content/fields');

const CATEGORIES = ['Activities', 'NSS Camp', 'School Teaching', 'General'];
const file = asset('pictnss/gallery');
const newSlug = () => new mongoose.Types.ObjectId().toString();

const Photo = mongoose.model(
  'Photo',
  contentSchema({
    category: { type: String, enum: CATEGORIES, required: true },
    image: { type: assetSchema, required: true }
  })
);

const fields = {
  ...baseFields,
  category: z.enum(CATEGORIES, `must be one of: ${CATEGORIES.join(', ')}`),
  image: file
};

module.exports = createContentModule({
  name: 'gallery',
  singular: 'Photo',
  Model: Photo,
  fields,
  assetPaths: ['image'],
  searchFields: ['title', 'category'],
  filters: ['category'],
  makeSlug: newSlug,
  present: (doc) => ({ category: doc.category, src: doc.image.url }),
  extendAdmin: (router, { validate, log, presentAdmin, send, asyncHandler }) => {
    const { image, ...shared } = fields;
    const bulkShape = z.object({ ...shared, images: listOf(file, 60).min(1, 'needs at least one photo') });

    // Adds several photos that share a title, category and date
    router.post('/bulk', asyncHandler(async (req, res) => {
      const { images, ...common } = validate(bulkShape, req.body);
      const photos = await Photo.insertMany(
        images.map((item) => ({ ...common, image: item, slug: newSlug(), createdBy: req.admin.id }))
      );
      await log(req, 'create', photos);
      send(res, 201, photos.map(presentAdmin), `${photos.length} photo(s) added.`);
    }));
  }
});
