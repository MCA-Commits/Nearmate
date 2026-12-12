import {
  validateEmail,
  validateFullName,
  validateIndianMobile,
} from '../../utils/validation.js';

export { validateFullName, validateEmail, validateIndianMobile };

/**
 * Validate optional alternate Indian mobile number.
 * Empty values are valid; non-empty values must match Indian 10-digit mobile rules.
 */
export function validateAlternateMobile(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return '';
  }
  return validateIndianMobile(trimmed);
}

/**
 * Validate complete customer profile form values.
 *
 * @param {{ fullName: string, email: string, mobile: string, alternateMobile?: string }} values
 * @returns {{ errors: Record<string, string>, isValid: boolean }}
 */
export function validateProfile(values = {}) {
  const errors = {
    fullName: validateFullName(values.fullName),
    email: validateEmail(values.email),
    mobile: validateIndianMobile(values.mobile),
    alternateMobile: validateAlternateMobile(values.alternateMobile),
  };

  const isValid = !Object.values(errors).some(Boolean);
  return { errors, isValid };
}

/**
 * Dynamically calculate customer profile completion percentage and field statuses.
 *
 * @param {{ fullName?: string, email?: string, mobile?: string, photoUrl?: string }} profile
 */
export function calculateProfileCompletion(profile = {}) {
  const fields = [
    {
      key: 'fullName',
      label: 'Full Name',
      completed: Boolean((profile.fullName || '').trim()),
    },
    {
      key: 'email',
      label: 'Email Address',
      completed: Boolean((profile.email || '').trim()),
    },
    {
      key: 'mobile',
      label: 'Mobile Number',
      completed: Boolean((profile.mobile || '').trim()),
    },
    {
      key: 'photoUrl',
      label: 'Profile Photograph',
      completed: Boolean(profile.photoUrl),
    },
  ];

  const completedCount = fields.filter((field) => field.completed).length;
  const percentage = Math.round((completedCount / fields.length) * 100);

  return {
    percentage,
    completedCount,
    totalCount: fields.length,
    fields,
  };
}
