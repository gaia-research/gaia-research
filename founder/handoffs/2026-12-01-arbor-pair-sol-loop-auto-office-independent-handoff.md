# Handoff: independent Sol Loop × Auto Office skill-pair benchmark

Date: 2026-12-01. Status: founder ruling received (see the update at the end). The sections before the update describe the state when this was first handed off.

## Result

**INCONCLUSIVE** for the pair, for a different reason than rounds 1 and 2.
This time two fixtures had headroom and the comparison was run. Adding Sol
Loop after Auto Office: 0.00 on the exploratory fixture, +0.05 on the held-out
one (five pairs: 0, 0, +0.25, 0, 0; 90% CI [0.00, +0.15]; margin 0.15). The
interval touches the margin, so the pre-registered tie is not confirmed, and
the gain is far below a material improvement.

Secondary, replicated on both usable fixtures but not the pre-registered
confirmatory contrast: Auto Office with a review gear repaired more seeded
defects than the bare executor (+0.28 and +0.50) at 3–15× the wall time for runs that landed (19× for the one that stalled).

Everything is workstation smoke evidence (B5).

## Where things are

| What | Path (repo-relative) |
|---|---|
| Report and reproduction | `experiments/skill-pair-sol-loop-auto-office-independent/README.md` |
| Protocol and amendments | `…/PREREG.md` |
| Frozen conclusions | `…/CONCLUSIONS.md` |
| Comparison with PR #346 / #2565 | `…/COMPARISON.md` |
| Ledger, statistics, seeds, stopped runs | `…/results/` |
| Fixtures (patches, hidden-test maps) | `…/fixtures/` |
| Draft Arbor observations and proposal note | `…/arbor-proposal/` |

## Decisions for the founder

1. Accept INCONCLUSIVE as the standing result, or fund a larger batch (a few
   dozen) of below-ceiling pairs on a third fixture to settle tie versus small gain.
2. The draft `duplicates` claim in gaia-skill-tree PR #2565 names a falsifier
   that occurred once in 8 trials here. Whether to reword that claim is for
   its authors and the curator.
3. Whether the two draft observation records should be carried into PR #2565
   by its owner. They are staged here only.
4. Auto Office was tested at the registry pin (3.4.0), about a thousand
   commits behind upstream. The Office-side compatibility notes may be stale;
   nothing was filed upstream.
5. PR #346 is still open with the earlier rounds; this work is a separate
   branch and does not modify it.

## Not done at first handoff, on purpose

No Arbor import, pin or interpretation (done later on the founder's instruction; see the update). No Yggdrasil challenge (no curated
superiority claim is contradicted). No registry or lexicon change. No upstream
issue on either skill's repository. `office install` not run. T3 Code not tested.

## Disclosures

Codex quota ran out twice; work resumed each time only when the owner said it was available. The
Claude account used for executors lost access during the last arm; three
trials were invalidated and re-run under a second account. One operator
`pkill` on r2 interrupted another trial's wait. The Auto Office reviewer was
not constant across trials. All are in `results/operator-log.md`, with raw per-trial files under `results/trial-evidence/` and `results/stopped/`.

## Update, 2026-12-01: founder ruling

"Accepted as Tie + tiny gain, unproven and honestly not worth it. Keep Auto
Office as is, no need for a fuse with sol loop." Decisions 1 to 3 above are
closed by it: INCONCLUSIVE stands, no further pairs are funded, and the
records were carried into Arbor (gaia-skill-tree pull request 2589) with a
governed interpretation of `inconclusive`. Merge of both pull requests waits
on the founder's visual stamp of the skill-tree preview.
