/**
 * NearMate Module 2: Service Provider & Service Management
 * Shared constants, enums, categories, and upload constraints.
 */

const PROVIDER_TYPES = Object.freeze({
  INDIVIDUAL: 'individual',
  BUSINESS: 'business',
});

const PROVIDER_TYPE_VALUES = Object.freeze(Object.values(PROVIDER_TYPES));

const SERVICE_CATEGORIES = Object.freeze([
  'Vehicle Services',
  'Plumbing',
  'Electrical',
  'Home Appliances',
  'Construction',
  'Home Services',
  'Essential Services',
  'Other Services',
]);

const PRICE_UNITS = Object.freeze([
  'per_visit',
  'per_hour',
  'per_day',
  'per_job',
  'fixed',
  'starting_from',
]);

const AVAILABILITY_STATUSES = Object.freeze({
  AVAILABLE_NOW: 'available_now',
  BUSY: 'busy',
  OFFLINE: 'offline',
  TEMPORARILY_UNAVAILABLE: 'temporarily_unavailable',
});

const AVAILABILITY_STATUS_VALUES = Object.freeze(Object.values(AVAILABILITY_STATUSES));

const WORKING_DAYS = Object.freeze([
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]);

const VERIFICATION_STATUSES = Object.freeze({
  NOT_SUBMITTED: 'not_submitted',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
});

const VERIFICATION_STATUS_VALUES = Object.freeze(Object.values(VERIFICATION_STATUSES));

const ALLOWED_IMAGE_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_DOCUMENT_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_BUSINESS_IMAGES = 8;
const MAX_SERVICE_IMAGES = 5;
const MAX_VERIFICATION_DOCS = 5;

const DEFAULT_COVERAGE_RADIUS_KM = 5;
const MIN_COVERAGE_RADIUS_KM = 1;
const MAX_COVERAGE_RADIUS_KM = 100;

const COLLECTION_NAMES = Object.freeze({
  USERS: 'users',
  PROVIDERS: 'providers',
  SERVICES: 'services',
  CATEGORIES: 'categories',
  AVAILABILITY: 'availability',
});

module.exports = {
  PROVIDER_TYPES,
  PROVIDER_TYPE_VALUES,
  SERVICE_CATEGORIES,
  PRICE_UNITS,
  AVAILABILITY_STATUSES,
  AVAILABILITY_STATUS_VALUES,
  WORKING_DAYS,
  VERIFICATION_STATUSES,
  VERIFICATION_STATUS_VALUES,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_DOCUMENT_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_BUSINESS_IMAGES,
  MAX_SERVICE_IMAGES,
  MAX_VERIFICATION_DOCS,
  DEFAULT_COVERAGE_RADIUS_KM,
  MIN_COVERAGE_RADIUS_KM,
  MAX_COVERAGE_RADIUS_KM,
  COLLECTION_NAMES,
};
