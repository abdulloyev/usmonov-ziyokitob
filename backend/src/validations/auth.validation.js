import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak').max(100),
  email: z.string().email('Noto‘g‘ri email formati'),
  password: z.string().min(6, 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak'),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Noto‘g‘ri email formati'),
  password: z.string().min(1, 'Parol kiritilishi shart'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  address: z
    .object({
      city: z.string().optional(),
      street: z.string().optional(),
      zipCode: z.string().optional(),
    })
    .optional(),
});
