require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const { seedDatabase } = require('./utils/seedData');

const PORT = Number(process.env.PORT || 5000);

async function start() {
  const dbInfo = await connectDB();
  const shouldSeedDemoData =
    process.env.NODE_ENV !== 'production' || process.env.SEED_DEMO_DATA === 'true';
  if (shouldSeedDemoData) {
    await seedDatabase({ force: false });
  }

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*',
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join', (userId) => {
      if (userId) socket.join(`user:${userId}`);
    });
  });

  app.set('io', io);

  server.listen(PORT, () => {
    console.log(`[IndieCart API] Running on http://localhost:${PORT} (DB mode: ${dbInfo.mode})`);
  });

  const shutdown = async () => {
    console.log('\n[IndieCart API] Shutting down...');
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[IndieCart API] Failed to start:', err);
  process.exit(1);
});
