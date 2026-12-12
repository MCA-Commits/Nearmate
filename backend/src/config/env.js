import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envFilePath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: envFilePath });

const REQUIRED_ENV_VARS = [
  'PORT',
  'NODE_ENV',
  'MONGODB_URI',
  'DB_NAME',
  'CLIENT_URL',
];

/**
 * Validates required environment variables at startup without exposing secret values.
 * Throws an Error listing any missing or invalid variable names.
 */
export function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter((key) => {
    const value = process.env[key];
    return typeof value !== 'string' || value.trim().length === 0;
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. Check backend/.env.`
    );
  }

  const parsedPort = Number(process.env.PORT);
  if (!Number.isInteger(parsedPort) || parsedPort <= 0 || parsedPort > 65535) {
    throw new Error('Invalid environment variable: PORT must be a valid TCP port (1-65535).');
  }

  return getEnv();
}

/**
 * Returns normalized environment configuration.
 */
export function getEnv() {
  return {
    PORT: Number(process.env.PORT) || 5000,
    NODE_ENV: (process.env.NODE_ENV || 'development').trim(),
    MONGODB_URI: (process.env.MONGODB_URI || '').trim(),
    DB_NAME: (process.env.DB_NAME || '').trim(),
    CLIENT_URL: (process.env.CLIENT_URL || '').trim(),
  };
}

export default getEnv;
