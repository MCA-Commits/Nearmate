import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import authMiddleware, { requireRole } from '../../middleware/authMiddleware.js';
import adminController from './admin.controller.js';

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again later.',
      errors: [],
    }),
});

export function createAdminRouter(controller = adminController) {
  const router = Router();

  router.post('/auth/login', adminLoginLimiter, controller.login);

  router.use(authMiddleware, requireRole('admin'));

  router.get('/auth/me', controller.me);
  router.get('/dashboard/stats', controller.getStats);
  router.get('/logs', controller.listLogs);

  router.get('/users', controller.listUsers);
  router.patch('/users/:id/status', controller.updateUserStatus);
  router.patch('/users/:id/role', controller.updateUserRole);

  router.get('/providers', controller.listProviders);
  router.get('/providers/:id', controller.getProvider);
  router.patch('/providers/:id/approve', controller.approveProvider);
  router.patch('/providers/:id/reject', controller.rejectProvider);
  router.patch('/providers/:id/suspend', controller.suspendProvider);
  router.patch('/providers/:id/documents', controller.verifyDocument);

  router.get('/categories', controller.listCategories);
  router.post('/categories', controller.createCategory);
  router.put('/categories/:id', controller.updateCategory);
  router.delete('/categories/:id', controller.deleteCategory);

  router.get('/bookings', controller.listBookings);
  router.get('/bookings/:id', controller.getBooking);
  router.patch('/bookings/:id/dispute', controller.resolveDispute);

  router.get('/complaints', controller.listComplaints);
  router.post('/complaints', controller.createComplaint);
  router.get('/complaints/:id', controller.getComplaint);
  router.patch('/complaints/:id/investigate', controller.investigateComplaint);
  router.patch('/complaints/:id/resolve', controller.resolveComplaint);

  router.get('/reports', controller.getReports);

  return router;
}

const adminRoutes = createAdminRouter();
export default adminRoutes;
