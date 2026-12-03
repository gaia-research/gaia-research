---
name: gaia-arbor-benchmark
description: >-
  Execution stage of the Arbor research pipeline for a single-skill experiment: runs the frozen
  matrix with lab-run, every trial launched by the canonical launcher claude-zero-bench (no native
  path), only on an informative fixture (interleaved arm order written before the first trial,
  resumable, stops on the first quota or auth failure, quiet by default) without reading any
  treatment endpoint, then scores it with the
  arbor-lab analysis tools only after the analysis code is committed. Produces workstation smoke
  evidence (B5), not a benchmark result. Use for "run the matrix", "resume the runs after the quota
  stop", "score the experiment".
---

# gaia-arbor-benchmark

Stage 6 of `gaia-arbor-full-pipeline` for single-skill designs (pairs and suites:
`gaia-arbor-pair`, which uses the same commands). Harness: `scripts/arbor-lab/README.md`. Analysis
tools: `scripts/arbor-lab/analyze/README.md`; they are being extended, so take exact flags from that
README and `--help`, not from this file. Despite the name, nothing run on a workstation is a
benchmark result (H2).

**Canonical-launcher rule.** `lab-run` hands every trial to `claude-zero-bench` (founder brief
2026-12-03) and verifies its launch receipt; a missing, unverifiable or unclean receipt makes the
trial LAUNCH_FAULT, excluded. Without the launcher `lab-run` refuses. Never launch `claude` directly
and never edit a receipt.

## When to use

- `experiments/<exp>/gate-<model>.json` says PASS for the current `freezeId`, which means the
  fixture-suitability class is `informative` (`gaia-arbor-calibrate`), and
  `preflight-permissions.json` says PASS for the same freeze. The one exception is a protocol that
  pre-registered `suitability.negativeControl: true` (step 2).

## Inputs

- `experiments/<exp>/protocol.json` (frozen, committed), the model id, the repeats from the
  protocol or a recorded quota cut.

## Preconditions

- The gate file, `preflight-permissions.json` and `hashes.json` carry the same `freezeId`.
- `claude-zero-bench --version` answers: the installed release on PATH
  (`~/.local/bin/claude-zero-bench`, built clean, release 948a54d or later). `ARBOR_LAB_BENCH` is
  only for the test double.
- Quota for `arms × repeats` trials is authorized (H1). Tonight a trial took under a minute and
  about one cent of notional list price on Haiku; that is a list price, not a charge.
- No `experiments/<exp>/STOP`.

## Steps

1. **Write the order first** (optional but useful for review), from the gaia-research root:
   `scripts/arbor-lab/bin/lab-run experiments/<exp>/protocol.json --models <id> --order-only`.
   It writes `run-order-<UTC>.json` and launches nothing. Order is shuffled per repeat block from
   `sha256(freezeId|model|repeat)`, so raising `--repeats` later never reorders earlier blocks.
2. **Run the matrix.**
   `scripts/arbor-lab/bin/lab-run experiments/<exp>/protocol.json --models <id> [--repeats N] [--concurrency 1]`.
   Quiet by default: progress lines carry the trial id, failure class and wall time; endpoint values
   go to files only, so H4 holds without filtering. Never pass `--show-endpoints` on a matrix. Exit
   3 means STOP. Run long matrices in the background.
   It refuses every arm with skills unless the model's gate is PASS (informative). Only a protocol
   that pre-registered `suitability.negativeControl: true` may run them anyway, with
   `--negative-control-override "<reason>"`; the reason is written into the run-order file and
   every record says `NEGATIVE_CONTROL_OVERRIDE`. There is no other bypass. Keep concurrency 1 when
   seconds or cost is an endpoint and state the concurrency in the report; under
   `launch.confinement: disclosed-none` concurrency above 1 is refused.
3. **Do not read endpoints while it runs or after (H4).** Do not open `trials/*/score.json`,
   `record.json` endpoints, `final.diff`, `events.json` or the raw streams of treatment trials. You
   may read: the run-order file, `trial-dirs.json`, the exit code, and the closing summary `lab-run`
   prints per model and arm (records, excluded, posture denials, construct denials, recorded Claude
   Code versions) and one contrast-key line per model and route. A mix of versions is not a fault
   (the harness is not pinned); the analysis reports it per contrast. "one contrast key across N
   counting records" is the normal line. When it reports more than one key (built-in slash-command
   lists occasionally vary between launches), the line names the trials outside the largest key:
   rerun exactly those with `... --rerun-trials <id,id>` (old records move to `trials-excluded/`;
   disclose it). Never pool across keys; the analysis refuses such a contrast anyway.
4. **Resume after a stop.** On the first QUOTA_OR_AUTH, `lab-run` writes `experiments/<exp>/STOP`,
   launches nothing more and exits 3. After the usage window resets, the lead removes STOP and
   writes one line in the campaign log saying when and why; then rerun the same command. Trial ids
   with a complete record are skipped; the quota record moves to `trials-excluded/`.
5. **Faults.** HARNESS_FAULT, ENVIRONMENT_CONTAMINATION, LAUNCH_FAULT, POSTURE_DENIAL,
   CONSTRUCT_DENIAL (under `constructDenials: exclude`) and QUOTA_OR_AUTH records do not count.
   HARNESS_FAULT, ENVIRONMENT_CONTAMINATION and LAUNCH_FAULT are rerun at most once:
   `... --rerun-faults`. A POSTURE_DENIAL means the preflight missed an instrument command: stop and
   report it. The rerun reuses the trial id (old record kept in
   `trials-excluded/`); disclose that. SKILL_GAP, RUNTIME_LIMITATION, SKILL_FAILURE,
   COMPATIBILITY_CONFLICT and AGENT_NONCOMPLIANCE are results and stay in.
6. **Wait for the analysis commit.** Scoring starts only when the analysis code is committed and
   its commit is recorded in the pre-registration (Arbor I Amendment 3 item 12 records that this
   was weaker than freezing it before the trials; do better when you can: commit it before the
   first treatment trial).
7. **Score, from the gaia-research root:**
   - `scripts/arbor-lab/tools/lab-scan experiments/<exp>/protocol.json` (contamination scan,
     `analysis/contamination.json`);
   - `scripts/arbor-lab/tools/lab-analyze experiments/<exp>/protocol.json --model <id>`
     (`analysis/summary-<id>.json`, `summary-<id>.md`, `trials-<id>.jsonl`).
   The tools apply the pre-registered rules only: counting trials in their assigned arm, turn-limit
   trials out of the primary row and in the sensitivity row, null as missing, the bootstrap
   interval, the margins and the fixed words, gate exceptions from the protocol `notes`. Check in
   the analyze README that the Amendment 3 overlays (dangling sibling calls as SKILL_GAP, the path
   scan of item 3, joint endpoints) are implemented in the committed version; if one is not, say so
   in the report rather than applying it by hand. For launcher-made trials each contrast also
   carries a contrast-key verdict: `matched` (one arm key, every prompt the pre-registered one) or
   `refused` (its words become `not-testable`, no receipt draft is written, and the trials to rerun
   are listed).
8. **Hand over** to `gaia-arbor-verify`. Do not write any sentence about what a number means for a
   skill; the summary markdown is numbers only.

## Outputs

- `experiments/<exp>/run-order-<UTC>.json`, `trials/<trial-id>/` (launch.json, launch-receipt.json,
  events.json, score.json, final.diff, record.json, schema trial/v2 with the receipt's verdicts and
  a derived evidence class), `trials-excluded/`, `trial-dirs.json`, `launch-requests/` (arm specs).
- After the analysis commit: `experiments/<exp>/analysis/` (contamination, summaries, trials JSONL).
- Raw streams and workspaces stay under the runs root (`$ARBOR_LAB_RUNS`), outside the repository.

## Failure states

- **Exit 3, STOP written.** Quota or auth. Do not retry blindly; see step 4.
- **`lab-run` refuses: launcher not found.** Install the `claude-zero-bench` release on PATH. Never
  fall back to launching `claude`.
- **`lab-run` refuses the model (no PASS gate, or class not informative, for the current freeze).**
  Calibrate (`gaia-arbor-calibrate`). The negative-control override exists only for a protocol that
  pre-registered it. Never write a gate file by hand.
- **LAUNCH_FAULT records.** `record.json` `isolation.reasons` names what the receipt failed
  (unclean check, unmasked contamination, inventory mismatch, missing private TMPDIR, a not-met
  `launcher-commit-clean` from a dirty or unknown launcher build, a route or placebo variant that
  does not match the arm, a contrast key whose sha256 does not verify). Fix the launcher side;
  rerun once with `--rerun-faults`.
- **Contrast key refused in the analysis.** The summary names the differing key fields and the
  trials outside the largest key; rerun those with `--rerun-trials` and analyse again.
- **Freeze differs, STOP written mid-run.** A frozen file changed. Nothing more launches. Find the
  change; see the amendment discipline in `gaia-arbor-experiment-plan`.
- **Exclusion counts uneven across arms.** Report them beside every contrast; uneven exclusion can
  bias a contrast and is itself a finding for `gaia-arbor-verify`.
- **Disk nearly full.** Raw streams are gzipped after scoring; workspaces are under the runs root.
  Stop launching before the disk fills; a half-written record is a HARNESS_FAULT.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline`; H4 is the one this stage most often tests.

## Ownership

gaia-research: trial records, run orders and analysis outputs are research artifacts and are the
provenance a receipt hashes.

## Next stage

`gaia-arbor-verify`.
