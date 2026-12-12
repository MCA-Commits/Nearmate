import { validateIndianMobile } from '../../utils/validation.js';

const POSTAL_CODE_REGEX = /^[1-9]\d{5}$/;

export function validateAddressText(value, { label, min = 2, max = 150, required = true } = {}) {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return required ? `${label} is required.` : '';
  }
  if (trimmed.length < min) {
    return `${label} must be at least ${min} characters.`;
  }
  if (trimmed.length > max) {
    return `${label} must not exceed ${max} characters.`;
  }
  return '';
}

export function validatePostalCode(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return 'Postal code is required.';
  }
  if (!POSTAL_CODE_REGEX.test(trimmed)) {
    return 'Enter a valid 6-digit Indian PIN code.';
  }
  return '';
}

export function validateAddressForm(values = {}) {
  const errors = {
    fullName: validateAddressText(values.fullName, { label: 'Full name', min: 2, max: 80 }),
    phone: validateIndianMobile(values.phone),
    addressLine1: validateAddressText(values.addressLine1, {
      label: 'Address line 1',
      min: 3,
      max: 150,
    }),
    addressLine2: validateAddressText(values.addressLine2, {
      label: 'Address line 2',
      min: 0,
      max: 150,
      required: false,
    }),
    landmark: validateAddressText(values.landmark, {
      label: 'Landmark',
      min: 0,
      max: 100,
      required: false,
    }),
    city: validateAddressText(values.city, { label: 'City', min: 2, max: 60 }),
    state: validateAddressText(values.state, { label: 'State', min: 2, max: 60 }),
    postalCode: validatePostalCode(values.postalCode),
    country: validateAddressText(values.country, { label: 'Country', min: 2, max: 60 }),
  };

  const isValid = !Object.values(errors).some(Boolean);
  return { errors, isValid };
}
