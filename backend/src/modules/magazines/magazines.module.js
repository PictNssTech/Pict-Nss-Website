const mongoose = require('mongoose');
const { createContentModule } = require('../../content/contentModule');
const { contentSchema, assetSchema, optionalText } = require('../../content/contentSchema');
const { z, baseFields, text, requiredText, listOf, asset } = require('../../content/fields');

const file = asset('pictnss/magazines');
const image = file.nullable().optional();
const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'must be a colour such as #1E40AF');

const heading = { title: requiredText(200), subtitle: text(200).optional() };
const content = text(10000).optional();

// What each type of page can contain
const page = z.discriminatedUnion(
  'type',
  [
    z.object({ type: z.literal('title'), ...heading, content, image }),
    z.object({
      type: z.literal('message'),
      ...heading,
      author: text(100).optional(),
      designation: text(100).optional(),
      content,
      image
    }),
    z.object({
      type: z.literal('article'),
      ...heading,
      content,
      image,
      stats: listOf(z.object({ label: requiredText(50), value: requiredText(30) }), 12).optional()
    }),
    z.object({
      type: z.literal('gallery'),
      ...heading,
      images: listOf(z.object({ image: file, caption: text(200).optional() }), 30).optional()
    }),
    z.object({
      type: z.literal('team'),
      ...heading,
      members: listOf(z.object({ name: requiredText(100), role: text(100).optional(), image }), 40).optional()
    }),
    z.object({ type: z.literal('closing'), ...heading, content, image })
  ],
  'has an unknown page type'
);

const pageSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    title: String,
    subtitle: String,
    author: String,
    designation: String,
    content: String,
    image: { type: assetSchema, default: null },
    stats: { type: [{ _id: false, label: String, value: String }], default: [] },
    images: { type: [{ _id: false, image: assetSchema, caption: String }], default: [] },
    members: { type: [{ _id: false, name: String, role: String, image: assetSchema }], default: [] }
  },
  { _id: false }
);

const monthAndYear = ({ eventDate }) =>
  eventDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

const Magazine = mongoose.model(
  'Magazine',
  contentSchema(
    {
      subtitle: optionalText,
      description: optionalText,
      accentColor: { type: String, default: '#1E40AF' },
      secondaryAccent: { type: String, default: '#DC2626' },
      coverImage: { type: assetSchema, default: null },
      pdfFile: { type: assetSchema, default: null },
      pages: { type: [pageSchema], default: [] }
    },
    { describeDate: monthAndYear }
  )
);

const presentPage = (item, index) => ({
  pageNum: index + 1,
  type: item.type,
  title: item.title,
  subtitle: item.subtitle,
  author: item.author,
  designation: item.designation,
  content: item.content,
  image: item.image?.url,
  ...(item.stats.length && { stats: item.stats }),
  ...(item.type === 'gallery' && { images: item.images.map((i) => ({ src: i.image.url, caption: i.caption })) }),
  ...(item.type === 'team' && {
    members: item.members.map((m) => ({ name: m.name, role: m.role, image: m.image?.url }))
  })
});

module.exports = createContentModule({
  name: 'magazines',
  singular: 'Magazine',
  Model: Magazine,
  makeSlug: (data) => `mag-${data.year}`,
  fields: {
    ...baseFields,
    subtitle: text(200).optional(),
    description: text(5000).optional(),
    accentColor: color.optional(),
    secondaryAccent: color.optional(),
    coverImage: file.nullable().optional(),
    pdfFile: file.nullable().optional(),
    pages: listOf(page, 200).optional()
  },
  // Otherwise the website would show a magazine nobody can open
  check: ({ isPublished, pages, pdfFile }) =>
    isPublished && !pages.length && !pdfFile ? 'Add a PDF or at least one page before showing it on the website.' : null,
  assetPaths: ['coverImage', 'pdfFile', 'pages.image', 'pages.images.image', 'pages.members.image'],
  uploadKinds: ['image', 'pdf'],
  searchFields: ['title', 'subtitle', 'description'],
  present: (doc) => ({
    subtitle: doc.subtitle,
    description: doc.description,
    publishDate: doc.displayDate,
    accentColor: doc.accentColor,
    secondaryAccent: doc.secondaryAccent,
    coverImage: doc.coverImage?.url || '',
    pdfUrl: doc.pdfFile?.url || '',
    totalPages: doc.pages.length,
    pages: doc.pages.map(presentPage)
  })
});
