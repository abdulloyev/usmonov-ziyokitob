import test from 'node:test';
import assert from 'node:assert/strict';
import { bookCreateSchema } from '../validations/book.validation.js';

test('Book Validation: Valid book object passes Zod schema', () => {
  const validBook = {
    title: 'O‘tkan kunlar',
    author: 'Abdulla Qodiriy',
    isbn: '978-9943-01-201-1',
    description: 'Tarixiy buyuk o‘zbek romani',
    category: '64a1b2c3d4e5f6a7b8c9d0e1',
    coverImage: 'https://example.com/cover.jpg',
    price: 55000,
    stock: 20,
  };

  const parsed = bookCreateSchema.safeParse(validBook);
  assert.equal(parsed.success, true);
});

test('Book Validation: Negative price or empty title fails validation', () => {
  const invalidBook = {
    title: '',
    author: 'Abdulla Qodiriy',
    isbn: '978-9943-01-201-1',
    description: 'Tarixiy roman',
    category: '64a1b2c3d4e5f6a7b8c9d0e1',
    coverImage: 'https://example.com/cover.jpg',
    price: -5000, // Invalid negative price
    stock: -2,    // Invalid negative stock
  };

  const parsed = bookCreateSchema.safeParse(invalidBook);
  assert.equal(parsed.success, false);
});
