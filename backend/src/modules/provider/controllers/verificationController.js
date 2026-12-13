const { asyncHandler } = require('../middleware/providerAuthMiddleware');

function createVerificationController({ verificationService }) {
  return {
    submitVerification: asyncHandler(async (req, res) => {
      const verification = await verificationService.submitVerification(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(201).json({
        success: true,
        message: 'Verification documents submitted for admin review.',
        data: verification,
      });
    }),

    getVerificationStatus: asyncHandler(async (req, res) => {
      const verification = await verificationService.getVerificationStatus(req.authenticatedUserId);
      return res.status(200).json({
        success: true,
        data: verification,
      });
    }),

    resubmitVerification: asyncHandler(async (req, res) => {
      const verification = await verificationService.resubmitVerification(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(200).json({
        success: true,
        message: 'Verification documents resubmitted for admin review.',
        data: verification,
      });
    }),
  };
}

module.exports = { createVerificationController };
