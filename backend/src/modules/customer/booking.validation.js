import { body, param } from 'express-validator';
import { handleValidationErrors } from '../auth/auth.validation.js';

export const bookingIdParamValidation = [
  param('bookingId')
    .isMongoId()
    .withMessage('Invalid booking ID format.'),
];

export const cancelBookingValidation = [
  body('reason')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 250 })
    .withMessage('Cancellation reason must not exceed 250 characters.'),
];

export { handleValidationErrors };
