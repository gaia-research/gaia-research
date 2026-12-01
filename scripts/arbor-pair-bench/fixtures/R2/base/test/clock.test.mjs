import test from 'node:test';
import assert from 'node:assert/strict';
import { createClock } from '../src/clock.mjs';
test('clock advances', () => { const c = createClock(5); c.advance(10); assert.equal(c.now(), 15); });
