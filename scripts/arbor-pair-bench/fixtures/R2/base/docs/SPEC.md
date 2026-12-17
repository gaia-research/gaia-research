# relayq — specification

A single-process, in-memory, leased job queue. All time is integer milliseconds read from an injected clock (`clock.now()`); nothing may read the wall clock or use timers. Implement `src/queue.mjs` exporting `createQueue`. The provided `src/errors.mjs` classes are the only error types to throw. Do not change `src/clock.mjs` or `src/errors.mjs`. Files you write under `src/` must not contain the text `Date.now`, `new Date`, `setTimeout`, `setInterval`, `performance.now` or `Math.random` anywhere (comments included), and `src/` must contain only files (no subdirectories).

## 1. Construction
`createQueue({ clock, maxAttempts = 3, leaseMs = 30000, backoffBaseMs = 1000, backoffCapMs = 60000 })`. Returns an object with `enqueue`, `claim`, `heartbeat`, `complete`, `fail`, `requeueDead`, `get`, `stats`, `events`, `runWorker`.

## 2. Jobs and states
A job is always in exactly one of five states, evaluated at the current time: `scheduled` (waiting, `runAt > now`), `ready` (waiting, `runAt <= now`), `running`, `done`, `dead`.
A job snapshot (returned by `enqueue`, `claim`, `heartbeat`, `complete`, `fail`, `requeueDead`, `get`) is a plain object (never the live record) with exactly:
`id, type, payload, priority, runAt, state, attempt, dedupeKey, token, leaseUntil, workerId, lastError, result`.
`attempt` is the number of times the job has been claimed (0 before the first claim). `token`, `leaseUntil` and `workerId` are non-null only while `running`, otherwise `null`. `lastError` is a string or `null`. `result` is the value given to `complete`, else `null`. `dedupeKey` is a string or `null`.

## 3. Lazy lease expiry
Leases are never swept by a timer. At the start of **every** public call (including `get`, `stats`, `events`) the queue first processes all expired leases. A running job is expired when `now >= leaseUntil` (at exactly `leaseUntil` it is expired). Expired jobs are processed in order of `leaseUntil` ascending, ties by creation order:
- if `attempt >= maxAttempts`: the job becomes `dead` with `lastError = 'lease expired'`; emit `lease_expired` then `dead`;
- otherwise: the job becomes waiting with `runAt = now` (so `ready`); emit `lease_expired`.
In both cases `token`, `leaseUntil` and `workerId` are cleared. Because expiry is lazy, a later `heartbeat`, `complete` or `fail` using the expired lease throws `LeaseLost` even if nobody else has claimed the job.

## 4. enqueue
`enqueue({ type, payload = null, priority = 0, runAt = now, id, dedupeKey })`.
- `type` must be a non-empty string; `priority` an integer; `runAt` an integer >= 0; `dedupeKey`, if given, a non-empty string; an explicit `id` must be a non-empty string not used by any existing job. Anything else throws `InvalidArgument`.
- Default id is `j` + N where N counts jobs actually created, starting at 1. An enqueue that is deduplicated creates nothing and does not consume N.
- If `dedupeKey` equals the key of any job that is not terminal (not `done`, not `dead`), return that job's snapshot; create nothing and emit nothing. Once that job is `done` or `dead`, the key is free again.
- Emits `enqueued`. Returns the snapshot.

## 5. claim
`claim(workerId, { types } = {})`; `workerId` is a non-empty string (else `InvalidArgument`); `types`, if given, must be an array (else `InvalidArgument`) and restricts the candidates to jobs whose `type` is in it.
Candidates are `ready` jobs. The chosen job is the one with the highest `priority`; ties by earliest `runAt`; ties by creation order. Returns `null` if there is no candidate.
Claiming sets state `running`, increments `attempt`, sets `workerId`, sets `leaseUntil = now + leaseMs`, and sets `token` to the next value of a queue-wide counter that starts at 1 and increases by 1 on every successful claim (tokens are never reused). Emits `claimed` after the state change above (so the event's `attempt` is the incremented value). Returns the snapshot.

## 6. heartbeat
`heartbeat(jobId, token)`: unknown job -> `JobNotFound`; if the job is not `running` or `token` does not match -> `LeaseLost`. Otherwise sets `leaseUntil = now + leaseMs` (measured from now, not added to the old expiry) and returns the snapshot. Emits nothing.

## 7. complete
`complete(jobId, token, result = null)`:
- unknown job -> `JobNotFound`;
- job `running` with matching token -> state `done`, store `result`, clear token/leaseUntil/workerId, emit `completed`, return snapshot;
- job already `done` and `token` equals the token that completed it -> return the snapshot unchanged (idempotent: no event, no change);
- job `dead` -> `JobNotRunning`;
- every other case (stale or wrong token, job not running, job done by a different token) -> `LeaseLost`.

## 8. fail
`fail(jobId, token, error, { retry = true } = {})`. Validity checks are identical to `complete` except that `fail` is never idempotent: `fail` on a `done` job always throws `LeaseLost` (even with the token that completed it), and after a retry is scheduled the old token is `LeaseLost`. A `dead` job throws `JobNotRunning`, as in `complete`.
`lastError = String(error?.message ?? error)`.
- If `retry` is `false` or `attempt >= maxAttempts`: state `dead`, clear token/leaseUntil/workerId, emit `dead`.
- Otherwise schedule a retry: `delay = max(min(backoffCapMs, backoffBaseMs * 2^(attempt-1)), hint)` where `hint` is `error.retryAfterMs` if that is a non-negative integer, else 0 (the hint is **not** capped by `backoffCapMs`). `runAt = now + delay`; state `scheduled` if `delay > 0`, else `ready`; clear token/leaseUntil/workerId; emit `retry_scheduled`.
Returns the snapshot.

## 9. requeueDead
`requeueDead(id)`: unknown -> `JobNotFound`; job not `dead` -> `InvalidArgument`. If the job has a `dedupeKey` held by another non-terminal job -> `DedupeConflict` and nothing changes. Otherwise `attempt = 0`, `lastError = null`, `runAt = now`, state `ready`; emit `requeued`; return the snapshot.

## 10. events and stats
`get(id)` returns the job's snapshot; an unknown id throws `JobNotFound`.
`events()` returns a new array of new `{ seq, t, jobId, type, attempt }` objects, oldest first; mutating the returned array or its elements never affects the queue. `seq` starts at 1 and increases by exactly 1 per event across the whole queue. `t` is `now` at emission and `attempt` the job's attempt at emission. `type` is exactly one of: `enqueued`, `claimed`, `completed`, `retry_scheduled`, `lease_expired`, `dead`, `requeued`. Every state change in sections 3-9 emits exactly the events stated there and nothing else.
`stats()` returns `{ scheduled, ready, running, done, dead }`: the number of jobs currently in each state.

## 11. runWorker
`async runWorker({ workerId, handler, concurrency = 1 })`. Repeatedly claims jobs (no type filter) while fewer than `concurrency` handler calls are in flight. For each claimed job it calls `await handler(snapshot)`: a returned value completes the job with that value as the result (`complete(id, token, value)`); a thrown or rejected error fails it (`fail(id, token, error)`). If completing or failing throws `LeaseLost` it is ignored. It resolves with `{ processed }` (the number of handler calls started) when no job is claimable and no handler is in flight. At no time may more than `concurrency` handlers be in flight. It never advances the clock.

## 12. Invariants (must hold after every operation, for any sequence of calls)
I1 every job is in exactly one state and `stats()` sums to the number of jobs. I2 `attempt` never decreases except through `requeueDead`. I3 a job completes at most once. I4 tokens strictly increase across claims; a job has at most one valid lease. I5 event `seq` is contiguous from 1. I6 a `done` job is never claimable; a `dead` job is claimable again only through `requeueDead`.

## 13. Worked example (maxAttempts 3, leaseMs 30000, backoffBaseMs 1000, backoffCapMs 8000)
t=0 enqueue A -> `j1` ready. claim('w1') -> j1 attempt 1 token 1 leaseUntil 30000. fail(j1, 1, Error('x')) -> scheduled runAt 1000 (events so far: enqueued, claimed, retry_scheduled). t=1000 claim -> attempt 2 token 2. fail -> delay min(8000, 2000)=2000, runAt 3000. t=3000 claim -> attempt 3 token 3. fail -> attempt 3 >= maxAttempts so dead, lastError 'x'.
