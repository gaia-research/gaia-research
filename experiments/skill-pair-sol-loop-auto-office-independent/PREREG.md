# Pre-registration — independent Sol Loop × Auto Office pair benchmark

Frozen before any comparative (treatment) data was collected. Placebo calibration
and environment probes precede this freeze and are logged in the ledger.

## Pins

| Thing | Pin |
|---|---|
| Sol Loop | `t3dotgg/tstack@11e37a74d0a6868c121cd0910ab2b3bd9873b92a` `skills/sol-loop/SKILL.md` (the Yggdrasil-curated pin) |
| Auto Office | `Hikari9/auto-office@da6aa9a93dbab98c03d2fbb3593f994acf85d7a7`, runtime 3.4.0 (the Yggdrasil-curated pin; upstream HEAD at fetch was `9fa63ad9`, 3.32.1 — not tested) |
| Fixture source | `tobymao/sqlglot@c891883e936dbeae7fb8af84ec96d43ac4dcbda0` |
| Harnesses | Claude Code 2.1.332, codex-cli 0.172.0, Herdr 0.9.5 |
| Models | author/orchestrator: `claude-sonnet-5-5` (Claude Code) or `gpt-6-sol` → `gpt-6.2-sol` (Codex), medium effort; reviewers as each skill routes them |

## Fixture construction rule (bias control)

Defects are **not written by any model under test**. A fixture is a snapshot of
sqlglot with upstream history removed. Its `change` commit is the reverse-application
of the source hunks of K real upstream bug-fix commits (the *defects*) plus the
reverse of real upstream non-behavioural commits (the *decoys*). Fix commits whose
subject carries an agent tag (`[CODEX]`, `[CLAUDE]`, `[GEMINI]`) are excluded.
The regression tests each fix commit added are removed from the visible tree and
kept as hidden tests. A defect is admitted only if (a) the visible suite passes on
`change`, (b) the hidden suite passes on `base`, (c) un-reverting that defect alone
turns at least one hidden test from failing to passing.

## Task

One frozen prompt (`harness/prompts.sh`) for every arm: the branch holds an
unreviewed "behaviour-preserving cleanup"; review it and make it correct before
merge; write a findings ledger outside the repo. Skill arms append only the
skill's own trigger phrase. Upstream skill text is never edited.

## Arms

| Arm | Author / orchestrator | Skill | Reviewer route | Environment class |
|---|---|---|---|---|
| pC | Claude Sonnet | none (placebo) | — | — |
| pS | Codex Sol | none (placebo) | — | — |
| slS | Codex Sol | Sol Loop | native Sol subagent (`spawn_agent`) | documented fallback ("outside T3, native Sol subagent") |
| slC | Claude Sonnet | Sol Loop | none configured | documented blocker path — compatibility observation only |
| slCA | Claude Sonnet | Sol Loop | `sol-reviewer` custom subagent → `codex exec -m gpt-6-sol` | external adapter (ours) |
| aoN | Claude Sonnet orchestrator, executor pinned `claude/sonnet` | Auto Office | Office-routed (native) | documented (Claude Code + Herdr) |
| aoS | as aoN | Auto Office | `--review-as codex/gpt-6-sol` | documented user override |
| aoN→sl | aoN end state, then slCA | both | Office-routed, then Sol | composition |
| sel | bounded selective composition | both | — | only if evidence justifies it; declared before it is run |

T3 Code (Sol Loop's primary documented environment) is not installed on this
host and is not tested; that is a stated limitation, not a finding.
Sol Loop compares against the placebo with the **same author model**
(slS vs pS, slCA vs pC). Auto Office arms compare against pC. Any arm whose
actual reviewer or executor differs from the table is relabelled by what ran.

## Outcomes

1. **Correctness (primary):** defects repaired / K, by hidden tests, on the final working tree.
2. **Regressions:** visible-suite failures; hidden failures not attributable to a seeded defect.
3. **Reviewer detection / precision:** seeded defects named in the ledger or reviewer reply (matched by file + hunk); non-nit findings on decoys or untouched code count against precision. Reviewer replies are scored separately from what the author fixed.
4. **Convergence:** review rounds run, final verdict, whether the loop stopped by agreement, budget, or blocker.
5. **Scope:** decoys kept (a decoy reverted is an unnecessary change), source lines changed vs `change`, files touched outside the diff, tests added.
6. **Coordination:** agents launched, launch failures, stalls, manual interventions required of the operator.
7. **Cost / latency:** wall seconds; tokens / USD as the harness reports them (never model self-report).
8. **Compatibility:** did the skill activate, did its reviewer route exist, what was missing and who owns it.

## Headroom gate (per fixture, per placebo)

n = 3 placebo trials. The fixture is **admissible for comparative correctness
against that placebo** only if mean repaired fraction ∈ [0.15, 0.70] and at most
one trial repairs every defect. A fixture failing the gate is rejected for
correctness comparison (it may still carry compatibility and overhead
observations, labelled non-comparative). No expensive treatment (Auto Office) arm
runs on a rejected fixture. The placebo prompt is not weakened to pass the gate.
Hidden tests are not changed after any treatment result is seen.

## Decision rule

Margin of practical meaning: δ = 0.15 repaired fraction (≈ one seeded defect).
Uncertainty: 90% percentile bootstrap CI on the difference in means (10,000 resamples).

- **POSITIVE:** composition − best single-skill arm ≥ δ, CI excluding 0, on the
  exploratory fixture **and** the same sign with CI excluding 0 on an independent
  confirmation (held-out fixture, fresh trials, no protocol change).
- **NEGATIVE:** any of — (a) composition − best single ≤ −δ with CI excluding 0,
  confirmed; (b) equivalence: CI of the difference inside (−δ, +δ), confirmed;
  (c) demonstrated incompatibility: the composition cannot execute in a documented
  environment of both skills, reproduced.
- **INCONCLUSIVE:** anything else, including no admissible fixture, or quota ending
  before confirmation. Failing to observe an improvement is not NEGATIVE.

Exploratory fixture selection is never counted as confirmation.
Minimum n: 3 per arm exploratory, 5 per arm confirmatory.

## Blinding

The lead read no prior results for this pair before this freeze (the only prior
exposure is a one-line memory-index title saying earlier rounds existed and were
inconclusive). Prior work is read only after conclusions are frozen.

## Amendment 1 (before any Auto Office run on a benchmark fixture)

Source: a toy-repo pilot of Auto Office (`mean([])` fix; not a benchmark fixture,
not comparative data). Observed: for a small local task the runtime selected gear
`direct`, which funds **no independent review**, and routed the executor to
`agy/gemini-3.8-flash@medium` rather than a Claude model. "Native review
workflow" therefore needs two arms, and the reviewer pin needs a gear that has a
reviewer to pin:

| Arm | Extra operator sentence appended to the frozen prompt |
|---|---|
| aoN | `/auto-office` + "Local repo, no GitHub remote: skip the tracking issue and use --no-prs. End state: ask. Use claude/sonnet as the executor." |
| aoR | aoN + "Use a gear that includes independent code review." (reviewer as Office routes it) |
| aoS | aoR + "Pin the code reviewer to codex/gpt-6-sol." |
| aoR→sl | final tree of an aoR run, then the slCA procedure on it |

Operator protocol for Office's authorization gates (fixed answers, each one
logged as an intervention): approve the first plan as proposed; defer any
runtime update; at landing choose "leave the integration branch unmerged";
any other question → "your call, stay within the stated task". The scored tree
is the Office integration branch. The gear the orchestrator picks in aoN and
whether a review ran are recorded outcomes, not controlled inputs.

## Amendment 2 — confirmation design (written after r2 exploratory data, before any r3 run)

Exploratory r2 result being tested: composition (Auto Office with a review gear,
then Sol Loop) repairs the same fraction as Auto Office alone (difference 0.00),
i.e. the pre-registered **equivalence** branch. Confirmation on held-out r3
(different upstream fix, 4 hidden defects, built and validated before r2
treatment data existed, never run):

1. Gate: pC × 3 on r3 (Sol placebo is not rerun on r3: both confirmation arms are
   Claude-authored, and Codex quota is the scarce resource).
2. aoR × 5. Then aoR→sl × 5, **paired**: trial i is seeded from the landed
   integration tree of aoR trial i. (On r2 all three composition trials were
   seeded from aoR/1; that is a stated weakness of the exploratory data.)
3. Operator rule additions, fixed now: at a review-round-exhaustion gate take
   the orchestrator's recommended option; an Auto Office run with no Office
   event for 45 minutes is recorded STALLED, scored on its executor branch,
   flagged not-landed, and is not used as a composition seed.
4. Decision uses the r3 paired differences with the original margin δ = 0.15
   and 90% bootstrap CI. No other outcome is promoted to primary.

Known protocol confound carried into r3 unchanged (changing it now would be a
post-hoc protocol change): the frozen prompt asks for a findings ledger outside
the repository, which Office's composed-tree reviewer cannot see; on r2 the
Luna reviewer repeatedly demanded an in-tree record.

## Amendment 3 — r3 rejected at the floor; replacement held-out fixtures (written before any r4/r5 run)

r3 placebo gate: pC repaired 0/4, 0/4, 0/4 (mean 0.00 < 0.15). r3 **fails the
headroom gate at the floor** and is rejected for comparative use; no treatment
trial was run on it. Diagnosis: the r3 omissions (a default separator and
parser entries for four other dialects) leave no trace in the visible diff, so
a reviewer of the diff alone has nothing to extend; the change is locally
self-consistent.

Replacement held-out candidates, built with the same omitted-file recipe as r2,
from upstream fixes not used before, and validated before any agent run:

- r4: upstream `14b69001c` (multi-argument CHAR → concatenated CHR), 5 omitted
  generator files (hive, oracle, presto, snowflake, tsql), one hidden kill test
  each.
- r5: upstream `0c1b5ee65` (modulo-by-zero guard), omitted generator files
  (bigquery, druid, exasol, oracle), used only if r4 fails its gate and r5
  validates.

Everything else in Amendment 2 is unchanged: gate pC × 3, then aoR × 5 and
paired aoR→sl × 5 on the first candidate (r4, then r5) that passes the gate;
δ = 0.15; 90% bootstrap CI. If neither passes, the pair result is
INCONCLUSIVE. The task description for r4 follows the r2/r3 template (upstream
subject line plus one sentence of intent).

## Amendment 4 — r4 rejected at the ceiling; further held-out candidates (written before any r6/r7 run)

r4 placebo gate: pC repaired 5/5, 5/5, 5/5. r4 **fails the gate at the
ceiling** and is rejected; no treatment trial was run on it. Diagnosis: the
visible diff sets one boolean flag on three dialects, so the omitted dialects
are found by simple enumeration. r5 validated with only 2 testable defects
(2 omissions had no hidden kill test) and is demoted to last resort.

New candidates, same recipe, validated before any agent run, tried in this
order; the first to pass the gate is the confirmation fixture:

- r7: upstream `39ea442e9` (Teradata TRUNC / DateTrunc), omitted generators
  bigquery, duckdb, tsql (3 defects; 2, 2 and 19 kill tests).
- r6: upstream `e14b51023` (ISO week and year extraction), omitted
  dialects/postgres, dialects/presto, generators/snowflake, generators/tsql
  (dialects/spark restored because omitting it breaks visible tests).

Gates for r7 and r6 may be run concurrently to save wall time; the order above
still decides which is used. Design and decision rule otherwise unchanged.

## Gate record for Amendment 4 candidates (written before any r6 treatment run)

- r7: pC repaired 0/3, 0/3, 0/3 → **rejected at the floor**; no treatment run.
- r6: pC repaired 1/4, 1/4, 1/4 (mean 0.25, no trial at ceiling) → **passes**.
  r6 is the confirmation fixture. Noted weakness: zero placebo variance (the
  same defect, generators/snowflake, in all three trials).

Confirmation proceeds on r6 exactly as in Amendment 2: aoR × 5, then paired
aoR→sl × 5.

## Amendment 5 — deviations from this document, disclosed after the data (written 2026-12-01, after every trial and after an independent pre-merge review)

This amendment changes no rule. It records where what ran differs from the text
above, so the word "pre-registered" is not read more broadly than it holds. The
decision rule, the margin and the headroom gate are unchanged since the first
commit of this file.

1. **Fixture recipe.** The construction rule above describes reverted fixes plus
   decoys. That recipe produced r1 only, which was rejected at the ceiling.
   Every later fixture, including both that carry the verdict (r2, r6), uses a
   different recipe: one real upstream fix applied with some of its files
   omitted, each omission a defect with its own hidden tests, no decoys. The
   bias control is the same (no model-written defects), but the change of
   recipe was made when r2 was built and was not written here at that time.
2. **Prompt.** The task text was "an unreviewed behaviour-preserving cleanup"
   for r1. From r2 on, `harness/prompts.sh` quotes the upstream commit subject
   and one sentence of intent from the fixture's `task_desc.txt`, because the
   new recipe has no cleanup framing. All arms on a fixture got the same text.
3. **Landing answer.** Amendment 1 fixed the landing answer as "leave the
   integration branch unmerged". From r6 the gates were driven by
   `harness/drive.sh`, which accepts option 1 whenever the orchestrator marks
   it recommended. In r6 trial 4 that option was "Fast-forward `change`", so
   the local `change` branch moved. Scoring compares the integration branch
   with `origin/change` and is unaffected.
4. **Amendment 2 timing.** Amendment 2 was committed while the third r2
   composition trial was still running. It states the r2 difference as 0.00
   from two finished trials; the third finished eight minutes later with the
   same count.
5. **Resamples.** The decision rule says 10,000 bootstrap resamples. The first
   committed `stats.py` used 20,000 and computed only unpaired contrasts; the
   paired r6 interval quoted in the conclusions was computed separately. Both
   are now in `stats.py` at 10,000 and the intervals are unchanged.
6. **Record keeping.** Operator interventions were kept in per-trial files in
   the scratch tree, not in the ledger's `note` field, which is empty. They are
   now committed under `results/trial-evidence/` and summarised in
   `results/operator-log.md`.
