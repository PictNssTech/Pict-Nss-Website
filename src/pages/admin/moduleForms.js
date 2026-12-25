/**
 * The form shown for each kind of content. Field names match the backend.
 *
 * Field types: text, url, area, number, date, year, select, color, checkbox,
 *   file   one upload
 *   files  several uploads
 *   lines  a list of texts, one per line
 *   rows   a list of small groups of fields
 *   pages  magazine pages (each page type has its own fields)
 * Fields with "half" or "third" share a row. "only" limits a field to creating or editing.
 */
const title = { key: 'title', label: 'Title', type: 'text', required: true, minLength: 3, max: 200 };
const eventDate = { key: 'eventDate', label: 'Date', type: 'date', required: true, width: 'third' };
const year = { key: 'year', label: 'Year', type: 'year', required: true, width: 'third', hint: 'The year page it appears on' };
const dateText = {
  key: 'dateText',
  label: 'Date wording',
  type: 'text',
  max: 100,
  width: 'third',
  hint: 'Optional, replaces the date shown on the website'
};
const location = { key: 'location', label: 'Location', type: 'text', max: 300, width: 'half' };
const volunteers = { key: 'volunteers', label: 'Volunteer count', type: 'number', width: 'half' };
const shortDescription = { key: 'shortDescription', label: 'Short description', type: 'area', rows: 2, max: 500, hint: 'Shown on cards' };
const description = { key: 'description', label: 'Full description', type: 'area', rows: 6, max: 20000, hint: 'Leave an empty line between paragraphs' };
const cover = { key: 'thumbnail', label: 'Cover image', type: 'file', hint: 'Without one, the first gallery image is used' };
const photos = { key: 'gallery', label: 'Gallery images', type: 'files' };
const isPublished = { key: 'isPublished', label: 'Show on the website', type: 'checkbox' };

const pageHeading = [
  { key: 'title', label: 'Page title', type: 'text', required: true, max: 200, width: 'half' },
  { key: 'subtitle', label: 'Subtitle', type: 'text', max: 200, width: 'half' }
];
const pageText = { key: 'content', label: 'Text', type: 'area', rows: 4, max: 10000 };
const pageImage = { key: 'image', label: 'Image', type: 'file' };

export const PAGE_TYPES = {
  title: { label: 'Title page', fields: [...pageHeading, pageText, pageImage] },
  message: {
    label: 'Message',
    fields: [
      ...pageHeading,
      { key: 'author', label: 'From', type: 'text', max: 100, width: 'half' },
      { key: 'designation', label: 'Designation', type: 'text', max: 100, width: 'half' },
      pageText,
      pageImage
    ]
  },
  article: {
    label: 'Article',
    fields: [
      ...pageHeading,
      pageText,
      pageImage,
      {
        key: 'stats',
        label: 'Numbers',
        type: 'rows',
        addLabel: 'Add number',
        fields: [
          { key: 'label', label: 'Label', type: 'text', required: true, max: 50, width: 'half' },
          { key: 'value', label: 'Value', type: 'text', required: true, max: 30, width: 'half' }
        ]
      }
    ]
  },
  gallery: {
    label: 'Photos',
    fields: [
      ...pageHeading,
      {
        key: 'images',
        label: 'Photos',
        type: 'rows',
        addLabel: 'Add photo',
        fields: [
          { key: 'image', label: 'Photo', type: 'file', required: true },
          { key: 'caption', label: 'Caption', type: 'text', max: 200 }
        ]
      }
    ]
  },
  team: {
    label: 'Team',
    fields: [
      ...pageHeading,
      {
        key: 'members',
        label: 'Members',
        type: 'rows',
        addLabel: 'Add member',
        fields: [
          { key: 'name', label: 'Name', type: 'text', required: true, max: 100, width: 'half' },
          { key: 'role', label: 'Role', type: 'text', max: 100, width: 'half' },
          { key: 'image', label: 'Photo', type: 'file' }
        ]
      }
    ]
  },
  closing: { label: 'Closing page', fields: [...pageHeading, pageText, pageImage] }
};

export const TEAM_GROUPS = ['Program Officers', 'Core Team', 'Technical Team', 'Alumni'];

export const MODULE_FORMS = {
  activities: [
    title,
    eventDate,
    year,
    dateText,
    location,
    volunteers,
    shortDescription,
    description,
    { key: 'objective', label: 'Objective', type: 'area', rows: 3, max: 5000, width: 'half' },
    { key: 'outcome', label: 'Outcome', type: 'area', rows: 3, max: 5000, width: 'half' },
    cover,
    photos,
    isPublished
  ],
  camps: [
    title,
    { ...eventDate, label: 'Start date' },
    { key: 'endDate', label: 'End date', type: 'date', width: 'third' },
    year,
    { ...dateText, width: undefined },
    location,
    volunteers,
    shortDescription,
    description,
    {
      key: 'stats',
      label: 'Camp numbers',
      type: 'group',
      fields: [
        { key: 'totalActivities', label: 'Activities', type: 'number', width: 'half' },
        { key: 'totalVolunteers', label: 'Volunteers', type: 'number', width: 'half' },
        { key: 'villagesCovered', label: 'Villages', type: 'number', width: 'half' },
        { key: 'durationDays', label: 'Days', type: 'number', width: 'half' }
      ]
    },
    { key: 'objectives', label: 'Objectives', type: 'lines', width: 'half' },
    { key: 'outcomes', label: 'Outcomes', type: 'lines', width: 'half' },
    {
      key: 'schedule',
      label: 'Day-wise schedule',
      type: 'rows',
      addLabel: 'Add day',
      newRow: (count) => ({ day: `Day ${count + 1}` }),
      fields: [
        { key: 'day', label: 'Day', type: 'text', required: true, max: 100 },
        { key: 'summary', label: 'What happened', type: 'area', rows: 3, required: true, max: 3000 }
      ]
    },
    {
      key: 'testimonials',
      label: 'Testimonials',
      type: 'rows',
      addLabel: 'Add testimonial',
      fields: [
        { key: 'name', label: 'Name', type: 'text', required: true, max: 100, width: 'half' },
        { key: 'role', label: 'Role', type: 'text', max: 100, width: 'half' },
        { key: 'quote', label: 'Quote', type: 'area', rows: 2, required: true, max: 2000 }
      ]
    },
    cover,
    photos,
    isPublished
  ],
  schoolteaching: [
    title,
    eventDate,
    year,
    { key: 'weekLabel', label: 'Week label', type: 'text', required: true, max: 50, width: 'third', placeholder: 'e.g. Week 27' },
    { key: 'schoolName', label: 'School', type: 'text', max: 200, width: 'half' },
    { key: 'targetClass', label: 'Class', type: 'text', max: 100, width: 'half', placeholder: 'e.g. 1st - 7th Standard' },
    { key: 'subject', label: 'Subject', type: 'text', max: 200, width: 'half' },
    volunteers,
    shortDescription,
    description,
    { key: 'learningOutcome', label: 'Learning outcome', type: 'area', rows: 3, max: 5000 },
    {
      key: 'classActivities',
      label: 'Activities by class',
      type: 'rows',
      addLabel: 'Add class',
      fields: [
        { key: 'standard', label: 'Class', type: 'text', required: true, max: 100 },
        { key: 'activity', label: 'Activity', type: 'area', rows: 2, required: true, max: 1000 }
      ]
    },
    cover,
    { ...photos, label: 'Gallery images and videos', accept: ['image', 'video'] },
    isPublished
  ],
  gallery: [
    title,
    eventDate,
    year,
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      width: 'third',
      options: ['Activities', 'NSS Camp', 'School Teaching', 'General']
    },
    { key: 'images', label: 'Photos', type: 'files', required: true, only: 'create', hint: 'Each photo becomes its own gallery entry' },
    { key: 'image', label: 'Photo', type: 'file', required: true, only: 'edit' },
    isPublished
  ],
  magazine: [
    title,
    { ...eventDate, label: 'Publish date', hint: 'Shown as month and year' },
    year,
    dateText,
    { key: 'subtitle', label: 'Subtitle', type: 'text', max: 200 },
    { ...description, rows: 3, max: 5000 },
    { key: 'coverImage', label: 'Cover image', type: 'file' },
    { key: 'pdfFile', label: 'PDF of the magazine', type: 'file', accept: ['pdf'] },
    { key: 'pages', label: 'Pages', type: 'pages', hint: 'Optional when you add a PDF' },
    isPublished
  ],
  blogs: [
    title,
    { key: 'author', label: 'Author', type: 'text', required: true, max: 100, width: 'third' },
    eventDate,
    { key: 'category', label: 'Category', type: 'text', max: 50, width: 'third', placeholder: 'e.g. NSS Camp' },
    { ...shortDescription, label: 'Short summary' },
    { ...description, label: 'Full text', rows: 14, max: 30000, required: true },
    { ...cover, label: 'Cover photo', hint: 'Without one, the first of the other photos is used' },
    { ...photos, label: 'More photos' },
    isPublished
  ],
  team: [
    { ...title, label: 'Name', minLength: 2, max: 100 },
    { key: 'role', label: 'Role', type: 'text', required: true, max: 100, placeholder: 'e.g. Technical Head' },
    { key: 'group', label: 'Group', type: 'select', width: 'third', options: TEAM_GROUPS },
    { ...year, label: 'Starting year', hint: '2026 means the 2026–27 team' },
    { key: 'order', label: 'Position', type: 'number', min: 1, width: 'third', hint: '1 is shown first in the group' },
    { key: 'department', label: 'Department', type: 'text', max: 100, width: 'half' },
    { key: 'linkedin', label: 'LinkedIn', type: 'url', max: 300, width: 'half', placeholder: 'https://www.linkedin.com/in/...' },
    { key: 'photo', label: 'Photo', type: 'file' },
    isPublished
  ]
};

const DEFAULTS = {
  gallery: { category: 'Activities' },
  team: { group: 'Core Team', order: 1 }
};

// Values a new record starts with
export const newFormData = (moduleKey) => ({
  ...(MODULE_FORMS[moduleKey].some(({ key }) => key === 'year') && { year: new Date().getFullYear() }),
  isPublished: true,
  ...DEFAULTS[moduleKey]
});
