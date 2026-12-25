/**
 * Imports the content that used to be bundled with the website.
 * Run with: npm run seed
 *
 * Magazines are not included: the bundled ones are sample text, not real issues.
 */
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { formatDate } = require('../content/contentSchema');
const modules = require('../modules');
const activities = require('./data/activities.json');
const camps = require('./data/camps.json');
const schoolTeaching = require('./data/schoolTeaching.json');
const gallery = require('./data/gallery.json');
const blogs = require('./data/blogs.json');
const team = require('./data/team.json');

const asAsset = (url) => (url ? { url } : null);

// Reads the first day out of texts like "January 08-10, 2025, 3:00 pm to 4:00 pm"
const firstDay = ({ id, date, year }) => {
  const [, month, day] = date.match(/([A-Z][a-z]+) (\d{1,2})/) || [];
  const parsed = new Date(`${month} ${day}, ${year} UTC`);
  if (Number.isNaN(parsed.getTime())) throw new Error(`Cannot read the date of ${id}: "${date}"`);
  return parsed;
};

const withImages = (item) => ({
  ...item,
  slug: item.id,
  thumbnail: asAsset(item.thumbnail),
  gallery: (item.gallery || []).filter(Boolean).map(asAsset)
});

const withDate = (item) => {
  const eventDate = firstDay(item);
  return { ...withImages(item), eventDate, dateText: item.date === formatDate(eventDate) ? '' : item.date };
};

const RECORDS = {
  activities: activities.map(withDate),
  camps: camps.map(withImages),
  'school-teaching': schoolTeaching.map(withDate),
  gallery: gallery.map((item) => ({ ...item, slug: item.id, image: asAsset(item.src) })),
  blogs: blogs.map(withImages),
  team: team.map((item) => ({ ...item, eventDate: new Date(Date.UTC(item.year, 6, 1)), photo: asAsset(item.photo) }))
};

const seedAll = async () => {
  for (const [name, records] of Object.entries(RECORDS)) {
    const { Model } = modules.find((module) => module.name === name);
    // Never touch a collection already in use: it would bring back deleted records
    if (await Model.exists({})) {
      console.log(`[Seed] ${name}: already has records, nothing was changed.`);
    } else {
      await Model.insertMany(records);
      console.log(`[Seed] ${name}: added ${records.length}.`);
    }
  }
};

if (require.main === module) {
  connectDB()
    .then(seedAll)
    .catch((err) => {
      console.error(`[Seed] ${err.message}`);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}

module.exports = seedAll;
