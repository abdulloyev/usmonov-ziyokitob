import express from 'express';
import authRoutes from './auth.routes.js';
import bookRoutes from './book.routes.js';
import categoryRoutes from './category.routes.js';
import cartRoutes from './cart.routes.js';
import wishlistRoutes from './wishlist.routes.js';
import orderRoutes from './order.routes.js';
import posRoutes from './pos.routes.js';
import reviewRoutes from './review.routes.js';
import couponRoutes from './coupon.routes.js';
import receiptRoutes from './receipt.routes.js';
import adminRoutes from './admin.routes.js';
import storeRoutes from './store.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/books', bookRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/pos', posRoutes);
router.use('/reviews', reviewRoutes);
router.use('/coupons', couponRoutes);
router.use('/receipts', receiptRoutes);
router.use('/admin', adminRoutes);
router.use('/store', storeRoutes);

export default router;
