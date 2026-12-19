import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMonthsUtc,
  calculateExpiryDate,
  getDaysRemaining,
  getWarrantyStatus,
} from '../utils/warranty.js';

const d = (s) => new Date(`${s}T00:00:00.000Z`);
const iso = (date) => date.toISOString().slice(0, 10);

test('adds months normally', () => {
  assert.equal(iso(addMonthsUtc(d('2025-03-15'), 12)), '2026-03-15');
});

test('clamps month-end dates', () => {
  assert.equal(iso(addMonthsUtc(d('2025-01-31'), 1)), '2025-02-28');
  assert.equal(iso(addMonthsUtc(d('2025-08-31'), 1)), '2025-09-30');
});

test('handles leap years', () => {
  assert.equal(iso(addMonthsUtc(d('2024-01-31'), 1)), '2024-02-29');
  assert.equal(iso(addMonthsUtc(d('2024-02-29'), 12)), '2025-02-28');
  assert.equal(iso(addMonthsUtc(d('2024-02-29'), 48)), '2028-02-29');
});

test('crosses year boundaries', () => {
  assert.equal(iso(calculateExpiryDate(d('2025-11-30'), 3)), '2026-02-28');
});

test('days remaining uses whole UTC days', () => {
  const now = new Date('2026-06-10T23:59:00.000Z');
  assert.equal(getDaysRemaining(d('2026-06-10'), now), 0);
  assert.equal(getDaysRemaining(d('2026-06-11'), now), 1);
  assert.equal(getDaysRemaining(d('2026-06-09'), now), -1);
});

test('status boundaries', () => {
  assert.equal(getWarrantyStatus(31), 'active');
  assert.equal(getWarrantyStatus(30), 'expiring');
  assert.equal(getWarrantyStatus(0), 'expiring');
  assert.equal(getWarrantyStatus(-1), 'expired');
});
