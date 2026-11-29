import mongoose from 'mongoose';

const saleItemSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  isbn: {
    type: String,
    default: '',
  },
  barcode: {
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
  discount: {
    type: Number,
    default: 0,
  },
  subtotal: {
    type: Number,
    required: true,
  },
});

export const SaleItem = mongoose.models.SaleItem || mongoose.model('SaleItem', saleItemSchema);

const saleSchema = new mongoose.Schema(
  {
    saleNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    cashier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    cashierName: {
      type: String,
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerName: {
      type: String,
      default: 'Mehmon mijoz',
    },
    customerPhone: {
      type: String,
      default: '',
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CashRegisterSession',
      default: null,
    },
    items: [saleItemSchema],
    subtotal: {
      type: Number,
      required: true,
    },
    discountAmount: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['naqd', 'karta', 'aralash'],
      required: true,
      default: 'naqd',
    },
    cashReceived: {
      type: Number,
      default: 0,
    },
    changeGiven: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['yakunlangan', 'qaytarilgan', 'bekor_qilingan'],
      default: 'yakunlangan',
      index: true,
    },
    refundReason: {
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

export const Sale = mongoose.models.Sale || mongoose.model('Sale', saleSchema);
