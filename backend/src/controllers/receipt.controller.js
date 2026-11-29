import { Receipt } from '../models/Receipt.js';
import { Order } from '../models/Order.js';

export const getReceiptByNumber = async (req, res, next) => {
  try {
    const { receiptNumber } = req.params;
    const receipt = await Receipt.findOne({ receiptNumber }).lean();

    if (!receipt) {
      return res.status(404).json({ success: false, message: 'Chek topilmadi' });
    }

    res.status(200).json({ success: true, data: receipt });
  } catch (error) {
    next(error);
  }
};

export const getMyReceipts = async (req, res, next) => {
  try {
    // Find receipts linked to user orders
    const orders = await Order.find({ user: req.user._id }).select('_id');
    const orderIds = orders.map((o) => o._id);

    const receipts = await Receipt.find({
      type: 'order',
      referenceId: { $in: orderIds },
    })
      .sort({ issuedAt: -1 })
      .lean();

    res.status(200).json({ success: true, data: receipts });
  } catch (error) {
    next(error);
  }
};

export const getAllReceipts = async (req, res, next) => {
  try {
    const { search, type, page = 1, limit = 20 } = req.query;
    const query = {};

    if (type) query.type = type;
    if (search) {
      query.$or = [
        { receiptNumber: new RegExp(search.trim(), 'i') },
        { 'customerInfo.name': new RegExp(search.trim(), 'i') },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [receipts, total] = await Promise.all([
      Receipt.find(query).sort({ issuedAt: -1 }).skip(skip).limit(limitNum).lean(),
      Receipt.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: receipts,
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
