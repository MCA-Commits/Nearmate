import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';

/**
 * Generates a short-lived JWT access token containing user ID, role, and token type.
 */
export function generateAccessToken({ userId, role }) {
  const { JWT_ACCESS_SECRET, JWT_ACCESS_EXPIRES_IN } = getEnv();
  return jwt.sign(
    {
      sub: String(userId),
      role,
      type: 'access',
    },
    JWT_ACCESS_SECRET,
    { expiresIn: JWT_ACCESS_EXPIRES_IN }
  );
}

/**
 * Generates a longer-lived JWT refresh token with a cryptographically random jti.
 */
export function generateRefreshToken({ userId }) {
  const { JWT_REFRESH_SECRET, JWT_REFRESH_EXPIRES_IN } = getEnv();
  const jti = crypto.randomBytes(24).toString('hex');

  return jwt.sign(
    {
      sub: String(userId),
      jti,
      type: 'refresh',
    },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES_IN }
  );
}

/**
 * Computes a SHA-256 hex digest of a token for safe database storage.
 */
export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

/**
 * Constant-time comparison between a raw token and its stored SHA-256 hex hash.
 */
export function verifyTokenHash(token, storedHash) {
  if (!token || !storedHash) {
    return false;
  }
  const computed = Buffer.from(hashToken(token), 'hex');
  const expected = Buffer.from(storedHash, 'hex');
  if (computed.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(computed, expected);
}

/**
 * Verifies a JWT access token using JWT_ACCESS_SECRET.
 */
export function verifyAccessToken(token) {
  const { JWT_ACCESS_SECRET } = getEnv();
  return jwt.verify(token, JWT_ACCESS_SECRET);
}

/**
 * Verifies a JWT refresh token using JWT_REFRESH_SECRET.
 */
export function verifyRefreshToken(token) {
  const { JWT_REFRESH_SECRET } = getEnv();
  return jwt.verify(token, JWT_REFRESH_SECRET);
}

export default {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyTokenHash,
  verifyAccessToken,
  verifyRefreshToken,
};
