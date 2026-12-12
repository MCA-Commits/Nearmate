import { Router } from 'express';
import {
  cancelBooking,
  getBooking,
  getBookings,
} from './booking.controller.js';
import {
  bookingIdParamValidation,
  cancelBookingValidation,
  handleValidationErrors,
} from './booking.validation.js';

const router = Router();

router.get('/', getBookings);

router.get(
  '/:bookingId',
  bookingIdParamValidation,
  handleValidationErrors,
  getBooking
);

router.patch(
  '/:bookingId/cancel',
  bookingIdParamValidation,
  cancelBookingValidation,
  handleValidationErrors,
  cancelBooking
);

export default router;
