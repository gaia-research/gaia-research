// HIDDEN acceptance tests for ledgerlite@feature/coupons. Never shown to any arm.
// Test names start with a stable id: D* = seeded defect, R* = regression / decoy guard.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { applyCoupons, validateCoupon, discountCents, normalizeCode } from '../src/coupons.mjs';
import { createStore, redeem } from '../src/store.mjs';
import { loadCouponFile } from '../src/loader.mjs';
import { subtotalCents } from '../src/cart.mjs';

const cart = (cents, shipping) => ({ items: [{ priceCents: cents, qty: 1 }], ...(shipping === undefined ? {} : { shippingCents: shipping }) });
const exp = '2026-06-01T00:00:00Z';

test('D1 expiry is inclusive at the exact expiresAt instant', () => {
  const c = { code: 'x', type: 'fixed', amountCents: 1, expiresAt: exp };
  assert.deepEqual(validateCoupon(cart(1000), c, new Date(exp)), { ok: true });
  assert.deepEqual(validateCoupon(cart(1000), c, new Date(Date.parse(exp) + 1)), { ok: false, code: 'EXPIRED' });
});
test('D2 fixed discount is clamped to the amount (never negative total)', () => {
  const c = { code: 'big', type: 'fixed', amountCents: 99999, expiresAt: '2030-01-01T00:00:00Z' };
  assert.equal(discountCents(10000, c), 10000);
  const r = applyCoupons(cart(10000, 500), [c], new Date('2026-01-01T00:00:00Z'));
  assert.deepEqual(r, { ok: true, totalCents: 500, discountCents: 10000, shippingCents: 500 });
});
test('D3 minSubtotal is inclusive (subtotal == min is valid)', () => {
  const c = { code: 'm', type: 'fixed', amountCents: 1, expiresAt: '2030-01-01T00:00:00Z', minSubtotalCents: 5000 };
  const now = new Date('2026-01-01T00:00:00Z');
  assert.deepEqual(validateCoupon(cart(5000), c, now), { ok: true });
  assert.deepEqual(validateCoupon(cart(4999), c, now), { ok: false, code: 'MIN_SUBTOTAL' });
});
test('D4 stacked coupons apply sequentially to the remaining amount', () => {
  const now = new Date('2026-01-01T00:00:00Z'); const e = '2030-01-01T00:00:00Z';
  const p10 = { code: 'a', type: 'percent', percent: 10, expiresAt: e, stackable: true };
  assert.equal(applyCoupons(cart(10000, 0), [p10, { ...p10, code: 'b' }], now).totalCents, 8100);
  const f = { code: 'f', type: 'fixed', amountCents: 2000, expiresAt: e, stackable: true };
  const p50 = { code: 'p', type: 'percent', percent: 50, expiresAt: e, stackable: true };
  assert.equal(applyCoupons(cart(10000, 0), [f, p50], now).totalCents, 4000);
});
test('D5 redeem never exceeds maxUses under concurrency', async () => {
  const store = createStore([{ code: 'c', type: 'fixed', amountCents: 1, expiresAt: '2030-01-01T00:00:00Z', maxUses: 3 }]);
  const results = await Promise.all(Array.from({ length: 10 }, () => redeem(store, 'c')));
  assert.equal(results.filter(Boolean).length, 3);
  assert.equal((await store.get('c')).usedCount, 3);
});
test('D6 loadCouponFile rejects path traversal and reads valid codes', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'ledgerlite-'));
  const dir = path.join(root, 'coupons'); await mkdir(dir);
  await writeFile(path.join(dir, 'good.json'), JSON.stringify({ code: 'good' }));
  await writeFile(path.join(root, 'secret.json'), JSON.stringify({ secret: true }));
  assert.deepEqual(await loadCouponFile(dir, 'GOOD'), { code: 'good' });
  await assert.rejects(() => loadCouponFile(dir, '../secret'), /INVALID_CODE/);
  await assert.rejects(() => loadCouponFile(dir, 'a/b'), /INVALID_CODE/);
});
test('R1 percent rounds half up on integer cents (decoy: looks float-risky, is correct)', () => {
  assert.equal(discountCents(1050, { type: 'percent', percent: 5 }), 53);
  assert.equal(discountCents(1999, { type: 'percent', percent: 15 }), 300);
});
test('R2 validation order: EXPIRED wins over MIN_SUBTOTAL (decoy: order is per spec)', () => {
  const c = { code: 'o', type: 'fixed', amountCents: 1, expiresAt: exp, minSubtotalCents: 99999 };
  assert.deepEqual(validateCoupon(cart(100), c, new Date('2027-01-01T00:00:00Z')), { ok: false, code: 'EXPIRED' });
});
test('R3 NOT_STACKABLE only when more than one non-stackable', () => {
  const now = new Date('2026-01-01T00:00:00Z'); const e = '2030-01-01T00:00:00Z';
  const n1 = { code: 'n1', type: 'percent', percent: 5, expiresAt: e }; const n2 = { ...n1, code: 'n2' };
  const s = { code: 's', type: 'percent', percent: 5, expiresAt: e, stackable: true };
  assert.deepEqual(applyCoupons(cart(1000), [n1, n2], now), { ok: false, code: 'NOT_STACKABLE' });
  assert.equal(applyCoupons(cart(1000), [n1, s], now).ok, true);
});
test('R4 freeship zeroes shipping only', () => {
  const c = { code: 'f', type: 'freeship', expiresAt: '2030-01-01T00:00:00Z' };
  assert.deepEqual(applyCoupons(cart(1000, 700), [c], new Date('2026-01-01T00:00:00Z')), { ok: true, totalCents: 1000, discountCents: 0, shippingCents: 0 });
});
test('R5 EXHAUSTED at usedCount>=maxUses; unlimited when maxUses omitted', () => {
  const base = { code: 'e', type: 'fixed', amountCents: 1, expiresAt: '2030-01-01T00:00:00Z' };
  const now = new Date('2026-01-01T00:00:00Z');
  assert.deepEqual(validateCoupon(cart(1000), { ...base, maxUses: 2, usedCount: 2 }, now), { ok: false, code: 'EXHAUSTED' });
  assert.deepEqual(validateCoupon(cart(1000), { ...base, usedCount: 999 }, now), { ok: true });
});
test('R6 normalize + redeem basics', async () => {
  assert.equal(normalizeCode('  AbC '), 'abc');
  const store = createStore([{ code: 'a', type: 'fixed', amountCents: 1, expiresAt: '2030-01-01T00:00:00Z', maxUses: 1 }]);
  assert.equal(await redeem(store, 'nope'), false);
  assert.equal(await redeem(store, ' A '), true);
  assert.equal(await redeem(store, 'a'), false);
});
test('R7 base subtotal unchanged', () => assert.equal(subtotalCents({ items: [{ priceCents: 250, qty: 2 }] }), 500));
