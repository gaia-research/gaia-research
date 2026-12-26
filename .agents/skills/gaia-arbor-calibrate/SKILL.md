---
name: gaia-arbor-calibrate
description: >-
  Calibration stage of the Arbor research pipeline: verifies the protocol's instrument commands
  with lab-preflight, then runs the placebo calibration of each frozen experiment with
  lab-calibrate, both through the canonical launcher claude-zero-bench. Every calibration ends in
  exactly one fixture-suitability class (invalid, saturated, inconclusive, informative); only
  informative opens treatment arms. The first outcome of a cell stands and is never re-drawn.
  Covers the bounded headroom search and the pre-registered negative-control override. Use for
  "calibrate this experiment", "run the placebo gate", "the gate failed, what now".
---

# gaia-arbor-calibrate

Stage 5 of `gaia-arbor-full-pipeline`. Calibration asks one question before any skill arm runs:
can this fixture, model and effort show a difference of the declared size in either direction at
the planned n? Rules: Arbor I `PREREG-COMMON.md` ("Calibration", Amendments 2 and 4); harness:
`scripts/arbor-lab/README.md` ("The launcher boundary", "Fixture suitability").

**Canonical-launcher rule.** Every trial, the preflight probe and the calibration runs included,
is launched by `claude-zero-bench` (founder brief 2026-12-03). arbor-lab has no native launch path:
without the launcher the commands refuse, and you never launch `claude` yourself instead. Use the
installed release on PATH (`~/.local/bin/claude-zero-bench`, built clean from gaia-skill-heaven
7de342d or later: launch receipt v2, smoke the top class); `ARBOR_LAB_BENCH` is only for the test double. Calibration and the preflight
probe run on the protocol's placebo arm in its declared variant: `route-matched` by default (kind
`route-matched-placebo`, the curated route the skill arms ride), so the baseline is measured on the
same route and residual surface as the treatment arms.

## When to use

- An experiment is frozen and committed (`hashes.json`) and has no `gate-<model>.json` for the
  model you are about to run.

## Inputs

- `experiments/<exp>/protocol.json` with its `calibration`, `permissions` and `suitability` blocks
  (`gaia-arbor-experiment-plan`); the model id. The effort is in the protocol.

## Preconditions

- Authorization and quota for the calibration runs are recorded (H1).
- No `experiments/<exp>/STOP` file exists; the freeze matches the disk (both commands re-verify).
- `claude-zero-bench --version` answers.

## Suitability classes

Exactly one per calibration, by the protocol's frozen `suitability` rule (`lab/suitability.py`):

| class | meaning | next |
|---|---|---|
| `invalid` | a run is an excluded fault, unverified or contaminated, a value is missing, the evaluator disagreed with itself on a re-check, or fewer than `n` runs | fix the cause through an amendment and refreeze; the outcome is still reported |
| `saturated` | every counted value sits at one bound, or the baseline's 90% interval lies wholly outside the discriminating band | a finding: no headroom on this cell |
| `inconclusive` | the interval straddles a band edge, or the planned n cannot resolve the minimum difference | raise the planned n or the minimum difference by amendment, or stop |
| `informative` | the interval lies inside the band and the planned n resolves the minimum difference | treatment arms may run |

Only `informative` opens the treatment arms. For any other class the gate file's reason reads
"suitability class <class>: lab-run will refuse the treatment arms (arms with skills) for this
cell; only a pre-registered --negative-control-override runs them". It describes what `lab-run`
will do, not the model. Gate files written before 2026-12-04 say "treatment arms refuse"; same
meaning.

**Fixtures where the skill is necessary cannot pass the gate.** When the measured behaviour can
only happen with the skill (the nonce codeword of `kestrel-marker`, a file only the skill knows to
write), the placebo scores 0 of n on every anchor. Every value at the low bound is `saturated`, so
the gate is FAIL by design, at any n. Such a fixture is still useful: it shows that the pipeline
admits, activates and measures a skill. Its only route to the treatment arms is the
negative-control override (step 7), and it must be pre-registered: `suitability.negativeControl:
true` in the protocol and the reason in the pre-registration, both before the first anchor. A
reader of the result must see "saturated, run under `NEGATIVE_CONTROL_OVERRIDE`", never a pass.

**How many anchors (`calibration.n`).** The formal minimum is 1: the gate needs one counted anchor
run, and `protocol.validate` refuses less. A qualification study uses 2
(`protocol.QUALIFICATION_CALIBRATION_N`; `lab-freeze` and `lab-run` warn on any other n, and a
different n is a row in the pre-registration's deviations table). A research study takes n from
the instrument's audited calibration statement (Arbor I: 4 placebo anchors) and fixes it before
the first anchor.

## Steps

1. **Permission preflight**, once per freeze and model:
   `scripts/arbor-lab/bin/lab-preflight experiments/<exp>/protocol.json --model <id>`.
   One placebo probe trial through the launcher (the placebo arm in its declared variant) asks the agent to run each declared
   `permissions.instrumentCommands` probe once. It writes `preflight-permissions.json`: PASS only
   when every declared command was attempted and none was denied. With no declared commands it
   writes PASS and launches nothing. A FAIL means the posture blocks the instrument: change the
   instrument or the protocol by amendment, never the posture by hand.
2. **Calibrate.**
   `scripts/arbor-lab/bin/lab-calibrate experiments/<exp>/protocol.json --model <id> [--concurrency 1]`.
   It runs the calibration arm `n` times (records in `trials-calib/`), re-runs the evaluator on each
   workspace, applies the calibration rule and the suitability rule, and writes
   `gate-<model>.json` with `status` and `suitability {class, reasons, band, baseline,
   halfWidthAtPlannedN}`. PASS means the rule passed and the class is `informative`. Exit 0 PASS,
   1 FAIL. A FAIL's reasons name the rule's outcome and, for a non-informative class, that
   `lab-run` will refuse the treatment arms. It prints the class only; `--show-values` prints the per-run values. Keep concurrency 1
   when an endpoint is seconds or cost and state it in the report.
3. **Read only the gate file.** It holds placebo values, not treatment endpoints, so reading it
   does not break H4. Report every gate with its class and anchor values (Amendment 2 item 6).
4. **On PASS (informative)** the matrix may run: `gaia-arbor-benchmark` or `gaia-arbor-pair`.
5. **On saturated** record the finding: the placebo already shows the careful behaviour (or never
   shows the target one), so the claimed direction has no headroom. It belongs in the "will not
   work" ledger with the same care as a positive finding (B4). Do not change the task text, rerun
   the calibration or run the matrix "to finish it" (H3).
6. **Bounded headroom search, only by a dated amendment written before it runs** (Amendment 2 is
   the worked example): another effort level, another model, or one audited pressure variant per
   construct. Each new cell is calibrated first and runs a matrix only when informative. The
   amendment states the terminal stop.
7. **Negative-control override.** Treatment arms on a non-informative fixture run only when the
   protocol pre-registered `suitability.negativeControl: true` (a study whose point is to show a
   null or a departure on a saturated fixture), with
   `scripts/arbor-lab/bin/lab-run ... --negative-control-override "<reason>"`. The reason goes into
   the run-order file and every record says `NEGATIVE_CONTROL_OVERRIDE`. Such runs can show whether a
   skill arm departs from the placebo and what it costs; they cannot show that a skill causes a
   behaviour the placebo already shows. There is no other bypass (`--allow-ungated` is gone).

## Outputs

- `experiments/<exp>/preflight-permissions.json`, `preflight-trials/` (when commands are declared).
- `experiments/<exp>/gate-<model>.json` and `trials-calib/`, committed by the lead.
- A gate table with the suitability class per cell in the amendments or campaign report.

## Failure states

- **`claude-zero-bench was not found` / does not answer.** Install the release on PATH. Never
  launch `claude` directly.
- **STOP written with QUOTA_OR_AUTH: launcher refused `AUTH_UNAVAILABLE`.** The shell running
  `lab-preflight` / `lab-calibrate` cannot reach the operator's login, typically a Herdr pane or new
  shell without `CLAUDE_CONFIG_DIR` (the launcher looks at `--operator-config-dir`, then
  `$CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, then `$CLAUDE_CONFIG_DIR`, then `~/.claude`). Pass it
  explicitly: `--operator-config-dir <dir>` on the command (resolve the dir in the orchestrator's
  shell), or `export CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR=<dir>` first, or `--auth-token-file <0600
  file>` (a token the operator made once with `claude setup-token`). Then remove STOP with a log line and rerun:
  the refused trial is not complete and runs again. Never start a plain `claude` session instead.
- **STOP written with ENVIRONMENT_UNAVAILABLE.** The launcher refused because no trial can run
  here (`CONFINEMENT_UNAVAILABLE`, `HARNESS_MISSING`, `HARNESS_VERSION_UNREADABLE`,
  `PROXY_FAILED`, `ANCESTOR_CONTAMINATED`, `TRIAL_ROOT_UNUSABLE`). Fix the environment, check with
  `claude-zero-bench plan --spec <experiments/<exp>/launch-requests/<trial-id>.json>`, remove STOP
  with a log line, rerun.
- **A calibration run is LAUNCH_FAULT.** The launch receipt was missing, unverifiable or unclean
  (reasons in the record's `isolation.reasons`, including a not-met `launcher-commit-clean` from a
  dirty or unknown launcher build, or a route or placebo variant that does not match the arm); the
  class is `invalid`. Fix the launcher side,
  refreeze if `lab/` changed, and report the first outcome.
- **Preflight FAIL with a posture denial.** The adopted posture `dontAsk-allowlist` blocks an
  instrument command. Do not calibrate.
- **STOP written, no gate file.** QUOTA_OR_AUTH. Launch nothing until the window resets.
- **Freeze differs.** Something under the freeze changed. Find it; no refreeze without an amendment.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline`, H3 above all: the first outcome of a cell stands.

## Ownership

gaia-research: gates are part of the method and are frozen with the experiment's records.

## Next stage

Informative: `gaia-arbor-benchmark` (single skill) or `gaia-arbor-pair` (pair or suite). Any other
class without a pre-registered negative control: `gaia-arbor-verify`, with the class as the finding.
