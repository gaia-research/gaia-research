import test from 'node:test';
import assert from 'node:assert/strict';
import { createStockroom } from '../src/index.mjs';

const mk = () => createStockroom({ warehouses: [{ id: 'east', priority: 1, stock: { 'AB-1': 10 } }, { id: 'west', priority: 2, stock: { 'AB-1': 5, 'CD-2': 4 } }] });

test('reserve reduces availability', () => {
  const s = mk();
  s.reserve({ id: 'r1', lines: [{ sku: 'AB-1', qty: 4 }], customer: 'c1' });
  assert.equal(s.available('AB-1'), 11);
});
test('confirm consumes stock', () => {
  const s = mk();
  s.reserve({ id: 'r1', lines: [{ sku: 'CD-2', qty: 2 }], customer: 'c1' });
  assert.equal(s.confirm('r1', 'k1').status, 'confirmed');
  assert.equal(s.warehouses.onHand('west', 'CD-2'), 2);
});
test('sweep expires old holds', () => {
  const s = mk();
  s.reserve({ id: 'r1', lines: [{ sku: 'AB-1', qty: 1 }], customer: 'c1' });
  s.clock.advance(20 * 60 * 1000);
  assert.deepEqual(s.sweep(), ['r1']);
});
test('simple quote', () => {
  const s = mk();
  const q = s.quote([{ sku: 'AB-1', qty: 2 }], { 'AB-1': 250 }, { taxBps: 1000 });
  assert.equal(q.total, 500 + 50 + 499);
});
test('list returns reservations', () => {
  const s = mk();
  s.reserve({ id: 'r1', lines: [{ sku: 'AB-1', qty: 1 }], customer: 'c1' });
  assert.equal(s.list().items.length, 1);
});
