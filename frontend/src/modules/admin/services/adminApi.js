import apiClient from '../../../services/apiClient.js';

function unwrap(response) {
  return response.data;
}

export const adminApi = {
  me: () => apiClient.get('/admin/auth/me').then(unwrap),
  stats: () => apiClient.get('/admin/dashboard/stats').then(unwrap),
  logs: (params) => apiClient.get('/admin/logs', { params }).then(unwrap),
  users: (params) => apiClient.get('/admin/users', { params }).then(unwrap),
  updateUserStatus: (id, status) =>
    apiClient.patch(`/admin/users/${id}/status`, { status }).then(unwrap),
  updateUserRole: (id, role) =>
    apiClient.patch(`/admin/users/${id}/role`, { role }).then(unwrap),
  providers: (params) => apiClient.get('/admin/providers', { params }).then(unwrap),
  provider: (id) => apiClient.get(`/admin/providers/${id}`).then(unwrap),
  approveProvider: (id) =>
    apiClient.patch(`/admin/providers/${id}/approve`).then(unwrap),
  rejectProvider: (id, reason) =>
    apiClient.patch(`/admin/providers/${id}/reject`, { reason }).then(unwrap),
  suspendProvider: (id, reason) =>
    apiClient.patch(`/admin/providers/${id}/suspend`, { reason }).then(unwrap),
  verifyDocument: (id, payload) =>
    apiClient.patch(`/admin/providers/${id}/documents`, payload).then(unwrap),
  categories: () => apiClient.get('/admin/categories').then(unwrap),
  createCategory: (payload) =>
    apiClient.post('/admin/categories', payload).then(unwrap),
  updateCategory: (id, payload) =>
    apiClient.put(`/admin/categories/${id}`, payload).then(unwrap),
  deleteCategory: (id) =>
    apiClient.delete(`/admin/categories/${id}`).then(unwrap),
  bookings: (params) => apiClient.get('/admin/bookings', { params }).then(unwrap),
  booking: (id) => apiClient.get(`/admin/bookings/${id}`).then(unwrap),
  resolveDispute: (id, resolution) =>
    apiClient.patch(`/admin/bookings/${id}/dispute`, { resolution }).then(unwrap),
  complaints: (params) =>
    apiClient.get('/admin/complaints', { params }).then(unwrap),
  complaint: (id) => apiClient.get(`/admin/complaints/${id}`).then(unwrap),
  createComplaint: (payload) =>
    apiClient.post('/admin/complaints', payload).then(unwrap),
  investigateComplaint: (id, note) =>
    apiClient.patch(`/admin/complaints/${id}/investigate`, { note }).then(unwrap),
  resolveComplaint: (id, resolution) =>
    apiClient.patch(`/admin/complaints/${id}/resolve`, { resolution }).then(unwrap),
  reports: (params) => apiClient.get('/admin/reports', { params }).then(unwrap),
};
