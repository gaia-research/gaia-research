# Sol Loop × Auto Office — independent skill-pair benchmark

Status: draft for founder review. Workstation smoke evidence (B5). Decides nothing.

**Pair verdict: INCONCLUSIVE.** Adding Sol Loop after Auto Office changed the
fraction of seeded defects repaired by 0.00 on the exploratory fixture and by
+0.05 on the held-out fixture (paired 90% CI [0.00, +0.15]; margin 0.15). That is
neither a material gain nor a confirmed tie under the rule frozen in advance.

Read in this order: `PREREG.md` (protocol and four dated amendments),
`CONCLUSIONS.md` (frozen before any earlier work was read), `COMPARISON.md`
(against rounds 1 and 2), `arbor-proposal/PROPOSAL.md`.

## Founder ruling, 2026-12-01

> Accepted as Tie + tiny gain, unproven and honestly not worth it. Keep Auto Office as is, no need for a fuse with sol loop. Basically, it was tuned really well such that the "legendary" sol loop doesn't really improve it. But post the interesting findings in Arbor, and additional analysis discovered during runs for future studies.

The measured verdict stays INCONCLUSIVE; the ruling is the owner's practical
reading and a product decision (no fused workflow). The findings were posted
to Arbor in gaia-skill-tree pull request 2589, whose report also combines
rounds 1 and 2 (pull request 346) with this run in one table:
`founder/reports/arbor-pair-sol-loop-x-auto-office-2026-12-01/HANDOFF.md` in that repository.

Times in the gate and trial logs are local (UTC+8).

## What was tested

| Skill | Pin | Tested in |
|---|---|---|
| Sol Loop | `t3dotgg/tstack@11e37a74`, `skills/sol-loop/SKILL.md` sha256 `1db1eb4c…0ba10` | Codex CLI 0.172.0 (native Sol subagent); Claude Code 2.1.332 with and without an external Sol adapter |
| Auto Office | `Hikari9/auto-office@da6aa9a9`, runtime 3.4.0, SKILL.md sha256 `b3ca7a9a…dad5b` | Claude Code 2.1.332 orchestrator in Herdr 0.9.5 |

Neither skill's instructions were edited. Executor model: Claude Sonnet 5.5.
Sol reviewer: `gpt-6-sol` (resolves to `gpt-6.2-sol`). Existing subscriptions only.

Task: a branch with one unreviewed commit; "review it and make it correct
before it merges". The commit is a real upstream sqlglot fix with some dialect
files left out; each omission is a defect with its own hidden tests. Primary
outcome: fraction of those defects repaired.

## Results

Seeded defects repaired per trial:

| Arm | r2 (6 defects, exploratory) | r6 (4 defects, held out) |
|---|---|---|
| Claude, no skill | 0, 2, 2 | 1, 1, 1 |
| Codex Sol, no skill | 2, 2, 2 | — |
| Sol Loop, Claude Code + adapter | 2, 2, 2 | — |
| Sol Loop, Codex native | 3, 2, 2 | — |
| Auto Office, review gear | 3, 3, 3 | 4, 4, 1, 2, 4 |
| Auto Office with reviewer pinned to Sol | 3 (one trial; reviewer was mixed Sol then Luna) | — |
| Auto Office then Sol Loop | 3, 3, 3 (one shared seed) | 4, 4, 2, 2, 4 (paired with the row above) |

Effect sizes, overhead, convergence, the compatibility table, the fixture
record and limitations are in `CONCLUSIONS.md`. Every scored trial is a row in
`results/ledger-all.jsonl`; `results/stats.txt` is the output of `harness/stats.py`
(its last line is the paired confirmation contrast). Operator interventions,
gate answers, the reviewer Office actually dispatched and Sol round counts are
in `results/operator-log.md`, with the raw per-trial files under `results/trial-evidence/`.

### What each question in the brief gets as an answer

| Question | Answer | Strength |
|---|---|---|
| Do the two give measurable benefit together? | Not shown. One extra defect in 1 of 8 composition trials. | inconclusive |
| Do they duplicate each other? | Largely, on this task type: Sol Loop after an Office review rarely changed the repair count. It did raise other findings, some of which were fixed. | tendency, not confirmed |
| Do they create compatibility or performance problems? | No conflict when run one after the other. Cost: 9–30 more minutes per run. No integrated mode exists. | observed, 8 trials |
| Is the difference between them a tie? | No. Auto Office repaired more than Sol Loop alone on r2 (3/6 every trial vs 2/6 in five of six), at about 2–6× the median wall time. Sol Loop alone was not run on r6. | one fixture |

### Errata to the frozen conclusions

`CONCLUSIONS.md` is left byte-for-byte as frozen. An independent pre-merge
review found these imprecisions in it:

1. Sol rounds on r2 composition trials are given as "1–2"; the trial ledgers
   say 2, 3 and 2.
2. It says the Sol loop "ended on Sol approval or on the executor declining
   remaining findings". Across all 8 composition trials Sol gave a final
   approval in 3; the other 5 ended without one (budget reached, a disputed
   finding left open, or no re-review after a small fix).
3. "On r6 the plan previewed a Codex reviewer and a Claude one ran" is true of
   trials 1–3 only; trials 4 and 5 previewed Claude.
4. The paired interval [0.00, +0.15] it quotes was not produced by the
   `stats.py` committed at the time, which printed only the unpaired interval
   [−0.20, +0.35]. `stats.py` now prints both; the verdict is INCONCLUSIVE
   under either.
5. It says operator events were "logged"; at the time they were only in the
   scratch tree. They are committed now (`results/operator-log.md`).
6. Wall-time ratios quoted elsewhere as "3–19×" include the one stalled,
   never-landed r2 run; runs that landed reach about 15×.

How the protocol itself deviated from `PREREG.md` is in its Amendment 5.

## Stopped and rejected work

| Item | Why |
|---|---|
| Fixtures r1, r4 | placebo at ceiling; rejected before any expensive arm |
| Fixtures r3, r7 | placebo at floor; rejected before any treatment |
| Fixture r5 | half its omissions had no hidden test; never gated |
| r2 Sol Loop trials cut off by a Codex usage limit | set aside in the scratch tree (partial transcripts, not committed); arms re-run from scratch after the owner reset the quota |
| r6 composition trials 3–5, first attempt | Claude account lost access mid-run; archived, re-run (`results/stopped/`) |
| Auto Office `office install` | not run: it edits the user-global Claude settings file |
| Sol Loop in T3 Code | not installed on this machine |

## Reproduce

Needs: Claude Code and Codex CLI logged in on subscriptions, Herdr, Python 3,
a checkout of `tobymao/sqlglot` at `c891883e936dbeae7fb8af84ec96d43ac4dcbda0`,
pinned clones of both skills, a venv with Auto Office 3.4.0 and one with
pytest, pytz, python-dateutil, duckdb, pandas, numpy. The scripts assume the
scratch root `~/arbor-indep` with `harness/` (a copy of this directory's
`harness/`), `src/sqlglot`, `upstream/tstack`, `upstream/auto-office`, `venv`,
`testvenv`, `homes/codex` (isolated `CODEX_HOME` with the login and model
`gpt-6-sol`) and `homes/codex-sl` (the same plus `skills/sol-loop`). Claude
sessions are started through a local account switcher (`cswap <account>`, and
`CLAUDE_CONFIG_DIR=~/.cswap/<account>` for non-interactive runs); replace both
with plain `claude` if you have one account. These paths are hard-coded, so
this reproduces on a machine laid out the same way, not on a clean one.

```bash
# 0. install the scripts where they expect to live
mkdir -p ~/arbor-indep && cp -R harness ~/arbor-indep/harness

# 1. build and validate a fixture (r6 shown)
harness/build_partial_fixture.sh r6 e14b51023 "sqlglot/dialects/postgres.py sqlglot/dialects/presto.py sqlglot/generators/snowflake.py sqlglot/generators/tsql.py"
harness/validate_partial_fixture.sh r6          # wants 0 visible failures and >=1 kill test per omitted file
cp fixtures/r6/task_desc.txt ~/arbor-indep/fixtures/r6/

# 2. placebo gate: 3 trials, admit only if mean in [0.15, 0.70] and at most one at ceiling
harness/batch.sh r6 pC 1 2 3

# 3. Auto Office arm, interactive in a Herdr pane
harness/ao_start.sh r6 aoR 1 <pane>
harness/drive.sh ~/arbor-indep/trials/r6/aoR/1:<pane>   # accepts the recommended option at each gate (PREREG Amendment 5)
harness/ao_finalize.sh r6 aoR 1                 # saves the landed diff and scores it

# 4. paired composition trial seeded from that landed tree
SEED_DIFF=~/arbor-indep/trials/r6/aoR/1/out/integration_vs_change.diff harness/run_trial_comp.sh r6 aoRsl 1
harness/score_trial.sh r6 aoRsl 1

# 5. ledger and statistics
python3 harness/metrics.py && python3 harness/stats.py
```

Single-skill arms: `harness/run_trial.sh <fixture> <pC|pS|slS|slC|slCA> <n>`.
The landed Auto Office diffs used as r6 seeds are in `results/r6-aoR-seeds/`,
so step 4 can be repeated without re-running Auto Office.

## What would settle it

More informative pairs: composition trials seeded from Auto Office trees that
still have defects left (below-ceiling seeds), on a third fixture. With five
pairs a single gain put the upper bound exactly on the margin; a difference
this small needs a few dozen pairs to resolve, not five.
