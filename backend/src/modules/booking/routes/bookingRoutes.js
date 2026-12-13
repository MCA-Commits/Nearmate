import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../../middleware/auth.js';
import { withDevFallback } from '../../../middleware/devFallback.js';
import { uploadProblemImages } from '../../../middleware/upload.js';
import { devBookingHandlers } from '../services/devMemoryStore.js';
import {
  acceptBooking,
  cancelBooking,
  createBooking,
  getAllBookingsForAdmin,
  getBookingById,
  getCatalog,
  getMyBookings,
  getProviderBookings,
  rejectBooking,
  rescheduleBooking,
  updateBookingStatus,
} from '../controllers/bookingController.js';

const router = Router();

// Public/authenticated catalog adapter (connects to Module 2/3 or dev adapter)
router.get('/catalog', getCatalog);

router.use(authenticate);

// Customer routes
router.post(
  '/',
  authorizeRoles('customer', 'admin'),
  uploadProblemImages,
  withDevFallback(devBookingHandlers.createBooking),
  createBooking
);
router.get(
  '/my-bookings',
  authorizeRoles('customer', 'admin'),
  withDevFallback(devBookingHandlers.getMyBookings),
  getMyBookings
);
router.patch(
  '/:id/cancel',
  authorizeRoles('customer', 'provider', 'admin'),
  withDevFallback(devBookingHandlers.cancelBooking),
  cancelBooking
);
router.patch(
  '/:id/reschedule',
  authorizeRoles('customer', 'admin'),
  withDevFallback(devBookingHandlers.rescheduleBooking),
  rescheduleBooking
);

// Provider routes
router.get(
  '/provider',
  authorizeRoles('provider', 'admin'),
  withDevFallback(devBookingHandlers.getProviderBookings),
  getProviderBookings
);
router.patch(
  '/:id/accept',
  authorizeRoles('provider', 'admin'),
  withDevFallback(devBookingHandlers.acceptBooking),
  acceptBooking
);
router.patch(
  '/:id/reject',
  authorizeRoles('provider', 'admin'),
  withDevFallback(devBookingHandlers.rejectBooking),
  rejectBooking
);
router.patch(
  '/:id/status',
  authorizeRoles('provider', 'admin'),
  withDevFallback(devBookingHandlers.updateStatus),
  updateBookingStatus
);

// Module 5 Admin integration contract
router.get('/admin/all', authorizeRoles('admin'), getAllBookingsForAdmin);

// Shared detail route (must be after static paths)
router.get('/:id', withDevFallback(devBookingHandlers.getBookingById), getBookingById);

export default router;
