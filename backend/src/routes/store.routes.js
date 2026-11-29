import express from 'express';
import { getStoreSettings, updateStoreSettings } from '../controllers/store.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';

const router = express.Router();

router.get('/settings', getStoreSettings);
router.put('/settings', protect, authorize('admin'), updateStoreSettings);

export default router;
