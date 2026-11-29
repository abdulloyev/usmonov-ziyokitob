import express from 'express';
import {
  getDashboardStats,
  getInventoryOverview,
  adjustInventory,
  getCustomers,
  toggleUserStatus,
} from '../controllers/admin.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/inventory', getInventoryOverview);
router.post('/inventory/adjust', adjustInventory);
router.get('/customers', getCustomers);
router.patch('/customers/:id/toggle-status', toggleUserStatus);

export default router;
