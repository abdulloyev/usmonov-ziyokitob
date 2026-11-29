import { z } from 'zod';

export const createCouponSchema = z.object({
  code: z.string().min(3).max(20).toUpperCase(),
  discountType: z.enum(['foiz', 'aniq_summa']),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().min(0).optional(),
  maxDiscountAmount: z.number().positive().nullable().optional(),
  startDate: z.string().optional(),
  endDate: z.string(),
  usageLimit: z.number().int().positive().optional(),
  isActive: z.boolean().optional(),
});
