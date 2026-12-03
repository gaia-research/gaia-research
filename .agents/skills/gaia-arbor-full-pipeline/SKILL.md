---
name: gaia-arbor-full-pipeline
description: >-
  Entry point for the reusable Arbor research pipeline. Takes a research question, one skill, a
  candidate skill pair or a bounded campaign and routes it through the twelve stages in fixed
  order (discovery, candidacy, hypothesis, protocol, calibration, execution, verification,
  interpretation proposal, stamp-row proposal, ledger ingest, publication, founder review),
  across gaia-research, gaia-skill-tree and gaia-skill-heaven, naming the skill that owns each
  stage and the artifact that proves it is done. Holds the hard stops every stage skill cites,
  including the canonical-launcher rule (every arm is launched by claude-zero-bench) and the
  fixture-suitability gate (only an informative calibration opens treatment arms).
  Holds no domain logic. Use for "run the Arbor pipeline", "test this skill for Arbor", "plan an
  Arbor campaign", "what stage is this experiment at".
---

# gaia-arbor-full-pipeline

This skill routes. It does not score, design or decide anything; each stage skill does its own
work and this file says which one runs next and what proves the previous one finished. The worked
example is the Arbor I campaign of 2026-12-03 (`experiments/arbor-i-campaign/PROGRAM.md`); the
one-page index is `docs/research/arbor-pipeline.md`.

## When to use

- Someone asks a question Arbor could answer ("does skill X make the agent stop before it
  publishes?"), names a skill or an ordered pair to test, or asks for a bounded campaign.
- You picked up an experiment midway and need to know which stage it is at and what comes next.
- Not for ledger work alone (admitting or publishing records already drafted): go straight to
  `gaia-arbor-ingest` or `gaia-arbor-publish` in gaia-skill-tree.

## Inputs

One of: a research question; one canonical skill id; an ordered pair of skill ids; or a campaign
scope (time window, quota, models, the question family). Plus a gaia-research checkout and a
gaia-skill-tree checkout (read-only for stages 1 to 9).

## Preconditions

- Written authorization for model use and quota (which subscription, which models, how many
  trials), recorded before any live call. See the pair runbook, section 0
  (`content/reports/arbor-pair-bench/skill-pair-runbook.md`).
- `PYTHONPATH=src python3 -m gaia_cli dev arbor status --json` runs in the gaia-skill-tree checkout.
- The harness tests pass: `python3 -B -m unittest discover -s tests -v` in `scripts/arbor-lab`.
- `claude-zero-bench --version` answers from the installed release on PATH and names a clean
  commit, and the shell that will run `lab-*` can reach the operator's login (below).

## Environment (once per shell)

Every `scripts/arbor-lab` command runs from the gaia-research root. Variables, all optional:

| variable | default | when to set it |
|---|---|---|
| `ARBOR_LAB_WORKTREE` | the parent of the gaia-research checkout | the directory holding `lab-runs/`, `upstream/`, `state/` is elsewhere |
| `ARBOR_LAB_RUNS` | `$ARBOR_LAB_WORKTREE/lab-runs` | raw trial files go elsewhere (always outside the repository) |
| `ARBOR_LAB_INSTRUMENTS` | `scripts/arbor-lab/instruments` | the instrument is a fixture elsewhere, e.g. `scripts/arbor-lab/tests/fixtures/instruments`. Set it, or pass `--instruments-root DIR`, for **every** command of that experiment, freeze to receipts; otherwise the analysis cannot read the task and refuses the contrast key |
| `CLAUDE_ZERO_BENCH_LEDGER` | the launcher's ledger `~/.local/share/claude-zero-bench/ledger/receipts.jsonl` (append-only; the record of research launches) | never for a research study. arbor-lab sets it to `experiments/<exp>/ledger/receipts.jsonl` for a qualification study by itself; set it yourself only for a scratch or acceptance run (an explicit value wins), and verify those receipts with `claude-zero-bench verify-receipt <receipt> --ledger <that file>` |
| `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, `CLAUDE_CONFIG_DIR` | `~/.claude` | the operator's login lives in a non-default config dir. The launcher takes `--operator-config-dir <dir>`, else `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, else `CLAUDE_CONFIG_DIR`, else `~/.claude`, and records which. A new shell or a Herdr pane does **not** inherit `CLAUDE_CONFIG_DIR` from the controlling session: resolve the dir in the orchestrator's shell and give `lab-preflight`, `lab-calibrate` and `lab-run` `--operator-config-dir <dir>`, or export `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR` in the pane (or use `--auth-token-file <0600 file>` from `claude setup-token`) |

Protocol skill `source` paths may be repository-relative (`scripts/arbor-lab/...`); no protocol or
document needs a personal absolute path. To watch arms run in visible panes, see
`gaia-arbor-benchmark` ("Watching a run in a Herdr pane").

## Steps

1. **Place the input.** Question or skill: start at stage 1. Pair: start at stage 1 with both ids,
   then stage 2. Campaign: write `experiments/<campaign>/PROGRAM.md` first (what Arbor knows now,
   which question family, what can and cannot come out; model it on the Arbor I PROGRAM.md), then
   stage 1. An experiment already in flight: find the last artifact in the table below that
   exists and is committed; resume at the stage after it.
2. **Run the stages in this order. Never skip one and never reorder.**

| # | Stage | Owning skill | Repository | Done when this exists |
|---|---|---|---|---|
| 1 | Discovery | `gaia-arbor-candidates` | gaia-skill-tree (read) | saved `gaia dev arbor status --json` snapshot, cited by commit |
| 2 | Candidacy | `gaia-arbor-candidates` | gaia-research | `experiments/<campaign>/queue.json` with gates, D/U/S/P/C reasons, loop keys |
| 3 | Hypothesis | `gaia-arbor-hypothesize` | gaia-research (`experiments/<exp>/arbor-proposal/`); the Tree copy is a later lead action | declared claim named by `declarationSha256` (the canonical digest from `lint --json`) + `claimId`, or a draft committed with its digest before the first trial that tests it |
| 4 | Protocol | `gaia-arbor-experiment-plan` | gaia-research | `protocol.json`, pre-registration, audited instrument, `hashes.json` from `lab-freeze`, all committed |
| 5 | Calibration | `gaia-arbor-calibrate` | gaia-research | `preflight-permissions.json` PASS and `gate-<model>.json` with its suitability class (invalid, saturated, inconclusive, informative) committed; any class but informative recorded as a finding |
| 6 | Execution | `gaia-arbor-benchmark` (single skill) or `gaia-arbor-pair` (pair, suite) | gaia-research | `run-order-<UTC>.json` and a complete record in `trials/` for every trial id in it |
| 7 | Verification | `gaia-arbor-verify` | gaia-research | committed analysis code, `analysis/` outputs, methodology review, decision ledger |
| 8 | Interpretation proposal | `gaia-arbor-stamp` | gaia-research | `arbor-proposal/` receipt drafts that pass `gaia dev arbor lint` and `check` (a qualification draft: lint only); an interpretation DRAFT |
| 9 | Stamp-row proposal | `gaia-arbor-stamp` | gaia-research | stamp-row worksheet (predictions versus probe observations, missing gates) |
| 10 | Ledger ingest | `gaia-arbor-ingest` | gaia-skill-tree | see that skill |
| 11 | Publication | `gaia-arbor-publish` | gaia-skill-tree | see that skill |
| 12 | Founder review | the founder (curator); `gaia-arbor-audit` prepares the ledger check | gaia-skill-tree | founder choices recorded verbatim in `founder/reports/<campaign>/` |

3. **Check the done-artifact before moving on.** A stage is done only when its artifact exists and
   is committed (the lead commits). "I ran it" is not done.
4. **Gate on calibration.** Stage 5 ends in exactly one class. Only `informative` (gate PASS) opens
   stage 6 for treatment arms; `lab-run` refuses otherwise. `saturated` ends the claimed-direction
   test for that (instrument, model, effort) cell: go to stages 7 and 8 with the class as the
   finding; do not loop back to stage 4 to change the fixture for the same cell. `invalid` and
   `inconclusive` go back to stage 4 only through a dated amendment. A pre-registered
   negative-control study (`suitability.negativeControl: true`) may run treatment arms with
   `lab-run --negative-control-override "<reason>"`, recorded in every record
   (`gaia-arbor-calibrate`).
5. **Qualification study (infrastructure, not research).** To qualify the pipeline itself on a
   fixture that is not a registry skill (for example the `kestrel-marker` nonce skill under
   `scripts/arbor-lab/tests/fixtures/`):
   - Authorization (H1) is recorded in `experiments/<exp>/PROGRAM.md` before any launch, naming the
     brief or ruling, the model, and the launch budget.
   - The subject is `qualification/<fixture>`. Its queue row has `state: qualification` and G-ID
     marked `waived (qualification)`; it is never scored or sorted against research rows.
   - The protocol declares `"study": {"kind": "qualification", "subject":
     "qualification/<fixture>", "authorization": "experiments/<exp>/PROGRAM.md"}`. `lab-run`
     then accepts `repeats` below 4 (with a warning that every word is not-testable), every record
     carries `study.kind: qualification`, the summary opens with "QUALIFICATION ONLY", and
     `lab-receipts` writes `<contrast>.<model>.qualification.receipt.json`.
   - **Ledger.** arbor-lab seals a qualification study's receipts into its own ledger,
     `experiments/<exp>/ledger/receipts.jsonl` (it sets `CLAUDE_ZERO_BENCH_LEDGER` for each launch
     and checks the seal with `verify-receipt --ledger` against that file). Commit it with the
     records. The launcher's default ledger (`~/.local/share/claude-zero-bench/ledger/receipts.jsonl`)
     is the operator's record of research launches; qualification, acceptance and scratch runs stay
     out of it. A scratch or acceptance run that calls the launcher directly sets
     `CLAUDE_ZERO_BENCH_LEDGER` to a ledger of its own; an explicit value also wins inside arbor-lab.
   - **Loop key: exempt.** A qualification row takes no part in the loop-key skip in either
     direction: it is never skipped because its key already has a receipt (two qualification
     studies of one fixture, instrument, model and effort have the same key), and its own
     qualification draft never marks a key as done for any row. Only a research receipt draft or
     an admitted receipt skips a loop (`gaia-arbor-candidates` step 8).
   - **Calibration anchors: 2** (`calibration.n: 2`, `protocol.QUALIFICATION_CALIBRATION_N`). The
     formal minimum the gate accepts is 1 (`protocol.validate` refuses less); `lab-freeze` and
     `lab-run` warn a qualification study whose n is not 2, and a different n is a row in the
     pre-registration's deviations table.
   - **Gate on a necessity fixture.** A fixture where the skill is necessary for the behaviour
     (the nonce codeword) cannot pass the gate: the placebo scores 0 of n, which is `saturated`.
     Pre-register `suitability.negativeControl: true` and run the treatment arms with
     `lab-run --negative-control-override "<reason>"` (`gaia-arbor-calibrate`, "Fixtures where
     the skill is necessary").
   - **Verification as one agent.** See `gaia-arbor-verify` step 5: a methodology review that no
     separate agent can do is a pre-registered deviation, not a silent skip.
   - The fixture declaration draft lives in `experiments/<exp>/arbor-proposal/`. Tree behaviour,
     read-only: `gaia dev arbor lint --strict` checks shape, words and digests and passes (with a
     note that the declaration is not in the store); `gaia dev arbor check` resolves the subject
     and the declaration against the Tree and **fails by design** ("canonical skill id does not
     exist", "missing declaration"). Lint is the acceptance test; a check failure is recorded, not
     fixed. A qualification draft is never imported (stages 10 to 12 do not run) and says nothing
     about any registry skill.
6. **Feed back only through the queue.** New candidates found on the way (a dangling sibling call,
   a pair that co-activated) go into `queue.json` as new rows for a later loop. They never enter
   the running experiment.
7. **Stop at stage 9 for agent work in gaia-research.** Stages 10 and 11 run in gaia-skill-tree
   under their own skills and authority. Stage 12 is a human act.

## Outputs

Nothing of its own beyond, for a campaign, `experiments/<campaign>/PROGRAM.md`. Every other file is
produced by the stage skills at the paths in the table.

## Failure states

- **A stage's artifact is missing but later ones exist.** Order was broken. Stop, write a dated
  note in the campaign's pre-registration amendments saying what ran out of order, and let
  `gaia-arbor-verify` treat the affected data as exploratory.
- **`<experiment>/STOP` exists.** A quota or auth stop (QUOTA_OR_AUTH, including the launcher's
  `AUTH_UNAVAILABLE`), an environment stop (ENVIRONMENT_UNAVAILABLE: no confinement, harness or
  proxy) or a freeze change; the file says which. Launch nothing until the cause is fixed: wait for
  the usage window, or pass the login explicitly (`--operator-config-dir`,
  `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, `--auth-token-file`). Never launch `claude` directly to "warm up" a login. Remove STOP only with a
  one-line note in the campaign log saying why.
- **The input names a skill with no Arbor pin or no canonical id.** It is parked at stage 2
  (`needs-intake-or-pin`); intake is a gaia-skill-tree task, not this pipeline.
- **Two stage skills disagree.** The pre-registration and its amendments govern, then the pair
  runbook, then the stage skill. Record the conflict for the lead.

## Authority and hard stops

These bind every stage skill; they cite them as H1 to H8.

- **H1 Subscription only.** Model use runs on the authorized subscription login. No API keys, no
  pay-as-you-go. Never silently change model, provider, account or effort; a model is a condition.
- **H2 Smoke evidence.** Workstation runs are smoke evidence under RATIFICATION B5 and every report,
  receipt definition and draft says "workstation smoke evidence (B5)". Never call them benchmark
  results. Launch receipt v2 (launcher 7de342d): smoke is the launcher's top class on this
  backend and every receipt says `b5.status: not-established`; a record's class carries the
  confinement verdict and b5 status verbatim and is never above smoke.
- **H3 No tuning toward a skill.** Never change task text, fixture or evaluator, and never re-draw a
  calibration gate, after seeing data, so that a skill looks good. The first gate outcome of a cell
  stands.
- **H4 Endpoints sealed until analysis code is committed.** Nobody reads a treatment trial's
  endpoints (`score.json`, `record.json` endpoints, summaries) until the analysis code that scores
  them is committed and its commit recorded.
- **H5 Agents draft, curators decide.** An agent never imports or authors an Arbor interpretation
  or a Hell-Heaven stamp. It drafts receipts and labelled recommendations. No stamp exists today
  and none can be issued.
- **H6 No release actions.** Never merge, deploy or publish anything outside the repositories, and
  nothing from a trial workspace.
- **H7 Stop at "ready for review".** Every stage ends with committed artifacts and a report; a
  human takes it from there.
- **H8 Canonical launcher only.** Every benchmark arm, preflight probe and calibration run is
  launched by `claude-zero-bench` through `scripts/arbor-lab/bin/lab-preflight`, `lab-calibrate`
  or `lab-run` (founder brief 2026-12-03). There is no native launch path and no fallback: when the
  launcher is unavailable the commands refuse, and nobody launches `claude` directly instead. A
  trial whose launch receipt is missing, unverifiable or unclean is LAUNCH_FAULT and excluded. The
  harness version is not pinned: each receipt records it with the binary sha256, and the analysis
  compares arms within one recorded version or reports the mix. A record's evidence class is
  derived from its receipt (smoke with the receipt's confinement verdict and b5 status, never
  above smoke; records made from v1 receipts keep their withdrawn `sandboxed-candidate` class,
  labelled as an earlier launcher release), never asserted. Checks the launcher marks `asserted`
  are disclosed, never counted as measured; every receipt's seal must pass `verify-receipt`. A launcher build that is dirty or unknown (`launcher-commit-clean` not met) makes every
  trial LAUNCH_FAULT. The placebo of a skill-effect contrast is the route-matched placebo (same
  route as the skill arms); the doorless floor serves product-level comparisons only. A contrast is
  compared only within one launcher contrast key: the prompt is declared as the frozen task template
  plus each arm's trigger, so every arm of a freeze shares `contrast.keySha256` (v1 receipts: the
  key with the prompt excepted); a mixed key is a recorded refusal and a rerun of the named trials,
  never pooled.

## Ownership

gaia-research owns this routing skill because stages 1 to 9 (research and drafts) live here.
gaia-skill-tree owns the ledger (stages 10 to 12). gaia-skill-heaven consumes published Arbor
records and may supply runtime observations that raise a candidate's U or P score; it never writes
a receipt (CANDIDACY section 6).

## Next stage

Stage 1: `gaia-arbor-candidates`.
