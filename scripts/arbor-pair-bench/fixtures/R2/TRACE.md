# R2 test-to-clause traceability and mechanism classes (K2/K4)

| Test | SPEC clause(s) | Mechanism class |
|---|---|---|
| T01 | §2 snapshot shape, §4 enqueue (ids, dedupe not consuming N, validation) | construction/shape |
| T02 | §5 claim ordering (priority, runAt, creation order), type filter, scheduled not claimable | scheduling order |
| T03 | §5 lease, attempt, global token counter, InvalidArgument | construction/shape |
| T04 | §8 backoff formula, cap, uncapped hint, ignored hints, delay 0 -> ready | backoff arithmetic |
| T05 | §8 dead at attempt >= maxAttempts, retry:false, §10 events | attempt accounting |
| T06 | §3 expiry boundary now >= leaseUntil, lazy expiry, fencing (§§6-8), events | lease/fencing |
| T07 | §3 expiry counts toward maxAttempts, lastError 'lease expired', event order | attempt accounting |
| T08 | §6 heartbeat measured from now, lazy expiry, no events | lease/fencing |
| T09 | §7 complete idempotency, error classes (LeaseLost / JobNotFound / JobNotRunning), §8 non-idempotent fail | lease/fencing |
| T10 | §4 dedupe across the job lifecycle, N not consumed | dedupe |
| T11 | §9 requeueDead reset, errors, DedupeConflict | dedupe |
| T12 | §10 event shape, seq, t, attempt, copy semantics | observability |
| T13 | §12 invariants I1-I6 over a seeded random operation walk | invariants |
| T14 | §11 runWorker concurrency bound, LeaseLost ignored, failure -> retry, processed count | async worker |
| T15 | §10 stats, §2 snapshot isolation, §8 error-to-string | observability |

Class counts (n=15, cap 25% = 3.75 -> max 3): construction/shape 2, scheduling order 1, backoff arithmetic 1, attempt accounting 2, lease/fencing 3, dedupe 2, observability 2, invariants 1, async worker 1. Largest class: lease/fencing = 3 (20%). Async class = 1 (6.7%).
Determinism (K4): the reference passes all 15 on 20 of 20 consecutive reruns.
Guards: G01 provided files unchanged (hash); G02 no wall clock or timers in author-written files.
