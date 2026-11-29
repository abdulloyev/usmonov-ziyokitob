import mongoose from 'mongoose';

const cashRegisterSessionSchema = new mongoose.Schema(
  {
    sessionNumber: {
      type: String,
      required: true,
      unique: true,
    },
    openedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    openingFloat: {
      type: Number,
      default: 0,
    },
    closingFloat: {
      type: Number,
      default: 0,
    },
    totalSalesCash: {
      type: Number,
      default: 0,
    },
    totalSalesCard: {
      type: Number,
      default: 0,
    },
    totalSalesAmount: {
      type: Number,
      default: 0,
    },
    salesCount: {
      type: Number,
      default: 0,
    },
    refundsCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['ochiq', 'yopiq'],
      default: 'ochiq',
      index: true,
    },
    openedAt: {
      type: Date,
      default: Date.now,
    },
    closedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const CashRegisterSession =
  mongoose.models.CashRegisterSession ||
  mongoose.model('CashRegisterSession', cashRegisterSessionSchema);
