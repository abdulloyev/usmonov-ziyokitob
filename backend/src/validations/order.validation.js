import { z } from 'zod';

export const createOrderSchema = z.object({
  shippingAddress: z.object({
    fullName: z.string().min(2, 'Ism va familiya kiritilishi shart'),
    phone: z.string().min(7, 'Telefon raqam kiritilishi shart'),
    city: z.string().min(2, 'Shahar kiritilishi shart'),
    address: z.string().min(5, 'Manzil kiritilishi shart'),
    zipCode: z.string().optional(),
  }),
  paymentMethod: z.enum(['naqd', 'karta', 'test_pay']),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
  // Frontend items are passed for checking, but backend re-validates and re-calculates all prices
  items: z
    .array(
      z.object({
        bookId: z.string(),
        quantity: z.number().int().min(1),
      })
    )
    .min(1, 'Savatda kamida 1 ta kitob bo‘lishi kerak'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'Yangi',
    'Tasdiqlangan',
    'Tayyorlanmoqda',
    'Yetkazilmoqda',
    'Yakunlangan',
    'Bekor qilingan',
  ]),
});
