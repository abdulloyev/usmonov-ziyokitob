import { Coupon } from '../models/Coupon.js';

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, orderAmount = 0 } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Promo-kod kiritilmadi' });
    }

    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Bunday promo-kod mavjud emas yoki muddati tugagan' });
    }

    const now = new Date();
    if (new Date(coupon.endDate) < now) {
      return res.status(400).json({ success: false, message: 'Promo-kodning amal qilish muddati o‘tgan' });
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Ushbu promo-koddan foydalanish limiti tugagan' });
    }

    if (coupon.minOrderAmount && Number(orderAmount) < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Ushbu promo-kod faqat ${coupon.minOrderAmount.toLocaleString()} so'mdan yuqori xaridlar uchun amal qiladi`,
      });
    }

    let calculatedDiscount = 0;
    if (coupon.discountType === 'foiz') {
      calculatedDiscount = Math.round((Number(orderAmount) * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount && calculatedDiscount > coupon.maxDiscountAmount) {
        calculatedDiscount = coupon.maxDiscountAmount;
      }
    } else {
      calculatedDiscount = Math.min(coupon.discountValue, Number(orderAmount));
    }

    res.status(200).json({
      success: true,
      message: 'Promo-kod muvaffaqiyatli qo‘llandi',
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: calculatedDiscount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin endpoints
export const getAllCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
};

export const createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, message: 'Promo-kod yaratildi', data: coupon });
  } catch (error) {
    next(error);
  }
};

export const deleteCoupon = async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Promo-kod o‘chirildi' });
  } catch (error) {
    next(error);
  }
};
