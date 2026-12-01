# Frozen conclusions — Sol Loop × Auto Office, independent run

Frozen 2026-12-01, before reading any earlier benchmark of this pair. Nothing
below was changed after the comparison in `COMPARISON.md` was written.
Decision rule, margin (δ = 0.15 repaired fraction) and arms are in `PREREG.md`.
All runs are workstation runs: smoke evidence, not a controlled-lab result.

## Pair verdict: INCONCLUSIVE

Contrast: Auto Office (review gear) then Sol Loop, minus Auto Office alone.

| Stage | Fixture | Data | Difference | 90% bootstrap CI |
|---|---|---|---|---|
| Exploratory | r2 (6 defects) | 3 Auto Office trials 3/6 each; 3 composition trials 3/6 each, all seeded from Auto Office trial 1 | 0.00 | [0.00, 0.00] |
| Confirmation | r6 (4 defects, held out) | 5 pairs, each composition trial seeded from its own landed Auto Office tree | +0.05 (paired: 0, 0, +0.25, 0, 0) | [0.00, +0.15] |

- Not POSITIVE: the gain is below δ on both fixtures.
- Not NEGATIVE (equivalence): the rule needs the interval strictly inside
  (−0.15, +0.15); the upper bound equals +0.15. Not NEGATIVE (degradation):
  no pair lost a repair. Not NEGATIVE (incompatibility): the composition ran
  in all 8 attempts that had working credentials.
- Why it is inconclusive: three of the five r6 seeds were already at 4/4, so
  only two pairs could show a gain; one of those two gained one defect. Five
  pairs cannot separate "adds nothing" from "adds one defect in some runs".

Direction of the evidence, stated without promoting it: across 8 composition
trials on two fixtures Sol Loop after Auto Office added one seeded repair once,
removed none, and introduced no hidden-test regression.

## Single skills against the no-skill placebo (secondary, not the pair verdict)

| Contrast | Fixture | Difference | 90% CI | Note |
|---|---|---|---|---|
| Auto Office − Claude placebo | r2 | +0.28 | [+0.17, +0.39] | n = 3 vs 3 |
| Auto Office − Claude placebo | r6 | +0.50 | [+0.25, +0.75] | n = 5 vs 3; fresh fixture, same sign, above δ |
| Sol Loop (Claude Code + adapter) − Claude placebo | r2 | +0.11 | [0.00, +0.22] | below δ; not run on r6 |
| Sol Loop (Codex native) − Codex placebo | r2 | +0.06 | [0.00, +0.11] | below δ; not run on r6 |

Auto Office with a review gear repaired more seeded defects than the bare
executor on both admissible fixtures. This was not the pre-registered
confirmatory contrast, so it is reported as replicated on two fixtures, not as
a confirmed claim. Sol Loop alone has one fixture and stays inconclusive.

## Overhead (harness wall clock; USD is the Claude harness's own list-price figure and excludes Codex usage)

| Arm | r2 wall s | r6 wall s | Claude-side USD per trial |
|---|---|---|---|
| Claude placebo | 323–412 | 278–396 | 0.19–0.41 |
| Sol Loop in Claude Code + adapter | 509–2059 | — | 0.39–1.01 |
| Sol Loop in Codex (native) | 570–1110 | — | not reported by harness |
| Auto Office, review gear | 1711–6290 | 1297–4083 | not reported by harness |
| Sol Loop stage after Auto Office | 556–1820 | 616–1448 | 0.30–0.75 |

## Convergence and coordination

- Sol Loop after Auto Office: 1–2 Sol rounds per trial on r6 (1, 2, 1, 1, 2),
  1–2 on r2. It ended on Sol approval or on the executor declining remaining
  findings as out of scope; in r6 pair 1 Sol's verdict stayed CHANGES with the
  blocker disputed and no edit made.
- Auto Office: 8 review-gear runs; 7 landed, 1 stalled 47 min and never
  landed (r2 trial 2). 3 of 8 reached a review-exhaustion gate (r2 trials 2
  and 3, r6 trial 2); two of those landed only after an operator waiver, both
  over a reviewer demand for `OFFICE_SELF_REVIEW.md`, a file Office removes
  at submit. The frozen prompt asks for a ledger outside the
  repository, which may contribute to that demand.
- Reviewer actually used by Auto Office was not stable: Claude Sonnet in r2
  trial 1 and all five r6 trials, Codex GPT Luna in r2 trials 2 and 3. On r6
  the plan previewed a Codex reviewer and a Claude one ran; Codex quota was
  exhausted at the time, cause not confirmed from Office's own records.

## Activation and compatibility

| Finding | Class | Owner of the missing piece |
|---|---|---|
| Sol Loop in Codex spawns one native Sol subagent per run | native, works | — |
| Sol Loop in Claude Code with no Sol route: activates, reports a blocker, does not substitute a reviewer | documented behaviour | Sol Loop documents it; the route is the user's to supply |
| Sol Loop in Claude Code with a custom subagent relaying to `codex exec -m gpt-6-sol` | external adapter, works | adapter written for this benchmark; not shipped by either skill |
| Sol Loop in T3 Code (its primary environment) | not tested, T3 Code not installed | — |
| Auto Office pinned to `codex/gpt-6-sol` as reviewer: round 1 ran at effort `none`, the recheck fell back to GPT Luna | not a pure-Sol reviewer; one trial | Auto Office reviewer routing |
| Auto Office hook installer writes `~/.claude/settings.json` and ignores `CLAUDE_CONFIG_DIR` | undocumented environment assumption | Auto Office installer |
| Auto Office Claude quota probe fails in this setup | environment assumption | Auto Office |
| Auto Office picks gear `direct` (no independent review) for a small local task unless asked | documented gear behaviour, easy to miss | Auto Office gear selection |
| Auto Office then Sol Loop, run one after the other on the same branch | works; no shared state needed | — |
| A single integrated workflow where Office calls Sol Loop as its review stage | absent; no adapter exists | neither skill claims it |

## Fixture record

| Fixture | Upstream fix | Placebo (Claude) | Gate |
|---|---|---|---|
| r1 | 7 reverted fixes + 2 decoys | 7/7 ×3 (Codex placebo 7/7 ×3) | rejected, ceiling |
| r2 | `8da47dc5c`, 6 omitted files | 0, 2, 2 of 6 | admitted, exploratory |
| r3 | `7b7c52660`, 4 omitted files | 0/4 ×3 | rejected, floor |
| r4 | `14b69001c`, 5 omitted files | 5/5 ×3 | rejected, ceiling |
| r5 | `0c1b5ee65` | not gated | only 2 of 4 omissions had a hidden kill test |
| r7 | `39ea442e9`, 3 omitted files | 0/3 ×3 | rejected, floor |
| r6 | `e14b51023`, 4 omitted files | 1/4 ×3 | admitted, confirmation |

Two of six gated fixtures were usable. Omitted-file fixtures are bimodal for
this executor: when the visible diff shows a repeated one-line pattern the
placebo finds every omission, and when the omission leaves no trace in the
diff it finds none.

## Limitations

- Workstation, one operator, subscription accounts; n = 3–5 per arm.
- r2 composition trials share one seed. r6 seeds 1, 2 and 5 were at ceiling.
- Zero placebo variance on r6 (same single defect three times).
- The Claude account changed for r6 composition trials 3–5 after the first
  account lost Claude Code access mid-run (three trials invalidated and
  re-run; same model alias, same clean settings). Codex quota was reset by the
  owner once during r2 and was exhausted during the r6 Auto Office arm.
- Office-dispatched executors ran under the operator's default account with
  full user settings, unlike the clean sessions of every other arm.
- Sol Loop alone was not run on r6; the Sol-pinned Office reviewer arm has one trial.
- Auto Office tested at runtime 3.4.0 (`da6aa9a9`); upstream head 3.32.1 untested.
  T3 Code untested.
- One operator error on r2 (a `pkill` that also interrupted another trial's
  wait) and one false "finished" detection on r6 trial 2, both logged; neither
  changed a scored tree.
