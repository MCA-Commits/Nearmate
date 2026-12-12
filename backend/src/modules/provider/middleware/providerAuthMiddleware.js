const { ModuleError } = require('../utils/ModuleError');

const DEFAULT_ALLOWED_PROVIDER_ROLES = Object.freeze(['provider', 'service_provider']);

/**
 * Extracts the authenticated user ID from req.user populated by Module 1 JWT middleware.
 * Never trusts userId or providerId supplied in req.body or req.params for private actions.
 */
function extractAuthenticatedUserId(req) {
  if (!req || !req.user) return null;
  const rawId = req.user._id || req.user.id || req.user.userId;
  return rawId ? String(rawId).trim() : null;
}

/**
 * Attempts to resolve Module 1's shared authentication middleware if mounted in the backend repo.
 * Callers can also pass `authMiddleware` explicitly into `createProviderModule({ authMiddleware })`.
 */
function resolveSharedAuthMiddleware() {
  const candidatePaths = [
    '../../../middleware/authMiddleware',
    '../../../middleware/auth',
    '../../auth/middleware/authMiddleware',
  ];

  for (const modulePath of candidatePaths) {
    try {
      const loaded = require(modulePath);
      if (typeof loaded === 'function') return loaded;
      if (loaded && typeof loaded.protect === 'function') return loaded.protect;
      if (loaded && typeof loaded.authenticate === 'function') return loaded.authenticate;
      if (loaded && typeof loaded.verifyToken === 'function') return loaded.verifyToken;
    } catch {
      // Shared middleware may not be present until all modules are merged
    }
  }
  return null;
}

/**
 * Ensures req.user is populated by Module 1's JWT authentication middleware
 * and optionally enforces provider role membership.
 */
function createRequireProviderAuth({
  authMiddleware = null,
  allowedRoles = DEFAULT_ALLOWED_PROVIDER_ROLES,
  enforceRole = true,
} = {}) {
  const resolvedSharedAuth = authMiddleware || resolveSharedAuthMiddleware();

  return function requireProviderAuth(req, res, next) {
    const verifyOwnershipIdentity = () => {
      const userId = extractAuthenticatedUserId(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required. Please sign in with a valid Module 1 token.',
        });
      }

      if (enforceRole && req.user && req.user.role) {
        const normalizedRole = String(req.user.role).toLowerCase().trim();
        if (!allowedRoles.includes(normalizedRole)) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. Service Provider role is required for this resource.',
          });
        }
      }

      req.authenticatedUserId = userId;
      return next();
    };

    if (req.user) {
      return verifyOwnershipIdentity();
    }

    if (typeof resolvedSharedAuth === 'function') {
      return resolvedSharedAuth(req, res, (err) => {
        if (err) return next(err);
        return verifyOwnershipIdentity();
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Authentication middleware is not configured or request is unauthenticated.',
    });
  };
}

/**
 * Async Express error wrapper.
 */
function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    return Promise.resolve(fn(req, res, next)).catch((error) => {
      if (error instanceof ModuleError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
          ...(error.details ? { errors: error.details } : {}),
        });
      }

      if (error && error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          message: 'Database validation failed.',
          errors: error.errors,
        });
      }

      if (error && error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'A conflicting record already exists.',
        });
      }

      return next(error);
    });
  };
}

module.exports = {
  DEFAULT_ALLOWED_PROVIDER_ROLES,
  extractAuthenticatedUserId,
  resolveSharedAuthMiddleware,
  createRequireProviderAuth,
  asyncHandler,
};
