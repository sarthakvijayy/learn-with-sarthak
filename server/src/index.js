const app = require('./app');
const { port } = require('./config/env');
const { connectDB } = require('./config/db');
const mongoose = require('mongoose');

async function start() {
  try {
    await connectDB();
    const server = app.listen(port, () => console.log(`[api] Learn With Sarthak API running on http://localhost:${port}/api`));

    const shutdown = async (signal) => {
      console.log(`[api] ${signal} received, shutting down…`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[api] failed to start:', err.message);
    process.exit(1);
  }
}

start();
