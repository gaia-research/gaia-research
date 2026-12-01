# Comparison with earlier work on this pair

Written 2026-12-01 after `CONCLUSIONS.md` was frozen (commits `007973d`,
`2168139`). Sources read only at this point: gaia-research PR #346 (rounds 1
and 2, reports and PR text), RFC issue #347, gaia-skill-tree issue #2564 and
PR #2565 (draft declaration and two draft observations). No acceptance
criterion, margin or verdict in this experiment was changed after reading them.

## Same verdict, different reason

| | Rounds 1 and 2 (PR #346) | This run |
|---|---|---|
| Pair verdict | INCONCLUSIVE, twice | INCONCLUSIVE |
| Why | no fixture had headroom: the no-skill baseline fixed everything on 4 lead-written fixtures, so the comparison matrix was never run (round 2) or could not rank arms (round 1) | two fixtures had headroom and the matrix was run; the result sits on the edge of the equivalence margin with too few informative pairs |
| Fixture source | written by the lead model (small Node library, explicit spec) | real upstream fixes from a public repository with files omitted; no model-written defects |
| Fixture yield | 0 of 4 usable | 2 of 6 gated usable (2 ceiling, 2 floor) |
| Trials per skill arm | 1 | 3 exploratory, 5 confirmatory |

Three inconclusive results are not three copies of one finding. The first two
say the instrument could not measure. This one says the instrument measured
and the effect of adding Sol Loop after Auto Office is small: 0.00 on r2,
+0.05 on r6, never negative.

Round 2 listed "one externally sourced task (a real bug from a public
repository)" as a cheap discriminator it had not run. That is what produced
headroom here.

## Point by point

| Earlier statement | This run | Status |
|---|---|---|
| H1 / draft claim `duplicates`: after Office's approved review, Sol Loop adds calls without fixing more spec-required defects. Stated falsifier: Sol Loop fixes at least one defect Office's approved lane left. | 7 of 8 composition trials added no seeded repair. In r6 pair 3, Sol's review led to one seeded defect (dialects/postgres) being fixed after Office had approved and landed. | Mostly agrees; the claim's own falsifier occurred once in 8. The claim holds as a tendency, not as written. |
| Sol Loop after Office "never APPROVED" in 3 rounds (round 1, n = 1). | 1–3 Sol rounds per trial. Sol gave a final approval in 3 of 8; in 5 the loop ended without one (budget reached, a disputed finding left open, or the executor skipped a re-review after a small fix). | Partly agrees: ending without Sol's approval is common here too, but not universal. |
| H4 / draft claim `conflicts`: Sol as Office lane reviewer does not converge within the cap. | One trial with the reviewer pinned to `codex/gpt-6-sol`: converged in 2 rounds, but round 1 ran at effort `none` and round 2 fell back to GPT Luna, so it was not a Sol-reviewed lane. Review exhaustion did occur in 3 of 8 Office runs, with Luna or Sonnet reviewers, each time over a missing `OFFICE_SELF_REVIEW.md` (`results/operator-log.md`). | Not tested as claimed. The non-convergence seen here is not specific to Sol. |
| `--review-as` selects Sol as Office reviewer (source + measured); Arm C routing was mixed. | Same mixed routing, with the fallback event recorded. | Agrees. |
| Sol Loop needs a shim in Claude Code; in Codex it spawns a native Sol child. | Same on both routes; without a route the skill reported a blocker and did not substitute. | Agrees. |
| Native Codex child runs at low effort, inherits the sandbox, text not auditable. | Not re-measured. | No evidence either way. |
| Office does not carry `CODEX_HOME` to dispatched agents; they run under the real home. | Office-dispatched executors ran under the operator's default account and settings. | Agrees. |
| Round 1 "Office arms changed about 4× and 11× as many lines" (retired in round 2 for mixing source and test lines). | Source lines only, vs fixture head: placebo 3–17, Auto Office 9–126, composition adds 0–21 on r6. | Supports the direction with source lines counted separately. |
| No evidence about either skill against a no-skill baseline. | Auto Office with a review gear beat the Claude placebo on both usable fixtures (+0.28, +0.50). Sol Loop alone +0.06 to +0.11 on one fixture. | New. |

## Version caveat that affects the comparison

Rounds 1 and 2 tested Auto Office at `68f4278` (3.31.23). This run tested the
registry pin `da6aa9a` (runtime 3.4.0), about a thousand commits older. Office
behaviours reported here (reviewer routing, the self-review file loop, the
hook installer path, the quota probe) describe the pinned version and may
already be different upstream.
