import express from 'express';
import {
  getReceiptByNumber,
  getMyReceipts,
  getAllReceipts,
} from '../controllers/receipt.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';

const router = express.Router();

// Public receipt lookup (e.g. from QR code scan or print link)
router.get('/:receiptNumber', getReceiptByNumber);

// User's own receipts
router.get('/user/my-receipts', protect, getMyReceipts);

// Admin all receipts
router.get('/admin/all', protect, authorize('admin', 'cashier'), getAllReceipts);

export default router;
