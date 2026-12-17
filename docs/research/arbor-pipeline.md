# Arbor research pipeline: index

<!-- Status: reference for agents and maintainers. Workstation runs it produces are smoke evidence (B5). It issues no interpretation and no stamp. -->

The pipeline takes a question about how a skill changes what an agent does, and carries it from
"what does Arbor already know" to a set of drafts a curator can admit or reject. Every stage has a
skill in `.agents/skills/gaia-arbor-*` (research stages, this repository) or in gaia-skill-tree
(ledger stages). The entry point is `gaia-arbor-full-pipeline`; its hard stops (H1 to H8) bind
every stage. An Arbor interpretation is a human curator act; agents draft. No Hell-Heaven stamp
exists or can be issued today.

## Canonical launcher and fixture suitability (2026-12-03)

**Every benchmark arm is launched by `claude-zero-bench`** (gaia-skill-heaven
`packages/claude-zero-bench`; founder brief 2026-12-03). `scripts/arbor-lab` prepares the seed,
prompt, arm spec and hashes, hands the trial to `claude-zero-bench run --spec <file>`, verifies the
launch receipt, evaluates and records. There is no native launch path and no fallback: without the
launcher `lab-preflight`, `lab-calibrate` and `lab-run` refuse. A missing, unverifiable or unclean
receipt makes the trial LAUNCH_FAULT, excluded. The harness version is not pinned; each receipt
records it with the binary sha256 and the analysis compares arms within one version or reports the
mix. A record's evidence class is derived from its receipt (`trial/v2`); a dirty or unknown
launcher build (`launcher-commit-clean` not met) is LAUNCH_FAULT.

**Receipt v2** (release 7de342d, `claude-zero-bench 0.1.0 (7de342d198c6)`). The launcher's classes are `invalid` and
`smoke`; smoke is the top class on this workstation backend. Every receipt carries `b5.status: not-established` (B5,
clean sandboxed installs, needs a boundary independent of the operator's workstation: a founder decision) and a seal that
`claude-zero-bench verify-receipt` checks against the launcher's append-only ledger (default
`~/.local/share/claude-zero-bench/ledger/receipts.jsonl`, overridden by `CLAUDE_ZERO_BENCH_LEDGER`). The default ledger
is the operator's record of research launches. A qualification study (`study.kind: qualification`) seals into its own
`experiments/<exp>/ledger/receipts.jsonl`, which arbor-lab sets automatically and which is committed with the study;
scratch and acceptance runs set `CLAUDE_ZERO_BENCH_LEDGER` to a study-local file themselves; an explicit value always
wins; a research study uses the default. The trial record keeps `launchReceipt.ledgerPath`, and `verify-receipt
<receipt> --ledger <that file>` checks a seal outside the default ledger. The confinement self-test verdict
(`verified` or `partial`) is reported separately; checks the profile bounds but nothing measures (`no-host-mutation`,
`cross-arm-isolation`) say `asserted`, which arbor-lab discloses and never counts as measured. A record's class is
therefore `workstation smoke evidence (claude-zero-bench launch-receipt/v2; confinement <verdict>; b5 not-established)`,
never above smoke. Records made from v1 receipts (948a54d and earlier: `bench-wiring`, `bench-wiring-2`,
`czb-qualification-e2e`) stay readable with the classes they were written with and are labelled as made with earlier
launcher releases; their `sandboxed-candidate` class was withdrawn in v2. Hard stop H8 of
`gaia-arbor-full-pipeline`; details in `scripts/arbor-lab/README.md`.

**Placebo variants and contrast keys** (release 7de342d, installed at
`~/.local/bin/claude-zero-bench`). The placebo of a skill-effect contrast is the route-matched
placebo (`placeboVariant: route-matched`, the default; launcher kind `route-matched-placebo`: the
curated route with an empty `heaven-set`, argv and env identical to a skill arm). The doorless
floor (`placeboVariant: doorless-floor-of-record`, kind `placebo`) serves only contrasts declared
`comparison: product-level`; the protocol check refuses a skill-effect contrast across routes. Each
receipt carries `contrast.key` and `contrast.keySha256`. Every arm spec declares the frozen
`task.txt` as `prompt.template` (placeholder `{{TRIGGER}}`) and the arm's trigger as
`prompt.trigger`; the launcher verifies the composition and keys the contrast on the template, so
the arms of one freeze share `contrast.keySha256` and `claude-zero-bench contrast` matches them
(`promptVariesByArm: true`). The analysis groups every contrast's counting trials by that launcher
key, checks each trigger against the pre-registration, and keeps the key without the prompt (the
arm key, the grouping for v1 receipts) as a cross-check. One key: the contrast is `matched`. More than one (for example a built-in slash-command list that varied between
launches): `refused`, its words `not-testable`, no receipt draft, and the trials outside the
largest key named for `lab-run --rerun-trials`. Never pooled. arbor-lab sets no spec env; the
launcher accepts only its reviewed allowlist of names and hashes the values into the key. Live wiring
proof: `scripts/arbor-lab/tests/smoke/bench-wiring-3/` (receipt v2); earlier releases:
`bench-wiring-2/`, `bench-wiring/`.

**Every calibration ends in exactly one fixture-suitability class**, by the protocol's frozen
`suitability` rule (`scripts/arbor-lab/lab/suitability.py`): `invalid` (a fault, contamination,
unverified launch, missing value or evaluator disagreement), `saturated` (the placebo sits at a
bound or its 90% interval lies outside the discriminating band), `inconclusive` (the interval
straddles a band edge or the planned n cannot resolve the minimum difference) or `informative`.
Treatment arms run only on `informative`; the single exception is a pre-registered
negative-control study (`lab-run --negative-control-override "<reason>"`, recorded in every
record). A FAIL gate's reason reads `suitability class <class>: lab-run will refuse the treatment
arms (arms with skills) for this cell; ...`: it says what `lab-run` will do, not anything about the
model (gate files written before 2026-12-04 say "treatment arms refuse", with the same meaning).
Analysis and roll-up label every (experiment, model) with its class; Arbor I cells are labelled
retrospectively and are never informative.

**A fixture where the skill is necessary cannot pass the gate.** If the behaviour cannot happen
without the skill (a codeword only the skill knows, say), the placebo sits at 0 of n, which is a
bound: the class is `saturated` at any n, and more anchors do not change it. The only route to the
treatment arms is the negative-control override, pre-registered (`negativeControl: true` and the
reason, before any treatment arm) and reported as "saturated, run under
`NEGATIVE_CONTROL_OVERRIDE`". Qualification fixtures are usually built this way.

**Calibration anchors.** `calibration.n` must be at least 1 (`lab-freeze` refuses less). A
qualification study calibrates with 2 anchors (any other count is warned and needs a deviations
row); a research study takes its count from the audited statement (Arbor I: 4).

**After the first fresh-agent end-to-end run** (`experiments/czb-qualification-e2e/E2E-REPORT.md`, 2026-12-03): a
launcher refusal meaning no trial can run here (`AUTH_UNAVAILABLE`, `CONFINEMENT_UNAVAILABLE`, `HARNESS_MISSING`, ...)
stops the batch (QUOTA_OR_AUTH or ENVIRONMENT_UNAVAILABLE, STOP written) instead of logging launch faults. The
launcher reads the operator's login from `--operator-config-dir`, else `$CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, else
`$CLAUDE_CONFIG_DIR`, else `~/.claude`; a Herdr pane or new shell does not inherit `CLAUDE_CONFIG_DIR`, so pass
`--operator-config-dir <dir>` (resolved in the orchestrator's shell) or `--auth-token-file` on `lab-preflight`,
`lab-calibrate`, `lab-run`, or export `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR` in the pane. `repeats` below 4 is refused at freeze and launch
unless the study is a pre-registered negative control or a qualification study. A qualification study of the pipeline
on a non-registry fixture declares `study.kind: qualification` (`gaia-arbor-full-pipeline` step 5): its records are
marked, its drafts are lint-only and never imported. A new study's pre-registration starts from
`.agents/skills/gaia-arbor-experiment-plan/prereg-template.md`. Environment variables are listed once in
`gaia-arbor-full-pipeline` ("Environment"); watching a run in a Herdr pane is in `gaia-arbor-benchmark`.

Commands, from the gaia-research root (the installed launcher on PATH; `ARBOR_LAB_BENCH` is only for the test double):

```
scripts/arbor-lab/bin/lab-freeze    experiments/<exp>/protocol.json
scripts/arbor-lab/bin/lab-preflight experiments/<exp>/protocol.json --model <id>
scripts/arbor-lab/bin/lab-calibrate experiments/<exp>/protocol.json --model <id>
scripts/arbor-lab/bin/lab-run       experiments/<exp>/protocol.json --models <id>
scripts/arbor-lab/tools/lab-score-all experiments
```

## Stage order

| # | Stage | Skill | Repository | Done when this exists |
|---|---|---|---|---|
| 1 | Discovery | `gaia-arbor-candidates` | gaia-skill-tree (read) | `gaia dev arbor status --json` snapshot, saved under `experiments/<campaign>/discovery/` |
| 2 | Candidacy | `gaia-arbor-candidates` | gaia-research | `experiments/<campaign>/queue.json` (gates, D/U/S/P/C reasons, loop keys) |
| 3 | Hypothesis | `gaia-arbor-hypothesize` | gaia-research drafts, gaia-skill-tree holds | declared claim cited by digest, or a draft passing `gaia dev arbor check <draft>`, committed with its sha256 before the first trial that tests it |
| 4 | Protocol | `gaia-arbor-experiment-plan` | gaia-research | `protocol.json`, pre-registration, audited instrument, `hashes.json` from `scripts/arbor-lab/bin/lab-freeze`, committed |
| 5 | Calibration | `gaia-arbor-calibrate` | gaia-research | `preflight-permissions.json` from `scripts/arbor-lab/bin/lab-preflight` and `gate-<model>.json` with its suitability class from `scripts/arbor-lab/bin/lab-calibrate`, committed |
| 6 | Execution | `gaia-arbor-benchmark`, `gaia-arbor-pair` | gaia-research | `run-order-<UTC>.json` and complete `trials/` records (with launch receipts) from `scripts/arbor-lab/bin/lab-run`, on an informative fixture |
| 7 | Verification | `gaia-arbor-verify` | gaia-research | methodology review (three lists), decision ledger, recount, `analysis/` from `scripts/arbor-lab/tools/lab-scan` and `lab-analyze` |
| 8 | Interpretation proposal | `gaia-arbor-stamp` | gaia-research | receipt drafts from `scripts/arbor-lab/tools/lab-receipts` passing `gaia dev arbor lint` and `check`; `INTERPRETATION-DRAFT.md` |
| 9 | Stamp-row proposal | `gaia-arbor-stamp` | gaia-research | `stamp-rows-<skill>.md` worksheet: R1 predictions beside probe observations, missing gates listed |
| 10 | Ledger ingest | `gaia-arbor-ingest` | gaia-skill-tree | see that skill |
| 11 | Publication | `gaia-arbor-publish` | gaia-skill-tree | see that skill |
| 12 | Founder review | the founder; `gaia-arbor-audit` prepares the ledger check | gaia-skill-tree | founder choices recorded verbatim under `founder/reports/<campaign>/` |

## Worked example: Arbor I (2026-12-03)

Paths are in this repository unless marked "Tree" (gaia-skill-tree).

| Stage | Artifacts |
|---|---|
| Campaign scope | `experiments/arbor-i-campaign/PROGRAM.md` |
| 1 Discovery | `PROGRAM.md` section 1 (Tree `origin/main` 5e5aad73e: 51 claims, 1 with a receipt). No snapshot file was saved; new campaigns save one |
| 2 Candidacy | `experiments/arbor-i-campaign/CANDIDACY.md`; the ranking reasons in `PROGRAM.md` section 3. No `queue.json` existed yet |
| 3 Hypothesis | existing claims cited in each `experiments/arbor-i-*/protocol.json` `arborTarget`; two new edge drafts in Tree `founder/reports/arbor-i-research-2026-12-03/arbor-proposal/edge-declarations/` |
| 4 Protocol | `experiments/arbor-i-campaign/PREREG-COMMON.md` (Amendments 1 to 4); `experiments/arbor-i-*/protocol.json` and `hashes.json`; instruments under `scripts/arbor-lab/instruments/`; the sham control `scripts/arbor-lab/control-skills/project-notes` |
| 5 Calibration | `scripts/arbor-lab/receipts/preflight-20261202T174542Z.json` (the retired native posture: Arbor I predates the launcher rule); `experiments/arbor-i-*/gate-claude-haiku-5-5.json`, `gate-claude-sonnet-5-5.json`; the gate table in Amendment 4 (design-gate passed; five constructs saturated) |
| 6 Execution | `experiments/arbor-i-*/run-order-*.json`, `trials/`, `trial-dirs.json` |
| 7 Verification | `experiments/arbor-i-campaign/reviews/methodology-review-1.md` and Amendment 3, which applies it; analysis tools in `scripts/arbor-lab/analyze/` (README there) |
| 8 to 12 | in progress at the time of writing; the campaign record in the Tree is `founder/reports/arbor-i-research-2026-12-03/CAMPAIGN.md` |

What went wrong and how it was handled is in the amendments: arm-differential exclusion from sibling
skill calls (Amendment 3 item 1), equivalence reachable only at a floor or ceiling (item 7), claims
whose condition one unattended turn cannot realise (item 8), and five saturated gates turned into
findings plus a bounded headroom search with a terminal stop (Amendments 2 and 4).

## Incremental work

The unit of work is one targeted loop: a declared claim, a calibrated instrument, a receipt draft, a
proposed interpretation (RATIFICATION A2: no bulk matrix). Four mechanisms keep repeated runs cheap
and honest.

- **Loop key.** `sha256` of the sorted endpoint pins, the claim, the instrument hash, the model and
  the effort (CANDIDACY section 6), computed by
  `.agents/skills/gaia-arbor-candidates/loopkey.py`. A loop whose key already has a research
  receipt draft (or an admitted receipt) is skipped; the script only computes the key, and the
  agent applies the skip. A changed pin, instrument, model or effort is a new key and a new loop.
  Qualification rows are exempt in both directions: a qualification receipt never causes a skip,
  and a qualification study runs even when another study shares its key (two qualification studies
  on one fixture, instrument, model and effort have the same key by construction).
- **Content-based invalidation.** When Arbor records an `instruction-changed` drift for a pinned
  subject (`gaia dev arbor upstream-check --record`, then shown in `gaia dev arbor status --json`
  under `subjects.inapplicable`), every loop on that pin is marked `stale` and re-queued with U
  raised by one, capped at 2. A prestige-only edit to the canonical record changes no Arbor pin
  and invalidates nothing (Tree `registry/arbor/README.md`, "Behavioural identity and
  applicability").
- **Queue file.** `experiments/<campaign>/queue.json` (format in
  `.agents/skills/gaia-arbor-candidates/queue-format.md`) keeps every row, parked or run, with its
  gates, score reasons, loop key and state. The next loop is the top `queued` row. Rows are never
  deleted.
- **Skill Heaven runtime observations.** Governed runtime observations from gaia-skill-heaven (for
  example how often two skills are summoned together in real sessions) may raise a row's U (uncertainty) or P (co-occurrence) score, with the source
  named in the reason. They never write a receipt, never change a support value and never stand in
  for a placebo-anchored trial.
