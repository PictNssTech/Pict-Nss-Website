/**
 * Building blocks for checking the content sent by the admin panel.
 * Unknown fields are always dropped.
 */
const { z } = require('zod');
const { LOCAL_PREFIX } = require('../services/media.service');

const text = (max) => z.string('must be text').trim().max(max, `must be ${max} characters or fewer`);
const requiredText = (max, min = 1) => text(max).min(min, min > 1 ? `must be at least ${min} characters` : 'is required');
const wholeNumber = (min = 0, max = 1000000) =>
  z
    .number('must be a number')
    .int('must be a whole number')
    .min(min, `must be ${min} or more`)
    .max(max, `must be ${max} or less`);
const listOf = (item, max) => z.array(item, 'must be a list').max(max, `can have up to ${max} entries`);

const parseIsoDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  // The second check rejects dates that roll over, such as 2027-02-31
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value) ? parsed : null;
};

const date = z.string('is required').transform((value, ctx) => {
  const parsed = parseIsoDate(value);
  if (!parsed) ctx.addIssue({ code: 'custom', message: 'must be a real date (YYYY-MM-DD)' });
  return parsed;
});

// A stored file. The url can also be a path on the website itself, such as
// /about/photo.jpg. The publicId is limited to the module's own folder, because it
// decides which file a later delete removes.
const asset = (folder) =>
  z.object(
    {
      url: z.string().max(2000).regex(/^(https?:\/\/|\/(?![/\\]))/, 'must be a web address'),
      publicId: z
        .string()
        .max(500)
        .refine((id) => [`${folder}/`, `${LOCAL_PREFIX}${folder}/`].some((p) => id.startsWith(p)) && !id.includes('..'), 'is not a file of this module')
        .optional(),
      resourceType: z.enum(['image', 'video']).optional(),
      format: z.string().max(10).optional(),
      bytes: z.number().optional()
    },
    'is not a valid file'
  );

// Fields every kind of content has
const baseFields = {
  title: requiredText(200, 3),
  year: wholeNumber(2000, 2100),
  eventDate: date,
  dateText: text(100).optional(),
  isPublished: z.boolean('must be true or false').optional()
};

module.exports = { z, text, requiredText, wholeNumber, listOf, date, parseIsoDate, asset, baseFields };
