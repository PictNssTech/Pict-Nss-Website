const mongoose = require('mongoose');
const connectDB = require('../config/db');
const seedActivities = require('./seed.activities');

const run = async () => {
  await connectDB();
  await seedActivities();
};

run()
  .catch((err) => {
    console.error(`[Seed] ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
