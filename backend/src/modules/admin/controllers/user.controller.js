const asyncHandler = require('../../../utils/asyncHandler');
const { parsePagination, paginationMeta } = require('../../../utils/paginate');
const User = require('../models/User.model');
const { recordAdminAction } = require('../services/adminLog.service');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  if (req.query.role && ['customer', 'provider', 'admin'].includes(req.query.role)) {
    filter.role = req.query.role;
  }
  if (req.query.status && ['active', 'blocked'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const q = escapeRegex(String(req.query.search).trim());
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
      { phone: { $regex: q, $options: 'i' } },
      { city: { $regex: q, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    meta: paginationMeta(total, page, limit),
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!['active', 'blocked'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be active or blocked.' });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  if (user.role === 'admin' && String(user._id) === String(req.user._id)) {
    return res.status(400).json({ success: false, message: 'You cannot block your own administrator account.' });
  }

  user.status = status;
  await user.save();
  await recordAdminAction(req.user._id, status === 'blocked' ? 'block_user' : 'unblock_user', 'user', user._id, {
    email: user.email,
  });

  res.json({ success: true, data: user });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body || {};
  if (!['customer', 'provider', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role.' });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  if (String(user._id) === String(req.user._id) && role !== 'admin') {
    return res.status(400).json({ success: false, message: 'You cannot change your own administrator role.' });
  }

  user.role = role;
  await user.save();
  await recordAdminAction(req.user._id, 'update_user_role', 'user', user._id, { role });

  res.json({ success: true, data: user });
});

module.exports = { listUsers, updateUserStatus, updateUserRole };
