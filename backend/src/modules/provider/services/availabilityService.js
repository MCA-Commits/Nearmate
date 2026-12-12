const { AVAILABILITY_STATUSES } = require('../constants/providerConstants');
const {
  validateAvailabilityPayload,
  validateWeeklySchedulePayload,
  validateTemporaryUnavailabilityPayload,
} = require('../validators/availabilityValidator');
const { buildDefaultWeeklySchedule, DEFAULT_WORKING_DAYS } = require('../models/Availability');
const { ModuleError } = require('../utils/ModuleError');

function createAvailabilityService({ ProviderModel, AvailabilityModel } = {}) {
  function ensureModels() {
    if (!ProviderModel || !AvailabilityModel) {
      throw new ModuleError(
        503,
        'Provider or Availability Mongoose model is not initialized. Ensure Mongoose is connected in the shared backend.'
      );
    }
  }

  async function requireOwnedAvailability(userId) {
    const provider = await ProviderModel.findOne({ userId });
    if (!provider) {
      throw new ModuleError(
        404,
        'Provider profile not found. Please create your provider profile before managing availability.'
      );
    }

    let availability = await AvailabilityModel.findOne({ providerId: provider._id, userId });
    if (!availability) {
      availability = await AvailabilityModel.create({
        providerId: provider._id,
        userId,
        status: AVAILABILITY_STATUSES.OFFLINE,
        workingDays: [...DEFAULT_WORKING_DAYS],
        weeklySchedule: buildDefaultWeeklySchedule(),
        lastStatusUpdatedAt: new Date(),
      });
    }

    return { provider, availability };
  }

  async function persistAvailability(availability, updates) {
    Object.assign(availability, updates, { lastStatusUpdatedAt: new Date() });

    if (typeof availability.save === 'function') {
      await availability.save();
      return availability;
    }

    return AvailabilityModel.findOneAndUpdate(
      { _id: availability._id, userId: availability.userId },
      { $set: { ...updates, lastStatusUpdatedAt: availability.lastStatusUpdatedAt } },
      { new: true, runValidators: true }
    );
  }

  return {
    async getMyAvailability(userId) {
      ensureModels();
      const { availability } = await requireOwnedAvailability(userId);
      return availability;
    },

    async updateAvailability(userId, payload) {
      ensureModels();
      const { availability } = await requireOwnedAvailability(userId);

      const { valid, errors, data } = validateAvailabilityPayload(payload);
      if (!valid) {
        throw new ModuleError(400, 'Availability validation failed.', errors);
      }
      if (Object.keys(data).length === 0) {
        throw new ModuleError(400, 'No valid availability fields were provided.');
      }

      const effectiveOpen = data.openingTime || availability.openingTime || '09:00';
      const effectiveClose = data.closingTime || availability.closingTime || '18:00';
      if (effectiveClose <= effectiveOpen) {
        throw new ModuleError(400, 'Closing time must be later than opening time.', {
          closingTime: 'Closing time must be later than opening time.',
        });
      }

      return persistAvailability(availability, data);
    },

    async updateWeeklySchedule(userId, payload) {
      ensureModels();
      const { availability } = await requireOwnedAvailability(userId);

      const { valid, errors, data } = validateWeeklySchedulePayload(payload);
      if (!valid) {
        throw new ModuleError(400, 'Weekly schedule validation failed.', errors);
      }
      if (Object.keys(data).length === 0) {
        throw new ModuleError(400, 'No schedule fields were provided.');
      }

      return persistAvailability(availability, data);
    },

    async updateTemporaryUnavailability(userId, payload) {
      ensureModels();
      const { availability } = await requireOwnedAvailability(userId);

      const { valid, errors, data } = validateTemporaryUnavailabilityPayload(payload);
      if (!valid) {
        throw new ModuleError(400, 'Temporary unavailability validation failed.', errors);
      }

      const updates = {
        temporaryUnavailability: {
          isEnabled: data.isEnabled,
          reason: data.reason,
          startDate: data.startDate,
          endDate: data.endDate,
        },
      };

      if (data.isEnabled) {
        updates.status = AVAILABILITY_STATUSES.TEMPORARILY_UNAVAILABLE;
      } else if (availability.status === AVAILABILITY_STATUSES.TEMPORARILY_UNAVAILABLE) {
        updates.status = AVAILABILITY_STATUSES.OFFLINE;
      }

      return persistAvailability(availability, updates);
    },
  };
}

module.exports = { createAvailabilityService };
