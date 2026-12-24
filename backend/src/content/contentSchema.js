const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    // Only set for files uploaded through the admin panel. Files without it are
    // never deleted from storage.
    publicId: String,
    resourceType: String,
    format: String,
    bytes: Number
  },
  { _id: false }
);

const formatDate = (date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit', timeZone: 'UTC' });

// Fields and behaviour shared by every kind of content
const contentSchema = (fields, { describeDate = (doc) => formatDate(doc.eventDate) } = {}) => {
  const schema = new mongoose.Schema(
    {
      // Public id used in page links, e.g. 2026_blood_donation. Never changes.
      slug: { type: String, required: true, unique: true },
      year: { type: Number, required: true, index: true },
      title: { type: String, required: true },
      eventDate: { type: Date, required: true },
      // Optional wording for ranges or times, e.g. "January 08-10, 2025"
      dateText: { type: String, default: '' },
      isPublished: { type: Boolean, default: true },
      createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
      ...fields
    },
    { timestamps: true }
  );
  schema.virtual('displayDate').get(function () {
    return this.dateText || describeDate(this);
  });
  return schema;
};

// Free text such as { type: String, default: '' }
const optionalText = { type: String, default: '' };

module.exports = { contentSchema, assetSchema, optionalText, formatDate };
