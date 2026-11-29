import { Review } from '../models/Review.js';
import { Book } from '../models/Book.js';

export const getBookReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId, isApproved: true })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

export const addReview = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi' });
    }

    const existingReview = await Review.findOne({ user: userId, book: bookId });
    if (existingReview) {
      existingReview.rating = Number(rating);
      existingReview.comment = comment;
      await existingReview.save();
    } else {
      await Review.create({
        user: userId,
        book: bookId,
        rating: Number(rating),
        comment,
      });
    }

    // Recalculate book average rating and reviewCount
    const allReviews = await Review.find({ book: bookId, isApproved: true });
    const avgRating =
      allReviews.reduce((sum, item) => sum + item.rating, 0) / (allReviews.length || 1);

    book.rating = parseFloat(avgRating.toFixed(1));
    book.reviewCount = allReviews.length;
    await book.save();

    res.status(201).json({
      success: true,
      message: 'Fikringiz muvaffaqiyatli saqlandi',
      rating: book.rating,
      reviewCount: book.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};
