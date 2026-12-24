const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

const start = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error(`[Server] Could not connect to MongoDB: ${err.message}`);
    console.error('[Server] Check that MongoDB is running and that MONGODB_URI in backend/.env is correct.');
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`[Server] Listening on http://localhost:${env.PORT}${env.API_PREFIX}`);
  });
  server.on('error', (err) => {
    console.error(`[Server] ${err.message}`);
    process.exit(1);
  });
};

start();
