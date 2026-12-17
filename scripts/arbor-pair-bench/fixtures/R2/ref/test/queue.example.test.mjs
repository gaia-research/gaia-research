import test from 'node:test';
import assert from 'node:assert/strict';
import { createClock } from '../src/clock.mjs';
import { createQueue } from '../src/queue.mjs';

test('example 1: enqueue, claim, complete', () => {
  const clock = createClock(0);
  const q = createQueue({ clock });
  const j = q.enqueue({ type: 'email', payload: { to: 'a' } });
  assert.equal(j.id, 'j1');
  assert.equal(j.state, 'ready');
  const c = q.claim('w1');
  assert.equal(c.id, 'j1');
  assert.equal(c.attempt, 1);
  assert.equal(c.state, 'running');
  assert.equal(q.complete('j1', c.token, 'ok').state, 'done');
});

test('example 2: a failed job is retried after the backoff delay', () => {
  const clock = createClock(0);
  const q = createQueue({ clock, backoffBaseMs: 1000 });
  q.enqueue({ type: 't' });
  const c = q.claim('w1');
  const f = q.fail('j1', c.token, new Error('boom'));
  assert.equal(f.state, 'scheduled');
  assert.equal(f.runAt, 1000);
  assert.equal(q.claim('w1'), null);
  clock.advance(1000);
  assert.equal(q.claim('w1').attempt, 2);
});

test('example 3: dedupe returns the live job', () => {
  const q = createQueue({ clock: createClock(0) });
  const a = q.enqueue({ type: 't', dedupeKey: 'k' });
  const b = q.enqueue({ type: 't', dedupeKey: 'k' });
  assert.equal(a.id, b.id);
  assert.equal(q.stats().ready, 1);
});
