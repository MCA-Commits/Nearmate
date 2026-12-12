const asyncHandler = require('../../../utils/asyncHandler');
const Category = require('../models/Category.model');
const Provider = require('../models/Provider.model');
const Booking = require('../models/Booking.model');
const { recordAdminAction } = require('../services/adminLog.service');

function parseServices(services) {
  if (Array.isArray(services)) {
    return services.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof services === 'string') {
    return services
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

const listCategories = asyncHandler(async (req, res) => {
  const items = await Category.find().sort({ name: 1 });
  res.json({ success: true, data: items });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, services, isActive } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required.' });
  }

  const category = await Category.create({
    name: String(name).trim(),
    description: description || '',
    icon: icon || 'other',
    services: parseServices(services),
    isActive: isActive !== false,
  });

  await recordAdminAction(req.user._id, 'create_category', 'category', category._id, { name: category.name });
  res.status(201).json({ success: true, data: category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }

  const { name, description, icon, services, isActive } = req.body || {};
  if (name !== undefined) category.name = String(name).trim();
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (services !== undefined) category.services = parseServices(services);
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();
  await recordAdminAction(req.user._id, 'update_category', 'category', category._id);
  res.json({ success: true, data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }
  const [providerCount, bookingCount] = await Promise.all([
    Provider.countDocuments({ categories: category._id }),
    Booking.countDocuments({ category: category._id }),
  ]);
  if (providerCount || bookingCount) {
    return res.status(409).json({
      success: false,
      message: `Category is in use by ${providerCount} provider(s) and ${bookingCount} booking(s).`,
    });
  }
  await Category.findByIdAndDelete(req.params.id);
  await recordAdminAction(req.user._id, 'delete_category', 'category', category._id, { name: category.name });
  res.json({ success: true, message: 'Category deleted.' });
});

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };
