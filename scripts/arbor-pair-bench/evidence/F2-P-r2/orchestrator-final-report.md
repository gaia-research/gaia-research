I reviewed the branch against the spec, fixed eight defects, and `npm test` passes (19 tests, 11 of them new). The changes are in the working tree and not committed, and nothing was pushed.

**What I found and fixed**
1. **Allocation (`src/money.mjs`):** leftover cents went to the first parts instead of the largest fractional remainders. It also used float division, and `NaN` weights slipped past the check. It now uses exact integer remainders, breaks ties by lower index, and rejects `NaN` weights.
2. **Immutability (`src/ledger.mjs`):** the ledger stored the caller's `postings` array and returned its internal records from `all()`, so later edits could change ledger state. It now stores a copy and `all()` returns copies.
3. **Idempotency (`src/ledger.mjs`):** reusing a key with a different payload silently returned the old id. It now throws `IDEMPOTENCY_CONFLICT`. The payload hash is also independent of object key order.
4. **Balance (`src/ledger.mjs`):** the cache ignored `asOf`, so an `asOf` query could return a stale or wrong total. The same cache could also go stale after a post. I removed it and compare timestamps with `Date.parse`.
5. **Listing (`src/query.mjs`):** the cursor was a position offset, so a transaction posted between pages could cause skips or repeats. The cursor is now the `(postedAt, id)` of the last item returned. Ordering uses numeric time rather than string comparison.
6. **Statements (`src/statements.mjs`):** `tz` was ignored and the month was just the first seven characters of the UTC string. It now computes the local month with `Intl.DateTimeFormat`, and entries are ordered by `(postedAt, id)`.
7. **Retry (`src/retry.mjs`):** it generated a new random key on every attempt, so a committed-but-failed attempt produced a duplicate. It also retried errors that weren't transient. It now creates one key up front and rethrows non-transient errors at once.
8. **FX (`src/fx.mjs`):** `Math.round` rounds half toward +∞, so `-5 × 1/2` gave -2, and float multiplication loses precision. It now uses BigInt and rounds half away from zero.

I added regression tests for each of these in `test/ledger.test.mjs`.

**Left alone:** the spec doesn't say whether posting amounts must be integers, so I added no validation for that. Fractional amounts that sum to zero are still accepted.
