const { asyncHandler } = require('../middleware/providerAuthMiddleware');

function createAvailabilityController({ availabilityService }) {
  return {
    getMyAvailability: asyncHandler(async (req, res) => {
      const availability = await availabilityService.getMyAvailability(req.authenticatedUserId);
      return res.status(200).json({
        success: true,
        data: availability,
      });
    }),

    updateAvailability: asyncHandler(async (req, res) => {
      const availability = await availabilityService.updateAvailability(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(200).json({
        success: true,
        message: 'Availability updated successfully.',
        data: availability,
      });
    }),

    updateSchedule: asyncHandler(async (req, res) => {
      const availability = await availabilityService.updateWeeklySchedule(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(200).json({
        success: true,
        message: 'Weekly schedule updated successfully.',
        data: availability,
      });
    }),

    updateTemporaryUnavailability: asyncHandler(async (req, res) => {
      const availability = await availabilityService.updateTemporaryUnavailability(
        req.authenticatedUserId,
        req.body || {}
      );
      return res.status(200).json({
        success: true,
        message: 'Temporary unavailability updated successfully.',
        data: availability,
      });
    }),
  };
}

module.exports = { createAvailabilityController };
