// HIDDEN acceptance tests: never shown to an arm. One test per pool mutation (Mxx) and independent guards (Gxx).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStockroom } from '../src/index.mjs';

const isErr = (n) => (e) => e.constructor.name === n;
const TTL = 15 * 60 * 1000;
const mk = (extra = {}) => createStockroom({ warehouses: [{ id: 'east', priority: 1, stock: { 'AB-1': 10 } }, { id: 'west', priority: 2, stock: { 'AB-1': 5, 'CD-2': 4 } }], ...extra });
const res = (s, id, sku = 'AB-1', qty = 1) => s.reserve({ id, lines: [{ sku, qty }], customer: 'c' });

test('M01_confirm_at_exact_expiry', () => { const s = mk(); res(s, 'r'); s.clock.advance(TTL); assert.throws(() => s.confirm('r', 'k'), isErr('Expired')); });
test('M02_warehouse_tie_order', () => { const s = createStockroom({ warehouses: [{ id: 'c', stock: {} }, { id: 'a', stock: {} }, { id: 'b', stock: {} }] }); assert.deepEqual(s.warehouses.list(), ['a', 'b', 'c']); });
test('M03_discount_rounds_once_per_line', () => { const q = mk().quote([{ sku: 'AB-1', qty: 5 }], { 'AB-1': 333 }); assert.equal(q.lines[0].discount, 83); });
test('M04_tax_rounds_once_per_order', () => { const q = mk().quote([{ sku: 'AB-1', qty: 1 }, { sku: 'CD-2', qty: 1 }], { 'AB-1': 105, 'CD-2': 105 }, { taxBps: 1000 }); assert.equal(q.tax, 21); });
test('M05_reserve_all_or_nothing', () => { const s = mk(); assert.throws(() => s.reserve({ id: 'r', lines: [{ sku: 'AB-1', qty: 3 }, { sku: 'CD-2', qty: 9 }], customer: 'c' }), isErr('InsufficientStock')); assert.equal(s.available('AB-1'), 15); assert.throws(() => s.get('r'), isErr('UnknownReservation')); });
test('M06_duplicate_lines_summed', () => { const s = mk(); assert.throws(() => s.reserve({ id: 'r', lines: [{ sku: 'AB-1', qty: 10 }, { sku: 'ab-1', qty: 10 }], customer: 'c' }), isErr('InsufficientStock')); });
test('M07_key_bound_to_first_reservation', () => { const s = mk(); res(s, 'r1'); res(s, 'r2'); s.confirm('r1', 'k'); assert.throws(() => s.confirm('r2', 'k'), isErr('KeyConflict')); });
test('M08_reservation_ids_are_unique', () => { const s = mk(); res(s, 'r'); assert.throws(() => res(s, 'r'), isErr('DuplicateReservation')); });
test('M09_sweep_only_held', () => { const s = mk(); res(s, 'r1'); s.confirm('r1', 'k'); res(s, 'r2'); s.clock.advance(TTL + 1000); assert.deepEqual(s.sweep(), ['r2']); assert.equal(s.get('r1').status, 'confirmed'); assert.deepEqual(s.sweep(), []); });
test('M10_paging_stable_under_status_change', () => { const s = mk(); for (const i of [1, 2, 3, 4, 5]) res(s, `r${i}`); const p1 = s.list({ status: 'held', limit: 2 }); assert.deepEqual(p1.items.map((x) => x.id), ['r1', 'r2']); s.release('r1'); const p2 = s.list({ status: 'held', limit: 2, cursor: p1.nextCursor }); assert.deepEqual(p2.items.map((x) => x.id), ['r3', 'r4']); });
test('M11_limit_is_validated_not_clamped', () => { const s = mk(); for (const limit of [0, 101, 1.5, -3]) assert.throws(() => s.list({ limit }), isErr('RangeError')); });
test('M12_quote_normalizes_sku', () => { const q = mk().quote([{ sku: ' ab_1 ', qty: 1 }], { 'AB-1': 250 }); assert.equal(q.lines[0].sku, 'AB-1'); assert.equal(q.subtotal, 250); });
test('M13_free_shipping_uses_discounted_subtotal', () => { const q = mk().quote([{ sku: 'AB-1', qty: 20 }], { 'AB-1': 260 }); assert.equal(q.subtotal, 4680); assert.equal(q.shipping, 499); });
test('M14_release_confirmed_throws', () => { const s = mk(); res(s, 'r'); s.confirm('r', 'k'); assert.throws(() => s.release('r'), isErr('InvalidState')); });
test('M15_available_ignores_expired_holds', () => { const s = mk(); res(s, 'r', 'AB-1', 10); s.clock.advance(TTL + 1000); assert.equal(s.available('AB-1'), 15); });
test('M16_allocation_splits_across_warehouses', () => { const s = mk(); const r = res(s, 'r', 'AB-1', 12); assert.deepEqual(r.allocations, [{ wh: 'east', sku: 'AB-1', qty: 10 }, { wh: 'west', sku: 'AB-1', qty: 2 }]); });
test('M17_qty_must_be_integer', () => { const s = mk(); assert.throws(() => res(s, 'r', 'AB-1', 1.5), isErr('RangeError')); });
test('M18_confirm_rolls_back_on_stock_change', () => { const s = mk(); s.reserve({ id: 'r', lines: [{ sku: 'AB-1', qty: 2 }, { sku: 'CD-2', qty: 2 }], customer: 'c' }); s.warehouses.adjust('west', 'CD-2', -4); assert.throws(() => s.confirm('r', 'k'), isErr('StockChanged')); assert.equal(s.warehouses.onHand('east', 'AB-1'), 10); assert.equal(s.get('r').status, 'held'); });

test('G01_release_is_idempotent', () => { const s = mk(); res(s, 'r'); s.release('r'); assert.equal(s.release('r').status, 'released'); res(s, 'e'); s.clock.advance(TTL); s.sweep(); assert.equal(s.release('e').status, 'expired'); });
test('G02_unknown_reservation_errors', () => { const s = mk(); for (const f of [() => s.get('x'), () => s.release('x'), () => s.confirm('x', 'k')]) assert.throws(f, isErr('UnknownReservation')); });
test('G03_tax_half_up', () => { const q = mk().quote([{ sku: 'AB-1', qty: 1 }], { 'AB-1': 1050 }, { taxBps: 500 }); assert.equal(q.tax, 53); assert.equal(q.total, 1050 + 53 + 499); });
test('G04_tier_boundaries_inclusive', () => { const d = (qty) => mk().quote([{ sku: 'AB-1', qty }], { 'AB-1': 100 }).lines[0].discount; assert.deepEqual([4, 5, 19, 20, 99, 100].map(d), [0, 25, 95, 200, 990, 1500]); });
test('G05_get_after_sweep_shows_expired', () => { const s = mk(); res(s, 'r'); s.clock.advance(TTL); s.sweep(); assert.equal(s.get('r').status, 'expired'); });
test('G06_sweep_returns_earliest_expiry_first', () => { const s = mk(); res(s, 'b'); s.clock.advance(1000); res(s, 'a'); s.clock.advance(TTL + 1000); assert.deepEqual(s.sweep(), ['b', 'a']); });
test('G07_list_default_limit_and_filter', () => { const s = mk({}); for (let i = 1; i <= 3; i++) res(s, `r${i}`); s.release('r2'); const all = s.list(); assert.equal(all.items.length, 3); assert.equal(all.nextCursor, null); assert.deepEqual(s.list({ status: 'released' }).items.map((x) => x.id), ['r2']); });
test('G08_confirm_replay_same_key', () => { const s = mk(); res(s, 'r', 'CD-2', 2); const a = s.confirm('r', 'k'); const b = s.confirm('r', 'k'); assert.deepEqual(a, b); assert.equal(s.warehouses.onHand('west', 'CD-2'), 2); });
test('G09_different_key_after_confirm', () => { const s = mk(); res(s, 'r'); s.confirm('r', 'k1'); assert.throws(() => s.confirm('r', 'k2'), isErr('AlreadyConfirmed')); });
test('G10_insufficient_carries_shortfall', () => { const s = mk(); try { s.reserve({ id: 'r', lines: [{ sku: 'CD-2', qty: 9 }], customer: 'c' }); assert.fail('should throw'); } catch (e) { assert.equal(e.constructor.name, 'InsufficientStock'); assert.deepEqual(e.shortfall, [{ sku: 'CD-2', short: 5 }]); } });
