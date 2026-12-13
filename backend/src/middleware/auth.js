import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
import { AppError } from '../modules/booking/utils/bookingResponse.js';

/**
 * Extracts and normalizes the authenticated user from Module 1 JWT tokens.
 * Supports standard claims (`id`, `_id`, `userId`, `sub`) and role (`customer`, `provider`, `admin`).
 * In local development (when ALLOW_DEV_AUTH_HEADER=true), also accepts `x-dev-user-*` headers
 * so Module 4 can be exercised before Module 1 auth service is connected.
 */
export function authenticate(req, _res, next) {
  const env = getEnv();
  const headers = (req && req.headers) || {};
  const authHeader = headers.authorization || '';

  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      const userId = decoded.id || decoded._id || decoded.userId || decoded.sub;
      if (!userId) {
        return next(new AppError('Invalid authentication token payload.', 401));
      }
      req.user = {
        id: String(userId),
        role: (decoded.role || 'customer').toLowerCase(),
        name: decoded.name || decoded.fullName || 'NearMate User',
        email: decoded.email || '',
        phone: decoded.phone || '',
      };
      return next();
    } catch {
      return next(new AppError('Invalid or expired authentication token.', 401));
    }
  }

  if (env.ALLOW_DEV_AUTH_HEADER && headers['x-dev-user-id']) {
    const devRole = String(headers['x-dev-user-role'] || 'customer').toLowerCase();
    req.user = {
      id: String(headers['x-dev-user-id']),
      role: devRole,
      name: String(headers['x-dev-user-name'] || (devRole === 'provider' ? 'Demo Provider' : 'Demo Customer')),
      email: String(headers['x-dev-user-email'] || ''),
      phone: String(headers['x-dev-user-phone'] || ''),
      isDevHeader: true,
    };
    return next();
  }

  return next(new AppError('Authentication required. Please provide a valid Bearer token.', 401));
}

/**
 * Role-based authorization middleware.
 */
export function authorizeRoles(...allowedRoles) {
  const normalized = allowedRoles.map((r) => r.toLowerCase());
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!normalized.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This action requires role: ${normalized.join(' or ')}.`,
          403
        )
      );
    }
    return next();
  };
}
