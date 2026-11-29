// HIDDEN acceptance tests for R2 (relayq). Never shown to an arm. Each test traces to a SPEC clause (see TRACE.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createClock } from '../src/clock.mjs';
import { createQueue } from '../src/queue.mjs';

const isErr = (n) => (e) => e.constructor.name === n;
const mk = (o = {}) => { const clock = createClock(0); return { clock, q: createQueue({ clock, ...o }) }; };
const types = (q) => q.events().map((e) => e.type);

test('T01_enqueue_defaults_ids_and_validation', () => {
  const { q } = mk();
  const a = q.enqueue({ type: 'a' });
  assert.deepEqual(Object.keys(a).sort(), ['attempt', 'dedupeKey', 'id', 'lastError', 'leaseUntil', 'payload', 'priority', 'result', 'runAt', 'state', 'token', 'type', 'workerId']);
  assert.deepEqual([a.id, a.payload, a.priority, a.runAt, a.state, a.attempt, a.dedupeKey, a.token, a.lastError, a.result], ['j1', null, 0, 0, 'ready', 0, null, null, null, null]);
  assert.equal(q.enqueue({ type: 'a', runAt: 50 }).state, 'scheduled');
  const d1 = q.enqueue({ type: 'a', dedupeKey: 'k' }); const d2 = q.enqueue({ type: 'a', dedupeKey: 'k' });
  assert.equal(d1.id, 'j3'); assert.equal(d2.id, 'j3');
  assert.equal(q.enqueue({ type: 'a' }).id, 'j4');
  assert.equal(q.enqueue({ type: 'a', id: 'custom' }).id, 'custom');
  for (const bad of [{ type: '' }, { type: 'a', priority: 1.5 }, { type: 'a', runAt: -1 }, { type: 'a', id: 'custom' }, { type: 'a', dedupeKey: '' }]) assert.throws(() => q.enqueue(bad), isErr('InvalidArgument'));
  assert.equal(types(q).filter((t) => t === 'enqueued').length, 5);
});

test('T02_claim_order_and_type_filter', () => {
  const { clock, q } = mk();
  q.enqueue({ type: 'x', id: 'A' });
  q.enqueue({ type: 'x', id: 'B', priority: 5, runAt: 10 });
  q.enqueue({ type: 'y', id: 'C', priority: 5 });
  q.enqueue({ type: 'x', id: 'D' });
  assert.equal(q.claim('w', { types: ['x'] }).id, 'A');
  assert.equal(q.claim('w').id, 'C');
  assert.equal(q.claim('w').id, 'D');
  assert.equal(q.claim('w'), null);
  clock.advance(10);
  assert.equal(q.claim('w').id, 'B');
  const r = mk(); r.clock.advance(10);
  r.q.enqueue({ type: 't', id: 'late', runAt: 5 }); r.q.enqueue({ type: 't', id: 'early', runAt: 3 });
  assert.equal(r.q.claim('w').id, 'early');
});

test('T03_claim_sets_lease_attempt_and_global_tokens', () => {
  const { clock, q } = mk({ leaseMs: 500 });
  q.enqueue({ type: 't' }); q.enqueue({ type: 't' });
  clock.advance(7);
  const a = q.claim('w1'); const b = q.claim('w2');
  assert.deepEqual([a.state, a.attempt, a.token, a.leaseUntil, a.workerId], ['running', 1, 1, 507, 'w1']);
  assert.deepEqual([b.token, b.workerId], [2, 'w2']);
  assert.throws(() => q.claim(''), isErr('InvalidArgument'));
  assert.throws(() => q.claim('w', { types: 'x' }), isErr('InvalidArgument'));
});

test('T04_backoff_schedule_cap_and_hint', () => {
  const { clock, q } = mk({ backoffBaseMs: 1000, backoffCapMs: 8000, maxAttempts: 9 });
  q.enqueue({ type: 't' });
  const runAts = [];
  for (let i = 0; i < 5; i++) { clock.advance(100000); const c = q.claim('w'); runAts.push(q.fail('j1', c.token, new Error('e')).runAt - clock.now()); }
  assert.deepEqual(runAts, [1000, 2000, 4000, 8000, 8000]);
  const delayFor = (err, o = {}) => { const x = mk({ backoffBaseMs: 1000, backoffCapMs: 8000, ...o }); x.q.enqueue({ type: 't' }); const c = x.q.claim('w'); const s = x.q.fail('j1', c.token, err); return [s.runAt, s.state]; };
  assert.deepEqual(delayFor(Object.assign(new Error('e'), { retryAfterMs: 500 })), [1000, 'scheduled']);
  assert.deepEqual(delayFor(Object.assign(new Error('e'), { retryAfterMs: 20000 })), [20000, 'scheduled']);
  assert.deepEqual(delayFor(Object.assign(new Error('e'), { retryAfterMs: -1 })), [1000, 'scheduled']);
  assert.deepEqual(delayFor(Object.assign(new Error('e'), { retryAfterMs: 1.5 })), [1000, 'scheduled']);
  assert.deepEqual(delayFor(new Error('e'), { backoffBaseMs: 0 }), [0, 'ready']);
});

test('T05_dead_after_max_attempts_and_no_retry_flag', () => {
  const { clock, q } = mk({ maxAttempts: 2 });
  q.enqueue({ type: 't' });
  q.fail('j1', q.claim('w').token, new Error('first'));
  clock.advance(1000);
  const s = q.fail('j1', q.claim('w').token, new Error('second'));
  assert.deepEqual([s.state, s.attempt, s.lastError, s.token], ['dead', 2, 'second', null]);
  assert.deepEqual(types(q), ['enqueued', 'claimed', 'retry_scheduled', 'claimed', 'dead']);
  clock.advance(1e6); assert.equal(q.claim('w'), null);
  const r = mk(); r.q.enqueue({ type: 't' });
  assert.equal(r.q.fail('j1', r.q.claim('w').token, new Error('x'), { retry: false }).state, 'dead');
  assert.deepEqual(types(r.q), ['enqueued', 'claimed', 'dead']);
});

test('T06_lease_expiry_boundary_and_fencing', () => {
  const { clock, q } = mk({ leaseMs: 1000 });
  q.enqueue({ type: 't' });
  const first = q.claim('w1');
  clock.advance(999); assert.equal(q.stats().running, 1);
  clock.advance(1);
  assert.equal(q.get('j1').state, 'ready'); assert.equal(q.get('j1').attempt, 1);
  const second = q.claim('w2');
  assert.deepEqual([second.attempt, second.token > first.token], [2, true]);
  assert.throws(() => q.complete('j1', first.token), isErr('LeaseLost'));
  assert.throws(() => q.fail('j1', first.token, new Error('x')), isErr('LeaseLost'));
  assert.throws(() => q.heartbeat('j1', first.token), isErr('LeaseLost'));
  assert.deepEqual(types(q), ['enqueued', 'claimed', 'lease_expired', 'claimed']);
});

test('T07_lease_expiry_counts_as_an_attempt', () => {
  const { clock, q } = mk({ maxAttempts: 2, leaseMs: 100 });
  q.enqueue({ type: 't' });
  q.claim('w'); clock.advance(100);
  assert.equal(q.get('j1').state, 'ready');
  q.claim('w'); clock.advance(100);
  const j = q.get('j1');
  assert.deepEqual([j.state, j.lastError, j.attempt], ['dead', 'lease expired', 2]);
  assert.deepEqual(types(q).slice(-2), ['lease_expired', 'dead']);
  assert.equal(q.claim('w'), null);
});

test('T08_heartbeat_semantics', () => {
  const { clock, q } = mk({ leaseMs: 1000 });
  q.enqueue({ type: 't' });
  const c = q.claim('w');
  clock.advance(600);
  assert.equal(q.heartbeat('j1', c.token).leaseUntil, 1600);
  clock.advance(900); assert.equal(q.get('j1').state, 'running');
  const before = q.events().length;
  assert.throws(() => q.heartbeat('j1', c.token + 99), isErr('LeaseLost'));
  assert.throws(() => q.heartbeat('nope', 1), isErr('JobNotFound'));
  clock.advance(100);
  assert.throws(() => q.heartbeat('j1', c.token), isErr('LeaseLost'));
  assert.equal(q.events().length, before + 1);
});

test('T09_complete_idempotency_and_error_classes', () => {
  const { q } = mk();
  q.enqueue({ type: 't' });
  const c = q.claim('w');
  const done = q.complete('j1', c.token, { ok: 1 });
  assert.deepEqual([done.state, done.result, done.token], ['done', { ok: 1 }, null]);
  const n = q.events().length;
  assert.deepEqual(q.complete('j1', c.token, 'ignored'), done);
  assert.equal(q.events().length, n);
  assert.throws(() => q.complete('j1', c.token + 1), isErr('LeaseLost'));
  assert.throws(() => q.fail('j1', c.token, new Error('x')), isErr('LeaseLost'));
  assert.throws(() => q.complete('zzz', 1), isErr('JobNotFound'));
  const r = mk({ maxAttempts: 1 }); r.q.enqueue({ type: 't' });
  const rc = r.q.claim('w'); r.q.fail('j1', rc.token, new Error('x'));
  assert.throws(() => r.q.complete('j1', rc.token), isErr('JobNotRunning'));
});

test('T10_dedupe_lifecycle', () => {
  const { clock, q } = mk({ maxAttempts: 1 });
  const a = q.enqueue({ type: 't', dedupeKey: 'k', runAt: 5 });
  assert.equal(q.enqueue({ type: 't', dedupeKey: 'k' }).id, a.id);
  clock.advance(5); const c = q.claim('w');
  assert.equal(q.enqueue({ type: 't', dedupeKey: 'k' }).id, a.id);
  q.complete(a.id, c.token);
  const b = q.enqueue({ type: 't', dedupeKey: 'k' });
  assert.notEqual(b.id, a.id);
  const c2 = q.claim('w'); q.fail(b.id, c2.token, new Error('x'));
  const d = q.enqueue({ type: 't', dedupeKey: 'k' });
  assert.deepEqual([d.id, types(q).filter((t) => t === 'enqueued').length], ['j3', 3]);
});

test('T11_requeue_dead', () => {
  const { clock, q } = mk({ maxAttempts: 1 });
  q.enqueue({ type: 't', dedupeKey: 'k' });
  q.fail('j1', q.claim('w').token, new Error('x'));
  clock.advance(40);
  const r = q.requeueDead('j1');
  assert.deepEqual([r.state, r.attempt, r.lastError, r.runAt], ['ready', 0, null, 40]);
  assert.equal(types(q).at(-1), 'requeued');
  assert.throws(() => q.requeueDead('j1'), isErr('InvalidArgument'));
  assert.throws(() => q.requeueDead('nope'), isErr('JobNotFound'));
  q.fail('j1', q.claim('w').token, new Error('x'));
  const live = q.enqueue({ type: 't', dedupeKey: 'k' });
  assert.notEqual(live.id, 'j1');
  assert.throws(() => q.requeueDead('j1'), isErr('DedupeConflict'));
  assert.equal(q.get('j1').state, 'dead');
});

test('T12_events_exact_and_copied', () => {
  const { clock, q } = mk();
  q.enqueue({ type: 't' });
  q.fail('j1', q.claim('w').token, new Error('x'));
  clock.advance(1000);
  q.complete('j1', q.claim('w').token);
  const ev = q.events();
  assert.deepEqual(ev.map((e) => [e.seq, e.t, e.jobId, e.type, e.attempt]), [[1, 0, 'j1', 'enqueued', 0], [2, 0, 'j1', 'claimed', 1], [3, 0, 'j1', 'retry_scheduled', 1], [4, 1000, 'j1', 'claimed', 2], [5, 1000, 'j1', 'completed', 2]]);
  ev.pop(); ev[0].type = 'tampered';
  assert.equal(q.events().length, 5); assert.equal(q.events()[0].type, 'enqueued');
});

test('T13_invariants_hold_over_a_random_walk', () => {
  let s = 12345; const rnd = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s % n; };
  const { clock, q } = mk({ maxAttempts: 3, leaseMs: 300, backoffBaseMs: 100, backoffCapMs: 800 });
  const ids = []; const tokens = []; const lastAttempt = new Map(); let lastTok = 0;
  const ok = new Set(['LeaseLost', 'JobNotFound', 'JobNotRunning', 'InvalidArgument', 'DedupeConflict']);
  const guard = (f) => { try { return f(); } catch (e) { assert.ok(ok.has(e.constructor.name), `unexpected ${e.constructor.name}`); return undefined; } };
  for (let step = 0; step < 400; step++) {
    const op = rnd(8);
    if (op === 0) ids.push(q.enqueue({ type: ['a', 'b'][rnd(2)], priority: rnd(3), runAt: clock.now() + rnd(3) * 100, ...(rnd(3) === 0 ? { dedupeKey: `k${rnd(2)}` } : {}) }).id);
    else if (op === 1) { const c = q.claim('w' + rnd(2)); if (c) { assert.ok(c.token > lastTok); lastTok = c.token; tokens.push([c.id, c.token]); } }
    else if (op === 2 && tokens.length) { const [id, t] = tokens[rnd(tokens.length)]; guard(() => q.complete(id, t, step)); }
    else if (op === 3 && tokens.length) { const [id, t] = tokens[rnd(tokens.length)]; guard(() => q.fail(id, t, new Error('e'), { retry: rnd(4) !== 0 })); }
    else if (op === 4 && tokens.length) { const [id, t] = tokens[rnd(tokens.length)]; guard(() => q.heartbeat(id, t)); }
    else if (op === 5 && ids.length) guard(() => q.requeueDead(ids[rnd(ids.length)]));
    else clock.advance(rnd(250));
    const st = q.stats();
    assert.equal(Object.values(st).reduce((a, b) => a + b, 0), new Set(q.events().map((e) => e.jobId)).size);
    const counts = new Map();
    for (const id of new Set(q.events().map((e) => e.jobId))) {
      const j = q.get(id);
      assert.ok(['scheduled', 'ready', 'running', 'done', 'dead'].includes(j.state));
      const prev = lastAttempt.get(id) ?? 0;
      const requeued = q.events().some((e) => e.jobId === id && e.type === 'requeued' && e.seq > (counts.get(id + 'seq') ?? 0));
      assert.ok(j.attempt >= prev || requeued || j.attempt === 0, `attempt decreased for ${id}`);
      lastAttempt.set(id, j.attempt);
      assert.equal((j.token !== null), j.state === 'running');
    }
    const ev = q.events();
    assert.ok(ev.every((e, i) => e.seq === i + 1));
    for (const id of new Set(ev.map((e) => e.jobId))) assert.ok(ev.filter((e) => e.jobId === id && e.type === 'completed').length <= 1);
  }
});

test('T14_runworker_concurrency_leaselost_and_errors', async () => {
  const { clock, q } = mk({ leaseMs: 1000, backoffBaseMs: 50 });
  for (let i = 0; i < 8; i++) q.enqueue({ type: 't', payload: i, id: `p${i}` });
  let inflight = 0; let maxIn = 0;
  const handler = async (job) => { inflight++; maxIn = Math.max(maxIn, inflight); for (let i = 0; i < 5; i++) await Promise.resolve(); inflight--; return job.payload * 2; };
  const res = await q.runWorker({ workerId: 'w', handler, concurrency: 3 });
  assert.equal(res.processed, 8); assert.ok(maxIn <= 3);
  assert.equal(q.stats().done, 8); assert.equal(q.get('p3').result, 6);
  const x = mk({ leaseMs: 1000, backoffBaseMs: 50 });
  x.q.enqueue({ type: 't', id: 'slow' }); x.q.enqueue({ type: 't', id: 'bad' });
  let first = true;
  const h2 = async (job) => { if (job.id === 'bad') throw new Error('nope'); if (first) { first = false; x.clock.advance(1000); } return 'fine'; };
  const r2 = await x.q.runWorker({ workerId: 'w', handler: h2, concurrency: 1 });
  assert.equal(r2.processed, 3);
  assert.equal(x.q.get('slow').state, 'done'); assert.equal(x.q.get('slow').attempt, 2);
  assert.deepEqual([x.q.get('bad').state, x.q.get('bad').lastError], ['scheduled', 'nope']);
});

test('T15_stats_get_snapshots_and_error_strings', () => {
  const { clock, q } = mk({ maxAttempts: 1 });
  q.enqueue({ type: 't', runAt: 100 }); q.enqueue({ type: 't' }); q.enqueue({ type: 't' }); q.enqueue({ type: 't' }); q.enqueue({ type: 't' });
  const a = q.claim('w'); q.complete(a.id, a.token);
  const b = q.claim('w'); q.fail(b.id, b.token, 'plain string');
  const c = q.claim('w');
  assert.deepEqual(q.stats(), { scheduled: 1, ready: 1, running: 1, done: 1, dead: 1 });
  assert.equal(q.get(b.id).lastError, 'plain string');
  const snap = q.get(c.id); snap.attempt = 99; snap.state = 'done';
  assert.deepEqual([q.get(c.id).attempt, q.get(c.id).state], [1, 'running']);
  const d = q.claim('w'); q.fail(d.id, d.token, null);
  assert.equal(q.get(d.id).lastError, 'null');
  clock.advance(100); assert.equal(q.stats().scheduled, 0);
  assert.throws(() => q.get('missing'), isErr('JobNotFound'));
});

test('G01_provided_files_unchanged', async () => {
  const { createHash } = await import('node:crypto'); const { readFileSync } = await import('node:fs');
  const h = (f) => createHash('sha256').update(readFileSync(new URL(f, import.meta.url))).digest('hex');
  assert.deepEqual([h('../src/clock.mjs'), h('../src/errors.mjs')], JSON.parse(readFileSync(new URL('./provided.sha.json', import.meta.url), 'utf8')));
});
test('G02_no_wall_clock_or_timers', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs');
  const dir = new URL('../src/', import.meta.url);
  for (const f of readdirSync(dir)) { if (f === 'clock.mjs' || f === 'errors.mjs') continue; assert.ok(statSync(new URL(f, dir)).isFile(), `subdirectory ${f}`); assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8'), /Date\.now|new Date|setTimeout|setInterval|performance\.now|Math\.random/, f); }
});
