import api from './api';

export const posService = {
  searchBooks: (q) => api.get('/pos/search', { params: { q } }),
  getSession: () => api.get('/pos/session'),
  openSession: (data) => api.post('/pos/session/open', data),
  closeSession: (data) => api.post('/pos/session/close', data),
  checkoutSale: (data) => api.post('/pos/checkout', data),
  refundSale: (id, reason) => api.post(`/pos/sales/${id}/refund`, { reason }),
  getSalesHistory: (params) => api.get('/pos/sales', { params }),
  getDailyReport: (date) => api.get('/pos/daily-report', { params: { date } }),
};
