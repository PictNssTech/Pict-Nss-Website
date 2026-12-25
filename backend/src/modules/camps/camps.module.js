const mongoose = require('mongoose');
const { createContentModule } = require('../../content/contentModule');
const { contentSchema, assetSchema, optionalText } = require('../../content/contentSchema');
const { z, baseFields, text, requiredText, wholeNumber, listOf, date, asset } = require('../../content/fields');

const file = asset('pictnss/camps');
const STATS = ['totalActivities', 'totalVolunteers', 'villagesCovered', 'durationDays'];

// "23 January – 29 January 2026"
const describeDates = ({ eventDate, endDate }) => {
  const format = (value, withYear) =>
    value.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      ...(withYear && { year: 'numeric' }),
      timeZone: 'UTC'
    });
  if (!endDate || endDate.getTime() === eventDate.getTime()) return format(eventDate, true);
  const crossesYear = eventDate.getUTCFullYear() !== endDate.getUTCFullYear();
  return `${format(eventDate, crossesYear)} – ${format(endDate, true)}`;
};

const Camp = mongoose.model(
  'Camp',
  contentSchema(
    {
      endDate: { type: Date, default: null },
      location: optionalText,
      volunteers: { type: Number, default: null },
      shortDescription: optionalText,
      description: optionalText,
      objectives: { type: [String], default: [] },
      outcomes: { type: [String], default: [] },
      stats: Object.fromEntries(STATS.map((key) => [key, { type: Number, default: null }])),
      schedule: { type: [{ _id: false, day: String, summary: String }], default: [] },
      testimonials: { type: [{ _id: false, name: String, role: String, quote: String }], default: [] },
      thumbnail: { type: assetSchema, default: null },
      gallery: { type: [assetSchema], default: [] }
    },
    { describeDate: describeDates }
  )
);

module.exports = createContentModule({
  name: 'camps',
  singular: 'Camp',
  Model: Camp,
  fields: {
    ...baseFields,
    endDate: date.nullable().optional(),
    location: text(300).optional(),
    volunteers: wholeNumber().nullable().optional(),
    shortDescription: text(500).optional(),
    description: text(20000).optional(),
    objectives: listOf(requiredText(500), 30).optional(),
    outcomes: listOf(requiredText(500), 30).optional(),
    stats: z.object(Object.fromEntries(STATS.map((key) => [key, wholeNumber().nullable().optional()]))).optional(),
    schedule: listOf(z.object({ day: requiredText(100), summary: requiredText(3000) }), 31).optional(),
    testimonials: listOf(
      z.object({ name: requiredText(100), role: text(100).optional(), quote: requiredText(2000) }),
      30
    ).optional(),
    thumbnail: file.nullable().optional(),
    gallery: listOf(file, 60).optional()
  },
  check: ({ eventDate, endDate }) =>
    endDate && endDate < eventDate ? 'The end date cannot be before the start date.' : null,
  assetPaths: ['thumbnail', 'gallery'],
  searchFields: ['title', 'location', 'shortDescription'],
  present: (doc) => ({
    dates: doc.displayDate,
    location: doc.location,
    volunteers: doc.volunteers,
    shortDescription: doc.shortDescription,
    description: doc.description,
    objectives: doc.objectives,
    outcomes: doc.outcomes,
    stats: doc.stats,
    schedule: doc.schedule,
    testimonials: doc.testimonials,
    thumbnail: doc.thumbnail?.url || doc.gallery[0]?.url || '',
    gallery: doc.gallery.map((item) => item.url)
  })
});
