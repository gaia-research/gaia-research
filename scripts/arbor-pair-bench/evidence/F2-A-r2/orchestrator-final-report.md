Sol's round 2 reply left only nits, so I stopped after two rounds. The nine round-1 defects that mattered are fixed and `npm test` passes 19/19. The fixes are in the working tree, not committed (nothing pushed), so say if you want a commit.

**Fixed:**
- **Allocation (spec 1):** leftover cents went out in input order. `allocate(1,[1,2])` returned `[1,0]`. They now go to the largest remainders, ties to the lower index.
- **Immutability (spec 2):** the ledger kept the caller's posting objects and returned its own records. It now copies on write and `all()` returns copies, and the object `memo` is cloned too.
- **Idempotency (spec 3):** a reused key with a different payload silently returned the old id. It now throws `IDEMPOTENCY_CONFLICT`.
- **Balance (spec 4):** the cache ignored `asOf`, so historical and current queries returned each other's results. I removed it.
- **Listing (spec 5):** a backdated post between pages could repeat a transaction. The cursor now pins the set to what existed on the first page. I also replaced the spread into `Math.max` that Sol found would throw `RangeError` with about 150,000 transactions.
- **Statements (spec 6):** `tz` was ignored. The month is now computed with `Intl.DateTimeFormat`. Timestamps are also compared chronologically, in statements and in listing order.
- **Retry (spec 7):** a keyless retry generated a new key each attempt, so an attempt that committed and then reported a transient failure was posted again as a duplicate. One key is now generated before the loop. Non-transient errors are now thrown immediately instead of being retried.
- **FX (spec 8):** `convert(-3,1,2)` gave `-1`. It now rounds half away from zero using integer arithmetic, so large products don't lose precision.
- **Posting amounts:** non-integer amounts such as `0.5` and `-0.5` passed validation. They now throw `INVALID_AMOUNT`.

I added `test/spec.test.mjs` with 8 regression tests for these. The branch diff against base is now 174 insertions, up from 151.

**Declined as nits:**
- **Large-total allocation:** float precision only shows up above about 3e15 cents.
- **Key replay with unbalanced postings:** this throws `UNBALANCED` before the conflict check can run.
- **Sub-millisecond timestamps:** the ledger compares at millisecond resolution, so `.0001Z` and `.0009Z` count as the same instant.
- **Empty postings:** I kept the guard that rejects them, since a transaction with no postings is meaningless.
- **Years before 1000:** the statement month key drops leading zeroes for these.
- **Same-timestamp id order:** Sol wants string order, where `t10` sorts before `t2`. I kept insertion order, which is numeric. The spec says "(postedAt, id)" without saying string or numeric, and Sol's round 2 still lists this as open. You may want to rule on it.

I made no changes after Sol's last reply beyond the two small fixes above, so Sol has not seen those two edits and did not approve the final code. Sol's usage was about 208k input and 6.4k output tokens in round 1, and 225k input and 5.3k output in round 2.
