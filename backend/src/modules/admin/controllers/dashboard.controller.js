const asyncHandler = require('../../../utils/asyncHandler');
const User = require('../models/User.model');
const Provider = require('../models/Provider.model');
const Category = require('../models/Category.model');
const Booking = require('../models/Booking.model');
const Complaint = require('../models/Complaint.model');

const getStats = asyncHandler(async (req, res) => {
  const [
    totalCustomers,
    totalProviders,
    totalCategories,
    totalBookings,
    pendingBookings,
    completedBookings,
    cancelledBookings,
    verification,
    openComplaints,
    emergencyBookings,
    openDisputes,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'provider' }),
    Category.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'completed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Provider.aggregate([{ $group: { _id: '$verificationStatus', count: { $sum: 1 } } }]),
    Complaint.countDocuments({ status: { $ne: 'resolved' } }),
    Booking.countDocuments({ isEmergency: true, status: { $nin: ['completed', 'cancelled', 'rejected'] } }),
    Booking.countDocuments({ hasDispute: true }),
  ]);

  const verificationStats = {
    pending: 0,
    approved: 0,
    rejected: 0,
    suspended: 0,
  };
  verification.forEach((row) => {
    if (row._id) verificationStats[row._id] = row.count;
  });

  res.json({
    success: true,
    data: {
      totalCustomers,
      totalProviders,
      totalCategories,
      totalBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      providerVerification: verificationStats,
      openComplaints,
      emergencyBookings,
      openDisputes,
    },
  });
});

module.exports = { getStats };
