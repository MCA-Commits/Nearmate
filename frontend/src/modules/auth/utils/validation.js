/**
 * Reusable validation helpers for NearMate Module 1 (Authentication).
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Validate full name input.
 */
export function validateFullName(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  return '';
}

/**
 * Validate email address input.
 */
export function validateEmail(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g., name@example.com).';
  }
  return '';
}

/**
 * Validate Indian 10-digit mobile number.
 */
export function validateIndianMobile(value) {
  const digits = (value || '').replace(/[\s-]/g, '');
  if (!digits) {
    return 'Mobile number is required.';
  }
  if (!INDIAN_MOBILE_REGEX.test(digits)) {
    return 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  }
  return '';
}

/**
 * Validate password presence and minimum length.
 */
export function validatePassword(value, { minLength = 8, requiredOnly = false, label = 'Password' } = {}) {
  if (!value) {
    return `${label} is required.`;
  }
  if (!requiredOnly && value.length < minLength) {
    return `${label} must be at least ${minLength} characters long.`;
  }
  return '';
}

/**
 * Validate password confirmation matches password.
 */
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return '';
}

/**
 * Evaluate password strength for visual feedback.
 */
export function getPasswordStrength(password = '') {
  const checks = {
    minLength: password.length >= 8,
    hasUpperAndLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;

  if (!password) {
    return {
      score: 0,
      label: '',
      textClass: 'text-text-secondary',
      barClass: 'bg-border',
      checks,
    };
  }

  if (score <= 1) {
    return {
      score: 1,
      label: 'Weak',
      textClass: 'text-danger',
      barClass: 'bg-danger',
      checks,
    };
  }

  if (score === 2) {
    return {
      score: 2,
      label: 'Fair',
      textClass: 'text-warning',
      barClass: 'bg-warning',
      checks,
    };
  }

  if (score === 3) {
    return {
      score: 3,
      label: 'Good',
      textClass: 'text-primary',
      barClass: 'bg-primary',
      checks,
    };
  }

  return {
    score: 4,
    label: 'Strong',
    textClass: 'text-success',
    barClass: 'bg-success',
    checks,
  };
}
