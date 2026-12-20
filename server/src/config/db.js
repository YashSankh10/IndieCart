const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  if (process.env.NODE_ENV === 'test') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'indiecart' },
    });
    await mongoose.connect(memoryServer.getUri());
    console.log('[DB] Connected to MongoMemoryServer (test only)');
    return { mode: 'memory' };
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is required. Set it in server/.env using server/.env.example.');
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  } catch {
    throw new Error(
      'MongoDB connection failed. Check MONGODB_URI, cluster network access, and database-user permissions.'
    );
  }

  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
  return { mode: 'external' };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
