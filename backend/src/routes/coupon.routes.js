import express from 'express';
import {
  validateCoupon,
  getAllCoupons,
  createCoupon,
  deleteCoupon,
} from '../controllers/coupon.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createCouponSchema } from '../validations/coupon.validation.js';

const router = express.Router();

// Public / User coupon validation
router.post('/validate', validateCoupon);

// Admin coupon management
router.get('/', protect, authorize('admin'), getAllCoupons);
router.post('/', protect, authorize('admin'), validate(createCouponSchema), createCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

export default router;
