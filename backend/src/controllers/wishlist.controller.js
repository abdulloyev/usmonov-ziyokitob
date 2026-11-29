import { Wishlist } from '../models/Wishlist.js';
import { Book } from '../models/Book.js';

export const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'books',
      match: { isActive: true },
      select: 'title author slug coverImage price discountPrice stock rating',
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, books: [] });
    }

    res.status(200).json({
      success: true,
      data: wishlist.books || [],
    });
  } catch (error) {
    next(error);
  }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const { bookId } = req.body;
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user._id, books: [] });
    }

    const index = wishlist.books.findIndex((id) => id.toString() === bookId);
    let isAdded = false;

    if (index > -1) {
      wishlist.books.splice(index, 1);
      isAdded = false;
    } else {
      wishlist.books.push(book._id);
      isAdded = true;
    }

    await wishlist.save();

    res.status(200).json({
      success: true,
      message: isAdded ? 'Sevimlilar ro‘yxatiga qo‘shildi' : 'Sevimlilar ro‘yxatidan olib tashlandi',
      isWishlisted: isAdded,
    });
  } catch (error) {
    next(error);
  }
};
