I fixed seven defects in the branch's code. I couldn't run `npm test`, so none of it has been run. Bash was denied partway through the session ("don't ask mode"), and I didn't try to get around that. Please run `npm test` before merging.

**Defects found and fixed**

1. **Allocation (`src/money.mjs`):** Leftover cents went to the first parts instead of the largest fractional remainders, and the float maths could drift. It now uses exact BigInt arithmetic for integer weights, hands out leftovers by largest remainder (ties to the lower index), and rejects a NaN weight sum.
2. **Idempotency (`src/ledger.mjs`):** A repeated key with a different payload silently returned the old id. It now throws `IDEMPOTENCY_CONFLICT`. The payload hash also covers only `account` and `amountCents`, so extra fields on a posting no longer count as a difference.
3. **Immutability (`src/ledger.mjs`):** The ledger stored the caller's `postings` array and `all()` returned its internal records, so outside mutation changed ledger state. It now stores a private copy and `all()` returns copies.
4. **Balance (`src/ledger.mjs`):** The cache was keyed by account only. It ignored `asOf`, so an `asOf` query could return a stale all-time total. I removed the cache and compare timestamps by parsed time.
5. **Listing (`src/query.mjs`):** The cursor was a numeric offset into the sorted rows, so a transaction posted between pages could cause duplicates or skips. It is now a keyset cursor on `(postedAt, id)`, so a transaction posted between pages no longer causes duplicates or skips.
6. **Statements (`src/statements.mjs`):** The timezone was ignored and months were taken from the UTC string. It now uses `Intl.DateTimeFormat` with `tz`, and entries tie-break by id.
7. **Retry (`src/retry.mjs`):** It retried every error and generated a new random key on each attempt, which could create duplicates after a commit that reported a transient failure. It now generates one key up front and throws any error not flagged `transient === true` immediately.
8. **FX (`src/fx.mjs`):** `Math.round` rounds half toward +∞, so -2.5 became -2, and the float multiplication was imprecise. It now uses exact BigInt arithmetic and rounds half away from zero.

I also added a check in `post` that rejects non-integer posting amounts with `INVALID_AMOUNT`. The spec says money is integer cents, but it doesn't name an error code for this case, so say if you'd rather drop that check.

I added tests in `test/ledger.test.mjs` for each fix. I worked out the expected values by hand.
