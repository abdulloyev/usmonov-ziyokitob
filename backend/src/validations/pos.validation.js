import { z } from 'zod';

export const posSaleSchema = z.object({
  customerId: z.string().nullable().optional(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  items: z
    .array(
      z.object({
        bookId: z.string(),
        quantity: z.number().int().min(1),
        customDiscount: z.number().min(0).optional(),
      })
    )
    .min(1, 'Kassa savatida kamida bitta mahsulot bo‘lishi kerak'),
  paymentMethod: z.enum(['naqd', 'karta', 'aralash']),
  cashReceived: z.number().min(0).optional(),
  discountAmount: z.number().min(0).optional(),
  notes: z.string().optional(),
});

export const openSessionSchema = z.object({
  openingFloat: z.number().min(0).default(0),
  notes: z.string().optional(),
});

export const closeSessionSchema = z.object({
  closingFloat: z.number().min(0),
  notes: z.string().optional(),
});

export const refundSaleSchema = z.object({
  reason: z.string().min(3, 'Qaytarish sababi kiritilishi shart'),
});
