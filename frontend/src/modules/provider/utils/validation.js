import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  AVAILABILITY_STATUS_OPTIONS,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
  PRICE_UNIT_OPTIONS,
  PROVIDER_TYPES,
  SERVICE_CATEGORIES,
} from '../constants/providerConstants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[0-9\s-]{7,18}$/;
const PIN_REGEX = /^\d{6}$/;
const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidPhone(phone) {
  if (!phone) return false;
  const trimmed = String(phone).trim();
  if (!PHONE_REGEX.test(trimmed)) return false;
  const digits = trimmed.replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function isValidPinCode(pin) {
  return PIN_REGEX.test(String(pin || '').trim());
}

export function isSafeMediaUrl(url) {
  if (!url) return false;
  const trimmed = String(url).trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new window.URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateFileSelection(file, kind = 'image') {
  if (!file) {
    return 'Please choose a file to upload.';
  }

  const allowedTypes = kind === 'document' ? ALLOWED_DOCUMENT_MIME_TYPES : ALLOWED_IMAGE_MIME_TYPES;
  const maxBytes = kind === 'document' ? MAX_DOCUMENT_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;

  if (!allowedTypes.includes(file.type)) {
    return kind === 'document'
      ? 'Only JPG, PNG, WEBP, or PDF files are allowed.'
      : 'Only JPG, PNG, or WEBP images are allowed.';
  }

  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return `File must be ${limitMb} MB or smaller.`;
  }

  return '';
}

export function validateProviderProfileForm(values = {}) {
  const errors = {};
  const isBusiness = values.providerType === PROVIDER_TYPES.BUSINESS;

  if (!values.providerType || ![PROVIDER_TYPES.INDIVIDUAL, PROVIDER_TYPES.BUSINESS].includes(values.providerType)) {
    errors.providerType = 'Select whether you are an individual provider or a business/shop.';
  }

  if (isBusiness && (!values.businessName || String(values.businessName).trim().length < 2)) {
    errors.businessName = 'Business or shop name is required (at least 2 characters).';
  }

  if (!values.ownerName || String(values.ownerName).trim().length < 2) {
    errors.ownerName = 'Owner or worker name must be at least 2 characters.';
  }

  if (!isValidPhone(values.contactNumber)) {
    errors.contactNumber = 'Enter a valid 10-15 digit contact number.';
  }

  if (values.whatsappNumber && !isValidPhone(values.whatsappNumber)) {
    errors.whatsappNumber = 'Enter a valid 10-15 digit WhatsApp number.';
  }

  if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (values.yearsOfExperience !== '' && values.yearsOfExperience !== undefined) {
    const years = Number(values.yearsOfExperience);
    if (Number.isNaN(years) || years < 0 || years > 80) {
      errors.yearsOfExperience = 'Years of experience must be between 0 and 80.';
    }
  }

  if (!values.address || String(values.address).trim().length < 5) {
    errors.address = 'Enter a complete street or shop address (at least 5 characters).';
  }

  if (!values.city || String(values.city).trim().length < 2) {
    errors.city = 'Enter your city, town, or village.';
  }

  if (!isValidPinCode(values.pinCode)) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }

  if (values.latitude !== '' && values.latitude !== undefined && values.longitude !== '' && values.longitude !== undefined) {
    const lat = Number(values.latitude);
    const lng = Number(values.longitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90 || Number.isNaN(lng) || lng < -180 || lng > 180) {
      errors.location = 'Latitude must be -90..90 and longitude must be -180..180.';
    }
  }

  return errors;
}

export function validateServiceForm(values = {}, availableCategories = SERVICE_CATEGORIES) {
  const errors = {};
  const validCategories = availableCategories.length > 0 ? availableCategories : SERVICE_CATEGORIES;
  const validUnits = PRICE_UNIT_OPTIONS.map((item) => item.value);

  if (!values.serviceName || String(values.serviceName).trim().length < 3) {
    errors.serviceName = 'Service name must be at least 3 characters.';
  }

  if (!values.category || !validCategories.includes(values.category)) {
    errors.category = 'Select a valid service category.';
  }

  if (!values.description || String(values.description).trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }

  const price = Number(values.startingPrice);
  if (values.startingPrice === '' || values.startingPrice === undefined || Number.isNaN(price) || price < 0) {
    errors.startingPrice = 'Enter a valid starting price (0 or higher).';
  }

  if (!values.priceUnit || !validUnits.includes(values.priceUnit)) {
    errors.priceUnit = 'Select a pricing unit.';
  }

  return errors;
}

export function validateAvailabilitySettings(values = {}) {
  const errors = {};
  const validStatuses = AVAILABILITY_STATUS_OPTIONS.map((item) => item.value);

  if (values.status && !validStatuses.includes(values.status)) {
    errors.status = 'Select a valid availability status.';
  }

  const radius = Number(values.coverageRadiusKm);
  if (Number.isNaN(radius) || radius < 1 || radius > 100) {
    errors.coverageRadiusKm = 'Coverage radius must be between 1 and 100 km.';
  }

  if (!TIME_24H_REGEX.test(String(values.openingTime || ''))) {
    errors.openingTime = 'Opening time must use HH:MM format.';
  }

  if (!TIME_24H_REGEX.test(String(values.closingTime || ''))) {
    errors.closingTime = 'Closing time must use HH:MM format.';
  }

  if (!errors.openingTime && !errors.closingTime && values.closingTime <= values.openingTime) {
    errors.closingTime = 'Closing time must be later than opening time.';
  }

  if (Array.isArray(values.breaks)) {
    for (const slot of values.breaks) {
      if (!TIME_24H_REGEX.test(slot.startTime || '') || !TIME_24H_REGEX.test(slot.endTime || '')) {
        errors.breaks = 'Break times must use valid HH:MM format.';
        break;
      }
      if (slot.endTime <= slot.startTime) {
        errors.breaks = 'Break end time must be after break start time.';
        break;
      }
    }
  }

  return errors;
}

export function validateTemporaryUnavailabilityForm(values = {}) {
  const errors = {};
  if (values.isEnabled) {
    if (!values.startDate || !values.endDate) {
      errors.dateRange = 'Select both a start date and an end date.';
    } else if (new Date(values.endDate) < new Date(values.startDate)) {
      errors.endDate = 'End date cannot be earlier than the start date.';
    }
  }
  return errors;
}

export function validateVerificationSubmission(values = {}, providerType = PROVIDER_TYPES.INDIVIDUAL) {
  const errors = {};
  const identityDocs = Array.isArray(values.identityDocuments) ? values.identityDocuments : [];
  const businessDocs = Array.isArray(values.businessDocuments) ? values.businessDocuments : [];

  if (identityDocs.length === 0) {
    errors.identityDocuments = 'Attach at least one identity document before submitting.';
  } else {
    const invalidDoc = identityDocs.find((doc) => !doc.docType || !isSafeMediaUrl(doc.url));
    if (invalidDoc) {
      errors.identityDocuments = 'Each identity document needs a document type and a valid file URL.';
    }
  }

  if (providerType === PROVIDER_TYPES.BUSINESS && businessDocs.length === 0) {
    errors.businessDocuments = 'Business/shop accounts must attach at least one business document.';
  } else if (businessDocs.length > 0) {
    const invalidDoc = businessDocs.find((doc) => !doc.docType || !isSafeMediaUrl(doc.url));
    if (invalidDoc) {
      errors.businessDocuments = 'Each business document needs a document type and a valid file URL.';
    }
  }

  return errors;
}
