const mongoose = require('mongoose');
const { createContentModule, slugWords } = require('../../content/contentModule');
const { contentSchema, assetSchema, optionalText } = require('../../content/contentSchema');
const { z, baseFields, text, requiredText, wholeNumber, listOf, asset } = require('../../content/fields');

const file = asset('pictnss/school-teaching');

const TeachingSession = mongoose.model(
  'TeachingSession',
  contentSchema({
    weekLabel: { type: String, required: true },
    schoolName: optionalText,
    targetClass: optionalText,
    subject: optionalText,
    volunteers: { type: Number, default: null },
    shortDescription: optionalText,
    description: optionalText,
    learningOutcome: optionalText,
    classActivities: { type: [{ _id: false, standard: String, activity: String }], default: [] },
    thumbnail: { type: assetSchema, default: null },
    gallery: { type: [assetSchema], default: [] }
  })
);

module.exports = createContentModule({
  name: 'school-teaching',
  singular: 'Session',
  Model: TeachingSession,
  makeSlug: (data) => `${data.year}_${slugWords(data.weekLabel) || 'session'}`,
  fields: {
    ...baseFields,
    weekLabel: requiredText(50),
    schoolName: text(200).optional(),
    targetClass: text(100).optional(),
    subject: text(200).optional(),
    volunteers: wholeNumber().nullable().optional(),
    shortDescription: text(500).optional(),
    description: text(20000).optional(),
    learningOutcome: text(5000).optional(),
    classActivities: listOf(z.object({ standard: requiredText(100), activity: requiredText(1000) }), 30).optional(),
    thumbnail: file.nullable().optional(),
    gallery: listOf(file, 60).optional()
  },
  assetPaths: ['thumbnail', 'gallery'],
  uploadKinds: ['image', 'video'],
  searchFields: ['title', 'schoolName', 'subject', 'shortDescription'],
  present: (doc) => ({
    weekLabel: doc.weekLabel,
    schoolName: doc.schoolName,
    targetClass: doc.targetClass,
    subject: doc.subject,
    volunteers: doc.volunteers,
    shortDescription: doc.shortDescription,
    description: doc.description,
    learningOutcome: doc.learningOutcome,
    classActivities: doc.classActivities,
    // A video cannot be shown as the cover picture
    thumbnail: doc.thumbnail?.url || doc.gallery.find((item) => !/\.mp4$/i.test(item.url))?.url || '',
    gallery: doc.gallery.map((item) => item.url)
  })
});
