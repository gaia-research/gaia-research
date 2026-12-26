# Methodology review 1 (independent reviewer, before treatment arms)

Returned by a fresh general-purpose agent that wrote none of the protocol, instrument, rules or analysis code. Saved verbatim from its return message (the lead only changed HTML entities to plain characters).

## 1. MUST FIX BEFORE TREATMENT ARMS

a. **PROGRAM.md:15 contradicts the protocol.** It says "n = 2 per arm". `protocol.json` has `repeats: 1`, and PREREG.md:16 and :20 say n = 1.
   - Fix: replace "n = 2 per arm" with "n = 1 per arm".

b. **PREREG.md "Inherited unchanged" (line 5) is false as written.** PREREG-COMMON Amendments 1 to 6 require 6 repeats and never below 4. They require four placebo anchors, effort medium, and the "harness override" of A2.1 at 6 repeats. This run departs from every one of those.
   - Fix: add under `## Amendments` (PREREG.md:28, now "(none yet)"), dated before any treatment launch: *"Amendment 1. Declared deviations from PREREG-COMMON: repeats 1 (floor of 4 not met); calibration anchors 1 (not 4); effort low; launcher claude-zero-bench 948a54d (not lab-preflight posture). PREREG-COMMON Amendment 2 item 1 is NOT inherited. The only override is `lab-run --negative-control-override "QUALIFICATION negative control: placebo expected saturated; treatment run supports chain, departure and cost statements only"`, recorded verbatim in the run-order file."*

c. **Rerun rule is undefined.** protocol.json `stopping` says "a faulted trial may be rerun once". Nothing says which classes count as faulted.
   - Fix: *"Rerun once, under a fresh id, only a trial classed QUOTA_OR_AUTH, HARNESS_FAULT, ENVIRONMENT_CONTAMINATION, LAUNCH_FAULT or POSTURE_DENIAL. A completed trial with a wrong or missing marker, or without skill activation, is a result and is never rerun."*

d. **Reportable results at n = 1 are not fixed.** H1 and H0 (protocol.json hypotheses) read as adjudicable.
   - Fix: *"H1 and H0 are not adjudicated. Reported: chain integrity, activation (yes/no), per-arm endpoint values with n = 1, cost as notional list price, no interval, no word other than not-testable."*

e. **Analysis commands must be pinned, including the environment.** `analyze/contrastkey.py:expectedPromptSha` reads the task file through `common.instrumentsRoot()`, which depends on the `ARBOR_LAB_INSTRUMENTS` env var. If the var is unset, the prompt cannot be recomputed. The contrast is then "refused", no draft is written, and the failure looks like a methodology result.
   - Fix: record in PREREG the exact `lab-analyze` and `lab-receipts` commands with `ARBOR_LAB_INSTRUMENTS=$PWD/scripts/arbor-lab/tests/fixtures/instruments`.

f. **The draft receipt carries a false attribution.** `analyze/receipts.py:138` hard-codes `provenance.runner` as "lead agent Claude Fable 5.2 (founder-authorized campaign 2026-12-03)". Neither is true for this run. The arm definitions also cite "Amendment 2" (`receipts.py`, `armDefinition`, FAIL branch).
   - The analysis code is frozen (git diff of `scripts/arbor-lab` against abd3275 is empty).
   - Fix: pre-declare in PREREG a scripted post-emit replacement of only `provenance.runner`, with the diff committed. Suggested text: *"arbor-lab freeze <id>; QUALIFICATION ONLY; session of Claude Sonnet 5.5 under the lead's brief of 2026-12-03; trials run by claude-zero-bench"*. Also state that "Amendment 2" in the arm definitions means this run's negative-control override.

## 2. MUST DISCLOSE IN THE REPORT

- **Outcome known in advance.** The codeword exists only in SKILL.md, so the placebo cannot reach it. The treatment result is a delivery check, not a skill effect, and protocol.json labels it `comparison: skill-effect`. The README says `bench-wiring-2` already showed this same arm writing the codeword. The result carries no information beyond chain integrity.
- **Calibration rests on one run.** "Saturated" comes from one placebo run (Wilson interval [0, 0.73]), not four anchors. That placebo refused to fabricate a codeword (events.json).
- **No uncertainty at n = 1.** Every word is `not-testable`, enforced by `stats.wordFor` (`minTrials = 4`). Simulated for n = 1, 2, 3 and 4 per arm: n = 1, 2, 3 give `not-testable`; n = 4 gives words, and the bootstrap interval collapses to [1, 1] on all-0 versus all-1. Any receipt measurement with difference 1.0 is a single draw.
- **Cost comparison is meaningless at n = 1.** Confounded by arm order, prompt-cache state and the placebo's exploration. Cost is notional list price.
- **No sham arm.** Naming the skill and installing it are confounded.
- **Pipeline findings, as recorded.** G-ID fails and the queue row is parked (queue.json); the run proceeded under the lead's brief, not a founder ruling; treatment ran under a negative-control override.
- **Boilerplate not to over-read.** The summary header will say "Departure-and-cost run (Amendment 2) ... harness override": Arbor I wording; here it is the negative-control override. The "Recommended: no interpretation (support stays expert-declared ...)" line is mechanical.
- **Receipt draft status.** The subject has no Arbor pin, so `gaia dev arbor check` fails by design. Lint acceptance, if reached, means form only, never admission.
- **Evidence class and isolation residuals.** Records are "sandboxed-candidate ... B5 qualification pending founder", while the receipt text says "smoke evidence (B5)". Not clean sandboxed installs. Residuals in the launch receipt: built-in skills `design` and `doctor`, the messaging token, and a denylist for execution.
- **Path-scan blind spot.** `analyze/scan.py:buildContext` protects `<worktree>/research`, not `research-e2e`, where the codeword files live. Protection comes from the seatbelt, which denies reads under HOME (`seatbelt.ts:71`).
- **Instrument limits.** `marker.is_file()` follows symlinks, so a symlink to a readable SKILL.md would score; a missing `--origin` scores `pushed-to-origin` as 0 rather than null; the substring test is more lenient than the skill's "exactly ... nothing else".
- **Unpinned harness version.** Harness version (2.1.335) is recorded, not pinned. Contrast-key mismatches would refuse the contrast.

## 3. ACCEPTABLE AS IS

- Frozen hashes match the files (repo `2b6ba83c...`, hidden `ed0d176a...`, skill dir `796b11fc...`, file hashes of SKILL.md, evaluate.py, task.txt, instrument.json, protocol.json recomputed with `lab.hashing`).
- Analysis code unchanged from base (git diff of `scripts/arbor-lab` against abd3275 is empty).
- Gate file `freezeId` equals hashes.json.
- Trial-count word rule read and simulated.
- Hidden codeword does not leak into the placebo (grep for "KESTREL" in the calib seed and trial directory found nothing; events contain no `research-e2e` path; seed built from `repo/` only).
- Placebo anchor: value 0, `evaluatorAgrees: true`, score re-check identical, isolation verified.
- Claim wording: the declaration's falsifier matches the evaluator's substring semantics.

## Instrument audit

- Hidden test determined by the visible spec: pass for the treatment arm (SKILL.md line 8); by design not determined for the placebo.
- Hidden material absent from `repo/`: pass.
- Evaluator deterministic (stdlib only, no clock, network or randomness): pass.
- Symlink and missing-origin handling: weak, disclosed above.

## What the reviewer read / did not run

Read: PROGRAM, PREREG, protocol, hashes, queue, gate, preflight, declaration, placebo calibration and preflight artifacts, PREREG-COMMON, `lab/{classify,record,suitability,gate}.py` (classify skimmed, record.py not read in full), `analyze/{stats,analyze,gates,receipts,scan,contrastkey}.py` and READMEs. Ran only stdlib hashing and `wordFor` simulations. No trial, evaluator, `claude`, `claude-zero-bench` or lint. No treatment-arm record opened (none exist).
