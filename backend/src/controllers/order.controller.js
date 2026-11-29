import { Order } from '../models/Order.js';
import { Book } from '../models/Book.js';
import { Cart } from '../models/Cart.js';
import { Coupon } from '../models/Coupon.js';
import { Receipt } from '../models/Receipt.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';
import { generateOrderNumber, generateReceiptNumber } from '../utils/numberGenerators.js';

export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode, notes } = req.body;
    const userId = req.user._id;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Buyurtmada mahsulotlar mavjud emas' });
    }

    // 1. Fetch store settings for shipping threshold
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({});
    }

    // 2. Fetch books and verify stock + recalculate prices strictly on backend
    const validatedItems = [];
    let subtotal = 0;

    for (const reqItem of items) {
      const book = await Book.findById(reqItem.bookId);

      if (!book || !book.isActive) {
        return res.status(400).json({
          success: false,
          message: `Kitob topilmadi yoki sotuvdan olingan (ID: ${reqItem.bookId})`,
        });
      }

      if (book.stock < reqItem.quantity) {
        return res.status(400).json({
          success: false,
          message: `"${book.title}" kitobidan omborda yetarli emas (Mavjud: ${book.stock} ta, so‘ralgan: ${reqItem.quantity} ta)`,
        });
      }

      const effectivePrice =
        book.discountPrice && book.discountPrice > 0 ? book.discountPrice : book.price;
      const lineSubtotal = effectivePrice * reqItem.quantity;
      subtotal += lineSubtotal;

      validatedItems.push({
        book: book._id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        coverImage: book.coverImage,
        price: effectivePrice,
        quantity: reqItem.quantity,
        subtotal: lineSubtotal,
        bookDoc: book, // for stock update
      });
    }

    // 3. Handle Coupon discount verification
    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.trim().toUpperCase(),
        isActive: true,
      });

      if (coupon) {
        const now = new Date();
        if (coupon.endDate > now && coupon.usedCount < coupon.usageLimit) {
          if (!coupon.minOrderAmount || subtotal >= coupon.minOrderAmount) {
            if (coupon.discountType === 'foiz') {
              discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
              if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
                discountAmount = coupon.maxDiscountAmount;
              }
            } else {
              discountAmount = Math.min(coupon.discountValue, subtotal);
            }
            appliedCoupon = coupon;
          }
        }
      }
    }

    // 4. Calculate Shipping
    let shippingCost = settings.shippingCost;
    if (settings.freeShippingThreshold && subtotal >= settings.freeShippingThreshold) {
      shippingCost = 0;
    }

    const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);
    const orderNumber = generateOrderNumber();

    // 5. Deduct stock atomically and record inventory transactions
    for (const item of validatedItems) {
      const prevStock = item.bookDoc.stock;
      const newStock = prevStock - item.quantity;

      await Book.findByIdAndUpdate(item.bookDoc._id, { $inc: { stock: -item.quantity } });

      await InventoryTransaction.create({
        book: item.bookDoc._id,
        type: 'buyurtma_chiqim',
        quantity: item.quantity,
        previousStock: prevStock,
        newStock: newStock,
        referenceType: 'Order',
        reason: `Onlayn buyurtma rasmiylashtirildi: ${orderNumber}`,
        performedBy: userId,
      });
    }

    // 6. Create Order
    const order = await Order.create({
      orderNumber,
      user: userId,
      items: validatedItems.map(({ bookDoc, ...item }) => item),
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'test_pay' ? 'to‘langan' : 'kutilmoqda',
      status: 'Yangi',
      subtotal,
      discount: discountAmount,
      shippingCost,
      totalAmount,
      couponCode: appliedCoupon ? appliedCoupon.code : '',
      notes: notes || '',
    });

    // 7. Generate Electronic Receipt
    const receiptNumber = generateReceiptNumber('order');
    const receipt = await Receipt.create({
      receiptNumber,
      type: 'order',
      referenceId: order._id,
      typeRef: 'Order',
      storeInfo: {
        name: settings.storeName,
        address: settings.address,
        phone: settings.phone,
        inn: settings.taxNumber,
      },
      customerInfo: {
        name: shippingAddress.fullName,
        phone: shippingAddress.phone,
      },
      cashierName: 'Onlayn do‘kon',
      items: validatedItems.map((item) => ({
        title: item.title,
        isbn: item.isbn,
        price: item.price,
        quantity: item.quantity,
        total: item.subtotal,
      })),
      subtotal,
      discount: discountAmount,
      shippingCost,
      totalAmount,
      paymentMethod: paymentMethod === 'naqd' ? 'Naqd (kuryerga)' : paymentMethod === 'karta' ? 'Bank kartasi' : 'Test to‘lov',
      cashReceived: totalAmount,
      changeGiven: 0,
      qrCodeData: `https://ziyokitob.uz/receipt/${receiptNumber}?order=${orderNumber}&sum=${totalAmount}`,
      footerMessage: settings.receiptFooterMessage,
    });

    order.receiptId = receipt._id;
    await order.save();

    // 8. Increment coupon usage
    if (appliedCoupon) {
      await Coupon.findByIdAndUpdate(appliedCoupon._id, { $inc: { usedCount: 1 } });
    }

    // 9. Clear user's Cart
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    res.status(201).json({
      success: true,
      message: 'Buyurtmangiz muvaffaqiyatli qabul qilindi',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        receiptId: receipt._id,
        receiptNumber: receipt.receiptNumber,
        totalAmount: order.totalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('receiptId', 'receiptNumber')
      .lean();

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('receiptId')
      .lean();

    if (!order) {
      return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });
    }

    // Check ownership if user is not admin
    if (req.user.role === 'user' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Ruxsat berilmagan' });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bu sizning buyurtmangiz emas' });
    }

    if (order.status !== 'Yangi') {
      return res.status(400).json({
        success: false,
        message: 'Faqat "Yangi" holatdagi buyurtmalarni bekor qilish mumkin',
      });
    }

    // Restore stock and record inventory transaction
    for (const item of order.items) {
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
          referenceType: 'Order',
          referenceId: order._id,
          reason: `Foydalanuvchi buyurtmani bekor qildi (${order.orderNumber})`,
          performedBy: req.user._id,
        });
      }
    }

    order.status = 'Bekor qilingan';
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Buyurtma muvaffaqiyatli bekor qilindi va kitoblar omborga qaytarildi',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Get all orders with filter
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== 'barchasi') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { orderNumber: new RegExp(search.trim(), 'i') },
        { 'shippingAddress.fullName': new RegExp(search.trim(), 'i') },
        { 'shippingAddress.phone': new RegExp(search.trim(), 'i') },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email phone')
        .populate('receiptId', 'receiptNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: orders,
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

// Admin: Update order status
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });
    }

    const prevStatus = order.status;

    // If order is changing to 'Bekor qilingan' from an active state, restore stock!
    if (status === 'Bekor qilingan' && prevStatus !== 'Bekor qilingan') {
      for (const item of order.items) {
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
            referenceType: 'Order',
            referenceId: order._id,
            reason: `Admin buyurtmani bekor qildi (${order.orderNumber})`,
            performedBy: req.user._id,
          });
        }
      }
    }

    // If order was 'Bekor qilingan' and is now restored, re-check and deduct stock
    if (prevStatus === 'Bekor qilingan' && status !== 'Bekor qilingan') {
      for (const item of order.items) {
        const book = await Book.findById(item.book);
        if (book) {
          if (book.stock < item.quantity) {
            return res.status(400).json({
              success: false,
              message: `Qayta tiklash imkonsiz: "${book.title}" kitobidan omborda yetarli emas`,
            });
          }
          await Book.findByIdAndUpdate(item.book, { $inc: { stock: -item.quantity } });
        }
      }
    }

    order.status = status;
    if (status === 'Yakunlangan') {
      order.paymentStatus = 'to‘langan';
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Buyurtma holati "${status}" ga o‘zgartirildi`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
