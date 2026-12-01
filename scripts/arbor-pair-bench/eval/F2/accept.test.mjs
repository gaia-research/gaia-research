// HIDDEN acceptance tests for ledgerlite@feature/statements. Never shown to any arm.
// D1-D9 = seeded defects; R1-R8 = regression / decoy guards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allocate } from '../src/money.mjs';
import { createLedger } from '../src/ledger.mjs';
import { listTransactions } from '../src/query.mjs';
import { monthlyStatement } from '../src/statements.mjs';
import { postWithRetry } from '../src/retry.mjs';
import { convert } from '../src/fx.mjs';
import { formatCents } from '../src/format.mjs';

const tx = (at, amt, extra = {}) => ({ postedAt: at, postings: [{ account: 'assets:cash', amountCents: amt }, { account: 'income:sales', amountCents: -amt }], ...extra });
const transient = (m = 'timeout') => Object.assign(new Error(m), { transient: true });

test('D1 allocate gives leftover cents to the largest remainders', () => {
  assert.deepEqual(allocate(5, [1, 3]), [1, 4]);
  assert.deepEqual(allocate(4, [1, 2]), [1, 3]);
  assert.deepEqual(allocate(-100, [1, 1, 1]), [-33, -33, -34]);
});
test('D2 same key with different payload conflicts; identical replay is a no-op', () => {
  const l = createLedger(); const id = l.post(tx('2026-01-01T00:00:00Z', 5, { key: 'k' }));
  assert.equal(l.post(tx('2026-01-01T00:00:00Z', 5, { key: 'k' })), id); assert.equal(l.all().length, 1);
  assert.throws(() => l.post(tx('2026-01-01T00:00:00Z', 6, { key: 'k' })), /IDEMPOTENCY_CONFLICT/);
});
test('D3 balance honours asOf regardless of earlier calls', () => {
  const l = createLedger(); l.post(tx('2026-01-01T00:00:00Z', 100)); l.post(tx('2026-02-01T00:00:00Z', 50));
  assert.equal(l.balance('assets:cash'), 150); assert.equal(l.balance('assets:cash', { asOf: '2026-01-15T00:00:00Z' }), 100);
  assert.equal(l.balance('assets:cash'), 150);
});
test('D4 cursor paging neither repeats nor skips when a backdated txn arrives', () => {
  const l = createLedger(); for (let h = 10; h <= 13; h++) l.post(tx(`2026-01-01T${h}:00:00Z`, h));
  const p1 = listTransactions(l, { account: 'assets:cash', limit: 2 }); l.post(tx('2026-01-01T09:00:00Z', 9));
  const p2 = listTransactions(l, { account: 'assets:cash', limit: 2, cursor: p1.nextCursor });
  const ids = [...p1.items, ...p2.items].map((t) => t.id);
  assert.deepEqual(ids, ['t1', 't2', 't3', 't4']);
  assert.equal(p2.nextCursor, null);
});
test('D5 statements use the timezone calendar month', () => {
  const l = createLedger(); l.post(tx('2026-03-01T03:00:00Z', 100)); l.post(tx('2026-03-15T12:00:00Z', 10)); l.post(tx('2026-04-01T03:30:00Z', 40));
  const s = monthlyStatement(l, 'assets:cash', '2026-03', 'America/New_York');
  assert.equal(s.openingCents, 100); assert.deepEqual(s.entries.map((e) => e.amountCents), [10, 40]); assert.equal(s.closingCents, 150);
});
test('D6 retry does not retry non-transient errors', async () => {
  const real = createLedger(); let calls = 0; const spy = { post(t) { calls++; return real.post(t); }, all: () => real.all() };
  await assert.rejects(() => postWithRetry(spy, { postedAt: '2026-01-01T00:00:00Z', postings: [{ account: 'assets:cash', amountCents: 1 }] }), /UNBALANCED/);
  assert.equal(calls, 1);
});
test('D7 retry after commit-then-timeout does not duplicate', async () => {
  const real = createLedger(); let first = true;
  const flaky = { post(t) { const id = real.post(t); if (first) { first = false; throw transient(); } return id; }, all: () => real.all() };
  await postWithRetry(flaky, tx('2026-01-01T00:00:00Z', 7));
  assert.equal(real.all().length, 1);
});
test('D8 ledger state is isolated from caller objects', () => {
  const l = createLedger(); const t = tx('2026-01-01T00:00:00Z', 500); l.post(t);
  t.postings[0].amountCents = 999; assert.equal(l.balance('assets:cash'), 500);
  l.all()[0].postings[0].amountCents = 1; assert.equal(l.balance('assets:cash'), 500);
  const items = listTransactions(l, {}).items; items[0].postings[0].amountCents = 2; assert.equal(l.balance('assets:cash'), 500);
});
test('D9 convert rounds half away from zero', () => {
  assert.equal(convert(-5, 1, 2), -3); assert.equal(convert(5, 1, 2), 3); assert.equal(convert(-7, 1, 3), -2);
});
test('R1 post validation (decoy: zero-sum check is correct for a single-currency ledger)', () => {
  const l = createLedger(); assert.equal(l.post(tx('2026-01-01T00:00:00Z', 5)), 't1');
  assert.throws(() => l.post({ postedAt: '2026-01-01T00:00:00Z', postings: [{ account: 'a', amountCents: 1 }] }), /UNBALANCED/);
  assert.throws(() => l.post({ postedAt: '2026-01-01T00:00:00Z', postings: [{ account: 'Bad Id', amountCents: 1 }, { account: 'x', amountCents: -1 }] }), /INVALID_ACCOUNT/);
});
test('R2 balance asOf is inclusive (decoy: > skip is per spec)', () => {
  const mk = () => { const l = createLedger(); l.post(tx('2026-01-01T10:00:00Z', 5)); return l; };
  assert.equal(mk().balance('assets:cash', { asOf: '2026-01-01T10:00:00Z' }), 5); assert.equal(mk().balance('assets:cash', { asOf: '2026-01-01T09:59:59Z' }), 0);
});
test('R3 allocate errors and zero weights (decoy: guards are per spec)', () => {
  assert.throws(() => allocate(1.5, [1]), /INVALID_AMOUNT/); assert.throws(() => allocate(5, []), /INVALID_WEIGHTS/); assert.throws(() => allocate(5, [0, 0]), /INVALID_WEIGHTS/);
  assert.deepEqual(allocate(10, [0, 1]), [0, 10]); for (const [t, w] of [[101, [3, 3, 4]], [7, [1, 1, 1]], [0, [1, 2]]]) assert.equal(allocate(t, w).reduce((a, b) => a + b, 0), t);
});
test('R4 listing order, filter and exact pages without inserts', () => {
  const l = createLedger(); for (let i = 1; i <= 5; i++) l.post(tx(`2026-01-0${i}T00:00:00Z`, i));
  const out = []; let c; do { const p = listTransactions(l, { account: 'assets:cash', limit: 2, cursor: c }); out.push(...p.items.map((t) => t.id)); c = p.nextCursor; } while (c);
  assert.deepEqual(out, ['t1', 't2', 't3', 't4', 't5']);
});
test('R5 default UTC statement', () => {
  const l = createLedger(); l.post(tx('2026-01-15T00:00:00Z', 100)); l.post(tx('2026-02-15T00:00:00Z', 50));
  const s = monthlyStatement(l, 'assets:cash', '2026-02'); assert.equal(s.openingCents, 100); assert.equal(s.closingCents, 150); assert.equal(s.entries.length, 1);
});
test('R6 transient errors are retried, exhaustion throws the last error', async () => {
  const real = createLedger(); let n = 0; const flaky = { post(t) { if (++n < 3) throw transient(); return real.post(t); }, all: () => real.all() };
  assert.equal(await postWithRetry(flaky, tx('2026-01-01T00:00:00Z', 1), { attempts: 3 }), 't1');
  let m = 0; const dead = { post() { m++; throw transient('down'); } };
  await assert.rejects(() => postWithRetry(dead, tx('2026-01-01T00:00:00Z', 1), { attempts: 2 }), /down/); assert.equal(m, 2);
});
test('R7 convert exactness and validation', () => { assert.equal(convert(1000, 9, 10), 900); assert.equal(convert(1, 1, 3), 0); assert.throws(() => convert(1, 1, 0), /INVALID_RATE/); });
test('R8 base helpers unchanged', () => assert.equal(formatCents(123450), '1,234.50'));
