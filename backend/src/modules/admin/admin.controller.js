import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import defaultAdminService from './admin.service.js';

export function createAdminController(adminService = defaultAdminService) {
  return {
    login: asyncHandler(async (req, res) => {
      const result = await adminService.loginAdmin(req.body || {});
      return ApiResponse.success(
        res,
        200,
        'Administrator login successful',
        result
      );
    }),

    me: asyncHandler(async (req, res) => {
      return ApiResponse.success(res, 200, 'Administrator profile retrieved', {
        user: req.user,
      });
    }),

    getStats: asyncHandler(async (_req, res) => {
      const stats = await adminService.getDashboardStats();
      return ApiResponse.success(
        res,
        200,
        'Dashboard statistics retrieved successfully',
        stats
      );
    }),

    listLogs: asyncHandler(async (req, res) => {
      const { items, meta } = await adminService.listAdminLogs(req.query);
      return res.status(200).json({
        success: true,
        message: 'Admin activity logs retrieved successfully',
        data: items,
        meta,
      });
    }),

    listUsers: asyncHandler(async (req, res) => {
      const { items, meta } = await adminService.listUsers(req.query);
      return res.status(200).json({
        success: true,
        message: 'Users retrieved successfully',
        data: items,
        meta,
      });
    }),

    updateUserStatus: asyncHandler(async (req, res) => {
      const user = await adminService.updateUserStatus(
        req.user.id,
        req.params.id,
        req.body?.status
      );
      return ApiResponse.success(res, 200, 'User status updated successfully', user);
    }),

    updateUserRole: asyncHandler(async (req, res) => {
      const user = await adminService.updateUserRole(
        req.user.id,
        req.params.id,
        req.body?.role
      );
      return ApiResponse.success(res, 200, 'User role updated successfully', user);
    }),

    listProviders: asyncHandler(async (req, res) => {
      const { items, meta } = await adminService.listProviders(req.query);
      return res.status(200).json({
        success: true,
        message: 'Providers retrieved successfully',
        data: items,
        meta,
      });
    }),

    getProvider: asyncHandler(async (req, res) => {
      const data = await adminService.getProviderDetails(req.params.id);
      return ApiResponse.success(
        res,
        200,
        'Provider details retrieved successfully',
        data
      );
    }),

    approveProvider: asyncHandler(async (req, res) => {
      const provider = await adminService.approveProvider(
        req.user.id,
        req.params.id
      );
      return ApiResponse.success(
        res,
        200,
        'Provider approved successfully',
        provider
      );
    }),

    rejectProvider: asyncHandler(async (req, res) => {
      const provider = await adminService.rejectProvider(
        req.user.id,
        req.params.id,
        req.body?.reason
      );
      return ApiResponse.success(
        res,
        200,
        'Provider registration rejected',
        provider
      );
    }),

    suspendProvider: asyncHandler(async (req, res) => {
      const provider = await adminService.suspendProvider(
        req.user.id,
        req.params.id,
        req.body?.reason
      );
      return ApiResponse.success(
        res,
        200,
        'Provider suspended successfully',
        provider
      );
    }),

    verifyDocument: asyncHandler(async (req, res) => {
      const provider = await adminService.verifyProviderDocument(
        req.user.id,
        req.params.id,
        req.body || {}
      );
      return ApiResponse.success(
        res,
        200,
        'Document verification status updated',
        provider
      );
    }),

    listCategories: asyncHandler(async (_req, res) => {
      const items = await adminService.listCategories();
      return ApiResponse.success(
        res,
        200,
        'Categories retrieved successfully',
        items
      );
    }),

    createCategory: asyncHandler(async (req, res) => {
      const category = await adminService.createCategory(
        req.user.id,
        req.body || {}
      );
      return ApiResponse.success(
        res,
        201,
        'Category created successfully',
        category
      );
    }),

    updateCategory: asyncHandler(async (req, res) => {
      const category = await adminService.updateCategory(
        req.user.id,
        req.params.id,
        req.body || {}
      );
      return ApiResponse.success(
        res,
        200,
        'Category updated successfully',
        category
      );
    }),

    deleteCategory: asyncHandler(async (req, res) => {
      const deleted = await adminService.deleteCategory(
        req.user.id,
        req.params.id
      );
      return ApiResponse.success(res, 200, 'Category deleted.', deleted);
    }),

    listBookings: asyncHandler(async (req, res) => {
      const { items, meta } = await adminService.listBookings(req.query);
      return res.status(200).json({
        success: true,
        message: 'Bookings retrieved successfully',
        data: items,
        meta,
      });
    }),

    getBooking: asyncHandler(async (req, res) => {
      const booking = await adminService.getBookingDetails(req.params.id);
      return ApiResponse.success(
        res,
        200,
        'Booking retrieved successfully',
        booking
      );
    }),

    resolveDispute: asyncHandler(async (req, res) => {
      const booking = await adminService.resolveBookingDispute(
        req.user.id,
        req.params.id,
        req.body?.resolution
      );
      return ApiResponse.success(
        res,
        200,
        'Booking dispute resolved successfully',
        booking
      );
    }),

    listComplaints: asyncHandler(async (req, res) => {
      const { items, meta } = await adminService.listComplaints(req.query);
      return res.status(200).json({
        success: true,
        message: 'Complaints retrieved successfully',
        data: items,
        meta,
      });
    }),

    getComplaint: asyncHandler(async (req, res) => {
      const complaint = await adminService.getComplaintDetails(req.params.id);
      return ApiResponse.success(
        res,
        200,
        'Complaint retrieved successfully',
        complaint
      );
    }),

    createComplaint: asyncHandler(async (req, res) => {
      const complaint = await adminService.createComplaint(
        req.user.id,
        req.body || {}
      );
      return ApiResponse.success(
        res,
        201,
        'Complaint logged successfully',
        complaint
      );
    }),

    investigateComplaint: asyncHandler(async (req, res) => {
      const complaint = await adminService.investigateComplaint(
        req.user.id,
        req.params.id,
        req.body?.note
      );
      return ApiResponse.success(
        res,
        200,
        'Complaint marked as investigating',
        complaint
      );
    }),

    resolveComplaint: asyncHandler(async (req, res) => {
      const complaint = await adminService.resolveComplaint(
        req.user.id,
        req.params.id,
        req.body?.resolution
      );
      return ApiResponse.success(
        res,
        200,
        'Complaint resolved successfully',
        complaint
      );
    }),

    getReports: asyncHandler(async (req, res) => {
      const reports = await adminService.getReports(req.query);
      return ApiResponse.success(
        res,
        200,
        'Reports generated successfully',
        reports
      );
    }),
  };
}

const adminController = createAdminController();
export default adminController;
