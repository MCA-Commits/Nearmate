const { asyncHandler } = require('../middleware/providerAuthMiddleware');

function createServiceController({ serviceManagementService }) {
  return {
    createService: asyncHandler(async (req, res) => {
      const service = await serviceManagementService.createService(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(201).json({
        success: true,
        message: 'Service created successfully.',
        data: service,
      });
    }),

    listMyServices: asyncHandler(async (req, res) => {
      const services = await serviceManagementService.listMyServices(
        req.authenticatedUserId,
        req.query || {}
      );
      return res.status(200).json({
        success: true,
        count: services.length,
        data: services,
      });
    }),

    getServiceById: asyncHandler(async (req, res) => {
      const service = await serviceManagementService.getMyServiceById(
        req.authenticatedUserId,
        req.params.id
      );
      return res.status(200).json({
        success: true,
        data: service,
      });
    }),

    updateService: asyncHandler(async (req, res) => {
      const service = await serviceManagementService.updateService(
        req.authenticatedUserId,
        req.params.id,
        req.body || {}
      );
      return res.status(200).json({
        success: true,
        message: 'Service updated successfully.',
        data: service,
      });
    }),

    deleteService: asyncHandler(async (req, res) => {
      const result = await serviceManagementService.deleteService(
        req.authenticatedUserId,
        req.params.id
      );
      return res.status(200).json({
        success: true,
        message: 'Service deleted successfully.',
        data: result,
      });
    }),

    toggleServiceStatus: asyncHandler(async (req, res) => {
      const service = await serviceManagementService.toggleServiceStatus(
        req.authenticatedUserId,
        req.params.id,
        req.body || {}
      );
      return res.status(200).json({
        success: true,
        message: `Service ${service.isActive ? 'activated' : 'deactivated'} successfully.`,
        data: service,
      });
    }),
  };
}

module.exports = { createServiceController };
