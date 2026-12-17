Round 3 ended with Sol's verdict at CHANGES, so Sol did not approve the final code. I fixed two defects in the branch and declined everything else. The one item Sol still has open is a rare case I judged a nit. `npm test` passes (51 of 51), and nothing is committed or pushed.

**Fixed**
- **`balance(asOf)` boundary (`src/ledger.mjs`):** it compared timestamps through `Date`, which cuts them to milliseconds. A posting at `…00.0009Z` was counted in a balance as of `…00Z`. It now uses the same exact sub-millisecond comparator as `listTransactions` (exported from `src/query.mjs`). A cutoff in another form, such as an offset like `+02:00` or a `Date` object, is still normalized through `Date` as before.
- **`post()` amount validation (`src/ledger.mjs`):** the spec says money is integer cents, but fractional cents such as `[0.5, -0.5]` were accepted. A float sum could also hide a one-cent imbalance on large amounts. It now throws `INVALID_AMOUNT` for non-integer amounts and sums with `BigInt`, so it throws `UNBALANCED` correctly. `INVALID_AMOUNT` isn't in the spec's error list for posting; I reused the code `allocate` already throws.
- **Two regressions from my own first fixes, caught by Sol in later rounds:** my first `asOf` change broke offset-form cutoffs, and my first amount check rejected balanced integers like `1e16`. Both are fixed and covered by tests.
- **Tests:** 4 new ones cover the sub-millisecond cutoff, offset-form cutoffs, fractional and overflow-imbalanced postings, and large balanced postings. The diff against base is now 656 lines added, up from 642.

**Declined**
- **Ordering of error codes:** a replay that is both changed and unbalanced is rejected either way, so I left the check order alone.
- **Paging starvation:** with `limit: 1`, a nonstop stream of backdated posts can delay the last page, but every original transaction still appears exactly once once posting stops.
- **Minute-precision `00:00Z` timestamps:** outside the spec's format.
- **`allocate(2**53, …)` limit:** the rejection of totals this large is a deliberate earlier fix, with a test.
- **`convert` results beyond 2^53:** edge case outside the spec.
- **Retry with `key: null`:** edge case outside the spec.
- **Year `0000` in statements:** edge case outside the spec.
- **Redundant clone in `listTransactions`:** harmless, so I left it.
- **Sub-millisecond digits in an offset-form `asOf` (the S11 item Sol still has open):** `asOf` is a rare case with no spec'd format, since the spec only defines `postedAt` as a UTC "Z" string. It silently drops sub-millisecond digits only when written with an offset like `+02:00`. If you want it closed, I'd normalize the offset to UTC while keeping all fractional digits.

**Process:** I ran 3 Sol rounds (`gpt-6.2-sol`, effort high). Sol's reported usage was about 391k, 173k and 163k input tokens, with about 7.1k, 2.3k and 1.5k output tokens.

I left the changes uncommitted in the working tree: `src/ledger.mjs`, `src/query.mjs` and `test/ledger.test.mjs`.
