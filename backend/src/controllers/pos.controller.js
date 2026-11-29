import { Book } from '../models/Book.js';
import { Sale } from '../models/Sale.js';
import { User } from '../models/User.js';
import { Receipt } from '../models/Receipt.js';
import { CashRegisterSession } from '../models/CashRegisterSession.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';
import {
  generateSaleNumber,
  generateReceiptNumber,
  generateSessionNumber,
} from '../utils/numberGenerators.js';

// Search books by title, ISBN, or barcode specifically for POS (fast instant response)
export const searchBooksForPOS = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      // return 15 latest in-stock books for quick selection
      const recent = await Book.find({ isActive: true })
        .limit(15)
        .select('title author isbn barcode price discountPrice stock coverImage')
        .lean();
      return res.status(200).json({ success: true, data: recent });
    }

    const cleanQ = q.trim();
    const regex = new RegExp(cleanQ, 'i');

    const books = await Book.find({
      isActive: true,
      $or: [
        { barcode: cleanQ },
        { isbn: regex },
        { title: regex },
        { author: regex },
      ],
    })
      .limit(20)
      .select('title author isbn barcode price discountPrice stock coverImage')
      .lean();

    res.status(200).json({ success: true, data: books });
  } catch (error) {
    next(error);
  }
};

// Check current open cash register session
export const getCurrentSession = async (req, res, next) => {
  try {
    const session = await CashRegisterSession.findOne({ status: 'ochiq' })
      .populate('openedBy', 'name email role')
      .sort({ openedAt: -1 });

    res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// Open a new cash register session
export const openSession = async (req, res, next) => {
  try {
    const active = await CashRegisterSession.findOne({ status: 'ochiq' });
    if (active) {
      return res.status(400).json({
        success: false,
        message: 'Kassa allaqachon ochiq. Avval joriy smenani yoping.',
        data: active,
      });
    }

    const { openingFloat = 0, notes = '' } = req.body;
    const sessionNumber = generateSessionNumber();

    const session = await CashRegisterSession.create({
      sessionNumber,
      openedBy: req.user._id,
      openingFloat: Number(openingFloat) || 0,
      notes,
      openedAt: new Date(),
      status: 'ochiq',
    });

    res.status(201).json({
      success: true,
      message: 'Kassa smenasi muvaffaqiyatli ochildi',
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// Close cash register session and generate summary
export const closeSession = async (req, res, next) => {
  try {
    const session = await CashRegisterSession.findOne({ status: 'ochiq' });
    if (!session) {
      return res.status(400).json({
        success: false,
        message: 'Ochiq kassa smenasi topilmadi',
      });
    }

    const { closingFloat, notes } = req.body;

    // Calculate all sales in this session
    const sales = await Sale.find({
      session: session._id,
      status: 'yakunlangan',
    });

    let totalCash = 0;
    let totalCard = 0;
    let totalAmount = 0;

    sales.forEach((s) => {
      if (s.paymentMethod === 'naqd') totalCash += s.totalAmount;
      else if (s.paymentMethod === 'karta') totalCard += s.totalAmount;
      else if (s.paymentMethod === 'aralash') {
        totalCash += s.cashReceived - s.changeGiven;
        totalCard += s.totalAmount - (s.cashReceived - s.changeGiven);
      }
      totalAmount += s.totalAmount;
    });

    const refundsCount = await Sale.countDocuments({
      session: session._id,
      status: 'qaytarilgan',
    });

    session.closedBy = req.user._id;
    session.closedAt = new Date();
    session.status = 'yopiq';
    session.closingFloat = Number(closingFloat) || (session.openingFloat + totalCash);
    session.totalSalesCash = totalCash;
    session.totalSalesCard = totalCard;
    session.totalSalesAmount = totalAmount;
    session.salesCount = sales.length;
    session.refundsCount = refundsCount;
    if (notes) session.notes = (session.notes ? session.notes + ' | ' : '') + notes;

    await session.save();

    res.status(200).json({
      success: true,
      message: 'Kassa smenasi yopildi va hisobot shakllantirildi',
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// Process POS Checkout Sale
export const processPOSSale = async (req, res, next) => {
  try {
    const {
      customerId,
      customerName = 'Mehmon mijoz',
      customerPhone = '',
      items,
      paymentMethod = 'naqd',
      cashReceived = 0,
      discountAmount = 0,
      notes = '',
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Kassa savati bo‘sh' });
    }

    // Verify or find active session
    let currentSession = await CashRegisterSession.findOne({ status: 'ochiq' });
    if (!currentSession) {
      // Auto-open session if none is open
      currentSession = await CashRegisterSession.create({
        sessionNumber: generateSessionNumber(),
        openedBy: req.user._id,
        openingFloat: 0,
        status: 'ochiq',
      });
    }

    // Fetch store settings for receipt
    let settings = await StoreSettings.findOne();
    if (!settings) settings = await StoreSettings.create({});

    // Validate books and stock
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book) {
        return res.status(404).json({ success: false, message: `Kitob topilmadi (ID: ${item.bookId})` });
      }

      if (book.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Omborda "${book.title}" yetarli emas (Mavjud: ${book.stock} ta, kiritilgan: ${item.quantity} ta)`,
        });
      }

      const basePrice = book.discountPrice && book.discountPrice > 0 ? book.discountPrice : book.price;
      const customDiscount = item.customDiscount ? Number(item.customDiscount) : 0;
      const effectivePrice = Math.max(0, basePrice - customDiscount);
      const lineSubtotal = effectivePrice * item.quantity;
      subtotal += lineSubtotal;

      validatedItems.push({
        book: book._id,
        title: book.title,
        isbn: book.isbn,
        barcode: book.barcode,
        price: effectivePrice,
        quantity: item.quantity,
        discount: customDiscount,
        subtotal: lineSubtotal,
        bookDoc: book,
      });
    }

    const totalDiscount = Math.min(Number(discountAmount) || 0, subtotal);
    const totalAmount = Math.max(0, subtotal - totalDiscount);

    // Change calculation
    let changeGiven = 0;
    if (paymentMethod === 'naqd' || paymentMethod === 'aralash') {
      const received = Number(cashReceived) || 0;
      if (received < totalAmount && paymentMethod === 'naqd') {
        return res.status(400).json({
          success: false,
          message: `Berilgan naqd pul yetarli emas (Jami: ${totalAmount} so'm, berilgan: ${received} so'm)`,
        });
      }
      changeGiven = Math.max(0, received - totalAmount);
    }

    const saleNumber = generateSaleNumber();
    const receiptNumber = generateReceiptNumber('pos');

    // Deduct stock & create audit transactions
    for (const item of validatedItems) {
      const prevStock = item.bookDoc.stock;
      const newStock = prevStock - item.quantity;

      await Book.findByIdAndUpdate(item.bookDoc._id, { $inc: { stock: -item.quantity } });

      await InventoryTransaction.create({
        book: item.bookDoc._id,
        type: 'pos_sotuv',
        quantity: item.quantity,
        previousStock: prevStock,
        newStock: newStock,
        referenceType: 'Sale',
        reason: `Kassada sotuv amalga oshirildi: ${saleNumber}`,
        performedBy: req.user._id,
      });
    }

    // Create Sale record
    const sale = await Sale.create({
      saleNumber,
      receiptNumber,
      cashier: req.user._id,
      cashierName: req.user.name,
      customer: customerId || null,
      customerName: customerName.trim() || 'Mehmon mijoz',
      customerPhone: customerPhone.trim() || '',
      session: currentSession._id,
      items: validatedItems.map(({ bookDoc, ...item }) => item),
      subtotal,
      discountAmount: totalDiscount,
      totalAmount,
      paymentMethod,
      cashReceived: Number(cashReceived) || totalAmount,
      changeGiven,
      status: 'yakunlangan',
    });

    // Create Receipt record
    const receipt = await Receipt.create({
      receiptNumber,
      type: 'pos_sale',
      referenceId: sale._id,
      typeRef: 'Sale',
      storeInfo: {
        name: settings.storeName,
        address: settings.address,
        phone: settings.phone,
        inn: settings.taxNumber,
      },
      customerInfo: {
        name: customerName,
        phone: customerPhone,
      },
      cashierName: req.user.name,
      items: validatedItems.map((item) => ({
        title: item.title,
        isbn: item.isbn,
        price: item.price,
        quantity: item.quantity,
        discount: item.discount,
        total: item.subtotal,
      })),
      subtotal,
      discount: totalDiscount,
      shippingCost: 0,
      totalAmount,
      paymentMethod: paymentMethod === 'naqd' ? 'Naqd pul' : paymentMethod === 'karta' ? 'Plastik karta' : 'Aralash',
      cashReceived: Number(cashReceived) || totalAmount,
      changeGiven,
      qrCodeData: `https://ziyokitob.uz/receipt/${receiptNumber}?sale=${saleNumber}&total=${totalAmount}`,
      footerMessage: settings.receiptFooterMessage,
    });

    sale.receiptId = receipt._id;
    await sale.save();

    // Update Session statistics
    currentSession.salesCount += 1;
    currentSession.totalSalesAmount += totalAmount;
    if (paymentMethod === 'naqd') {
      currentSession.totalSalesCash += totalAmount;
    } else if (paymentMethod === 'karta') {
      currentSession.totalSalesCard += totalAmount;
    }
    await currentSession.save();

    res.status(201).json({
      success: true,
      message: 'Sotuv muvaffaqiyatli yakunlandi',
      data: {
        saleId: sale._id,
        saleNumber: sale.saleNumber,
        receiptId: receipt._id,
        receiptNumber: receipt.receiptNumber,
        totalAmount,
        changeGiven,
        receipt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Refund a POS sale
export const refundPOSSale = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const sale = await Sale.findById(id);
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sotuv yozuvi topilmadi' });
    }

    if (sale.status === 'qaytarilgan') {
      return res.status(400).json({ success: false, message: 'Ushbu sotuv allaqachon qaytarilgan' });
    }

    // Restore stock and record inventory transaction
    for (const item of sale.items) {
      const book = await Book.findById(item.book);
      if (book) {
        const prevStock = book.stock;
        const newStock = prevStock + item.quantity;
        await Book.findByIdAndUpdate(item.book, { $inc: { stock: item.quantity } });

        await InventoryTransaction.create({
          book: item.book,
          type: 'qaytarish',
          quantity: item.quantity,
          previousStock: prevStock,
          newStock: newStock,
          referenceType: 'Sale',
          referenceId: sale._id,
          reason: `Kassadan qaytarildi: ${reason || 'Mijoz talabi'} (${sale.saleNumber})`,
          performedBy: req.user._id,
        });
      }
    }

    sale.status = 'qaytarilgan';
    sale.refundReason = reason || 'Kassir tomonidan qaytarildi';
    await sale.save();

    res.status(200).json({
      success: true,
      message: 'Sotuv muvaffaqiyatli qaytarildi va tovarlar omborga tiklandi',
      data: sale,
    });
  } catch (error) {
    next(error);
  }
};

// Get POS Sales History
export const getSalesHistory = async (req, res, next) => {
  try {
    const { search, date, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { saleNumber: new RegExp(search.trim(), 'i') },
        { receiptNumber: new RegExp(search.trim(), 'i') },
        { customerName: new RegExp(search.trim(), 'i') },
      ];
    }

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: startDate, $lte: endDate };
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [sales, total] = await Promise.all([
      Sale.find(query)
        .populate('cashier', 'name email')
        .populate('receiptId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Sale.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: sales,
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

// Daily Cash Register Z-Report
export const getDailyReport = async (req, res, next) => {
  try {
    const targetDate = req.query.date ? new Date(req.query.date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const sales = await Sale.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    }).lean();

    let completedSales = 0;
    let refundedSales = 0;
    let totalCash = 0;
    let totalCard = 0;
    let totalGrossRevenue = 0;
    let totalDiscount = 0;

    sales.forEach((s) => {
      if (s.status === 'yakunlangan') {
        completedSales++;
        totalGrossRevenue += s.totalAmount;
        totalDiscount += s.discountAmount || 0;
        if (s.paymentMethod === 'naqd') totalCash += s.totalAmount;
        else if (s.paymentMethod === 'karta') totalCard += s.totalAmount;
        else if (s.paymentMethod === 'aralash') {
          totalCash += s.cashReceived - s.changeGiven;
          totalCard += s.totalAmount - (s.cashReceived - s.changeGiven);
        }
      } else if (s.status === 'qaytarilgan') {
        refundedSales++;
      }
    });

    res.status(200).json({
      success: true,
      report: {
        date: startOfDay.toISOString().slice(0, 10),
        totalTransactions: sales.length,
        completedSales,
        refundedSales,
        totalRevenue: totalGrossRevenue,
        totalCash,
        totalCard,
        totalDiscount,
      },
    });
  } catch (error) {
    next(error);
  }
};
