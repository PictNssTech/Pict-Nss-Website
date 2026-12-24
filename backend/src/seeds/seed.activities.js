const Activity = require('../modules/activities/activity.model');
const activities = require('./data/activities.json');

// Reads the first day out of texts like "January 08-10, 2025, 3:00 pm to 4:00 pm"
const firstDay = ({ id, date, year }) => {
  const [, month, day] = date.match(/([A-Z][a-z]+) (\d{1,2})/) || [];
  const parsed = new Date(`${month} ${day}, ${year} UTC`);
  if (Number.isNaN(parsed.getTime())) throw new Error(`Cannot read the date of ${id}: "${date}"`);
  return parsed;
};

const seedActivities = async () => {
  // Never touch a collection already in use: it would bring back deleted records
  if (await Activity.exists({})) {
    console.log('[Seed] Activities already has records. Nothing was changed.');
    return;
  }
  const records = activities.map((item) => {
    const eventDate = firstDay(item);
    return {
      ...item,
      slug: item.id,
      eventDate,
      dateText: item.date === Activity.formatDate(eventDate) ? '' : item.date,
      thumbnail: item.thumbnail ? { url: item.thumbnail } : null,
      gallery: (item.gallery || []).filter(Boolean).map((url) => ({ url }))
    };
  });
  await Activity.insertMany(records);
  console.log(`[Seed] Added ${records.length} activities.`);
};

module.exports = seedActivities;
