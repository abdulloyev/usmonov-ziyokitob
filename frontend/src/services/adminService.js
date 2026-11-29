import api from './api';

export const adminService = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getInventory: (params) => api.get('/admin/inventory', { params }),
  adjustInventory: (data) => api.post('/admin/inventory/adjust', data),
  getCustomers: (params) => api.get('/admin/customers', { params }),
  toggleUserStatus: (id) => api.patch(`/admin/customers/${id}/toggle-status`),
  getStoreSettings: () => api.get('/store/settings'),
  updateStoreSettings: (data) => api.put('/store/settings', data),
};
