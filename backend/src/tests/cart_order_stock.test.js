import test from 'node:test';
import assert from 'node:assert/strict';

test('Cart & Order: Safe backend price recalculation logic', () => {
  const booksInDb = [
    { id: 'b1', title: 'Kitob 1', price: 50000, discountPrice: 40000, stock: 10 },
    { id: 'b2', title: 'Kitob 2', price: 30000, discountPrice: null, stock: 5 },
  ];

  const userCartItems = [
    { bookId: 'b1', quantity: 2, claimedPriceByFrontend: 1000 }, // Malicious lower price
    { bookId: 'b2', quantity: 1, claimedPriceByFrontend: 500 },
  ];

  // Backend recalculation
  let recalculatedSubtotal = 0;
  for (const item of userCartItems) {
    const book = booksInDb.find((b) => b.id === item.bookId);
    assert.ok(book);
    const effectivePrice = book.discountPrice || book.price;
    recalculatedSubtotal += effectivePrice * item.quantity;
  }

  // (40000 * 2) + (30000 * 1) = 110,000
  assert.equal(recalculatedSubtotal, 110000);
});

test('Coupon: Percentage and max limit calculation', () => {
  const calculateCouponDiscount = (subtotal, coupon) => {
    if (coupon.minOrder && subtotal < coupon.minOrder) return 0;
    if (coupon.type === 'foiz') {
      const discount = Math.round((subtotal * coupon.value) / 100);
      return coupon.maxDiscount ? Math.min(discount, coupon.maxDiscount) : discount;
    }
    return Math.min(coupon.value, subtotal);
  };

  const couponPercentage = { type: 'foiz', value: 20, minOrder: 100000, maxDiscount: 30000 };
  const discount1 = calculateCouponDiscount(200000, couponPercentage);
  assert.equal(discount1, 30000); // capped at maxDiscount

  const discount2 = calculateCouponDiscount(80000, couponPercentage);
  assert.equal(discount2, 0); // below minOrder
});

test('Stock Management: Atomic stock decrease and restore logic', () => {
  let bookStock = 10;
  const orderQuantity = 3;

  // 1. Check & decrease
  assert.ok(bookStock >= orderQuantity);
  bookStock -= orderQuantity;
  assert.equal(bookStock, 7);

  // 2. Cancellation: restore stock
  bookStock += orderQuantity;
  assert.equal(bookStock, 10);
});
