import { body, param } from 'express-validator';
import { INDIAN_MOBILE_REGEX } from '../auth/auth.constants.js';
import { handleValidationErrors, normalizeMobile } from '../auth/auth.validation.js';

const POSTAL_CODE_REGEX = /^[1-9]\d{5}$/;

const ALLOWED_ADDRESS_FIELDS = [
  'fullName',
  'phone',
  'addressLine1',
  'addressLine2',
  'landmark',
  'city',
  'state',
  'postalCode',
  'country',
  'addressType',
  'isDefault',
];

export function rejectDisallowedAddressFields(req, _res, next) {
  const keys = Object.keys(req.body || {});
  const unknown = keys.filter((key) => !ALLOWED_ADDRESS_FIELDS.includes(key));

  if (unknown.length > 0) {
    const error = new Error(
      `Unsupported or protected address field(s): ${unknown.join(', ')}.`
    );
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

export const addressIdParamValidation = [
  param('addressId')
    .isMongoId()
    .withMessage('Invalid address ID format.'),
];

export const addressBodyValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters.'),

  body('phone')
    .customSanitizer((value) => normalizeMobile(value))
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(INDIAN_MOBILE_REGEX)
    .withMessage('Please provide a valid 10-digit Indian mobile number starting with 6-9.'),

  body('addressLine1')
    .trim()
    .notEmpty()
    .withMessage('Address line 1 is required.')
    .isLength({ min: 3, max: 150 })
    .withMessage('Address line 1 must be between 3 and 150 characters.'),

  body('addressLine2')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Address line 2 must not exceed 150 characters.'),

  body('landmark')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Landmark must not exceed 100 characters.'),

  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required.')
    .isLength({ min: 2, max: 60 })
    .withMessage('City must be between 2 and 60 characters.'),

  body('state')
    .trim()
    .notEmpty()
    .withMessage('State is required.')
    .isLength({ min: 2, max: 60 })
    .withMessage('State must be between 2 and 60 characters.'),

  body('postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required.')
    .matches(POSTAL_CODE_REGEX)
    .withMessage('Please provide a valid 6-digit Indian PIN code.'),

  body('country')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Country must be between 2 and 60 characters.'),

  body('addressType')
    .optional({ values: 'falsy' })
    .isIn(['Home', 'Work', 'Other'])
    .withMessage('Address type must be Home, Work, or Other.'),

  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean value.'),
];

export { handleValidationErrors };
