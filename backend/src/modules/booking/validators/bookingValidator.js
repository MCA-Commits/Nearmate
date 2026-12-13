import { BOOKING_STATUSES, BOOKING_TYPES } from '../models/Booking.js';
import { AppError } from '../../../utils/apiResponse.js';

export const ALLOWED_PROVIDER_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected'],
  Accepted: ['Confirmed', 'On the way', 'Cancelled'],
  Confirmed: ['On the way', 'In progress', 'Cancelled'],
  'On the way': ['In progress', 'Cancelled'],
  'In progress': ['Completed'],
  Completed: [],
  Rejected: [],
  Cancelled: [],
};

export const CANCELLABLE_STATUSES = ['Pending', 'Accepted', 'Confirmed'];
export const RESCHEDULABLE_STATUSES = ['Pending', 'Accepted', 'Confirmed'];

export function validateCreateBookingPayload(body) {
  const errors = [];

  if (!body.serviceId || !String(body.serviceId).trim()) {
    errors.push({ field: 'serviceId', message: 'Service selection is required.' });
  }
  if (!body.serviceName || !String(body.serviceName).trim()) {
    errors.push({ field: 'serviceName', message: 'Service name is required.' });
  }

  if (!BOOKING_TYPES.includes(body.bookingType)) {
    errors.push({
      field: 'bookingType',
      message: `Booking type must be one of: ${BOOKING_TYPES.join(', ')}.`,
    });
  }

  const isEmergency = body.bookingType === 'Emergency Booking';
  if (!isEmergency && (!body.providerId || !String(body.providerId).trim())) {
    errors.push({
      field: 'providerId',
      message: 'Preferred service provider selection is required.',
    });
  }

  const desc = String(body.problemDescription || '').trim();
  if (desc.length < 10) {
    errors.push({
      field: 'problemDescription',
      message: 'Problem description must be at least 10 characters.',
    });
  }

  const address =
    typeof body.serviceLocation === 'string'
      ? body.serviceLocation.trim()
      : String(body.serviceLocation?.address || '').trim();

  if (!address) {
    errors.push({ field: 'serviceLocation', message: 'Service location address is required.' });
  }

  if (body.bookingType === 'Scheduled Booking') {
    if (!body.scheduledDate || !String(body.scheduledDate).trim()) {
      errors.push({ field: 'scheduledDate', message: 'Service date is required for scheduled bookings.' });
    }
    if (!body.scheduledTime || !String(body.scheduledTime).trim()) {
      errors.push({ field: 'scheduledTime', message: 'Preferred time is required for scheduled bookings.' });
    }
    if (body.scheduledDate && body.scheduledTime) {
      const scheduledDt = new Date(`${body.scheduledDate}T${body.scheduledTime}`);
      if (Number.isNaN(scheduledDt.getTime())) {
        errors.push({ field: 'scheduledDate', message: 'Scheduled date or time format is invalid.' });
      } else if (scheduledDt.getTime() < Date.now() - 5 * 60 * 1000) {
        errors.push({ field: 'scheduledDate', message: 'Scheduled date and time must be in the future.' });
      }
    }
  }

  if (errors.length > 0) {
    throw new AppError('Booking validation failed.', 400, errors);
  }
}

export function validateStatusTransition(currentStatus, nextStatus) {
  if (!BOOKING_STATUSES.includes(nextStatus)) {
    throw new AppError(`Invalid booking status: ${nextStatus}`, 400);
  }
  const allowed = ALLOWED_PROVIDER_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Cannot transition booking from "${currentStatus}" to "${nextStatus}".`,
      400
    );
  }
}

export function validateReschedulePayload({ scheduledDate, scheduledTime }) {
  const errors = [];
  if (!scheduledDate || !String(scheduledDate).trim()) {
    errors.push({ field: 'scheduledDate', message: 'New service date is required.' });
  }
  if (!scheduledTime || !String(scheduledTime).trim()) {
    errors.push({ field: 'scheduledTime', message: 'New preferred time is required.' });
  }
  if (scheduledDate && scheduledTime) {
    const dt = new Date(`${scheduledDate}T${scheduledTime}`);
    if (Number.isNaN(dt.getTime()) || dt.getTime() < Date.now()) {
      errors.push({ field: 'scheduledDate', message: 'Rescheduled date and time must be in the future.' });
    }
  }
  if (errors.length > 0) {
    throw new AppError('Reschedule validation failed.', 400, errors);
  }
}
