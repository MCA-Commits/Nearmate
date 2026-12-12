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
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'JWT_ACCESS_EXPIRES_IN',
  'JWT_REFRESH_EXPIRES_IN',
  'BCRYPT_SALT_ROUNDS',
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

  const parsedSaltRounds = Number(process.env.BCRYPT_SALT_ROUNDS);
  if (!Number.isInteger(parsedSaltRounds) || parsedSaltRounds < 10 || parsedSaltRounds > 15) {
    throw new Error(
      'Invalid environment variable: BCRYPT_SALT_ROUNDS must be an integer between 10 and 15.'
    );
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
    JWT_ACCESS_SECRET: (process.env.JWT_ACCESS_SECRET || '').trim(),
    JWT_REFRESH_SECRET: (process.env.JWT_REFRESH_SECRET || '').trim(),
    JWT_ACCESS_EXPIRES_IN: (process.env.JWT_ACCESS_EXPIRES_IN || '15m').trim(),
    JWT_REFRESH_EXPIRES_IN: (process.env.JWT_REFRESH_EXPIRES_IN || '7d').trim(),
    BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
  };
}

export default getEnv;
