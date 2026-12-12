import api from '../../../services/api.js';

function unwrap(response) {
  return response.data;
}

export const adminApi = {
  login: (payload) => api.post('/admin/auth/login', payload).then(unwrap),
  me: () => api.get('/admin/auth/me').then(unwrap),
  stats: () => api.get('/admin/dashboard/stats').then(unwrap),
  users: (params) => api.get('/admin/users', { params }).then(unwrap),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }).then(unwrap),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }).then(unwrap),
  providers: (params) => api.get('/admin/providers', { params }).then(unwrap),
  provider: (id) => api.get(`/admin/providers/${id}`).then(unwrap),
  approveProvider: (id) => api.patch(`/admin/providers/${id}/approve`).then(unwrap),
  rejectProvider: (id, reason) => api.patch(`/admin/providers/${id}/reject`, { reason }).then(unwrap),
  suspendProvider: (id, reason) => api.patch(`/admin/providers/${id}/suspend`, { reason }).then(unwrap),
  verifyDocument: (id, payload) => api.patch(`/admin/providers/${id}/documents`, payload).then(unwrap),
  categories: () => api.get('/admin/categories').then(unwrap),
  createCategory: (payload) => api.post('/admin/categories', payload).then(unwrap),
  updateCategory: (id, payload) => api.put(`/admin/categories/${id}`, payload).then(unwrap),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`).then(unwrap),
  bookings: (params) => api.get('/admin/bookings', { params }).then(unwrap),
  booking: (id) => api.get(`/admin/bookings/${id}`).then(unwrap),
  resolveDispute: (id, resolution) => api.patch(`/admin/bookings/${id}/dispute`, { resolution }).then(unwrap),
  complaints: (params) => api.get('/admin/complaints', { params }).then(unwrap),
  complaint: (id) => api.get(`/admin/complaints/${id}`).then(unwrap),
  investigateComplaint: (id, note) => api.patch(`/admin/complaints/${id}/investigate`, { note }).then(unwrap),
  resolveComplaint: (id, resolution) => api.patch(`/admin/complaints/${id}/resolve`, { resolution }).then(unwrap),
  reports: (params) => api.get('/admin/reports', { params }).then(unwrap),
};
