const mongoose = require('mongoose');
const { createContentModule } = require('../../content/contentModule');
const { contentSchema, assetSchema, optionalText } = require('../../content/contentSchema');
const { baseFields, text, wholeNumber, listOf, asset } = require('../../content/fields');

const file = asset('pictnss/activities');

const Activity = mongoose.model(
  'Activity',
  contentSchema({
    location: optionalText,
    volunteers: { type: Number, default: null },
    shortDescription: optionalText,
    description: optionalText,
    objective: optionalText,
    outcome: optionalText,
    thumbnail: { type: assetSchema, default: null },
    gallery: { type: [assetSchema], default: [] }
  })
);

module.exports = createContentModule({
  name: 'activities',
  singular: 'Activity',
  Model: Activity,
  fields: {
    ...baseFields,
    location: text(300).optional(),
    volunteers: wholeNumber().nullable().optional(),
    shortDescription: text(500).optional(),
    description: text(20000).optional(),
    objective: text(5000).optional(),
    outcome: text(5000).optional(),
    thumbnail: file.nullable().optional(),
    gallery: listOf(file, 60).optional()
  },
  assetPaths: ['thumbnail', 'gallery'],
  searchFields: ['title', 'location', 'shortDescription'],
  present: (doc) => ({
    location: doc.location,
    volunteers: doc.volunteers,
    shortDescription: doc.shortDescription,
    description: doc.description,
    objective: doc.objective,
    outcome: doc.outcome,
    thumbnail: doc.thumbnail?.url || doc.gallery[0]?.url || '',
    gallery: doc.gallery.map((item) => item.url)
  })
});
