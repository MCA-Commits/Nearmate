import { Router } from 'express';
import authMiddleware, { requireRole } from '../../middleware/authMiddleware.js';
import {
  deleteMyPhoto,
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

const router = Router();

// All customer profile endpoints require valid JWT access token and 'customer' role
router.use(authMiddleware, requireRole('customer'));

router.get('/me', getMyProfile);

router.patch(
  '/me',
  rejectDisallowedProfileFields,
  updateProfileValidation,
  handleValidationErrors,
  updateMyProfile
);

router.post('/me/photo', handlePhotoUploadMiddleware, uploadMyPhoto);
router.delete('/me/photo', deleteMyPhoto);

export default router;
