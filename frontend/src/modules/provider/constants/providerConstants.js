export const PROVIDER_TYPES = {
  INDIVIDUAL: 'individual',
  BUSINESS: 'business',
};

export const PROVIDER_TYPE_OPTIONS = [
  {
    value: PROVIDER_TYPES.INDIVIDUAL,
    label: 'Individual Service Provider',
    description: 'Independent technician, mechanic, plumber, electrician, or freelancer.',
  },
  {
    value: PROVIDER_TYPES.BUSINESS,
    label: 'Business / Shop',
    description: 'Registered workshop, agency, clinic, or local service store.',
  },
];

export const SERVICE_CATEGORIES = [
  'Vehicle Services',
  'Plumbing',
  'Electrical',
  'Home Appliances',
  'Construction',
  'Home Services',
  'Essential Services',
  'Other Services',
];

export const PRICE_UNIT_OPTIONS = [
  { value: 'per_visit', label: 'Per Visit' },
  { value: 'per_hour', label: 'Per Hour' },
  { value: 'per_day', label: 'Per Day' },
  { value: 'per_job', label: 'Per Job' },
  { value: 'fixed', label: 'Fixed Price' },
  { value: 'starting_from', label: 'Starting From' },
];

export const AVAILABILITY_STATUSES = {
  AVAILABLE_NOW: 'available_now',
  BUSY: 'busy',
  OFFLINE: 'offline',
  TEMPORARILY_UNAVAILABLE: 'temporarily_unavailable',
};

export const AVAILABILITY_STATUS_OPTIONS = [
  {
    value: AVAILABILITY_STATUSES.AVAILABLE_NOW,
    label: 'Available Now',
    description: 'Ready to accept nearby requests immediately.',
    tone: 'success',
  },
  {
    value: AVAILABILITY_STATUSES.BUSY,
    label: 'Busy',
    description: 'Currently on a job; limited immediate availability.',
    tone: 'warning',
  },
  {
    value: AVAILABILITY_STATUSES.OFFLINE,
    label: 'Offline',
    description: 'Not accepting service requests right now.',
    tone: 'neutral',
  },
  {
    value: AVAILABILITY_STATUSES.TEMPORARILY_UNAVAILABLE,
    label: 'Temporarily Unavailable',
    description: 'Paused for scheduled leave or temporary closure.',
    tone: 'danger',
  },
];

export const WORKING_DAYS = [
  { value: 'monday', label: 'Monday', short: 'Mon' },
  { value: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { value: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { value: 'thursday', label: 'Thursday', short: 'Thu' },
  { value: 'friday', label: 'Friday', short: 'Fri' },
  { value: 'saturday', label: 'Saturday', short: 'Sat' },
  { value: 'sunday', label: 'Sunday', short: 'Sun' },
];

export const COVERAGE_RADIUS_OPTIONS = [1, 5, 10, 15, 20, 30, 50];

export const VERIFICATION_STATUSES = {
  NOT_SUBMITTED: 'not_submitted',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const IDENTITY_DOCUMENT_TYPES = [
  'Aadhaar Card',
  'PAN Card',
  'Driving License',
  'Voter ID',
  'Passport',
];

export const BUSINESS_DOCUMENT_TYPES = [
  'Shop & Establishment License',
  'GST Registration Certificate',
  'Udyam / MSME Certificate',
  'Trade License',
  'Business Utility Bill',
];

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_BUSINESS_IMAGES = 8;
export const MAX_SERVICE_IMAGES = 5;
export const MAX_VERIFICATION_DOCS = 5;

export const PROVIDER_PAGES = {
  DASHBOARD: 'dashboard',
  PROFILE: 'profile',
  SERVICES: 'services',
  ADD_SERVICE: 'add-service',
  EDIT_SERVICE: 'edit-service',
  AVAILABILITY: 'availability',
  VERIFICATION: 'verification',
};
