import {
  validateEmail,
  validateFullName,
  validateIndianMobile,
} from '../../utils/validation.js';

export { validateFullName, validateEmail, validateIndianMobile };

/**
 * Validate first name or last name (required, minimum 2 characters).
 */
export function validateNamePart(value, label = 'Name') {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return `${label} is required.`;
  }
  if (trimmed.length < 2) {
    return `${label} must be at least 2 characters.`;
  }
  if (trimmed.length > 50) {
    return `${label} must not exceed 50 characters.`;
  }
  return '';
}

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
 * Validate editable customer profile form values against backend rules.
 *
 * @param {{ firstName: string, lastName: string, mobile: string, alternateMobile?: string }} values
 * @returns {{ errors: Record<string, string>, isValid: boolean }}
 */
export function validateProfile(values = {}) {
  const errors = {
    firstName: validateNamePart(values.firstName, 'First name'),
    lastName: validateNamePart(values.lastName, 'Last name'),
    mobile: validateIndianMobile(values.mobile),
    alternateMobile: validateAlternateMobile(values.alternateMobile),
  };

  const isValid = !Object.values(errors).some(Boolean);
  return { errors, isValid };
}

/**
 * Dynamically calculate customer profile completion percentage and field statuses.
 */
export function calculateProfileCompletion(profile = {}) {
  const hasName = Boolean(
    (profile.fullName || `${profile.firstName || ''} ${profile.lastName || ''}`).trim()
  );
  const fields = [
    {
      key: 'fullName',
      label: 'Full Name',
      completed: hasName,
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
      completed: Boolean(profile.profilePhoto?.url || profile.photoUrl),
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
