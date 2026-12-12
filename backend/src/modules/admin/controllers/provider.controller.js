const asyncHandler = require('../../../utils/asyncHandler');
const { parsePagination, paginationMeta } = require('../../../utils/paginate');
const Provider = require('../models/Provider.model');
const User = require('../models/User.model');
const Booking = require('../models/Booking.model');
const Complaint = require('../models/Complaint.model');
const { recordAdminAction } = require('../services/adminLog.service');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const listProviders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  if (req.query.verificationStatus) {
    filter.verificationStatus = req.query.verificationStatus;
  }
  if (req.query.search) {
    const q = escapeRegex(String(req.query.search).trim());
    filter.$or = [
      { businessName: { $regex: q, $options: 'i' } },
      { city: { $regex: q, $options: 'i' } },
      { contactNumber: { $regex: q, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Provider.find(filter)
      .populate('user', 'name email phone status role city')
      .populate('categories', 'name icon')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Provider.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    meta: paginationMeta(total, page, limit),
  });
});

const getProvider = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id)
    .populate('user', 'name email phone status role city createdAt')
    .populate('categories', 'name icon');

  if (!provider) {
    return res.status(404).json({ success: false, message: 'Provider not found.' });
  }

  const [bookings, complaints] = await Promise.all([
    Booking.find({ provider: provider._id }).sort({ createdAt: -1 }).limit(12).populate('customer', 'name email'),
    Complaint.find({ provider: provider._id }).sort({ createdAt: -1 }).limit(8),
  ]);

  res.json({
    success: true,
    data: {
      provider,
      activity: {
        recentBookings: bookings,
        recentComplaints: complaints,
        completedJobs: provider.completedJobs,
        lastActiveAt: provider.lastActiveAt,
      },
    },
  });
});

async function setVerification(req, res, status, extra = {}) {
  const provider = await Provider.findById(req.params.id).populate('user', 'name email status');
  if (!provider) {
    return res.status(404).json({ success: false, message: 'Provider not found.' });
  }

  provider.verificationStatus = status;
  if (status === 'rejected') {
    provider.rejectionReason = extra.reason || 'Registration did not meet verification requirements.';
  } else {
    provider.rejectionReason = '';
  }
  await provider.save();
  if (status === 'suspended' && provider.user) {
    await User.findByIdAndUpdate(provider.user._id || provider.user, { status: 'blocked' });
  }
  await recordAdminAction(req.user._id, `provider_${status}`, 'provider', provider._id, extra);

  res.json({ success: true, data: provider });
}

const approveProvider = asyncHandler(async (req, res) => setVerification(req, res, 'approved'));

const rejectProvider = asyncHandler(async (req, res) => {
  const reason = (req.body && req.body.reason) || '';
  if (!reason.trim()) {
    return res.status(400).json({ success: false, message: 'A rejection reason is required.' });
  }
  return setVerification(req, res, 'rejected', { reason: reason.trim() });
});

const suspendProvider = asyncHandler(async (req, res) => {
  const reason = (req.body && req.body.reason) || 'Suspended for fraudulent or policy-violating activity.';
  return setVerification(req, res, 'suspended', { reason });
});

const verifyDocument = asyncHandler(async (req, res) => {
  const { documentId, verified } = req.body || {};
  const provider = await Provider.findById(req.params.id);
  if (!provider) {
    return res.status(404).json({ success: false, message: 'Provider not found.' });
  }

  const document = provider.documents.id(documentId);
  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found.' });
  }

  document.verified = Boolean(verified);
  await provider.save();
  await recordAdminAction(req.user._id, 'verify_document', 'provider', provider._id, {
    documentId,
    verified: document.verified,
  });

  res.json({ success: true, data: provider });
});

module.exports = {
  listProviders,
  getProvider,
  approveProvider,
  rejectProvider,
  suspendProvider,
  verifyDocument,
};
