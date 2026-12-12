import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/tokenUtils.js';

function createUnauthorizedError(message = 'Authentication required.') {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

/**
 * Protects routes using Bearer JWT access tokens.
 * Verifies signature, expiration, token type ('access'), and active user status.
 */
const authMiddleware = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw createUnauthorizedError('Access token is missing or malformed.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw createUnauthorizedError('Access token is missing.');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err?.name === 'TokenExpiredError') {
      throw createUnauthorizedError('Access token has expired.');
    }
    throw createUnauthorizedError('Invalid access token.');
  }

  if (!decoded || decoded.type !== 'access' || !decoded.sub) {
    throw createUnauthorizedError('Invalid access token.');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw createUnauthorizedError('Account is inactive or no longer exists.');
  }

  req.user = user.toSafeObject();
  next();
});

export default authMiddleware;
