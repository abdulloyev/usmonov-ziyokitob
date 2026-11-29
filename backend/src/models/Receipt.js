import mongoose from 'mongoose';

const receiptSchema = new mongoose.Schema(
  {
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['order', 'pos_sale'],
      required: true,
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'typeRef',
    },
    typeRef: {
      type: String,
      required: true,
      enum: ['Order', 'Sale'],
    },
    storeInfo: {
      name: { type: String, default: 'ZiyoKitob Adabiyot Markazi' },
      address: { type: String, default: 'Toshkent sh., Alisher Navoiy ko‘chasi, 24-uy' },
      phone: { type: String, default: '+998 71 200 45 45' },
      website: { type: String, default: 'www.ziyokitob.uz' },
      inn: { type: String, default: '309876543' },
    },
    customerInfo: {
      name: { type: String, default: 'Mehmon mijoz' },
      phone: { type: String, default: '' },
    },
    cashierName: {
      type: String,
      default: 'Onlayn tizim',
    },
    items: [
      {
        title: { type: String, required: true },
        isbn: { type: String, default: '' },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        discount: { type: Number, default: 0 },
        total: { type: Number, required: true },
      },
    ],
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
    paymentMethod: {
      type: String,
      required: true,
    },
    cashReceived: {
      type: Number,
      default: 0,
    },
    changeGiven: {
      type: Number,
      default: 0,
    },
    qrCodeData: {
      type: String,
      default: '',
    },
    footerMessage: {
      type: String,
      default: 'Xaridingiz uchun rahmat! Mutolaa zavqini ulashing.',
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Receipt = mongoose.models.Receipt || mongoose.model('Receipt', receiptSchema);
