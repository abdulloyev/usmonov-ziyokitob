import { Book } from '../models/Book.js';
import { User } from '../models/User.js';
import { Order } from '../models/Order.js';
import { Sale } from '../models/Sale.js';
import { Category } from '../models/Category.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Revenue calculations: Orders (non-cancelled) + POS Sales (completed)
    const [
      ordersToday,
      ordersWeek,
      ordersMonth,
      salesToday,
      salesWeek,
      salesMonth,
      totalBooks,
      lowStockBooks,
      totalUsers,
      totalOrdersCount,
      recentOrders,
      recentSales,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: todayStart }, status: { $ne: 'Bekor qilingan' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: weekStart }, status: { $ne: 'Bekor qilingan' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: monthStart }, status: { $ne: 'Bekor qilingan' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { createdAt: { $gte: todayStart }, status: 'yakunlangan' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { createdAt: { $gte: weekStart }, status: 'yakunlangan' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { createdAt: { $gte: monthStart }, status: 'yakunlangan' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Book.countDocuments({ isActive: true }),
      Book.find({ $expr: { $lte: ['$stock', '$lowStockLimit'] }, isActive: true })
        .select('title author stock lowStockLimit coverImage')
        .limit(10)
        .lean(),
      User.countDocuments({ role: 'user' }),
      Order.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email').lean(),
      Sale.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const dailyRevenue = (ordersToday[0]?.total || 0) + (salesToday[0]?.total || 0);
    const weeklyRevenue = (ordersWeek[0]?.total || 0) + (salesWeek[0]?.total || 0);
    const monthlyRevenue = (ordersMonth[0]?.total || 0) + (salesMonth[0]?.total || 0);

    // Sales by Category
    const categories = await Category.find({ isActive: true }).select('name').lean();
    const books = await Book.find({ isActive: true }).select('category title stock price').lean();

    const categoryMap = {};
    categories.forEach((c) => {
      categoryMap[c._id.toString()] = { name: c.name, count: 0 };
    });
    books.forEach((b) => {
      if (b.category && categoryMap[b.category.toString()]) {
        categoryMap[b.category.toString()].count++;
      }
    });

    const categoryDistribution = Object.values(categoryMap);

    // Top selling books (from sales and orders)
    const topBooks = await Book.find({ isActive: true })
      .sort({ bestseller: -1, reviewCount: -1, rating: -1 })
      .limit(5)
      .select('title author price coverImage stock rating')
      .lean();

    res.status(200).json({
      success: true,
      stats: {
        revenue: {
          daily: dailyRevenue,
          weekly: weeklyRevenue,
          monthly: monthlyRevenue,
        },
        counts: {
          totalBooks,
          totalUsers,
          totalOrders: totalOrdersCount,
          lowStockCount: lowStockBooks.length,
        },
        lowStockBooks,
        categoryDistribution,
        topBooks,
        recentOrders,
        recentSales,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Inventory management
export const getInventoryOverview = async (req, res, next) => {
  try {
    const { lowStockOnly, search } = req.query;
    const query = {};

    if (lowStockOnly === 'true') {
      query.$expr = { $lte: ['$stock', '$lowStockLimit'] };
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { isbn: regex }, { barcode: regex }];
    }

    const books = await Book.find(query)
      .populate('category', 'name')
      .sort({ stock: 1 })
      .lean();

    const recentTransactions = await InventoryTransaction.find()
      .populate('book', 'title isbn')
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        books,
        recentTransactions,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Manual Stock Adjustment
export const adjustInventory = async (req, res, next) => {
  try {
    const { bookId, type, quantity, reason } = req.body;
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi' });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ success: false, message: 'Miqdor musbat butun son bo‘lishi kerak' });
    }

    const prevStock = book.stock;
    let newStock = prevStock;

    if (type === 'kirim') {
      newStock += qty;
    } else if (type === 'chiqim' || type === 'tuzatish') {
      if (prevStock < qty) {
        return res.status(400).json({
          success: false,
          message: `Chiqim miqdori ombordagidan ko‘p bo‘lishi mumkin emas (Mavjud: ${prevStock})`,
        });
      }
      newStock -= qty;
    }

    book.stock = newStock;
    await book.save();

    const transaction = await InventoryTransaction.create({
      book: book._id,
      type: type === 'kirim' ? 'kirim' : 'chiqim',
      quantity: qty,
      previousStock: prevStock,
      newStock: newStock,
      referenceType: 'Manual',
      reason: reason || 'Omborchi tomonidan qo‘lda kiritildi',
      performedBy: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: 'Zaxira miqdori muvaffaqiyatli o‘zgartirildi',
      data: {
        bookId: book._id,
        newStock: book.stock,
        transaction,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Customers management
export const getCustomers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = { role: { $in: ['user', 'cashier'] } };

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: users,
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

export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Administrator hisobini bloklash taqiqlangan' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Foydalanuvchi holati o‘zgartirildi: ${user.isActive ? 'Faol' : 'Bloklangan'}`,
      data: { id: user._id, isActive: user.isActive },
    });
  } catch (error) {
    next(error);
  }
};
