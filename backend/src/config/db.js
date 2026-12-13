import mongoose from 'mongoose';
import env from './env.js';

let connected = false;

export function isDbConnected() {
  return connected && mongoose.connection.readyState === 1;
}

export async function connectDB() {
  const uri = env.mongoUri;
  if (!uri || uri.includes('YOUR_USERNAME') || uri.includes('<username>')) {
    console.warn(
      '[DB] MONGODB_URI is not configured with real credentials in backend/.env. ' +
        'Set a valid MongoDB Atlas connection string to persist data.'
    );
    connected = false;
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    connected = true;
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    connected = false;
    console.error(`[DB] MongoDB connection failed: ${error.message}`);
    return false;
  }
}

mongoose.connection.on('disconnected', () => {
  connected = false;
});

mongoose.connection.on('connected', () => {
  connected = true;
});
