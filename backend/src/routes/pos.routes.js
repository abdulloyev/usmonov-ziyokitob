import express from 'express';
import {
  searchBooksForPOS,
  getCurrentSession,
  openSession,
  closeSession,
  processPOSSale,
  refundPOSSale,
  getSalesHistory,
  getDailyReport,
} from '../controllers/pos.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  posSaleSchema,
  openSessionSchema,
  closeSessionSchema,
  refundSaleSchema,
} from '../validations/pos.validation.js';

const router = express.Router();

// POS routes are accessible by admin and cashier roles
router.use(protect, authorize('admin', 'cashier'));

router.get('/search', searchBooksForPOS);
router.get('/session', getCurrentSession);
router.post('/session/open', validate(openSessionSchema), openSession);
router.post('/session/close', validate(closeSessionSchema), closeSession);
router.post('/checkout', validate(posSaleSchema), processPOSSale);
router.post('/sales/:id/refund', validate(refundSaleSchema), refundPOSSale);
router.get('/sales', getSalesHistory);
router.get('/daily-report', getDailyReport);

export default router;
