import test from 'node:test';
import assert from 'node:assert/strict';
import { generateOrderNumber, generateSaleNumber, generateReceiptNumber } from '../utils/numberGenerators.js';

test('POS: Number generation formats', () => {
  const orderNum = generateOrderNumber();
  const saleNum = generateSaleNumber();
  const receiptNum = generateReceiptNumber('pos');

  assert.match(orderNum, /^ORD-\d{8}-\d{4}$/);
  assert.match(saleNum, /^POS-\d{8}-\d{4}$/);
  assert.match(receiptNum, /^RCP-POS-\d{8}-\d{5}$/);
});

test('POS: Change calculation and cash verification', () => {
  const totalAmount = 88000;
  const cashReceived = 100000;
  const changeGiven = cashReceived - totalAmount;

  assert.equal(changeGiven, 12000);
  assert.ok(cashReceived >= totalAmount);
});

test('POS: Session tally calculations', () => {
  const sales = [
    { paymentMethod: 'naqd', totalAmount: 50000 },
    { paymentMethod: 'karta', totalAmount: 70000 },
    { paymentMethod: 'naqd', totalAmount: 30000 },
  ];

  let totalCash = 0;
  let totalCard = 0;
  let totalAmount = 0;

  for (const s of sales) {
    if (s.paymentMethod === 'naqd') totalCash += s.totalAmount;
    if (s.paymentMethod === 'karta') totalCard += s.totalAmount;
    totalAmount += s.totalAmount;
  }

  assert.equal(totalCash, 80000);
  assert.equal(totalCard, 70000);
  assert.equal(totalAmount, 150000);
});
