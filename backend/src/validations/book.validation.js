import { z } from 'zod';

export const bookCreateSchema = z.object({
  title: z.string().min(1, 'Kitob nomi kiritilishi shart'),
  author: z.string().min(1, 'Muallif ismi kiritilishi shart'),
  isbn: z.string().min(5, 'ISBN kiritilishi shart'),
  barcode: z.string().optional(),
  description: z.string().min(5, 'Batafsil tavsif kiritilishi shart'),
  shortDescription: z.string().optional(),
  category: z.string().min(1, 'Kategoriya tanlanishi shart'),
  publisher: z.string().optional(),
  publicationYear: z.number().int().optional(),
  language: z.string().optional(),
  pageCount: z.number().int().positive().optional(),
  coverImage: z.string().min(1, 'Muqova surati havolasi talab qilinadi'),
  gallery: z.array(z.string()).optional(),
  price: z.number().positive('Narx musbat bo‘lishi shart'),
  discountPrice: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0, 'Zaxira 0 dan kam bo‘lmasligi kerak'),
  lowStockLimit: z.number().int().min(1).optional(),
  featured: z.boolean().optional(),
  bestseller: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const bookUpdateSchema = bookCreateSchema.partial();
