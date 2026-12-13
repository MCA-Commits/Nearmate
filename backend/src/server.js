import http from 'node:http';
import { validateEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import app from './app.js';
import { initSocket } from './utils/socket.js';
import { registerBookingSocketHandlers } from './modules/booking/sockets/bookingSocket.js';

let httpServer = null;
let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`[server] Received ${signal}. Closing HTTP server and database connection...`);

  try {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((err) => (err ? reject(err) : resolve()));
      });
      console.log('[server] HTTP server closed.');
    }

    await disconnectDatabase();
    console.log('[server] Shutdown complete.');
    process.exit(0);
  } catch (error) {
    console.error(`[server] Error during shutdown: ${error.message}`);
    process.exit(1);
  }
}

async function startServer() {
  if (httpServer) {
    console.warn('[server] Server is already initialized.');
    return httpServer;
  }

  let env;
  try {
    env = validateEnv();
  } catch (error) {
    console.error(`[startup] ${error.message}`);
    process.exit(1);
  }

  try {
    await connectDatabase();
  } catch (error) {
    console.error(`[startup] Failed to connect to MongoDB Atlas: ${error.message}`);
    process.exit(1);
  }

  httpServer = http.createServer(app);
  initSocket(httpServer, registerBookingSocketHandlers);

  await new Promise((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(env.PORT, () => {
      console.log(`[server] NearMate API listening on port ${env.PORT} (${env.NODE_ENV})`);
      resolve();
    });
  });

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return httpServer;
}

startServer().catch((error) => {
  console.error(`[startup] Unexpected initialization error: ${error.message}`);
  process.exit(1);
});
