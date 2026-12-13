import { Router } from 'express';
import authMiddleware, { requireRole } from '../../middleware/authMiddleware.js';
import {
  deleteMyPhoto,
  getMyDashboard,
  getMyProfile,
  updateMyProfile,
  uploadMyPhoto,
} from './customer.controller.js';
import { handlePhotoUploadMiddleware } from './customer.upload.js';
import {
  handleValidationErrors,
  rejectDisallowedProfileFields,
  updateProfileValidation,
} from './customer.validation.js';
import addressRoutes from './address.routes.js';
import bookingRoutes from './booking.routes.js';

const router = Router();

// All customer profile endpoints require valid JWT access token and 'customer' role
router.use(authMiddleware, requireRole('customer'));

router.get('/me', getMyProfile);
router.get('/me/dashboard', getMyDashboard);

router.patch(
  '/me',
  rejectDisallowedProfileFields,
  updateProfileValidation,
  handleValidationErrors,
  updateMyProfile
);

router.post('/me/photo', handlePhotoUploadMiddleware, uploadMyPhoto);
router.delete('/me/photo', deleteMyPhoto);

// Customer Address Management routes
router.use('/me/addresses', addressRoutes);

// Customer Booking History & Cancellation routes
router.use('/me/bookings', bookingRoutes);

export default router;
