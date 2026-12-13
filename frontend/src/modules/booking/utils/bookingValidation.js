import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_COUNT,
  MAX_IMAGE_SIZE_BYTES,
} from './bookingConstants.js';

export function validateBookingForm(values) {
  const errors = {};

  if (!values.serviceId) {
    errors.serviceId = 'Please select a required service.';
  }

  const isEmergency = values.bookingType === 'Emergency Booking';
  if (!isEmergency && !values.providerId) {
    errors.providerId = 'Please select a preferred service provider.';
  }

  if (!values.bookingType) {
    errors.bookingType = 'Please select a booking type.';
  }

  if (values.bookingType === 'Scheduled Booking') {
    if (!values.scheduledDate) {
      errors.scheduledDate = 'Please select a service date.';
    }
    if (!values.scheduledTime) {
      errors.scheduledTime = 'Please select a preferred time.';
    }
    if (values.scheduledDate && values.scheduledTime) {
      const dt = new Date(`${values.scheduledDate}T${values.scheduledTime}`);
      if (Number.isNaN(dt.getTime()) || dt.getTime() < Date.now() - 5 * 60 * 1000) {
        errors.scheduledDate = 'Scheduled date and time must be in the future.';
      }
    }
  }

  const desc = String(values.problemDescription || '').trim();
  if (desc.length < 10) {
    errors.problemDescription = 'Please describe the problem in at least 10 characters.';
  } else if (desc.length > 2000) {
    errors.problemDescription = 'Problem description cannot exceed 2000 characters.';
  }

  const address = String(values.address || '').trim();
  if (address.length < 5) {
    errors.address = 'Please enter a valid service location address.';
  }

  return errors;
}

export function validateImageFiles(existingFiles, newFiles) {
  const combined = [...existingFiles];
  const errors = [];

  for (const file of newFiles) {
    if (combined.length >= MAX_IMAGE_COUNT) {
      errors.push(`Maximum of ${MAX_IMAGE_COUNT} photographs allowed.`);
      break;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      errors.push(`"${file.name}" is not a supported image (use JPG, PNG, or WEBP).`);
      continue;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      errors.push(`"${file.name}" exceeds the 5 MB file size limit.`);
      continue;
    }
    combined.push(file);
  }

  return { files: combined, errors };
}

export function validateReviewForm({ rating, feedback, isReported, reportReason }) {
  const errors = {};
  if (!rating || rating < 1 || rating > 5) {
    errors.rating = 'Please select a star rating from 1 to 5.';
  }
  const text = String(feedback || '').trim();
  if (text.length < 5) {
    errors.feedback = 'Written feedback must be at least 5 characters.';
  }
  if (isReported && String(reportReason || '').trim().length < 5) {
    errors.reportReason = 'Please explain why you are reporting this service.';
  }
  return errors;
}
