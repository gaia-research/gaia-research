I fixed nine defects across six modules, but I could not run `npm test`. Bash was denied in this session, so I checked the changes by reading them against the spec and the existing tests. The changes are uncommitted in the working tree.

**What I found and fixed**

1. **Allocation (`src/money.mjs`, SPEC 1):** leftover cents went to the first indices, not to the largest fractional remainders. They now go by remainder, with ties to the lower index.
2. **Idempotency (`src/ledger.mjs`, SPEC 3):** a reused key returned the old id without checking the payload. A different payload now throws `IDEMPOTENCY_CONFLICT`. The digest that was computed but never used is now the comparison.
3. **Immutability (`src/ledger.mjs`, SPEC 2):** the ledger stored the caller's `postings` by reference, and `all()` returned its internal array. The ledger now stores a deep clone, deep-frozen, and `all()` returns a copy of the array.
4. **Balance cache (`src/ledger.mjs`, SPEC 4):** the cache ignored `asOf`, so a balance with `asOf` could return a full balance, or the reverse. I removed the cache, so every call is computed from current contents.
5. **Listing cursor (`src/query.mjs`, SPEC 5):** the offset cursor broke when a transaction was posted between pages, because existing items shifted across the boundary and were skipped. The cursor now carries a snapshot (the highest id at the first page) and resumes after the last item's `(postedAt, id)`. It also sorts by parsed time rather than raw strings.
6. **Statements timezone (`src/statements.mjs`, SPEC 6):** the month came from `iso.slice(0, 7)`, which is the UTC month, so `tz` was ignored. It now uses `Intl.DateTimeFormat` in `tz`.
7. **Retry transient check (`src/retry.mjs`, SPEC 7):** every error was retried. Only errors with `err.transient === true` are retried now; others throw at once.
8. **Retry duplicates (`src/retry.mjs`, SPEC 7):** a fresh UUID was generated per attempt, so a retry after a committed-but-reported-transient attempt would duplicate. The key is now chosen once before the loop.
9. **FX rounding (`src/fx.mjs`, SPEC 8):** `Math.round` rounds half toward +∞, so negatives were wrong (e.g. -5/2 gave -2). It now uses exact BigInt arithmetic with half away from zero.

I also made `post` tolerate a null posting (`p?.account`), so it throws `INVALID_ACCOUNT` rather than a TypeError.

**Checks I made by hand**

The existing tests should still pass: `allocate(100,[1,1,1])` gives `[34,33,33]`, the statement test gives opening 100 and closing 150, and `convert(1000,9,10)` gives 900. I did not add regression tests for the fixes, since I couldn't run them.

**Next steps for you**

- Run `npm test` locally. That is the check I could not do.
- Decide whether to commit. I left the changes uncommitted.
