import { body, validationResult } from 'express-validator';
import { INDIAN_MOBILE_REGEX, PASSWORD_POLICY } from './auth.constants.js';

export function normalizeMobile(value = '') {
  return String(value).replace(/[\s-]/g, '').trim();
}

function buildPasswordRules(fieldName, label = 'Password') {
  return body(fieldName)
    .notEmpty()
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ min: PASSWORD_POLICY.MIN_LENGTH })
    .withMessage(`${label} must be at least ${PASSWORD_POLICY.MIN_LENGTH} characters long.`)
    .custom((value) => {
      if (Buffer.byteLength(value, 'utf8') > PASSWORD_POLICY.MAX_UTF8_BYTES) {
        throw new Error(`${label} must not exceed ${PASSWORD_POLICY.MAX_UTF8_BYTES} UTF-8 bytes.`);
      }
      if (!/[A-Z]/.test(value)) {
        throw new Error(`${label} must contain at least one uppercase letter.`);
      }
      if (!/[a-z]/.test(value)) {
        throw new Error(`${label} must contain at least one lowercase letter.`);
      }
      if (!/\d/.test(value)) {
        throw new Error(`${label} must contain at least one number.`);
      }
      if (!/[^A-Za-z0-9]/.test(value)) {
        throw new Error(`${label} must contain at least one special character.`);
      }
      return true;
    });
}

function buildConfirmPasswordRule(passwordField) {
  return body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm password is required.')
    .custom((value, { req }) => {
      if (value !== req.body[passwordField]) {
        throw new Error('Confirm password must match password.');
      }
      return true;
    });
}

export const registerValidation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required.')
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters.'),

  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required.')
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail({ gmail_remove_dots: false }),

  body('mobile')
    .customSanitizer((value) => normalizeMobile(value))
    .notEmpty()
    .withMessage('Mobile number is required.')
    .matches(INDIAN_MOBILE_REGEX)
    .withMessage('Please provide a valid 10-digit Indian mobile number starting with 6-9.'),

  buildPasswordRules('password', 'Password'),
  buildConfirmPasswordRule('password'),
];

export const loginValidation = [
  body('identifier')
    .trim()
    .notEmpty()
    .withMessage('Email or mobile number is required.'),

  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isString()
    .withMessage('Password must be a string.'),
];

export const forgotPasswordValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail({ gmail_remove_dots: false }),
];

export const resetPasswordValidation = [
  body('token')
    .trim()
    .notEmpty()
    .withMessage('Reset token is required.')
    .isString()
    .withMessage('Reset token must be a string.'),

  buildPasswordRules('newPassword', 'New password'),
  buildConfirmPasswordRule('newPassword'),
];

export const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required.')
    .isString()
    .withMessage('Current password must be a string.'),

  buildPasswordRules('newPassword', 'New password'),
  buildConfirmPasswordRule('newPassword'),
];

/**
 * Collects express-validator errors without echoing sensitive field values.
 */
export function handleValidationErrors(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  const validationError = new Error(formattedErrors[0]?.message || 'Validation failed.');
  validationError.statusCode = 400;
  validationError.errors = formattedErrors;
  return next(validationError);
}
