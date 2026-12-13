import { body } from 'express-validator';
import { INDIAN_MOBILE_REGEX } from '../auth/auth.constants.js';
import { handleValidationErrors, normalizeMobile } from '../auth/auth.validation.js';
import {
  ALLOWED_PROFILE_UPDATE_FIELDS,
  PROTECTED_PROFILE_FIELDS,
} from './customer.constants.js';

/**
 * Rejects email modifications, protected fields, and unknown fields before field validation.
 */
export function rejectDisallowedProfileFields(req, _res, next) {
  const bodyKeys = Object.keys(req.body || {});

  if (bodyKeys.includes('email')) {
    const error = new Error(
      'Email updates are not supported without an email verification flow.'
    );
    error.statusCode = 400;
    return next(error);
  }

  const protectedFound = bodyKeys.filter((key) =>
    PROTECTED_PROFILE_FIELDS.includes(key)
  );
  if (protectedFound.length > 0) {
    const error = new Error(
      `Protected field(s) cannot be modified: ${protectedFound.join(', ')}.`
    );
    error.statusCode = 400;
    return next(error);
  }

  const unknownKeys = bodyKeys.filter(
    (key) => !ALLOWED_PROFILE_UPDATE_FIELDS.includes(key)
  );
  if (unknownKeys.length > 0) {
    const error = new Error(
      `Unknown or unsupported field(s): ${unknownKeys.join(', ')}.`
    );
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

export const updateProfileValidation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters.'),

  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters.'),

  body('mobile')
    .customSanitizer((value) => normalizeMobile(value))
    .notEmpty()
    .withMessage('Primary mobile number is required.')
    .matches(INDIAN_MOBILE_REGEX)
    .withMessage('Please provide a valid 10-digit Indian mobile number starting with 6-9.'),

  body('alternateMobile')
    .optional({ values: 'falsy' })
    .customSanitizer((value) => normalizeMobile(value))
    .matches(INDIAN_MOBILE_REGEX)
    .withMessage('Alternate mobile must be a valid 10-digit Indian mobile number starting with 6-9.'),
];

export { handleValidationErrors };
