import env from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureAdminAccount } from './seed/ensureAdmin.js';
import app from './app.js';

let server;

async function startServer() {
  await connectDB();
  await ensureAdminAccount();

  server = app.listen(env.PORT, () => {
    console.log(
      `PrimeStay API running on http://localhost:${env.PORT} [${env.NODE_ENV}]`
    );
  });
}

async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    // Force close if hanging connections prevent exit
    setTimeout(() => process.exit(1), 10000).unref();
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  shutdown('unhandledRejection');
});

startServer().catch((err) => {
  console.error('Failed to start PrimeStay server:', err.message);
  process.exit(1);
});
