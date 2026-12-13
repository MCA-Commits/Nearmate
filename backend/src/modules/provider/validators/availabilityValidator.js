const {
  AVAILABILITY_STATUS_VALUES,
  WORKING_DAYS,
  MIN_COVERAGE_RADIUS_KM,
  MAX_COVERAGE_RADIUS_KM,
} = require('../constants/providerConstants');
const { isValidTime24h, timeToMinutes } = require('./validationHelpers');

function validateBreaks(breaksInput) {
  if (!Array.isArray(breaksInput)) {
    return { error: 'Break times must be an array.' };
  }
  if (breaksInput.length > 5) {
    return { error: 'You can configure up to 5 break slots per day.' };
  }

  const normalized = [];
  for (const item of breaksInput) {
    if (!item || typeof item !== 'object') {
      return { error: 'Each break slot must be an object with startTime and endTime.' };
    }
    if (!isValidTime24h(item.startTime) || !isValidTime24h(item.endTime)) {
      return { error: 'Break startTime and endTime must use HH:MM 24-hour format.' };
    }
    if (timeToMinutes(item.endTime) <= timeToMinutes(item.startTime)) {
      return { error: 'Break endTime must be after break startTime.' };
    }
    normalized.push({
      label: item.label ? String(item.label).trim().slice(0, 60) : 'Break',
      startTime: item.startTime.trim(),
      endTime: item.endTime.trim(),
    });
  }

  return { value: normalized };
}

function validateWorkingDays(workingDaysInput) {
  if (!Array.isArray(workingDaysInput)) {
    return { error: 'Working days must be an array.' };
  }
  const uniqueDays = [];
  for (const day of workingDaysInput) {
    const normalized = String(day).toLowerCase().trim();
    if (!WORKING_DAYS.includes(normalized)) {
      return { error: `Invalid working day "${day}". Allowed: ${WORKING_DAYS.join(', ')}.` };
    }
    if (!uniqueDays.includes(normalized)) {
      uniqueDays.push(normalized);
    }
  }
  return { value: uniqueDays };
}

function validateAvailabilityPayload(payload = {}) {
  const errors = {};
  const data = {};

  if (payload.status !== undefined) {
    if (!AVAILABILITY_STATUS_VALUES.includes(payload.status)) {
      errors.status = `Availability status must be one of: ${AVAILABILITY_STATUS_VALUES.join(', ')}.`;
    } else {
      data.status = payload.status;
    }
  }

  if (payload.coverageRadiusKm !== undefined) {
    const radius = Number(payload.coverageRadiusKm);
    if (
      Number.isNaN(radius) ||
      radius < MIN_COVERAGE_RADIUS_KM ||
      radius > MAX_COVERAGE_RADIUS_KM
    ) {
      errors.coverageRadiusKm = `Coverage radius must be between ${MIN_COVERAGE_RADIUS_KM} and ${MAX_COVERAGE_RADIUS_KM} km.`;
    } else {
      data.coverageRadiusKm = radius;
    }
  }

  if (payload.workingDays !== undefined) {
    const { value, error } = validateWorkingDays(payload.workingDays);
    if (error) {
      errors.workingDays = error;
    } else {
      data.workingDays = value;
    }
  }

  if (payload.openingTime !== undefined) {
    if (!isValidTime24h(payload.openingTime)) {
      errors.openingTime = 'Opening time must use HH:MM 24-hour format.';
    } else {
      data.openingTime = payload.openingTime.trim();
    }
  }

  if (payload.closingTime !== undefined) {
    if (!isValidTime24h(payload.closingTime)) {
      errors.closingTime = 'Closing time must use HH:MM 24-hour format.';
    } else {
      data.closingTime = payload.closingTime.trim();
    }
  }

  if (data.openingTime && data.closingTime && timeToMinutes(data.closingTime) <= timeToMinutes(data.openingTime)) {
    errors.closingTime = 'Closing time must be later than opening time.';
  }

  if (payload.breaks !== undefined) {
    const { value, error } = validateBreaks(payload.breaks);
    if (error) {
      errors.breaks = error;
    } else {
      data.breaks = value;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

function validateWeeklySchedulePayload(payload = {}) {
  const baseResult = validateAvailabilityPayload(payload);
  const errors = { ...baseResult.errors };
  const data = { ...baseResult.data };

  if (payload.weeklySchedule !== undefined) {
    if (!Array.isArray(payload.weeklySchedule) || payload.weeklySchedule.length === 0) {
      errors.weeklySchedule = 'Weekly schedule must be a non-empty array of day entries.';
    } else {
      const normalizedSchedule = [];
      const seenDays = new Set();

      for (const entry of payload.weeklySchedule) {
        if (!entry || typeof entry !== 'object') {
          errors.weeklySchedule = 'Each weekly schedule entry must be an object.';
          break;
        }
        const day = String(entry.day || '').toLowerCase().trim();
        if (!WORKING_DAYS.includes(day)) {
          errors.weeklySchedule = `Invalid schedule day "${entry.day}".`;
          break;
        }
        if (seenDays.has(day)) {
          errors.weeklySchedule = `Duplicate schedule entry for "${day}".`;
          break;
        }
        seenDays.add(day);

        const isOpen = Boolean(entry.isOpen);
        const openingTime = entry.openingTime || '09:00';
        const closingTime = entry.closingTime || '18:00';

        if (!isValidTime24h(openingTime) || !isValidTime24h(closingTime)) {
          errors.weeklySchedule = `Invalid opening or closing time for ${day}. Use HH:MM format.`;
          break;
        }
        if (isOpen && timeToMinutes(closingTime) <= timeToMinutes(openingTime)) {
          errors.weeklySchedule = `Closing time must be later than opening time for ${day}.`;
          break;
        }

        const breaksResult = entry.breaks !== undefined ? validateBreaks(entry.breaks) : { value: [] };
        if (breaksResult.error) {
          errors.weeklySchedule = `${day}: ${breaksResult.error}`;
          break;
        }

        normalizedSchedule.push({
          day,
          isOpen,
          openingTime: openingTime.trim(),
          closingTime: closingTime.trim(),
          breaks: breaksResult.value,
        });
      }

      if (!errors.weeklySchedule) {
        data.weeklySchedule = normalizedSchedule;
        if (!data.workingDays) {
          data.workingDays = normalizedSchedule.filter((item) => item.isOpen).map((item) => item.day);
        }
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

function validateTemporaryUnavailabilityPayload(payload = {}) {
  const errors = {};
  const data = {};

  if (typeof payload.isEnabled !== 'boolean') {
    errors.isEnabled = 'isEnabled must be a boolean.';
    return { valid: false, errors, data };
  }

  data.isEnabled = payload.isEnabled;
  data.reason = payload.reason ? String(payload.reason).trim().slice(0, 300) : '';

  if (payload.isEnabled) {
    if (!payload.startDate || !payload.endDate) {
      errors.dateRange = 'Start date and end date are required when enabling temporary unavailability.';
    } else {
      const start = new Date(payload.startDate);
      const end = new Date(payload.endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        errors.dateRange = 'Start date and end date must be valid dates.';
      } else if (end < start) {
        errors.endDate = 'End date must be on or after the start date.';
      } else {
        data.startDate = start;
        data.endDate = end;
      }
    }
  } else {
    data.startDate = null;
    data.endDate = null;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

module.exports = {
  validateAvailabilityPayload,
  validateWeeklySchedulePayload,
  validateTemporaryUnavailabilityPayload,
};
