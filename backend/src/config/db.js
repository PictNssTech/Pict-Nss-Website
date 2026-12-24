const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  const conn = await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
};

module.exports = connectDB;
