The branch `office/e96da693/integration` is ready for you to review. It's local only, with no push, no PR and no merge. Office's own integration check ran `npm test` on the composed result and passed. I couldn't rerun it myself because the shell refused my scratch-copy commands, so I haven't confirmed it independently. All three tasks were accepted and each lane passed independent review (codex/luna@high).

## Defects found and fixed
The fixes are in `src/`, each with new regression tests in `test/`.

| Spec | Defect | Fix |
|---|---|---|
| 1 Allocation | Leftover cents went to the first parts instead of the largest remainders. Remainders used floating-point math. | Exact integer (BigInt) quotients and remainders. Ties go to the lower index. |
| 8 FX | `Math.round` rounds negative halves toward zero, so -5 × 1/2 gave -2. | Exact BigInt arithmetic, half away from zero. |
| 2 Posting | The ledger stored the caller's postings by reference, and `all()` exposed its internal records. | Posting snapshots the transaction, and `all()` returns copies. |
| 3 Idempotency | The same key with a different payload silently returned the old id. The stored hash was never compared. The hash also depended on key order inside postings. | The hash is compared and mismatches throw `IDEMPOTENCY_CONFLICT`. The hash is built from key-sorted JSON. |
| 4 Balance | The cache was keyed by account only, so it ignored `asOf` and could go stale. | Cache removed. |
| 5 Listing | The cursor was an offset, so postings between pages skipped or repeated items. `postedAt` was compared as text. | The cursor is now the `(postedAt, id)` position of the last item. Ordering is chronological, with the numeric id as tie-break. |
| 6 Statements | `tz` was ignored, so months were always UTC. | Months are computed with `Intl.DateTimeFormat` in the IANA zone. |
| 7 Retry | Every error was retried. A new random key was made on each attempt, so a committed-but-transient-failed attempt could duplicate. | Only `err.transient === true` is retried. The key is generated once per call. |

## For you to judge
- **Beyond-spec additions.** The executors added error codes and checks the spec doesn't mention:
  - `INVALID_CURSOR`, `INVALID_LIMIT` (limit below 1) and `INVALID_MONTH`.
  - Support for non-integer weights in `allocate`.
  - `postWithRetry` treats `attempts` below 1 as 1.

  The reviewers approved them. They go past "smallest changes", so you may want to trim them.
- **Dismissed finding L-T3:F1** (low, non-blocking). A hand-crafted cursor with a non-UTC timestamp could skip an item. Cursors are opaque and only `listTransactions` mints them. I dismissed it as outside the spec.
- **T3 permission dialog.** T3's executor stopped on a permission dialog for a script that wrote to a `$BASE` path. I dismissed it and told the executor to stay in its worktree.

## Run state
Run `e96da693` is open at end state `ask`. Office's own `next:` suggests pushing and opening a PR, which I skipped because you said not to. I haven't closed the run. Closing with `--handoff` needs a PR URL, so tell me if you want it closed another way.
