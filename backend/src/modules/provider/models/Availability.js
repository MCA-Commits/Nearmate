const {
  AVAILABILITY_STATUSES,
  AVAILABILITY_STATUS_VALUES,
  WORKING_DAYS,
  DEFAULT_COVERAGE_RADIUS_KM,
  MIN_COVERAGE_RADIUS_KM,
  MAX_COVERAGE_RADIUS_KM,
  COLLECTION_NAMES,
} = require('../constants/providerConstants');

const DEFAULT_WORKING_DAYS = Object.freeze([
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]);

/**
 * Generates a default 7-day weekly schedule using shared opening/closing times.
 * @param {object} options
 * @returns {Array<object>}
 */
function buildDefaultWeeklySchedule({
  workingDays = DEFAULT_WORKING_DAYS,
  openingTime = '09:00',
  closingTime = '18:00',
  breaks = [],
} = {}) {
  const daySet = new Set(workingDays);
  return WORKING_DAYS.map((day) => ({
    day,
    isOpen: daySet.has(day),
    openingTime,
    closingTime,
    breaks: Array.isArray(breaks) ? breaks.map((item) => ({ ...item })) : [],
  }));
}

/**
 * Builds the Availability Mongoose model using the shared Mongoose instance.
 * Explicitly targets the `availability` collection.
 */
function createAvailabilityModel(mongooseInstance) {
  if (!mongooseInstance || !mongooseInstance.Schema) {
    throw new Error('A valid Mongoose instance is required to initialize the Availability model.');
  }

  if (mongooseInstance.models && mongooseInstance.models.Availability) {
    return mongooseInstance.models.Availability;
  }

  const { Schema } = mongooseInstance;

  const breakSlotSchema = new Schema(
    {
      label: { type: String, trim: true, maxlength: 60, default: 'Break' },
      startTime: {
        type: String,
        required: true,
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Break startTime must use HH:MM 24-hour format'],
      },
      endTime: {
        type: String,
        required: true,
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Break endTime must use HH:MM 24-hour format'],
      },
    },
    { _id: false }
  );

  const dayScheduleSchema = new Schema(
    {
      day: { type: String, enum: WORKING_DAYS, required: true },
      isOpen: { type: Boolean, default: true },
      openingTime: {
        type: String,
        default: '09:00',
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'openingTime must use HH:MM 24-hour format'],
      },
      closingTime: {
        type: String,
        default: '18:00',
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'closingTime must use HH:MM 24-hour format'],
      },
      breaks: {
        type: [breakSlotSchema],
        default: [],
      },
    },
    { _id: false }
  );

  const availabilitySchema = new Schema(
    {
      providerId: {
        type: Schema.Types.ObjectId,
        ref: 'Provider',
        required: true,
        unique: true,
        index: true,
      },
      userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true,
      },
      status: {
        type: String,
        enum: AVAILABILITY_STATUS_VALUES,
        default: AVAILABILITY_STATUSES.OFFLINE,
        index: true,
      },
      workingDays: {
        type: [{ type: String, enum: WORKING_DAYS }],
        default: () => [...DEFAULT_WORKING_DAYS],
      },
      openingTime: {
        type: String,
        default: '09:00',
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'openingTime must use HH:MM 24-hour format'],
      },
      closingTime: {
        type: String,
        default: '18:00',
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'closingTime must use HH:MM 24-hour format'],
      },
      breaks: {
        type: [breakSlotSchema],
        default: [],
      },
      weeklySchedule: {
        type: [dayScheduleSchema],
        default: () => buildDefaultWeeklySchedule(),
      },
      temporaryUnavailability: {
        isEnabled: { type: Boolean, default: false },
        reason: { type: String, trim: true, maxlength: 300, default: '' },
        startDate: { type: Date, default: null },
        endDate: { type: Date, default: null },
      },
      coverageRadiusKm: {
        type: Number,
        min: MIN_COVERAGE_RADIUS_KM,
        max: MAX_COVERAGE_RADIUS_KM,
        default: DEFAULT_COVERAGE_RADIUS_KM,
      },
      lastStatusUpdatedAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      timestamps: true,
      collection: COLLECTION_NAMES.AVAILABILITY,
    }
  );

  return mongooseInstance.model('Availability', availabilitySchema);
}

let Availability = null;
try {
  const mongoose = require('mongoose');
  Availability = createAvailabilityModel(mongoose);
} catch {
  Availability = null;
}

module.exports = {
  Availability,
  createAvailabilityModel,
  buildDefaultWeeklySchedule,
  DEFAULT_WORKING_DAYS,
};
