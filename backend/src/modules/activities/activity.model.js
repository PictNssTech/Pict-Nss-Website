const mongoose = require('mongoose');

const IMAGE_FOLDER = 'pictnss/activities';

const assetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    // Only set for images uploaded through the admin panel. Images without it
    // are never deleted from storage.
    publicId: String,
    format: String,
    bytes: Number,
    width: Number,
    height: Number
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    // Public id used in page links, e.g. 2026_blood_donation. Never changes.
    slug: { type: String, required: true, unique: true },
    year: { type: Number, required: true, index: true },
    title: { type: String, required: true, trim: true },
    eventDate: { type: Date, required: true },
    // Optional wording for ranges or times, e.g. "January 08-10, 2025"
    dateText: { type: String, default: '' },
    location: { type: String, default: '' },
    volunteers: { type: Number, default: null },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    objective: { type: String, default: '' },
    outcome: { type: String, default: '' },
    thumbnail: { type: assetSchema, default: null },
    gallery: { type: [assetSchema], default: [] },
    isPublished: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }
  },
  { timestamps: true }
);

const formatDate = (date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit', timeZone: 'UTC' });

activitySchema.virtual('displayDate').get(function () {
  return this.dateText || formatDate(this.eventDate);
});

// The shape the existing website pages already use
activitySchema.methods.toPublic = function () {
  return {
    id: this.slug,
    _id: this._id,
    year: this.year,
    title: this.title,
    date: this.displayDate,
    eventDate: this.eventDate.toISOString().slice(0, 10),
    location: this.location,
    volunteers: this.volunteers,
    shortDescription: this.shortDescription,
    description: this.description,
    objective: this.objective,
    outcome: this.outcome,
    thumbnail: this.thumbnail?.url || this.gallery[0]?.url || '',
    gallery: this.gallery.map((asset) => asset.url)
  };
};

activitySchema.methods.toAdmin = function () {
  return {
    ...this.toPublic(),
    dateText: this.dateText,
    isPublished: this.isPublished,
    thumbnailAsset: this.thumbnail,
    galleryAssets: this.gallery
  };
};

module.exports = mongoose.model('Activity', activitySchema);
module.exports.IMAGE_FOLDER = IMAGE_FOLDER;
module.exports.formatDate = formatDate;
