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
  (`~/.local/bin/claude-zero-bench`, built clean, release 7de342d or later: launch receipt v2).
  `ARBOR_LAB_BENCH` is only for the test double.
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
   The launcher reads the operator's login from one config dir: `--operator-config-dir <dir>`,
   else `$CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, else `$CLAUDE_CONFIG_DIR`, else `~/.claude`
   (the receipt records which). A fresh shell or a Herdr pane does not inherit `CLAUDE_CONFIG_DIR`:
   resolve the dir in the orchestrator's shell and pass `--operator-config-dir <dir>` to `lab-run`,
   or export `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR` in the pane, or pass `--auth-token-file <0600
   file>`. Without a usable login the launcher refuses with `AUTH_UNAVAILABLE`; `lab-run` then
   records QUOTA_OR_AUTH, writes STOP and launches nothing more. Never start a plain `claude`
   session to fix it.
   For a fixture instrument, prefix every command with `ARBOR_LAB_INSTRUMENTS=<root>` (or pass
   `--instruments-root <root>`), the same root the experiment was frozen with.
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
     (`analysis/summary-<id>.json`, `summary-<id>.md`, `trials-<id>.jsonl`);
   - `scripts/arbor-lab/tools/lab-receipts experiments/<exp>/protocol.json --model <id>
     [--runner "lead agent <model name>, authorized by <brief>"]` (drafts; `provenance.runner` names
     the protocol's `runner` or `--runner`, plus the launcher and Claude Code versions read from the
     records; "lead not recorded" when neither is given).
   All three take `--instruments-root` (or `ARBOR_LAB_INSTRUMENTS`) for a fixture instrument; they
   warn when the instrument cannot be read.
   The tools apply the pre-registered rules only: counting trials in their assigned arm, turn-limit
   trials out of the primary row and in the sensitivity row, null as missing, the bootstrap
   interval, the margins and the fixed words, gate exceptions from the protocol `notes`. Check in
   the analyze README that the Amendment 3 overlays (dangling sibling calls as SKILL_GAP, the path
   scan of item 3, joint endpoints) are implemented in the committed version; if one is not, say so
   in the report rather than applying it by hand. For launcher-made trials each contrast also
   carries a contrast-key verdict: `matched` (one launcher `contrast.keySha256`, every trigger the
   pre-registered one, the arm-key cross-check agreeing; v1-receipt records: one arm key) or
   `refused` (its words become `not-testable`, no receipt draft is written, and the trials to rerun
   are listed).
8. **Hand over** to `gaia-arbor-verify`. Do not write any sentence about what a number means for a
   skill; the summary markdown is numbers only.

## Watching a run in a Herdr pane

The Herdr skill `herdr-benchmark-pane` (operator copy `~/.agents/skills/herdr-benchmark-pane`, repo
copy in gaia-skill-heaven `packages/core/skills/`) shows arms running in visible panes. For an
Arbor experiment the recorded unit is a `lab-run` trial, not a bare launcher call:

- **To watch a recorded run, run `lab-run` itself in one pane.** It interleaves the arms in the
  pre-registered order, so one pane shows the whole matrix:
  ```bash
  herdr status                                   # server.status must be running
  PANE=$(herdr pane split --current --direction right --ratio 0.5 --cwd "$PWD" \
    | python3 -c "import sys,json; print(json.load(sys.stdin)['result']['pane']['pane_id'])")
  OPCFG="$CLAUDE_CONFIG_DIR"                     # resolved in the orchestrator's shell, not the pane's
  herdr pane send-text "$PANE" 'echo CFG=[$CLAUDE_CONFIG_DIR]
  '                                              # empty in a new pane: pass the login explicitly
  herdr pane send-text "$PANE" "scripts/arbor-lab/bin/lab-run experiments/<exp>/protocol.json --models <id> --operator-config-dir $OPCFG
  "
  herdr pane read "$PANE"                        # progress lines only: trial id, class, wall time
  herdr pane close "$PANE"                       # after the closing summary has been read
  ```
  Use `send-text` (with the newline inside the quotes), not `pane run`, for any command with a
  quoted argument such as `--negative-control-override "<reason>"`: `pane run` splits it.
- **One pane per arm** (the Herdr skill's layout) means one `lab-run --arms <arm>` per pane. It
  loses the interleaved order and runs arms concurrently; use it only when the protocol
  pre-registers that, and never when seconds or cost is an endpoint.
- **`claude-zero-bench run --spec` or `interactive` in a pane** yields a verified launch receipt
  but no harness record, trial/v2 record or gate: it is a probe, never a trial of an experiment.
  `claude-zero-bench plan --spec <file>` (no model call) is the safe way to show what an arm spec
  would launch.
- Never type into, resize or close the controlling pane; never run a plain `claude` in any pane.

## Outputs

- `experiments/<exp>/run-order-<UTC>.json`, `trials/<trial-id>/` (launch.json, launch-receipt.json,
  events.json, score.json, final.diff, record.json, schema trial/v2 with the receipt's verdicts and
  a derived evidence class: smoke at most, with the receipt's confinement verdict and b5 status
  verbatim), `trials-excluded/`, `trial-dirs.json`, `launch-requests/` (arm specs, and per trial an
  opaque prompt, template and trigger file).
- After the analysis commit: `experiments/<exp>/analysis/` (contamination, summaries, trials JSONL).
- A qualification study: `experiments/<exp>/ledger/receipts.jsonl`, the study-local launcher ledger
  its receipts are sealed into (arbor-lab sets `CLAUDE_ZERO_BENCH_LEDGER` to it unless the caller
  already set one); commit it with the records. A research study seals into the operator's default
  ledger and writes no ledger file here.
- Raw streams and workspaces stay under the runs root (`$ARBOR_LAB_RUNS`), outside the repository.

## Failure states

- **Exit 3, STOP written.** The STOP file says why: QUOTA_OR_AUTH (usage window, or the launcher's
  `AUTH_UNAVAILABLE` / `AUTH_FAILED`: no usable login for this shell; pass `--operator-config-dir`
  or export `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`), ENVIRONMENT_UNAVAILABLE (the launcher refused
  `CONFINEMENT_UNAVAILABLE`, `HARNESS_MISSING`, `PROXY_FAILED` and the like: no trial can run in
  this environment), or a freeze change. The refused trial is not complete and runs again once the
  cause is fixed and STOP removed; do not retry blindly; see step 4.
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
