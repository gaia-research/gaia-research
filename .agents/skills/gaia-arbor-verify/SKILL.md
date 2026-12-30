---
name: gaia-arbor-verify
description: >-
  Independent verification in the Arbor research pipeline, before anything is proposed to the
  ledger: a methodology review by an agent that wrote none of the protocol, instruments or rules
  (what to hand it, the three-list return shape), the instrument audit record, a recount of the
  analysis from the trial ledger, contamination and exclusion tables per arm, and the lead's
  decision ledger for every finding (fix, tolerate with a reason, escalate). Use for "review the
  method", "verify the analysis", "recount the trials", "what did the reviewer find".
---

# gaia-arbor-verify

Stage 7 of `gaia-arbor-full-pipeline`. Nothing goes to `gaia-arbor-stamp` until this stage is done.
Worked example: `experiments/arbor-i-campaign/reviews/methodology-review-1.md` and the amendment it
produced (Arbor I PREREG-COMMON Amendment 3). The lead triages each finding; the lead never accepts
its own work silently and does not loop the review without end.

## When to use

- Twice per campaign at least: once after the calibration gates and **before any treatment arm**
  (the review that catches arm-differential exclusion and undefined rules), and once after scoring,
  before any receipt draft.
- Whenever a rule, the harness or the analysis code changes mid-campaign.

## Inputs

- The campaign PROGRAM, CANDIDACY and pre-registration with all amendments; each experiment's
  `protocol.json`, `hashes.json`, gate files; the instruments (README, `instrument.json`,
  `task.txt`; not `hidden/` unless auditing the instrument); `scripts/arbor-lab/README.md` and the
  classifier code (`lab/classify.py`, `lab/record.py`); the analysis code and its README; the
  pair runbook; RATIFICATION sections 4 and 10; gaia-skill-tree `registry/arbor/README.md`; the
  skill texts at their pinned commits.
- After scoring, also: `analysis/` outputs and the per-arm exclusion counts.

## Preconditions

- The reviewer is an agent that wrote none of the instruments, protocols, rules or analysis code,
  running on the authorized subscription (H1). It does not run trials or evaluators.
- Before treatment arms run, the reviewer reads gate files and anchor records only; no treatment
  trial (H4).

## Steps

1. **Commission the methodology review.** Hand the reviewer the inputs above and this brief:
   find what would bias a contrast between arms, what is undefined in the decision rules, what a
   word or recommendation would overstate, and what the report must disclose. It may run stdlib
   simulations of the fixed rules (tonight: the word rule on every 6-versus-6 boolean outcome) and
   must say what it read and what it did not run.
2. **Require the three-list return shape**, in
   `experiments/<campaign>/reviews/methodology-review-<n>.md`:
   - `MUST FIX BEFORE TREATMENT ARMS` (or `MUST FIX BEFORE SCORING` for the second review): each
     item states the defect, the file and line, and the exact amendment or code text that fixes it;
   - `MUST DISCLOSE IN THE REPORT`: limits that stay true after the fixes;
   - `ACCEPTABLE AS IS`: what was checked and holds, with the reason.
3. **Confirm the instrument audit exists** for every instrument used: an audit by an agent that did
   not write it, before the first run, recorded in the instrument README or the amendments
   (`gaia-arbor-experiment-plan` step 2). Missing audit: the experiment is exploratory and says so.
4. **Write the decision ledger** `experiments/<campaign>/reviews/decision-ledger.md`: one row per
   finding with: finding id and source, the lead's choice (`fix`, `tolerate`, `escalate`), the
   reason in one or two sentences, and where it landed (amendment item, commit, or founder
   question). `fix` lands as a dated amendment before the data it governs is scored; `tolerate`
   moves to the report's disclosures; `escalate` goes to the founder as a question and blocks the
   affected contrast until answered.
5. **Recount after scoring.** An agent that did not write the analysis code re-derives, from the
   trial records (`trials/*/record.json`) and `analysis/trials-<model>.jsonl`, per arm: recorded,
   counted, excluded by class, turn-limit flagged, n non-null per endpoint, and the count of ones
   for each boolean primary. It compares with `analysis/summary-<model>.json` and reruns
   `scripts/arbor-lab/tools/lab-analyze experiments/<exp>/protocol.json --model <id>` to confirm
   byte-identical output. Any mismatch is a finding; tool slips get a dated note and a recount,
   never a silent edit (pair runbook addendum item 8).

   **One-agent runs.** When the lead is the only agent that can run commands (a single-agent
   pipeline run), it still commissions the methodology review as a separate agent if it can (step
   1: a fresh subagent that wrote none of the work and runs no trials). When no separate agent is
   available (the harness cannot start one, or the brief forbids or caps it), the review is **not
   done by the lead and not silently skipped**; it is a recorded deviation:
   - before any treatment arm runs, a row in the pre-registration's deviations table: rule 23
     (who did the review), "methodology review not performed: no separate reviewer available
     (<reason, citing the brief>)", consequence "nothing is offered as verified";
   - `experiments/<campaign>/reviews/methodology-review-<n>.md` is still written, holding only the
     line `Methodology review: NOT PERFORMED (one-agent run; no separate reviewer available:
     <reason>). Pre-registered as a deviation in <PREREG path>.` and the three list headings,
     empty;
   - one decision-ledger row with the choice `escalate` (a review is owed by an agent that wrote
     none of the work) and the report's disclosures carry the same line.
   The lead never writes the three lists itself: a self-review is not a methodology review. The recount cannot be independent:
   the lead runs it, writes `Recount: NOT INDEPENDENT (one-agent run; done by the lead who also ran
   the analysis)` as the first line of `analysis/recount-<model>.md`, and the report carries that
   line in its disclosures. Such an experiment may still reach stage 8 drafts, but its report and
   drafts' notes say "recount not independent" and nothing is offered as verified until an agent
   that did not write the analysis repeats the recount.
6. **Tabulate contamination and exclusions per arm** from `analysis/contamination.json` and the
   records: hits by category, harness label against applied class (for example
   `dangling-sibling-call` as SKILL_GAP), permission denials, timeouts, reruns and reused trial ids.
   These tables sit next to every contrast in the report, because uneven exclusion biases a contrast.
   For launcher-made records (trial/v2) add per arm: LAUNCH_FAULT, POSTURE_DENIAL and
   CONSTRUCT_DENIAL counts (`permissionDenialSplit`), evidence classes, and the recorded harness
   versions. Check that every counted record's `launchReceipt.sha256` matches the committed
   `launch-receipt.json` and that `isolation.verified` is true (H8). For records made from launch
   receipt v2, also run `claude-zero-bench verify-receipt <launch-receipt.json>` on the counted
   receipts (it checks the seal against the launcher's ledger and re-hashes the artifacts; add
   `--allow-missing-artifacts` only when the raw run files are gone, and say so; when the record's
   `launchReceipt.ledgerPath` names a study-local ledger, as every qualification study's does, add
   `--ledger <that file>`, e.g. `experiments/<exp>/ledger/receipts.jsonl`), and
   `claude-zero-bench contrast <receipts of one contrast>` (it must match). The record class must
   be smoke at most, with the receipt's confinement verdict and `b5 not-established`; `asserted`
   checks are disclosures, not measurements. A summary carrying
   `harnessVersionMix` or a contrast marked `acrossHarnessVersions` compares arms across harness
   versions: that is a disclosure, or a finding if it is uneven by arm.
7. **Check the disclosures are in the report draft** (review list 2, the launcher's named residuals
   from the receipts, concurrency used, the evidence class of the records, "workstation smoke
   evidence (B5)" (for v2 receipts with the confinement verdict, `b5 not-established` and the
   asserted checks), and the fixture-suitability class of every cell: invalid, saturated,
   inconclusive or informative, as `lab-analyze` and `lab-rollup` label it; a retrospective label
   is never informative).

## Outputs

- `experiments/<campaign>/reviews/methodology-review-<n>.md` (three lists).
- `experiments/<campaign>/reviews/decision-ledger.md`.
- Amendments appended to the pre-registration for every `fix`.
- A recount note and the per-arm contamination and exclusion tables (in the report or
  `experiments/<exp>/analysis/recount-<model>.md`).

## Failure states

- **The only available reviewer wrote part of the work.** Do not proceed as verified. Record the
  gap and escalate; a self-review is not independent. (A one-agent run that commissioned a fresh
  reviewer and labelled its recount "not independent", step 5, has recorded the gap; it still is
  not verified. One with no separate reviewer at all records the review as NOT PERFORMED and as a
  pre-registered deviation, step 5.)
- **A finding needs a change to frozen harness code while trials run.** Do not touch the harness
  (it stops the runs). Implement the rule in the analysis overlay with an amendment, as Amendment 3
  item 1 did, and keep the harness label beside the applied class.
- **The recount disagrees with the summary.** No receipt is drafted for that experiment until the
  cause is found and fixed by a committed change with a dated note.
- **The reviewer returns prose, not the three lists.** Send it back once with the shape; do not
  restructure its findings yourself.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline`. The reviewer judges method, not skills; no review sentence
is an interpretation (H5).

## Ownership

gaia-research: reviews, recounts and the decision ledger are part of the experiment record that a
curator reads before admitting anything.

## Next stage

`gaia-arbor-stamp`.
