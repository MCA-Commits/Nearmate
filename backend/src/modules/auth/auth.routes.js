import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import authMiddleware from '../../middleware/authMiddleware.js';
import { getMe, login, logout, register } from './auth.controller.js';
import {
  handleValidationErrors,
  loginValidation,
  registerValidation,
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
  '/login',
  authEndpointLimiter,
  loginValidation,
  handleValidationErrors,
  login
);

router.post('/logout', authMiddleware, logout);
router.get('/me', authMiddleware, getMe);

export default router;
