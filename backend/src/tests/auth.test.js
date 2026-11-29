import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateToken } from '../utils/token.js';
import { config } from '../config/env.js';

test('Authentication: Password hashing and verification', async () => {
  const plain = 'SecretPassword123';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(plain, salt);

  assert.notEqual(hash, plain);
  const isMatch = await bcrypt.compare(plain, hash);
  assert.equal(isMatch, true);

  const wrongMatch = await bcrypt.compare('WrongPassword', hash);
  assert.equal(wrongMatch, false);
});

test('Authentication: JWT token generation and role payload verification', () => {
  const mockUserId = '507f1f77bcf86cd799439011';
  const role = 'admin';
  const token = generateToken(mockUserId, role);

  assert.ok(token);
  const decoded = jwt.verify(token, config.jwtSecret);
  assert.equal(decoded.id, mockUserId);
  assert.equal(decoded.role, 'admin');
});

test('Role Authorization: Access check logic', () => {
  const checkRole = (userRole, allowedRoles) => allowedRoles.includes(userRole);

  assert.equal(checkRole('admin', ['admin']), true);
  assert.equal(checkRole('cashier', ['admin', 'cashier']), true);
  assert.equal(checkRole('user', ['admin', 'cashier']), false);
});
