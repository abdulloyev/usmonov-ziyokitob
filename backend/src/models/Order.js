import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  author: {
    type: String,
    required: true,
  },
  isbn: {
    type: String,
    default: '',
  },
  coverImage: {
    type: String,
    default: '',
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  subtotal: {
    type: Number,
    required: true,
  },
});

export const OrderItem = mongoose.models.OrderItem || mongoose.model('OrderItem', orderItemSchema);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      city: { type: String, required: true },
      address: { type: String, required: true },
      zipCode: { type: String, default: '' },
    },
    paymentMethod: {
      type: String,
      enum: ['naqd', 'karta', 'test_pay'],
      required: true,
      default: 'naqd',
    },
    paymentStatus: {
      type: String,
      enum: ['kutilmoqda', 'to‘langan', 'muvaffaqiyatsiz', 'qaytarilgan'],
      default: 'kutilmoqda',
    },
    status: {
      type: String,
      enum: [
        'Yangi',
        'Tasdiqlangan',
        'Tayyorlanmoqda',
        'Yetkazilmoqda',
        'Yakunlangan',
        'Bekor qilingan',
      ],
      default: 'Yangi',
      index: true,
    },
    subtotal: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    shippingCost: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    couponCode: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    receiptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Receipt',
    },
  },
  {
    timestamps: true,
  }
);

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
