const { SERVICE_CATEGORIES } = require('../constants/providerConstants');
const { calculateProfileCompletion, toPublicProviderDTO } = require('../models/Provider');
const { validateProviderPayload } = require('../validators/providerValidator');
const { isValidObjectId } = require('../validators/validationHelpers');
const { ModuleError } = require('../utils/ModuleError');
const { buildDefaultWeeklySchedule, DEFAULT_WORKING_DAYS } = require('../models/Availability');

function createProviderService({ ProviderModel, AvailabilityModel, CategoryModel = null } = {}) {
  function ensureModels() {
    if (!ProviderModel) {
      throw new ModuleError(
        503,
        'Provider Mongoose model is not initialized. Ensure Mongoose is connected in the shared backend.'
      );
    }
  }

  return {
    async createProviderProfile(userId, payload) {
      ensureModels();

      const existing = await ProviderModel.findOne({ userId });
      if (existing) {
        throw new ModuleError(409, 'A provider profile already exists for this user.');
      }

      const { valid, errors, data } = validateProviderPayload(payload, { isUpdate: false });
      if (!valid) {
        throw new ModuleError(400, 'Provider profile validation failed.', errors);
      }

      const completion = calculateProfileCompletion(data);
      const created = await ProviderModel.create({
        ...data,
        userId,
        profileCompletion: completion,
      });

      if (AvailabilityModel) {
        await AvailabilityModel.create({
          providerId: created._id,
          userId,
          workingDays: [...DEFAULT_WORKING_DAYS],
          weeklySchedule: buildDefaultWeeklySchedule(),
          lastStatusUpdatedAt: new Date(),
        });
      }

      return created;
    },

    async getMyProviderProfile(userId) {
      ensureModels();

      const provider = await ProviderModel.findOne({ userId });
      if (!provider) {
        throw new ModuleError(404, 'Provider profile not found for this account.');
      }

      return provider;
    },

    async updateMyProviderProfile(userId, payload) {
      ensureModels();

      const provider = await ProviderModel.findOne({ userId });
      if (!provider) {
        throw new ModuleError(404, 'Provider profile not found. Please create your profile first.');
      }

      const { valid, errors, data } = validateProviderPayload(payload, { isUpdate: true });
      if (!valid) {
        throw new ModuleError(400, 'Provider profile update validation failed.', errors);
      }

      if (Object.keys(data).length === 0) {
        throw new ModuleError(400, 'No valid profile fields were provided for update.');
      }

      Object.assign(provider, data);
      provider.profileCompletion = calculateProfileCompletion(provider);

      if (typeof provider.save === 'function') {
        await provider.save();
        return provider;
      }

      return ProviderModel.findOneAndUpdate(
        { _id: provider._id, userId },
        { $set: { ...data, profileCompletion: provider.profileCompletion } },
        { new: true, runValidators: true }
      );
    },

    async getPublicProviderById(providerId) {
      ensureModels();

      if (!isValidObjectId(String(providerId))) {
        throw new ModuleError(400, 'Invalid provider ID format.');
      }

      const provider = await ProviderModel.findById(providerId);
      if (!provider) {
        throw new ModuleError(404, 'Service provider not found.');
      }

      return toPublicProviderDTO(provider);
    },

    async getCategories() {
      if (CategoryModel && typeof CategoryModel.find === 'function') {
        try {
          const docs = await CategoryModel.find({ isActive: { $ne: false } }).sort({ name: 1 });
          if (Array.isArray(docs) && docs.length > 0) {
            return docs.map((doc) => ({
              _id: doc._id,
              name: doc.name,
              description: doc.description || '',
              icon: doc.icon || '',
            }));
          }
        } catch {
          // Fall back gracefully to canonical categories
        }
      }

      return SERVICE_CATEGORIES.map((name, index) => ({
        _id: null,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name,
        order: index + 1,
      }));
    },
  };
}

module.exports = { createProviderService };
