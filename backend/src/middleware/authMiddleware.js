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

/**
 * Enforces role-based access control on authenticated routes.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      const error = new Error('You do not have permission to access this resource.');
      error.statusCode = 403;
      return next(error);
    }
    return next();
  };
}

export default authMiddleware;
