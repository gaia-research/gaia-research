I made the fixes, but I could not run `npm test`. Bash was denied in this session, so the suite is unverified. The changes are uncommitted in the working tree.

**Defects found and fixed**

1. **Idempotency conflict not detected** (`src/ledger.mjs`, SPEC 3). Reposting an existing `key` with a different payload silently returned the old id. It now throws `IDEMPOTENCY_CONFLICT` when the payload hash differs.
2. **Ledger state could be mutated from outside** (`src/ledger.mjs`, SPEC 2). The ledger stored the caller's `postings` array by reference and returned its internal records from `all()`. It now copies postings on write and copies records on read.
3. **Balance cache ignored `asOf`** (`src/ledger.mjs`, SPEC 4). A cached total for an account was returned even when a later call asked for a different `asOf`. I removed the cache. Balances are computed from current contents on each call.
4. **Listing cursor was offset-based** (`src/query.mjs`, SPEC 5). A transaction posted between pages could shift later pages, causing skips or duplicates. The cursor now encodes the `(postedAt, id)` of the last item returned, and the next page returns only items after it.
5. **Retry could duplicate transactions and retried non-transient errors** (`src/retry.mjs`, SPEC 7). Each attempt generated a new random key, so a retry after a committed-but-reported-transient attempt would double-post. The key is now fixed across attempts. Only errors with `transient === true` are retried; all others throw immediately.
6. **Statements ignored the timezone** (`src/statements.mjs`, SPEC 6). The month was taken from the UTC string prefix. It is now computed with `Intl.DateTimeFormat` in the requested `tz`.
7. **Leftover allocation was not largest-remainder** (`src/money.mjs`, SPEC 1). Leftover cents went to the first indices regardless of remainder. They now go to the largest integer remainders, with ties to the lower index.
8. **FX rounding was wrong for negatives and used floats** (`src/fx.mjs`, SPEC 8). `Math.round` rounds half toward +∞, so `-2.5` gave `-2`. Rounding is now exact BigInt arithmetic, half away from zero, and avoids `-0`.

**Checked by reading, not run**

I traced the existing tests against the new code: allocate `(100, [1,1,1])` gives `[34,33,33]`, the idempotent replay returns the same id, the listing page and cursor are non-null, the statement opening and closing are 100 and 150, the retry succeeds, and `convert(1000, 9, 10)` gives 900. Expected results only. None of this is a passing run.

**Residual risks I did not fix**

- Timestamp ordering still compares ISO strings lexically. This is correct for `YYYY-MM-DDTHH:MM:SSZ` but wrong for mixed fractional seconds. The spec does not forbid fractions, so I left it.
- I did not add regression tests for the eight fixes, since I could not run them. They should be added before merge.

**Next step:** run `npm test` locally and then commit. I did not commit, push, or open a PR.
