const jwt = require('jsonwebtoken');
const env = require('../../../config/env');
const asyncHandler = require('../../../utils/asyncHandler');
const User = require('../models/User.model');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    city: user.city,
  };
}

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+passwordHash');
  if (!user || user.role !== 'admin') {
    return res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
  }
  if (user.status === 'blocked') {
    return res.status(403).json({ success: false, message: 'This administrator account is blocked.' });
  }

  const matches = await user.comparePassword(password);
  if (!matches) {
    return res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
  }

  res.json({
    success: true,
    token: signToken(user),
    user: publicUser(user),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

module.exports = { login, me };
