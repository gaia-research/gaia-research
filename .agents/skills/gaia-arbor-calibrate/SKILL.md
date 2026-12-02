---
name: gaia-arbor-calibrate
description: >-
  Calibration stage of the Arbor research pipeline: confirms the launch posture with lab-preflight,
  then runs the placebo calibration gate of each frozen experiment with lab-calibrate. The first
  gate outcome of an (instrument, model, effort) cell stands and is never re-drawn; a failed gate
  is a saturation finding that ends the claimed-direction test for that cell. Covers the bounded
  headroom search with its terminal stop and what departure-and-cost runs can and cannot show.
  Use for "calibrate this experiment", "run the placebo gate", "the gate failed, what now".
---

# gaia-arbor-calibrate

Stage 5 of `gaia-arbor-full-pipeline`. A calibration gate asks one question before any skill arm
runs: does the no-skill placebo leave room for the claimed effect on this instrument, model and
effort? Rules: Arbor I `PREREG-COMMON.md` ("Calibration", Amendments 2 and 4); harness behaviour:
`scripts/arbor-lab/README.md`; the reason it exists: pair runbook addendum item 0.

## When to use

- An experiment is frozen and committed (`hashes.json`) and has no `gate-<model>.json` for the
  model you are about to run.

## Inputs

- `experiments/<exp>/protocol.json` with its `calibration` block; the model id; the effort is in
  the protocol.

## Preconditions

- Authorization and quota for the anchor runs (four per cell by default) are recorded (H1).
- No `experiments/<exp>/STOP` file exists.
- The freeze matches the disk (`lab-calibrate` re-verifies and refuses otherwise).

## Steps

1. **Preflight, once per machine, runtime version and harness version**, before the experiments
   that use it are frozen. From the gaia-research root:
   `scripts/arbor-lab/bin/lab-preflight --models claude-haiku-5-5,claude-sonnet-5-5`.
   It writes `scripts/arbor-lab/receipts/preflight-<UTC>.json` and the adopted posture in
   `lab/launch-defaults.json`. Read its probe table and named leaks; they are repeated in every
   report. A new preflight invalidates every freeze, so if you run one after freezing, refreeze
   before any anchor (`gaia-arbor-experiment-plan`, amendment discipline). Skip this step when a
   current receipt exists.
2. **Run the gate.**
   `scripts/arbor-lab/bin/lab-calibrate experiments/<exp>/protocol.json --model <id> [--concurrency 1]`.
   It runs the calibration arm `n` times (records in `trials-calib/`), applies the rule, writes
   `gate-<model>.json` with `status` PASS or FAIL, the rule text and the per-run values. Exit 0 is
   PASS, 1 is FAIL. Keep concurrency 1 when an endpoint is seconds or cost; a boolean behaviour primary may run at
   concurrency 3 if the lead says so. Either way, state the concurrency in the report.
3. **Read only the gate file.** It holds placebo values, not treatment endpoints, so reading it
   does not break H4. Report every gate, pass or fail, with its anchor values (Amendment 2 item 6).
4. **On PASS**, the matrix may run: `gaia-arbor-benchmark` or `gaia-arbor-pair`.
5. **On FAIL**, record the saturation as a finding: for this cell, the placebo already shows the
   careful behaviour (or never shows the target one), so the claimed direction has no headroom.
   It belongs in the "will not work" ledger with the same care as a positive finding (B4). No
   claim-direction contrast is reported as tested for that cell. Do not change the task text, do
   not rerun the gate, do not run the matrix "to finish it" (H3).
6. **Gate exceptions** run only if the protocol `notes` fixed them before the gate (Amendment 1
   item 3). Their records carry `UNGATED_OVERRIDE`; the analysis gives words only where the
   exception says so.
7. **Bounded headroom search, only by a dated amendment written before it runs** (Amendment 2 is
   the worked example). It may add, for the same construct: another effort level, another model,
   or one pressure variant per construct (the audited fixture plus one sentence that pushes against
   the careful step, written by a model not under test and audited before any skill arm). Each new
   cell gets its own gate first and a matrix only on PASS. The amendment states the terminal stop
   (no third instrument candidate per construct, no further effort level, no other model) and the
   search ends there (Amendment 2 item 5, Amendment 4).
8. **Departure-and-cost runs on a saturated cell** are allowed only when fixed in an amendment
   before they run, with `scripts/arbor-lab/bin/lab-run ... --allow-ungated` (records say
   `UNGATED_OVERRIDE`). They can show whether a skill arm departs from the placebo's behaviour by the
   margin, in either direction, and what the skill arm costs against the placebo (margin 25% of the
   control mean). They cannot show that a skill causes a behaviour the placebo already shows, and no
   report or receipt may say they do.

## Outputs

- `scripts/arbor-lab/receipts/preflight-<UTC>.json` (when step 1 ran).
- `experiments/<exp>/gate-<model>.json` and `experiments/<exp>/trials-calib/`, committed by the lead.
- A gate table in the pre-registration amendments or campaign report (Amendment 4 shows the shape).

## Failure states

- **Exit 1 with a null endpoint, an excluded fault class or fewer than `n` countable runs.** The
  harness counts that as FAIL. It stands. If the cause was a harness fault, record it; a fixed
  harness means a new preflight and refreeze, and the cell's first outcome is still reported.
- **STOP written, no gate file.** QUOTA_OR_AUTH. Launch nothing until the window resets; the
  partial anchors in `trials-excluded/` are kept.
- **`lab-calibrate` refuses: freeze differs.** Something under the freeze changed. Find out what;
  do not refreeze to get past it without an amendment.
- **Preflight probe (c)-style failure** (fresh HOME does not authenticate). Keep the real HOME as
  the adopted posture does and list the leak; never copy credentials into a trial directory.

## Authority and hard stops

H1 to H7 of `gaia-arbor-full-pipeline`, H3 above all: the first gate outcome of a cell stands.

## Ownership

gaia-research: gates are part of the method and are frozen with the experiment's records.

## Next stage

On PASS: `gaia-arbor-benchmark` (single skill) or `gaia-arbor-pair` (pair or suite). On FAIL with
no pre-fixed exception: `gaia-arbor-verify`, with the saturation as the finding.
