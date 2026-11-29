import api from './api';

export const orderService = {
  createOrder: (orderData) => api.post('/orders', orderData),
  getMyOrders: () => api.get('/orders/my-orders'),
  getOrderById: (id) => api.get(`/orders/${id}`),
  cancelOrder: (id) => api.post(`/orders/${id}/cancel`),
  // Admin
  getAllOrders: (params) => api.get('/orders/admin/all', { params }),
  updateOrderStatus: (id, status) => api.put(`/orders/admin/${id}/status`, { status }),
  // Coupons
  validateCoupon: (code, orderAmount) => api.post('/coupons/validate', { code, orderAmount }),
  getAllCoupons: () => api.get('/coupons'),
  createCoupon: (data) => api.post('/coupons', data),
  deleteCoupon: (id) => api.delete(`/coupons/${id}`),
};
