const { asyncHandler } = require('../middleware/providerAuthMiddleware');

function createProviderController({ providerService, uploadService }) {
  return {
    createProfile: asyncHandler(async (req, res) => {
      const provider = await providerService.createProviderProfile(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(201).json({
        success: true,
        message: 'Provider profile created successfully.',
        data: provider,
      });
    }),

    getMyProfile: asyncHandler(async (req, res) => {
      const provider = await providerService.getMyProviderProfile(req.authenticatedUserId);
      return res.status(200).json({
        success: true,
        data: provider,
      });
    }),

    updateMyProfile: asyncHandler(async (req, res) => {
      const provider = await providerService.updateMyProviderProfile(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(200).json({
        success: true,
        message: 'Provider profile updated successfully.',
        data: provider,
      });
    }),

    getProviderById: asyncHandler(async (req, res) => {
      const provider = await providerService.getPublicProviderById(req.params.id);
      return res.status(200).json({
        success: true,
        data: provider,
      });
    }),

    getCategories: asyncHandler(async (_req, res) => {
      const categories = await providerService.getCategories();
      return res.status(200).json({
        success: true,
        data: categories,
      });
    }),

    getUploadConfig: asyncHandler(async (_req, res) => {
      const status = uploadService.getUploadConfigurationStatus();
      return res.status(200).json({
        success: true,
        data: status,
      });
    }),

    signUpload: asyncHandler(async (req, res) => {
      const signed = uploadService.createSignedUploadParams({
        scope: req.body?.scope || 'profile',
        userId: req.authenticatedUserId,
      });
      return res.status(200).json({
        success: true,
        data: signed,
      });
    }),

    uploadAsset: asyncHandler(async (req, res) => {
      const filePayload = req.file || req.body?.file || req.body;
      const scope = req.body?.scope || 'profile';
      const uploaded = await uploadService.uploadAsset(filePayload, {
        scope,
        userId: req.authenticatedUserId,
      });
      return res.status(201).json({
        success: true,
        message: 'File uploaded successfully.',
        data: uploaded,
      });
    }),
  };
}

module.exports = { createProviderController };
