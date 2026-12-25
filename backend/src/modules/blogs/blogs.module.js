const mongoose = require('mongoose');
const { createContentModule } = require('../../content/contentModule');
const { contentSchema, assetSchema, optionalText } = require('../../content/contentSchema');
const { baseFields, text, requiredText, listOf, asset } = require('../../content/fields');

const file = asset('pictnss/blogs');
const { year, ...fieldsWithoutYear } = baseFields;

const Blog = mongoose.model(
  'Blog',
  contentSchema({
    author: { type: String, required: true },
    category: optionalText,
    shortDescription: optionalText,
    description: { type: String, required: true },
    thumbnail: { type: assetSchema, default: null },
    gallery: { type: [assetSchema], default: [] }
  })
);

module.exports = createContentModule({
  name: 'blogs',
  singular: 'Blog',
  Model: Blog,
  fields: {
    ...fieldsWithoutYear,
    author: requiredText(100),
    category: text(50).optional(),
    shortDescription: text(500).optional(),
    description: requiredText(30000),
    thumbnail: file.nullable().optional(),
    gallery: listOf(file, 60).optional()
  },
  derive: ({ eventDate }) => (eventDate ? { year: eventDate.getUTCFullYear() } : {}),
  assetPaths: ['thumbnail', 'gallery'],
  searchFields: ['title', 'author', 'category', 'shortDescription', 'description'],
  present: (doc) => ({
    author: doc.author,
    category: doc.category,
    shortDescription: doc.shortDescription,
    description: doc.description,
    thumbnail: doc.thumbnail?.url || doc.gallery[0]?.url || '',
    gallery: doc.gallery.map((item) => item.url)
  })
});
