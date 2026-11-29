import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Kitob nomi kiritilishi shart'],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Muallif ismi kiritilishi shart'],
      trim: true,
      index: true,
    },
    isbn: {
      type: String,
      required: [true, 'ISBN raqami kiritilishi shart'],
      unique: true,
      trim: true,
      index: true,
    },
    barcode: {
      type: String,
      trim: true,
      index: true,
      default: function () {
        return this.isbn ? this.isbn.replace(/[^0-9]/g, '') : '';
      },
    },
    description: {
      type: String,
      required: [true, 'Batafsil tavsif kiritilishi shart'],
    },
    shortDescription: {
      type: String,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Kategoriya tanlanishi shart'],
      index: true,
    },
    publisher: {
      type: String,
      default: 'Ziyo Nashriyoti',
      trim: true,
    },
    publicationYear: {
      type: Number,
      default: new Date().getFullYear(),
    },
    language: {
      type: String,
      default: "O'zbekcha",
    },
    pageCount: {
      type: Number,
      default: 200,
    },
    coverImage: {
      type: String,
      required: [true, 'Kitob muqovasi surati talab qilinadi'],
    },
    gallery: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Narx kiritilishi shart'],
      min: [0, 'Narx manfiy bo‘lishi mumkin emas'],
    },
    discountPrice: {
      type: Number,
      default: null,
      min: [0, 'Chegirma narxi manfiy bo‘lishi mumkin emas'],
    },
    stock: {
      type: Number,
      required: [true, 'Zaxira miqdori kiritilishi shart'],
      min: [0, 'Zaxira 0 dan kam bo‘lishi mumkin emas'],
      default: 10,
    },
    lowStockLimit: {
      type: Number,
      default: 5,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    bestseller: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search with language_override set to 'none' so MongoDB doesn't treat the book's 'language' field as a stemming language override
bookSchema.index(
  { title: 'text', author: 'text', description: 'text', isbn: 'text' },
  { default_language: 'none', language_override: 'none' }
);

export const Book = mongoose.models.Book || mongoose.model('Book', bookSchema);
