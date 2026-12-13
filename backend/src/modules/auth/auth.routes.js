import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import authMiddleware, { requireRole } from '../../middleware/authMiddleware.js';
import {
  changePassword,
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  registerProvider,
  resetPassword,
} from './auth.controller.js';
import {
  changePasswordValidation,
  forgotPasswordValidation,
  handleValidationErrors,
  loginValidation,
  registerProviderValidation,
  registerValidation,
  resetPasswordValidation,
} from './auth.validation.js';

const router = Router();

// Stricter rate limit for authentication endpoints (register & login)
const authEndpointLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again later.',
      errors: [],
    }),
});

router.post(
  '/register',
  authEndpointLimiter,
  registerValidation,
  handleValidationErrors,
  register
);

router.post(
  '/register-provider',
  authEndpointLimiter,
  registerProviderValidation,
  handleValidationErrors,
  registerProvider
);

router.post(
  '/login',
  authEndpointLimiter,
  loginValidation,
  handleValidationErrors,
  login
);

router.post(
  '/forgot-password',
  authEndpointLimiter,
  forgotPasswordValidation,
  handleValidationErrors,
  forgotPassword
);

router.post(
  '/reset-password',
  authEndpointLimiter,
  resetPasswordValidation,
  handleValidationErrors,
  resetPassword
);

router.post(
  '/change-password',
  authMiddleware,
  requireRole('customer'),
  authEndpointLimiter,
  changePasswordValidation,
  handleValidationErrors,
  changePassword
);

router.patch(
  '/change-password',
  authMiddleware,
  requireRole('customer'),
  authEndpointLimiter,
  changePasswordValidation,
  handleValidationErrors,
  changePassword
);

router.post('/logout', authMiddleware, logout);
router.get('/me', authMiddleware, getMe);

export default router;
