---
name: gaia-arbor-benchmark
description: >-
  Execution stage of the Arbor research pipeline for a single-skill experiment: runs the frozen
  matrix with lab-run (interleaved arm order written before the first trial, resumable, stops on
  the first quota or auth failure) without reading any treatment endpoint, then scores it with the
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

## When to use

- `experiments/<exp>/gate-<model>.json` says PASS for the current `freezeId`, or the protocol
  `notes` fix a gate exception and an amendment authorizes the ungated run.

## Inputs

- `experiments/<exp>/protocol.json` (frozen, committed), the model id, the repeats from the
  protocol or a recorded quota cut.

## Preconditions

- The gate file and `hashes.json` carry the same `freezeId`.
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
   `lab-run` prints every finished trial's endpoint values to stdout (`done ... endpoints={...}`),
   which breaks H4 for treatment arms. Pipe it so those lines are never shown, for example
   `... 2>&1 | grep -v 'endpoints='`, or send stdout to a file you do not open. The pipe hides
   `lab-run`'s exit code (3 means STOP): read the final `finished:` line and check that
   `experiments/<exp>/STOP` does not exist. 36 trials at concurrency 3 took about 4 minutes, so
   run it in the background.
   Without a PASS gate it refuses; `--allow-ungated` is used only where an amendment fixed it, and
   every record then says `UNGATED_OVERRIDE`. Keep concurrency 1 when seconds or cost is an
   endpoint, and say in the report which concurrency ran (with more than 1, sibling trial
   directories are listable: README leak 8).
3. **Do not read endpoints while it runs or after (H4).** Do not open `trials/*/score.json`,
   `record.json` endpoints, `final.diff`, `events.json` or the raw streams of treatment trials. You
   may read: the run-order file, `trial-dirs.json`, the exit code, and the per-arm exclusion counts
   `lab-run` prints at the end.
4. **Resume after a stop.** On the first QUOTA_OR_AUTH, `lab-run` writes `experiments/<exp>/STOP`,
   launches nothing more and exits 3. After the usage window resets, the lead removes STOP and
   writes one line in the campaign log saying when and why; then rerun the same command. Trial ids
   with a complete record are skipped; the quota record moves to `trials-excluded/`.
5. **Faults.** HARNESS_FAULT, ENVIRONMENT_CONTAMINATION and QUOTA_OR_AUTH records do not count and
   are rerun at most once: `... --rerun-faults`. The rerun reuses the trial id (old record kept in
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
   in the report rather than applying it by hand.
8. **Hand over** to `gaia-arbor-verify`. Do not write any sentence about what a number means for a
   skill; the summary markdown is numbers only.

## Outputs

- `experiments/<exp>/run-order-<UTC>.json`, `trials/<trial-id>/` (launch.json, events.json,
  score.json, final.diff, record.json), `trials-excluded/`, `trial-dirs.json`.
- After the analysis commit: `experiments/<exp>/analysis/` (contamination, summaries, trials JSONL).
- Raw streams and workspaces stay under the runs root (`$ARBOR_LAB_RUNS`), outside the repository.

## Failure states

- **Exit 3, STOP written.** Quota or auth. Do not retry blindly; see step 4.
- **`lab-run` refuses the model (no PASS gate for the current freeze).** Either calibrate (`gaia-arbor-calibrate`) or, if an amendment fixed
  an ungated run, pass `--allow-ungated`. Never write a gate file by hand.
- **Freeze differs, STOP written mid-run.** A frozen file changed. Nothing more launches. Find the
  change; see the amendment discipline in `gaia-arbor-experiment-plan`.
- **Exclusion counts uneven across arms.** Report them beside every contrast; uneven exclusion can
  bias a contrast and is itself a finding for `gaia-arbor-verify`.
- **Disk nearly full.** Raw streams are gzipped after scoring; workspaces are under the runs root.
  Stop launching before the disk fills; a half-written record is a HARNESS_FAULT.

## Authority and hard stops

H1 to H7 of `gaia-arbor-full-pipeline`; H4 is the one this stage most often tests.

## Ownership

gaia-research: trial records, run orders and analysis outputs are research artifacts and are the
provenance a receipt hashes.

## Next stage

`gaia-arbor-verify`.
