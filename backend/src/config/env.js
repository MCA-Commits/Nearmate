import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envFilePath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: envFilePath });

const REQUIRED_ENV_VARS = [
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

function stripEnvQuotes(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^['"]|['"]$/g, '').trim();
}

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
      `Missing required environment variable(s): ${missing.join(', ')}. Check backend/.env or host environment settings.`
    );
  }

  const rawPort = stripEnvQuotes(process.env.PORT);
  if (rawPort) {
    const parsedPort = Number(rawPort);
    if (!Number.isInteger(parsedPort) || parsedPort <= 0 || parsedPort > 65535) {
      throw new Error(
        `Invalid environment variable: PORT must be a valid TCP port (1-65535), received "${rawPort}". Use digits only (e.g. 5000).`
      );
    }
  }

  const rawSalt = stripEnvQuotes(process.env.BCRYPT_SALT_ROUNDS);
  const parsedSaltRounds = Number(rawSalt);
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
  const rawPort = stripEnvQuotes(process.env.PORT);
  const parsedPort = rawPort ? Number(rawPort) : 5000;
  const rawSalt = stripEnvQuotes(process.env.BCRYPT_SALT_ROUNDS);
  const parsedSalt = rawSalt ? Number(rawSalt) : 12;

  return {
    PORT: Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5000,
    NODE_ENV: (process.env.NODE_ENV || 'development').trim(),
    MONGODB_URI: (process.env.MONGODB_URI || '').trim(),
    DB_NAME: (process.env.DB_NAME || '').trim(),
    CLIENT_URL: stripEnvQuotes(process.env.CLIENT_URL).replace(/\/+$/, ''),
    JWT_ACCESS_SECRET: (process.env.JWT_ACCESS_SECRET || '').trim(),
    JWT_REFRESH_SECRET: (process.env.JWT_REFRESH_SECRET || '').trim(),
    JWT_ACCESS_EXPIRES_IN: (process.env.JWT_ACCESS_EXPIRES_IN || '15m').trim(),
    JWT_REFRESH_EXPIRES_IN: (process.env.JWT_REFRESH_EXPIRES_IN || '7d').trim(),
    BCRYPT_SALT_ROUNDS: Number.isInteger(parsedSalt) ? parsedSalt : 12,
    FRONTEND_URL: stripEnvQuotes(process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  const nodeEnv = (process.env.NODE_ENV || 'development').trim();
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').trim();
  const jwtAccessSecret = (process.env.JWT_ACCESS_SECRET || '').trim();

  return {
    PORT: Number(process.env.PORT) || 5000,
    NODE_ENV: nodeEnv,
    MONGODB_URI: (process.env.MONGODB_URI || '').trim(),
    DB_NAME: (process.env.DB_NAME || '').trim(),
    CLIENT_URL: clientUrl,
    JWT_ACCESS_SECRET: jwtAccessSecret,
    JWT_REFRESH_SECRET: (process.env.JWT_REFRESH_SECRET || '').trim(),
    JWT_ACCESS_EXPIRES_IN: (process.env.JWT_ACCESS_EXPIRES_IN || '15m').trim(),
    JWT_REFRESH_EXPIRES_IN: (process.env.JWT_REFRESH_EXPIRES_IN || '7d').trim(),
    BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
    FRONTEND_URL: (process.env.FRONTEND_URL || clientUrl).trim(),
    PASSWORD_RESET_EXPIRES_MINUTES: Number(process.env.PASSWORD_RESET_EXPIRES_MINUTES) || 15,
    SMTP_HOST: (process.env.SMTP_HOST || '').trim(),
    SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
    SMTP_SECURE: String(process.env.SMTP_SECURE || 'false').trim().toLowerCase() === 'true',
    SMTP_USER: (process.env.SMTP_USER || '').trim(),
    SMTP_PASS: process.env.SMTP_PASS || '',
    SMTP_FROM: (process.env.SMTP_FROM || '').trim(),
    CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    CLOUDINARY_API_KEY: (process.env.CLOUDINARY_API_KEY || '').trim(),
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
    // Module 4 fields
    JWT_SECRET: (process.env.JWT_SECRET || jwtAccessSecret || 'nearmate_dev_jwt_secret_change_in_production').trim(),
    ALLOW_DEV_AUTH_HEADER:
      process.env.ALLOW_DEV_AUTH_HEADER === 'true' ||
      (nodeEnv !== 'production' && process.env.ALLOW_DEV_AUTH_HEADER !== 'false'),
    MODULE_1_API_URL: (process.env.MODULE_1_API_URL || '').trim(),
    MODULE_2_API_URL: (process.env.MODULE_2_API_URL || '').trim(),
    MODULE_3_API_URL: (process.env.MODULE_3_API_URL || '').trim(),
    ADMIN_EMAIL: (process.env.ADMIN_EMAIL || 'admin@nearmate.app').trim().toLowerCase(),
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin@123',
  };
}

/**
 * Validates SMTP configuration when email delivery is attempted.
 */
export function validateSmtpConfig() {
  const requiredSmtp = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'];
  const missing = requiredSmtp.filter((key) => {
    const value = process.env[key];
    return typeof value !== 'string' || value.trim().length === 0;
  });

  if (missing.length > 0) {
    const error = new Error(
      `Email delivery is not configured. Missing SMTP setting(s): ${missing.join(', ')}.`
    );
    error.statusCode = 503;
    throw error;
  }

  return getEnv();
}

/**
 * Validates Cloudinary storage configuration when image upload/deletion is attempted.
 */
export function validateCloudinaryConfig() {
  const requiredCloudinary = [
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ];
  const missing = requiredCloudinary.filter((key) => {
    const value = process.env[key];
    return typeof value !== 'string' || value.trim().length === 0;
  });

  if (missing.length > 0) {
    const error = new Error(
      `Profile photo storage is not configured. Missing Cloudinary setting(s): ${missing.join(', ')}.`
    );
    error.statusCode = 503;
    throw error;
  }

  return getEnv();
}

export default getEnv;
