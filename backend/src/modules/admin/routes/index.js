const express = require('express');
const { protect, requireAdmin } = require('../../../middleware/auth');
const authController = require('../controllers/auth.controller');
const dashboardController = require('../controllers/dashboard.controller');
const userController = require('../controllers/user.controller');
const providerController = require('../controllers/provider.controller');
const categoryController = require('../controllers/category.controller');
const bookingController = require('../controllers/booking.controller');
const complaintController = require('../controllers/complaint.controller');
const reportController = require('../controllers/report.controller');

const router = express.Router();

router.post('/auth/login', authController.login);

router.use(protect, requireAdmin);

router.get('/auth/me', authController.me);
router.get('/dashboard/stats', dashboardController.getStats);

router.get('/users', userController.listUsers);
router.patch('/users/:id/status', userController.updateUserStatus);
router.patch('/users/:id/role', userController.updateUserRole);

router.get('/providers', providerController.listProviders);
router.get('/providers/:id', providerController.getProvider);
router.patch('/providers/:id/approve', providerController.approveProvider);
router.patch('/providers/:id/reject', providerController.rejectProvider);
router.patch('/providers/:id/suspend', providerController.suspendProvider);
router.patch('/providers/:id/documents', providerController.verifyDocument);

router.get('/categories', categoryController.listCategories);
router.post('/categories', categoryController.createCategory);
router.put('/categories/:id', categoryController.updateCategory);
router.delete('/categories/:id', categoryController.deleteCategory);

router.get('/bookings', bookingController.listBookings);
router.get('/bookings/:id', bookingController.getBooking);
router.patch('/bookings/:id/dispute', bookingController.resolveDispute);

router.get('/complaints', complaintController.listComplaints);
router.get('/complaints/:id', complaintController.getComplaint);
router.patch('/complaints/:id/investigate', complaintController.investigateComplaint);
router.patch('/complaints/:id/resolve', complaintController.resolveComplaint);

router.get('/reports', reportController.getReports);

module.exports = router;
