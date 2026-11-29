import api from './api';

export const receiptService = {
  getReceipt: (receiptNumber) => api.get(`/receipts/${receiptNumber}`),
  getMyReceipts: () => api.get('/receipts/user/my-receipts'),
  getAllReceipts: (params) => api.get('/receipts/admin/all', { params }),
};
