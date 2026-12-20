require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('./seedData');

(async () => {
  try {
    await connectDB();
    await seedDatabase({ force: true });
  } catch (err) {
    console.error('[Seed Runner Error]', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
})();
