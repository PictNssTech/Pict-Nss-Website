const mongoose = require('mongoose');
const { createContentModule } = require('../../content/contentModule');
const { contentSchema, assetSchema, optionalText } = require('../../content/contentSchema');
const { z, baseFields, text, requiredText, wholeNumber, asset } = require('../../content/fields');

const GROUPS = ['Program Officers', 'Core Team', 'Technical Team', 'Alumni'];
const file = asset('pictnss/team');

// Academic years start in July: 2026 is shown as "2026–27"
const academicYear = ({ year }) => `${year}–${String(year + 1).slice(-2)}`;

// The title is the member's name
const Member = mongoose.model(
  'Member',
  contentSchema(
    {
      role: { type: String, required: true },
      group: { type: String, enum: GROUPS, required: true },
      order: { type: Number, default: 1 },
      department: optionalText,
      linkedin: optionalText,
      photo: { type: assetSchema, default: null }
    },
    { describeDate: academicYear }
  )
);

module.exports = createContentModule({
  name: 'team',
  singular: 'Team member',
  Model: Member,
  fields: {
    title: requiredText(100, 2),
    year: baseFields.year,
    isPublished: baseFields.isPublished,
    role: requiredText(100),
    group: z.enum(GROUPS, `must be one of: ${GROUPS.join(', ')}`),
    order: wholeNumber(1, 999).optional(),
    department: text(100).optional(),
    linkedin: text(300)
      .regex(/^(https:\/\/([a-z]+\.)?linkedin\.com\/\S+)?$/i, 'must be a link that starts with https://www.linkedin.com/')
      .optional(),
    photo: file.nullable().optional()
  },
  derive: ({ year }) => (year ? { eventDate: new Date(Date.UTC(year, 6, 1)) } : {}),
  sort: { year: -1, group: 1, order: 1, _id: 1 },
  assetPaths: ['photo'],
  searchFields: ['title', 'role'],
  filters: ['group'],
  present: (doc) => ({
    role: doc.role,
    group: doc.group,
    order: doc.order,
    department: doc.department,
    linkedin: doc.linkedin,
    thumbnail: doc.photo?.url || ''
  })
});
