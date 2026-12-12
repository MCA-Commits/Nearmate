const asyncHandler = require('../../../utils/asyncHandler');
const { parsePagination, paginationMeta } = require('../../../utils/paginate');
const Complaint = require('../models/Complaint.model');
const { recordAdminAction } = require('../services/adminLog.service');

const populateComplaint = [
  { path: 'customer', select: 'name email phone' },
  {
    path: 'provider',
    populate: { path: 'user', select: 'name email' },
  },
  { path: 'booking', select: 'referenceId serviceName status' },
  { path: 'history.admin', select: 'name email' },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const listComplaints = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const q = escapeRegex(String(req.query.search).trim());
    filter.$or = [{ subject: { $regex: q, $options: 'i' } }, { description: { $regex: q, $options: 'i' } }];
  }

  const [items, total] = await Promise.all([
    Complaint.find(filter)
      .populate(populateComplaint)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    meta: paginationMeta(total, page, limit),
  });
});

const getComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate(populateComplaint);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found.' });
  }
  res.json({ success: true, data: complaint });
});

const investigateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found.' });
  }

  const note = (req.body && req.body.note) || 'Investigation started.';
  complaint.status = 'investigating';
  complaint.history.push({
    action: 'investigating',
    note,
    admin: req.user._id,
  });
  await complaint.save();
  await recordAdminAction(req.user._id, 'investigate_complaint', 'complaint', complaint._id);
  const populated = await Complaint.findById(complaint._id).populate(populateComplaint);
  res.json({ success: true, data: populated });
});

const resolveComplaint = asyncHandler(async (req, res) => {
  const { resolution } = req.body || {};
  if (!resolution || !String(resolution).trim()) {
    return res.status(400).json({ success: false, message: 'A resolution note is required.' });
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found.' });
  }

  complaint.status = 'resolved';
  complaint.resolution = String(resolution).trim();
  complaint.history.push({
    action: 'resolved',
    note: complaint.resolution,
    admin: req.user._id,
  });
  await complaint.save();
  await recordAdminAction(req.user._id, 'resolve_complaint', 'complaint', complaint._id);

  const populated = await Complaint.findById(complaint._id).populate(populateComplaint);
  res.json({ success: true, data: populated });
});

module.exports = { listComplaints, getComplaint, investigateComplaint, resolveComplaint };
