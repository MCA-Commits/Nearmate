import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../../middleware/auth.js';
import { withDevFallback } from '../../../middleware/devFallback.js';
import { devBookingHandlers } from '../services/devMemoryStore.js';
import {
  createReview,
  getMyReviews,
  getReviewsByProvider,
} from '../controllers/reviewController.js';

const router = Router();

// Public read for provider ratings & reviews
router.get('/provider/:providerId', withDevFallback(devBookingHandlers.getProviderReviews), getReviewsByProvider);

router.use(authenticate);
router.get('/my-reviews', authorizeRoles('customer', 'admin'), withDevFallback(devBookingHandlers.getMyReviews), getMyReviews);
router.post('/', authorizeRoles('customer', 'admin'), withDevFallback(devBookingHandlers.createReview), createReview);

export default router;
