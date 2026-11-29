import { Book } from '../models/Book.js';
import { Category } from '../models/Category.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';

// Helper: slugify text
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

export const getBooks = async (req, res, next) => {
  try {
    const {
      search,
      category,
      author,
      publisher,
      minPrice,
      maxPrice,
      rating,
      inStock,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    // Do not show inactive books to non-admins
    if (!req.user || req.user.role === 'user') {
      query.isActive = true;
    }

    // Search by title, author, or ISBN
    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { isbn: searchRegex },
        { barcode: searchRegex },
      ];
    }

    // Filter by Category
    if (category) {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category });
        if (catDoc) query.category = catDoc._id;
      }
    }

    // Filter by Author
    if (author) {
      query.author = new RegExp(author.trim(), 'i');
    }

    // Filter by Publisher
    if (publisher) {
      query.publisher = new RegExp(publisher.trim(), 'i');
    }

    // Filter by Price range (checks effective price)
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Filter by Rating
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // In stock filter
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'price-asc') sortOptions = { price: 1 };
    else if (sort === 'price-desc') sortOptions = { price: -1 };
    else if (sort === 'rating') sortOptions = { rating: -1, reviewCount: -1 };
    else if (sort === 'bestseller') sortOptions = { bestseller: -1, reviewCount: -1 };
    else if (sort === 'oldest') sortOptions = { createdAt: 1 };

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(query)
        .populate('category', 'name slug')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Book.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: books,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getBookBySlug = async (req, res, next) => {
  try {
    const book = await Book.findOne({ slug: req.params.slug })
      .populate('category', 'name slug')
      .lean();

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Kitob topilmadi',
      });
    }

    // Related books from same category
    const relatedBooks = await Book.find({
      category: book.category?._id || book.category,
      _id: { $ne: book._id },
      isActive: true,
    })
      .limit(4)
      .lean();

    res.status(200).json({
      success: true,
      data: book,
      related: relatedBooks,
    });
  } catch (error) {
    next(error);
  }
};

export const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('category', 'name slug')
      .lean();

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Kitob topilmadi',
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedBooks = async (req, res, next) => {
  try {
    const books = await Book.find({ isActive: true, featured: true })
      .populate('category', 'name slug')
      .limit(8)
      .lean();

    res.status(200).json({ success: true, data: books });
  } catch (error) {
    next(error);
  }
};

export const getNewArrivals = async (req, res, next) => {
  try {
    const books = await Book.find({ isActive: true })
      .sort({ createdAt: -1 })
      .populate('category', 'name slug')
      .limit(8)
      .lean();

    res.status(200).json({ success: true, data: books });
  } catch (error) {
    next(error);
  }
};

export const getBestsellers = async (req, res, next) => {
  try {
    const books = await Book.find({ isActive: true, bestseller: true })
      .populate('category', 'name slug')
      .limit(8)
      .lean();

    res.status(200).json({ success: true, data: books });
  } catch (error) {
    next(error);
  }
};

export const getDiscountedBooks = async (req, res, next) => {
  try {
    const books = await Book.find({
      isActive: true,
      discountPrice: { $ne: null, $gt: 0 },
    })
      .populate('category', 'name slug')
      .limit(8)
      .lean();

    res.status(200).json({ success: true, data: books });
  } catch (error) {
    next(error);
  }
};

// Admin: Create Book
export const createBook = async (req, res, next) => {
  try {
    const bookData = req.body;
    let baseSlug = slugify(bookData.title);
    let uniqueSlug = baseSlug;
    let counter = 1;

    while (await Book.findOne({ slug: uniqueSlug })) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    bookData.slug = uniqueSlug;
    if (!bookData.barcode && bookData.isbn) {
      bookData.barcode = bookData.isbn.replace(/[^0-9]/g, '');
    }

    const book = await Book.create(bookData);

    // Record inventory transaction
    if (book.stock > 0) {
      await InventoryTransaction.create({
        book: book._id,
        type: 'kirim',
        quantity: book.stock,
        previousStock: 0,
        newStock: book.stock,
        referenceType: 'Initial',
        reason: 'Yangi kitob qo‘shilganda boshlang‘ich zaxira',
        performedBy: req.user._id,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Kitob muvaffaqiyatli qo‘shildi',
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Update Book
export const updateBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi' });
    }

    // Check if stock changed manually in edit form
    const oldStock = book.stock;
    const newStock = req.body.stock;

    if (newStock !== undefined && newStock !== oldStock) {
      const diff = newStock - oldStock;
      await InventoryTransaction.create({
        book: book._id,
        type: diff > 0 ? 'kirim' : 'chiqim',
        quantity: Math.abs(diff),
        previousStock: oldStock,
        newStock: newStock,
        referenceType: 'Manual',
        reason: 'Admin tomonidan zaxira o‘zgartirildi',
        performedBy: req.user._id,
      });
    }

    Object.assign(book, req.body);
    await book.save();

    res.status(200).json({
      success: true,
      message: 'Kitob ma’lumotlari yangilandi',
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete Book
export const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi' });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Kitob muvaffaqiyatli o‘chirildi',
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Toggle active status
export const toggleBookStatus = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi' });
    }

    book.isActive = !book.isActive;
    await book.save();

    res.status(200).json({
      success: true,
      message: `Kitob holati o‘zgartirildi: ${book.isActive ? 'Sotuvda mavjud' : 'Sotuv to‘xtatildi'}`,
      data: { id: book._id, isActive: book.isActive },
    });
  } catch (error) {
    next(error);
  }
};
