export const BOOKING_TYPES = [
  'Instant Booking',
  'Scheduled Booking',
  'Emergency Booking',
];

export const BOOKING_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'Confirmed',
  'On the way',
  'In progress',
  'Completed',
  'Cancelled',
];

export const TIMELINE_STEPS = [
  { key: 'Pending', label: 'Booking Submitted', description: 'Request received by NearMate' },
  { key: 'Accepted', label: 'Provider Accepted', description: 'Provider agreed to take the job' },
  { key: 'Confirmed', label: 'Booking Confirmed', description: 'Schedule and details locked in' },
  { key: 'On the way', label: 'Provider On the way', description: 'Professional is heading to you' },
  { key: 'In progress', label: 'Service In progress', description: 'Work is actively underway' },
  { key: 'Completed', label: 'Service Completed', description: 'Job finished — ready for review' },
];

export const STATUS_BADGE_STYLES = {
  Pending: 'bg-warning-light text-warning border-warning/30',
  Accepted: 'bg-primary-light text-primary border-primary/30',
  Confirmed: 'bg-primary-light text-primary border-primary/40',
  'On the way': 'bg-primary-light text-primary border-primary/40',
  'In progress': 'bg-warning-light text-secondary border-warning/40',
  Completed: 'bg-success-light text-success border-success/30',
  Rejected: 'bg-danger-light text-danger border-danger/30',
  Cancelled: 'bg-slate-100 text-text-secondary border-border',
};

export const BOOKING_TYPE_BADGE_STYLES = {
  'Instant Booking': 'bg-primary-light text-primary border-primary/20',
  'Scheduled Booking': 'bg-slate-100 text-secondary border-border',
  'Emergency Booking': 'bg-danger-light text-danger border-danger/30',
};

export const CANCELLABLE_STATUSES = ['Pending', 'Accepted', 'Confirmed'];
export const RESCHEDULABLE_STATUSES = ['Pending', 'Accepted', 'Confirmed'];

export const MAX_IMAGE_COUNT = 5;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
