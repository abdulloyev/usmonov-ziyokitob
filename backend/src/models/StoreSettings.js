import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: 'ZiyoKitob',
    },
    storeTagline: {
      type: String,
      default: 'Ma’rifat va tafakkur maskani',
    },
    logo: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '+998 71 200 45 45',
    },
    email: {
      type: String,
      default: 'info@ziyokitob.uz',
    },
    address: {
      type: String,
      default: 'Toshkent sh., Alisher Navoiy ko‘chasi, 24-uy',
    },
    taxNumber: {
      type: String,
      default: '309876543',
    },
    currency: {
      type: String,
      default: 'UZS',
    },
    currencySymbol: {
      type: String,
      default: "so'm",
    },
    receiptFooterMessage: {
      type: String,
      default: 'Xaridingiz uchun rahmat! Mutolaa zavqini ulashing.',
    },
    shippingCost: {
      type: Number,
      default: 20000,
    },
    freeShippingThreshold: {
      type: Number,
      default: 250000,
    },
    lowStockAlertThreshold: {
      type: Number,
      default: 5,
    },
  },
  {
    timestamps: true,
  }
);

export const StoreSettings =
  mongoose.models.StoreSettings || mongoose.model('StoreSettings', storeSettingsSchema);
