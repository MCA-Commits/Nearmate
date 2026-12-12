import mongoose from 'mongoose';
import { getEnv } from './env.js';

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) {
    return;
  }
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    const { DB_NAME } = getEnv();
    console.log(`[database] Connected to MongoDB (db: ${DB_NAME})`);
  });

  mongoose.connection.on('error', (error) => {
    console.error(`[database] MongoDB connection error: ${error.name || 'Error'}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[database] MongoDB connection lost or closed.');
  });
}

/**
 * Connects to MongoDB Atlas using Mongoose without creating duplicate connections.
 */
export async function connectDatabase() {
  const { MONGODB_URI, DB_NAME } = getEnv();

  if (!MONGODB_URI || !DB_NAME) {
    throw new Error('Cannot connect to MongoDB: MONGODB_URI or DB_NAME is not configured.');
  }

  // Reuse existing active connection if already connected
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Wait if a connection attempt is already in progress
  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return mongoose.connection;
  }

  registerConnectionListeners();

  await mongoose.connect(MONGODB_URI, {
    dbName: DB_NAME,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  return mongoose.connection;
}

/**
 * Gracefully closes the active MongoDB connection.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState === 0) {
    return;
  }
  await mongoose.disconnect();
}

/**
 * Returns the current Mongoose connection state as a readable status string.
 */
export function getDatabaseStatus() {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'disconnected';
  }
}

export default {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
};
