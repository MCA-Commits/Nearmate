import {
  AVAILABILITY_STATUS_OPTIONS,
  PRICE_UNIT_OPTIONS,
  VERIFICATION_STATUSES,
  WORKING_DAYS,
} from '../constants/providerConstants.js';

const FIELD_LABELS = {
  providerType: 'Provider Type',
  businessName: 'Business / Shop Name',
  ownerName: 'Owner / Worker Name',
  contactNumber: 'Contact Number',
  whatsappNumber: 'WhatsApp Number',
  email: 'Email Address',
  profileImage: 'Profile Image',
  businessDescription: 'Business Description',
  yearsOfExperience: 'Years of Experience',
  address: 'Street Address',
  city: 'City / Town / Village',
  pinCode: 'PIN Code',
  businessImages: 'Business Photographs',
};

export function getFieldLabel(fieldKey) {
  return FIELD_LABELS[fieldKey] || fieldKey;
}

export function formatCurrency(amount) {
  const value = Number(amount);
  if (Number.isNaN(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatPriceUnit(unitValue) {
  const match = PRICE_UNIT_OPTIONS.find((item) => item.value === unitValue);
  return match ? match.label : 'Per Visit';
}

export function formatTime12h(hhmm) {
  if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return hhmm || '--';
  const [hoursStr, minutesStr] = hhmm.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return hhmm;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function formatTimestamp(value) {
  if (!value) return 'Not updated yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not updated yet';
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function getAvailabilityMeta(status) {
  const match = AVAILABILITY_STATUS_OPTIONS.find((item) => item.value === status);
  return (
    match || {
      value: 'offline',
      label: 'Offline',
      description: 'Not accepting service requests right now.',
      tone: 'neutral',
    }
  );
}

export function getVerificationMeta(status) {
  switch (status) {
    case VERIFICATION_STATUSES.APPROVED:
      return {
        status,
        label: 'Approved',
        tone: 'success',
        summary: 'Your provider account is verified by NearMate Admin.',
      };
    case VERIFICATION_STATUSES.PENDING:
      return {
        status,
        label: 'Pending Review',
        tone: 'warning',
        summary: 'Documents submitted. Waiting for Module 5 Admin review.',
      };
    case VERIFICATION_STATUSES.REJECTED:
      return {
        status,
        label: 'Rejected',
        tone: 'danger',
        summary: 'Submission rejected by Admin. Review feedback and resubmit.',
      };
    default:
      return {
        status: VERIFICATION_STATUSES.NOT_SUBMITTED,
        label: 'Not Submitted',
        tone: 'neutral',
        summary: 'Submit your identity and business documents to get verified.',
      };
  }
}

export function formatWorkingDaysSummary(workingDays = []) {
  if (!Array.isArray(workingDays) || workingDays.length === 0) {
    return 'No working days configured';
  }
  const dayMap = new Map(WORKING_DAYS.map((d) => [d.value, d.short]));
  return workingDays.map((day) => dayMap.get(day) || day).join(', ');
}

export function getToneBadgeClasses(tone) {
  switch (tone) {
    case 'success':
      return 'bg-success-light text-success border border-success/25';
    case 'warning':
      return 'bg-warning-light text-warning border border-warning/30';
    case 'danger':
      return 'bg-danger-light text-danger border border-danger/25';
    case 'primary':
      return 'bg-primary-light text-primary border border-primary/25';
    default:
      return 'bg-background text-text-secondary border border-border';
  }
}
