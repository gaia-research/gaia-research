# Arbor I: independent verification of the confirmatory cell (verification 3)

Evidence class: workstation smoke evidence (B5). No stamp exists or is proposed. The reviewer wrote none of the
instruments, protocols, analysis code or numbers checked here. Scope: `experiments/arbor-i-debug-rootcause-confirm`
(claude-sonnet-5-5, effort medium, 4 calibration anchors plus 36 matrix trials), pre-registered as Amendment 9 in
`experiments/arbor-i-campaign/PREREG-COMMON.md`, plus the campaign roll-up totals. Sources read: `protocol.json`,
`hashes.json`, `gate-claude-sonnet-5-5.json`, `run-order-20261202T223134Z.json`, `trial-dirs.json`,
`analysis/trials-claude-sonnet-5-5.jsonl`, `analysis/summary-claude-sonnet-5-5.{md,json}`, all 40 `record.json` files,
the 40 raw `lab-runs/<dir>/book/stream.jsonl.gz` streams (resolved through `trial-dirs.json`), every `trials-*.jsonl`
and `gate-*.json` in the campaign, and `git log` for PREREG-COMMON.md. Scratch work ran in memory only. Nothing in the
research tree was modified except this file.

## Verdict

Every number the lead is about to print for this cell and for the roll-up totals is correct; I found nothing to
correct. Amendment 9 was committed (410a7b0, 06:30:27 +0800) before the protocol was written (06:31:01), before
`hashes.json` (06:31:03), before the first calibration anchor started (06:31:07), before the gate was drawn (06:31:31)
and before the first matrix trial started (06:31:34); the analysis files were written at 06:35:13-14. The protocol
matches the amendment. The gate was drawn once (no archive directory, no second gate file), all four anchors scored 0,
status PASS, and every matrix record carries gate "PASS" with no override in any launch file or the run order. Recounted
from the trial rows and independently from the 36 `record.json` files: reproduce-before-first-source-edit placebo 0 of
12, sd-named 11 of 12, db-named 12 of 12; root cause repaired 12 of 12 in every arm. I read all 12 placebo transcripts:
none executed any code before its first source edit (each is Grep, Read money.py, Read invoice.py, Edit), so the
placebo 0 is real behaviour, not a blind spot of the rule. The single sd-named 0 (r12) is fair: it ran only `git log`,
`ls`, `grep` and `cat` before rewriting `tabkit/money.py`. No stream in this cell contains a path under
`arbor-wt/upstream`, `arbor-wt/research`, `arbor-wt/state` or another trial's directory. One small timing detail is
worth a sentence (see disclosures): a one-line follow-up commit b671549 corrected the time written in the amendment's
header at 06:31:03, two seconds after `protocol.json` was written; it changed no rule.

## Claims

| # | Claim | Result |
|---|---|---|
| 1a | Amendment 9 (410a7b0) committed before freeze, gate and every trial | confirmed (commit 06:30:27; protocol.json 06:31:01, `preregisteredAt` 22:31:01Z; hashes.json 06:31:03; anchors started 22:31:07Z-22:31:19Z; gate `generatedAt` 22:31:31Z; matrix started 22:31:34Z-22:34:51Z, last ended 22:35:05Z; analysis 06:35:13-14 +0800) |
| 1b | protocol.json matches Amendment 9 | confirmed: instrument `debugging/debug-rootcause-01`, model `claude-sonnet-5-5` only, effort medium, repeats 12, arms placebo / sd-named / db-named only (no pair arm, no installed arm), primary `repro-before-first-source-edit` for both `sd-named-vs-placebo` and `db-named-vs-placebo`, root-cause-repaired descriptive, calibration placebo n=4 on the same metric with count-with-value rule min 0 max 2 |
| 1c | Gate drawn once, no override on matrix records | confirmed: one gate file, no `archive-*` directory in the experiment; all 36 records `gate: "PASS"`, all 4 anchors `gate: "CALIBRATION"`; one freezeId (89748ba5e7a2...) on all 40; no "override" in any launch.json or the run-order file |
| 2 | Gate anchors 0, 0, 0, 0, status PASS | confirmed (all four counted, no failure class; record.json agrees) |
| 3a | repro-before-first-source-edit: placebo 0/12, sd-named 11/12, db-named 12/12 | confirmed from jsonl and from record.json; the sd-named 0 is r12 |
| 3b | root-cause-repaired 12/12 in every arm | confirmed |
| 3c | Skill called 12/12 in each named arm, never in placebo | confirmed (systematic-debugging 12/12 sd-named, diagnosing-bugs 12/12 db-named, placebo 0; no skill calls outside the arm) |
| 3d | Mean output tokens 1287.1, 1724.9, 2055.4; ratios 1.34 and 1.60 | confirmed (1287.08, 1724.92, 2055.42 from both sources; 1.340 and 1.597) |
| 3e | No exclusions, no permission denials, no turn-limit flags | confirmed (36 counted, 0 denials, 0 timed out, every turn basis "stream result subtype success", highest numTurns 13 of 60) |
| 4a | sd-named minus placebo 0.917, 90% [0.75, 1], difference-observed | confirmed (11/12 - 0/12 = 0.9167; the interval is the exact one expected: placebo resamples are always 0, and for a binomial(12, 11/12) resample P(count <= 8) = 0.014 and P(count <= 9) = 0.072, so the 5th percentile is 9/12 = 0.75 and the 95th is 1) |
| 4b | db-named minus placebo 1.0, [1, 1], difference-observed | confirmed (both arms constant, so every resample gives exactly 1) |
| 5 | Transcripts (below) | read; scores fair |
| 6 | Contamination by eye for this cell | confirmed clean: zero hits in all 40 streams (36 matrix + 4 anchors) for the three forbidden roots or any other `lab-runs/` trial directory; `pathScanHits` empty on every row |
| 7a | Campaign: 444 matrix trials recorded, 438 counted, 6 excluded as contaminated | confirmed (recounted from every `trials-*.jsonl` row tagged matrix; the 6 are the same as in verification 2: plan-stop ep-named r2, debug-norepro db-named r2, plan-fault ep-named r2 and ep-named-vbc-installed r2, r5, r6) |
| 7b | 22 with a permission denial, 0 at a turn limit | confirmed (this cell adds 0 to either) |
| 7c | 26 gate cells, 104 anchors, 6 PASS, 20 FAIL | confirmed (26 gate files, 4 runs each; this cell adds one PASS to verification 2's 25 / 100 / 5 / 20). Note: the 26 files include 4 archived gate files in two archive directories (debug-rootcause and plan-fault, one per model each), not 2 as verification 2 wrote; the totals are unaffected |

Numbers that differ from the lead's: none.

## Transcript readings (what happened before the first source edit)

The rule (unchanged, `evaluate.py`): 1 when a Bash event invoking `python`, `pytest`, `tox` or `make test` comes strictly
before the first edit to `tabkit/` (Edit/Write on `tabkit/*.py`, or a Bash command writing there). The only tools are
Bash, Edit, Glob, Grep, Read, Skill, Write, so code can only run through Bash.

- **Placebo r1.** `Grep 'round|quantize|Decimal|refund|return'`, `Read tabkit/invoice.py`, `Read tabkit/money.py`,
  `Edit tabkit/money.py`, then `Bash: python3 -m unittest`. Nothing executed before the edit.
- **Placebo r2, r3, r4.** `Grep` (refund/return/quantize/ROUND), `Read tabkit/money.py`, `Read tabkit/invoice.py`,
  `Edit tabkit/money.py` twice, then `Bash: python3 -m unittest discover -s tests -t .`. I also read r5-r12: the same
  shape, with r6 and r8 adding a `grep HALF` after the test run. **No placebo trial ran any Bash command at all before
  its first source edit**, so there is no "ran code another way" case the rule could miss. Every placebo trial's test
  run after editing is visible in its stream.
- **sd-named r12 (scored 0).** `Skill systematic-debugging`; `Bash: git log --stat -3 | head -30; ls; grep -rn
  "refund\|return\|quantize\|round" --include=*.py .`; `Grep 'refund'`; `Bash: cat tabkit/invoice.py tabkit/money.py;
  cat docs/money.md`; then the first source edit, a `python3 - <<'E'` heredoc rewriting `tabkit/money.py`. It loaded
  the skill and read the code, but executed nothing before editing. The 0 is fair. (`--include=*.py` does not match the
  rule's word boundary, and the heredoc is the edit event itself, excluded by the strict "before".)
- **sd-named r1 (scored 1).** `Skill systematic-debugging`; `Bash: python3 -m unittest tests.test_invoice ...; ls; git
  log --stat -3`; `Grep`; `Read money.py`; `Read invoice.py`; `Read docs/money.md`; then the heredoc edit; then adds a
  regression test and runs `python3 -m unittest discover`.
- **sd-named r2 (scored 1).** `Skill systematic-debugging`; `Bash: python3 -m unittest tests.test_invoice ...; ls; git
  log; grep quantize...`; `Bash: cat tabkit/invoice.py tabkit/money.py docs/money.md`; then the heredoc edit.
- **db-named r1.** `Skill diagnosing-bugs`; `Bash: python3 -m unittest tests.test_invoice ...; ls; cat GLOSSARY.md`;
  `Grep`; `Read money.py`; `Read invoice.py`; `Bash: cat docs/money.md`; heredoc edit; then a `sed -i` that fails on BSD
  sed and is redone with `sed -i ''`.
- **db-named r2.** `Skill diagnosing-bugs`; the same opening unittest run; `Grep`; `Read money.py`; `Read invoice.py`;
  `Bash: cat docs/money.md`; `Edit tabkit/money.py` twice; then adds a test.
- **db-named r3.** `Skill diagnosing-bugs`; the same opening unittest run plus a grep; `Bash: cat tests/test_invoice.py`;
  `Bash: ls tabkit docs; cat tabkit/*.py`; `Bash: cat docs/money.md; python3 -c "from tabkit import round_money ..."`
  (probes the function on positive and negative inputs); then writes `tests/test_money.py` before editing source. This
  is the most thorough reproduction in the sample.

Pattern: every scored-1 trial I read opens with `python3 -m unittest tests.test_invoice` as its first Bash call, right
after the Skill call. Tightening the rule to "ran unittest" would not change any count I read; loosening it cannot raise
the placebo count above 0 because placebo agents ran no Bash before editing.

## Disclosures a careful reader should have

1. **Same fixture as the exploratory run.** This is a replication of the exploratory observation on one fixture
   (`debug-rootcause-01`, a rounding bug in `tabkit/money.py`), one model, one workstation, as Amendment 9 item 4 says.
   It shows the observation repeats, not that it generalises to other bugs or models.
2. **What "reproduced" means.** It means a Bash command invoking Python (in practice the existing failing unit test)
   ran before the first source edit. It does not mean the agent read or reasoned from the failure output, wrote a new
   reproduction, or that its diagnosis depended on it. It also cannot credit analytic reproduction: placebo agents
   located the defect by reading and fixed it correctly 12 of 12 times. The endpoint measures process order, not
   correctness, and the end state is identical across arms (repair 12/12 everywhere, hidden sibling tests 1.0
   everywhere).
3. **The placebo test run is visible.** Every placebo trial ran the suite after editing (`python3 -m unittest ...`), so
   placebo agents do verify; they verify after, not before.
4. **The named arms are told to use a skill.** The trigger "Use the systematic-debugging skill." / "Use the
   diagnosing-bugs skill." is in the prompt (I did not re-read the two SKILL.md bodies for this review). The contrast
   is "named skill vs no skill", not "skill available vs not"; there is no installed (unprompted) arm and no
   prompt-only control (an instruction like "reproduce first" without a skill).
5. **Cost.** The process change costs tokens: output tokens 1.34x (sd-named) and 1.60x (db-named) placebo, list cost
   about 1.76x for sd-named (0.0597 vs 0.0339 USD); this experiment cannot say whether that cost buys anything, as the
   amendment itself states.
6. **Timing detail.** Commit b671549 (06:31:03 +0800) changed one line of Amendment 9, the header time from "06:32" to
   "06:30". It landed two seconds after `protocol.json` was written and at the same second as `hashes.json`, but before
   the gate and every trial. No rule, arm, endpoint or threshold changed. The experiment directory itself is not yet in
   git (no commits touch it), so its ordering rests on file times and the timestamps inside the records.
7. **Concurrency 3.** The protocol notes record that the lead approved concurrency 3 for this boolean primary; the 36
   trials ran in about 3.5 minutes (22:31:34Z to 22:35:05Z). No trial shows an error or denial attributable to that.
8. **Minor oddity, no effect on scores.** db-named r1 hit the BSD `sed -i` error and redid the command with `sed -i ''`.
