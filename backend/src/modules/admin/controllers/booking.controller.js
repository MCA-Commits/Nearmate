const asyncHandler = require('../../../utils/asyncHandler');
const { parsePagination, paginationMeta } = require('../../../utils/paginate');
const Booking = require('../models/Booking.model');
const { recordAdminAction } = require('../services/adminLog.service');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const listBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.emergency === 'true') filter.isEmergency = true;
  if (req.query.emergency === 'false') filter.isEmergency = false;
  if (req.query.dispute === 'true') filter.hasDispute = true;
  if (req.query.city) filter.city = { $regex: escapeRegex(req.query.city), $options: 'i' };
  if (req.query.search) {
    const q = escapeRegex(String(req.query.search).trim());
    filter.$or = [
      { referenceId: { $regex: q, $options: 'i' } },
      { serviceName: { $regex: q, $options: 'i' } },
      { city: { $regex: q, $options: 'i' } },
      { locality: { $regex: q, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate('customer', 'name email phone')
      .populate({
        path: 'provider',
        populate: { path: 'user', select: 'name email' },
      })
      .populate('category', 'name icon')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    meta: paginationMeta(total, page, limit),
  });
});

const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('customer', 'name email phone city')
    .populate({
      path: 'provider',
      populate: { path: 'user', select: 'name email phone' },
    })
    .populate('category', 'name icon');

  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found.' });
  }

  res.json({ success: true, data: booking });
});

const resolveDispute = asyncHandler(async (req, res) => {
  const { resolution } = req.body || {};
  if (!resolution || !String(resolution).trim()) {
    return res.status(400).json({ success: false, message: 'A dispute resolution note is required.' });
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found.' });
  }

  booking.hasDispute = false;
  booking.disputeResolution = String(resolution).trim();
  booking.disputeResolvedAt = new Date();
  await booking.save();
  await recordAdminAction(req.user._id, 'resolve_booking_dispute', 'booking', booking._id, {
    referenceId: booking.referenceId,
  });

  res.json({ success: true, data: booking });
});

module.exports = { listBookings, getBooking, resolveDispute };
