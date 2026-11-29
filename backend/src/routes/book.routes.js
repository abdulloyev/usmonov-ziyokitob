import express from 'express';
import {
  getBooks,
  getBookBySlug,
  getBookById,
  getFeaturedBooks,
  getNewArrivals,
  getBestsellers,
  getDiscountedBooks,
  createBook,
  updateBook,
  deleteBook,
  toggleBookStatus,
} from '../controllers/book.controller.js';
import { protect, optionalProtect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { bookCreateSchema, bookUpdateSchema } from '../validations/book.validation.js';

const router = express.Router();

// Public routes
router.get('/', optionalProtect, getBooks);
router.get('/featured', getFeaturedBooks);
router.get('/new-arrivals', getNewArrivals);
router.get('/bestsellers', getBestsellers);
router.get('/discounts', getDiscountedBooks);
router.get('/slug/:slug', getBookBySlug);
router.get('/:id', getBookById);

// Admin routes
router.post('/', protect, authorize('admin'), validate(bookCreateSchema), createBook);
router.put('/:id', protect, authorize('admin'), validate(bookUpdateSchema), updateBook);
router.delete('/:id', protect, authorize('admin'), deleteBook);
router.patch('/:id/toggle-status', protect, authorize('admin'), toggleBookStatus);

export default router;
