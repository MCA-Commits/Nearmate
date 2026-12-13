const { validateServicePayload, validateServiceStatusPayload } = require('../validators/serviceValidator');
const { isValidObjectId } = require('../validators/validationHelpers');
const { ModuleError } = require('../utils/ModuleError');

function createServiceManagementService({ ProviderModel, ServiceModel } = {}) {
  function ensureModels() {
    if (!ProviderModel || !ServiceModel) {
      throw new ModuleError(
        503,
        'Provider or Service Mongoose model is not initialized. Ensure Mongoose is connected in the shared backend.'
      );
    }
  }

  async function requireOwnedProvider(userId) {
    const provider = await ProviderModel.findOne({ userId });
    if (!provider) {
      throw new ModuleError(
        404,
        'Provider profile not found. Please create your provider profile before managing services.'
      );
    }
    return provider;
  }

  async function requireOwnedService(userId, serviceId) {
    if (!isValidObjectId(String(serviceId))) {
      throw new ModuleError(400, 'Invalid service ID format.');
    }

    const provider = await requireOwnedProvider(userId);
    const service = await ServiceModel.findById(serviceId);
    if (!service) {
      throw new ModuleError(404, 'Service not found.');
    }

    const ownsProvider = String(service.providerId) === String(provider._id);
    const ownsUser = String(service.userId) === String(userId);
    if (!ownsProvider || !ownsUser) {
      throw new ModuleError(403, 'You do not have permission to access or modify this service.');
    }

    return { provider, service };
  }

  return {
    async createService(userId, payload) {
      ensureModels();
      const provider = await requireOwnedProvider(userId);

      const { valid, errors, data } = validateServicePayload(payload, { isUpdate: false });
      if (!valid) {
        throw new ModuleError(400, 'Service validation failed.', errors);
      }

      return ServiceModel.create({
        ...data,
        providerId: provider._id,
        userId,
      });
    },

    async listMyServices(userId, filters = {}) {
      ensureModels();
      const provider = await requireOwnedProvider(userId);

      const query = {
        providerId: provider._id,
        userId,
      };

      if (filters.category) {
        query.category = String(filters.category).trim();
      }
      if (filters.isActive !== undefined && filters.isActive !== '') {
        query.isActive = filters.isActive === true || filters.isActive === 'true';
      }

      const services = await ServiceModel.find(query).sort({ createdAt: -1 });

      if (filters.search) {
        const needle = String(filters.search).toLowerCase().trim();
        return services.filter(
          (item) =>
            String(item.serviceName || '').toLowerCase().includes(needle) ||
            String(item.description || '').toLowerCase().includes(needle) ||
            String(item.category || '').toLowerCase().includes(needle)
        );
      }

      return services;
    },

    async getMyServiceById(userId, serviceId) {
      ensureModels();
      const { service } = await requireOwnedService(userId, serviceId);
      return service;
    },

    async updateService(userId, serviceId, payload) {
      ensureModels();
      const { service } = await requireOwnedService(userId, serviceId);

      const { valid, errors, data } = validateServicePayload(payload, { isUpdate: true });
      if (!valid) {
        throw new ModuleError(400, 'Service update validation failed.', errors);
      }
      if (Object.keys(data).length === 0) {
        throw new ModuleError(400, 'No valid service fields were provided for update.');
      }

      Object.assign(service, data);
      if (typeof service.save === 'function') {
        await service.save();
        return service;
      }

      return ServiceModel.findOneAndUpdate(
        { _id: service._id, providerId: service.providerId, userId },
        { $set: data },
        { new: true, runValidators: true }
      );
    },

    async deleteService(userId, serviceId) {
      ensureModels();
      const { service } = await requireOwnedService(userId, serviceId);
      await ServiceModel.deleteOne({ _id: service._id, providerId: service.providerId, userId });
      return { deletedId: String(service._id) };
    },

    async toggleServiceStatus(userId, serviceId, payload) {
      ensureModels();
      const { service } = await requireOwnedService(userId, serviceId);

      const { valid, errors, data } = validateServiceStatusPayload(payload);
      if (!valid) {
        throw new ModuleError(400, 'Invalid service status payload.', errors);
      }

      service.isActive = data.isActive;
      if (typeof service.save === 'function') {
        await service.save();
        return service;
      }

      return ServiceModel.findOneAndUpdate(
        { _id: service._id, providerId: service.providerId, userId },
        { $set: { isActive: data.isActive } },
        { new: true, runValidators: true }
      );
    },

    /**
     * Public integration helper for Module 3 (Discovery) & Module 4 (Booking).
     */
    async getPublicServicesForProvider(providerId) {
      ensureModels();
      if (!isValidObjectId(String(providerId))) {
        throw new ModuleError(400, 'Invalid provider ID format.');
      }
      return ServiceModel.find({ providerId, isActive: true }).sort({ createdAt: -1 });
    },
  };
}

module.exports = { createServiceManagementService };
