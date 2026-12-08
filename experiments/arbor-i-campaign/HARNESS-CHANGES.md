# Arbor I: changes to the harness and analysis tools after scoring

<!-- Status: CHANGE LOG. Each entry is dated. None of these entries edits a trial record, a receipt, a PREREG amendment or
a reported result; each says what changed, why, and how it was shown that no measured value of the campaign moved. -->

The analysis tools were committed before any scoring (PREREG-COMMON, Amendments). Changes made to them afterwards are
listed here so a reader can tell which tool version produced which file. The committed `analysis/` and `arbor-proposal/`
files of the campaign were produced by the tools as they stood at commit `55a77ae` and are left as they are.

## 2026-12-03: per-model summaries depend only on that model's records (defect 1)

**What was wrong.** `analysis/summary-<model>.json` carried `contaminationOverlay.scannedTrials`, a count of every trial
record of the experiment (all models, matrix and calibration), and `contaminationOverlay.flaggedTrials`, every flagged
trial of every model. Adding Sonnet trials to an experiment therefore changed the bytes of its Haiku summary and, through
the summary's sha256 in `provenance.artifacts`, the digest of every Haiku receipt draft. The report names this under
"Threats, exclusions and disclosures". One case went further than a count: the Haiku summary of `arbor-i-plan-stop` listed
a Sonnet trial (`arbor-i-plan-stop__claude-sonnet-5-5__ep-named__r2`) as flagged. The flag never entered a Haiku row (rows
are built from the model's own trials), so no Haiku value used it.

**Change.** `analyze.modelOverlay` restricts both fields to the records of the summary's model (matrix and calibration) and
adds `scope`. The markdown line now reads "trial records of this model scanned". Test:
`analyze/tests/test_analyze.py::PerModelDigestTests::testAnotherModelsTrialsDoNotChangeThisModelsBytes` adds another
model's matrix, calibration and path-flagged trials to an experiment and checks that this model's summary JSON, summary
markdown and receipt draft stay byte-identical.

**Invariance proof.** The committed experiments directory was copied twice into a scratch directory. The tools at
`55a77ae` (`git archive`) ran `tools/lab-score-all` on copy A and the changed tools on copy B. Copy A is byte-identical
to the committed files (no file differs), so the scratch run reproduces the campaign. `tools/lab-compare-outputs A B`:

```
files differing: 63
JSON key paths that differ (number of files):
  .contaminationOverlay.flaggedTrials  x1
  .contaminationOverlay.scannedTrials  x13
  .contaminationOverlay.scope  x18
  .provenance.artifacts[summary].sha256  x27
markdown lines that differ (old prefix -> new prefix):
  '- Path scan (analysis/contamination.json)' -> '- Path scan (analysis/contamination.json)'  x18
other differences: none
```

The 18 summaries change only in the overlay; the 18 markdown summaries only in the path-scan line; the 27 drafts only in
the sha256 of the summary artifact. No `trials-<model>.jsonl`, `contamination.json`, roll-up file, measurement, interval,
word, count, gate status or recommendation differs. The committed drafts were left as recorded; a draft that is to be
admitted is regenerated with the corrected tool first, and its summary digest is then stable against later trials of
other models.

## 2026-12-03: fixture-suitability label, harness-version mix and record evidence classes in analysis and roll-up

**What changed.** Every (experiment, model) now carries exactly one fixture-suitability class (invalid, saturated,
inconclusive, informative) next to its gate: `summary-<model>.json` `.gate.suitability`, a "Fixture suitability" line in
`summary-<model>.md`, and `rows[].suitability` / `rows[].suitabilityBasis` plus a column in `results/rollup.{json,md}`.
A gate written by `lab-calibrate` since this date carries its class (basis `calibration`). Every Arbor I gate predates
the suitability rule, so it is labelled retrospectively (`lab.suitability.retrospective`, basis `retrospective`): invalid
when the gate is absent or stale or an anchor is missing or not counted; saturated when every anchor equals one bound of a
bounded endpoint (boolean or fraction 0..1, the Amendment 3 item 4 ranges for the two bounded counts); otherwise
inconclusive, because no band or minimum difference was fixed before those calibrations. Two keys are new and appear only
when there is something to flag: `harnessVersionMix` (counted trials ran more than one recorded harness; per arm, and the
contrasts across harness versions, which also get `acrossHarnessVersions` and a sentence in the markdown) and
`recordEvidenceClasses` (records not all B5). Tests: `analyze/tests/test_analyze.py::SuitabilityLabelAndHarnessMixTests`.

**Retrospective labels.** Summaries: 15 saturated, 3 inconclusive. Roll-up (31 cells): 27 saturated, 4 inconclusive; every gate whose four anchors sit
at one bound is saturated, including the PASS gates of `arbor-i-design-gate*` (anchors 1, 1, 1, 1) and
`arbor-i-debug-rootcause-confirm` (0, 0, 0, 0). The label does not change any gate status or word; it records that those
fixtures had no headroom in one direction.

**Invariance proof.** The committed experiments directory was copied twice into a scratch directory. The tools at
`0ae7b7d` (`git archive`) ran `tools/lab-score-all` on copy A and the changed tools on copy B. `tools/lab-compare-outputs A B`:

```
files differing: 65
JSON key paths that differ (number of files):
  .gate.suitability  x18
  .provenance.artifacts[summary].sha256  x27
  .rows[0..30].suitability, .rows[0..30].suitabilityBasis  x1 each (results/rollup.json, 31 rows)
```

Markdown: the 18 summaries differ only by the added "- Fixture suitability:" line (removing it gives A byte for byte);
`results/rollup.md` differs only in its gate table (lines 9 to 41: one added explanatory paragraph and the suitability
column). No `harnessVersionMix` or `recordEvidenceClasses` key appears (every counted Arbor I trial recorded Claude Code
2.1.334 and the B5 class). No `trials-<model>.jsonl`, `contamination.json`, measurement, interval, word, count, gate
status or recommendation differs. Committed analysis files were left as recorded.

## 2026-12-03: contrast-key grouping, route-matched placebo, deterministic seed (claude-zero-bench 948a54d)

The final launcher release (gaia-skill-heaven 948a54d, installed on PATH) adds the arm kind `route-matched-placebo` (the
curated route with an empty `heaven-set`), `arm.route`, `arm.placeboVariant`, `inventory.residualSurface`,
`composition.benchSettings`, `contrast.key` and `contrast.keySha256`, and the check `launcher-commit-clean`. arbor-lab
(branch research/arbor-bench-integration-2, bbafd4e):

- An arm without skills launches as the route-matched placebo unless it declares `placeboVariant:
  doorless-floor-of-record`; `protocol.requireRunnable` refuses a contrast across routes unless it is declared
  `comparison: product-level`. The receipt's route, placebo variant and key sha256 are verified; a not-met
  `launcher-commit-clean` is LAUNCH_FAULT. Records carry `launchContrast {route, placeboVariant, keySha256,
  armKeySha256}`.
- The workspace seed is committed with fixed git dates and an index rebuilt from HEAD (`workspace.SEED_DATE`), so every
  trial of one freeze has the same seed tree hash, and therefore one contrast key per arm route. Before, the commit date
  made the seed tree hash differ per trial.
- The analysis (`analyze/contrastkey.py`) groups each contrast's counting trials by the key without `promptSha256` and
  checks each prompt against the arm's pre-registered trigger; the launcher's own key includes the prompt, so its
  `contrast` verb refuses every named arm against its placebo. A mixed key is a recorded refusal: `not-testable`, no
  receipt draft, trials outside the largest key named. `lab-run --rerun-trials id1,id2` reruns exactly those, moving the
  old records to `trials-excluded/`; `lab-run` prints the key count per model and route.

Historical records carry no launch receipt, so no contrast key is computed for them. **Invariance proof.** The committed
experiments directory was copied twice into a scratch directory; the tools at ee0031f (`git archive`) ran
`tools/lab-score-all` on copy A and the tools at bbafd4e on copy B; `tools/lab-compare-outputs A B`: files differing: 0.
Committed analysis files were left as recorded. Live wiring proof with the installed launcher:
`scripts/arbor-lab/tests/smoke/bench-wiring-2/` (one route-matched placebo calibration, one skill arm, claude-haiku-5-5;
both sandboxed-candidate, one arm key).

## 2026-12-03: fixes from the first fresh-agent end-to-end run (E2E-REPORT F2 to F14)

Source: `experiments/czb-qualification-e2e/E2E-REPORT.md` (F1 and F12 were fixed in that run). Branch
research/arbor-pipeline-e2e-fixes.

- **F2 (lab).** A launcher refusal meaning no trial can run here stops the batch instead of being one more LAUNCH_FAULT
  (`classify.REFUSAL_STOPS`): `AUTH_UNAVAILABLE` and `AUTH_FAILED` are QUOTA_OR_AUTH; `CONFINEMENT_UNAVAILABLE`,
  `HARNESS_MISSING`, `HARNESS_VERSION_UNREADABLE`, `PROXY_FAILED`, `ANCESTOR_CONTAMINATED` and `TRIAL_ROOT_UNUSABLE` are
  the new excluded class ENVIRONMENT_UNAVAILABLE. Both write STOP and leave the trial incomplete; the record names the
  fix and never suggests a plain `claude` launch. `lab-preflight`, `lab-calibrate` and `lab-run` pass
  `--operator-config-dir` / `--auth-token-file` to the launcher without recording them. Tests:
  `test_environment_refusals_stop_the_run_and_are_rerun_after_the_fix`, `test_launcher_auth_options_are_passed_through`.
- **F3.** Protocol `study {kind: qualification, subject: qualification/<fixture>, authorization}`; records carry
  `study`; summaries open with "QUALIFICATION ONLY"; drafts are named `*.qualification.receipt.json` with a lint-only
  NOTES line. Documented in `gaia-arbor-full-pipeline` step 5, candidacy state `qualification`, the stamp skill.
- **F4.** `gaia-arbor-benchmark` "Watching a run in a Herdr pane" (lab-run in one pane; per-arm panes need `--arms`;
  `claude-zero-bench run --spec` in a pane is a probe, never a trial).
- **F5, F6.** `gaia-arbor-hypothesize`: `declarationSha256` is `lint --json` `.digest`, not the file sha256; drafts live
  in `experiments/<exp>/arbor-proposal/`, the Tree copy is a lead action.
- **F7.** `protocol.sizeFindings`: `repeats` below 4 is refused by `lab-freeze` and before any launch, unless
  negative-control or qualification (warned). Launcher-made summaries print no interval below n 4.
- **F8.** `provenance.runner` from `lab-receipts --runner` or the protocol's `runner`, with launcher and Claude Code
  versions read from the records; the negative-control override replaces the Arbor I "Amendment 2" sentence; anchor
  run counts come from the gate file. Records that name no launcher keep the Arbor I line.
- **F9.** `.agents/skills/gaia-arbor-experiment-plan/prereg-template.md` with a deviations table.
- **F10, F11.** No personal default path (`ARBOR_LAB_WORKTREE` defaults to the checkout's parent); skill `source` may be
  repository-relative; the fixture protocol uses one. The analysis tools take `--instruments-root`, warn when the
  instrument is unreadable, and the contrast-key refusal names `ARBOR_LAB_INSTRUMENTS`.
- **F13.** `gaia-arbor-verify`: a one-agent run commissions a fresh reviewer and labels the recount "NOT INDEPENDENT".
- **F14.** The path scan matches every checkout of the research repository (`git worktree list`) as `research`,
  whatever its name; extra checkouts are not written into `protectedRoots`.

**Invariance proof.** The committed experiments directory was copied twice into a scratch directory, with
`ARBOR_LAB_WORKTREE` set to the directory holding the checkouts for both runs. The tools at ab26737 (`git archive`) ran
`tools/lab-score-all` on copy A and the changed tools on copy B; `tools/lab-compare-outputs A B`: files differing: 0
(roll-up 31 rows, 18 with a matrix, 0 failed). Committed analysis files were left as recorded. Run the same way on
`czb-qualification-e2e` (prefix `czb-qualification-e2e`, fixture instruments root), the old tools reproduce the
committed files and the new tools differ in 3 files, only where the findings say they should: `.provenance.runner`,
`.control/.treatment.definition` (override sentence instead of "Amendment 2"), `.launchedBy`,
`.negativeControlOverride` and the draft's summary artifact sha256; the markdown's anchor count ("one placebo anchor
run", not "four") and "none (n < 4 per arm)" instead of the degenerate intervals. Its committed files are not edited.

## 2026-12-04: adoption of claude-zero-bench 7de342d (launch receipt v2, prompt template plus trigger)

Branch research/arbor-bench-v2-adoption. Launcher `claude-zero-bench 0.1.0 (7de342d198c6)`, gaia-skill-heaven
feat/claude-zero-bench 7de342d (docs-only 2d6df14 on top). Its README "Receipt v2" records why: the independent
qualification of 948a54d found v1 receipts overstated isolation.

- **Receipt v2 (lab/bench.py).** A new launch accepts only `gaia.claude-zero-bench.launch-receipt/v2`; a completed
  launch must carry launcher class `smoke` (`invalid` | `smoke` are the only classes; `sandboxed-candidate` is gone).
  `b5.status` must be `not-established`; the receipt must be sealed and pass `claude-zero-bench verify-receipt` against
  the launcher's ledger. `isolation.confinement.verdict` (the per-launch self-test) must be `verified` or `partial`
  unless confinement was pre-declared `disclosed-none`, and is now the record's `confinementStatus`. A check with status
  `asserted` is disclosed in `isolation.assertedChecks` and never counted as measured; `no-host-mutation` or
  `cross-arm-isolation` saying `met` is unclean. Records gain `isolation.{confinementVerdict, assertedChecks, b5Status}`
  and `launchReceipt.{sealSha256, sealVerified}`.
- **Record class (trial/v2).** `bench.evidenceClassFor` gives a verified v2 trial `workstation smoke evidence
  (claude-zero-bench launch-receipt/v2; confinement <verdict>; b5 <status>)`, both carried verbatim from the receipt,
  never above smoke. Records made from v1 receipts keep their classes; `bench-wiring`, `bench-wiring-2` and
  `czb-qualification-e2e` each carry a `LAUNCHER.txt` labelling them as made with earlier launcher releases, and the
  analysis labels the v1 class `sandboxed-candidate ...` "[launch receipt v1, earlier launcher release; withdrawn in v2]".
- **Prompt template plus trigger (lab/trial.py).** Every arm spec declares the frozen `task.txt` as `prompt.template`
  (placeholder `{{TRIGGER}}`) and the arm's trigger as `prompt.trigger` (absent when empty); the prompt is the task with
  the trigger at the placeholder, no longer whitespace-stripped (the launcher verifies the composition byte for byte).
  The launcher keys the contrast on the template, so the arms of one freeze share `contrast.keySha256`.
  `analyze/contrastkey.py` groups such receipts by the launcher key, checks template, trigger and prompt against the
  pre-registration, and keeps the key without the prompt fields (the arm key) as a cross-check; v1 receipts keep the
  arm-key grouping. `runner.keySummary` follows the same rule.
- **Spec env.** arbor-lab sets no spec env; `bench.specFor` refuses any name outside the launcher's reviewed allowlist
  before a launch (`bench.envFindings`).
- **Seed.** The seed's `ws/.git/config` no longer sets `core.hooksPath`: 7de342d refuses a repo-local hooksPath,
  fsmonitor, filter, sshCommand, pager or editor (`SEED_CONTAMINATED`) and forces hooks off for the agent itself. Found
  by the first live attempt (refused before any model launch, receipt `czb-20261203165702-112051a9`).
- **Auth wording.** Skills and READMEs follow the launcher README: `--operator-config-dir`, else
  `CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, else `CLAUDE_CONFIG_DIR`, else `~/.claude`; a Herdr pane gets
  `--operator-config-dir` resolved in the orchestrator's shell. Never a plain `claude` launch.
- **Live proof.** `scripts/arbor-lab/tests/smoke/bench-wiring-3/` (qualification study, claude-haiku-5-5, bench-smoke
  fixture): preflight probe, route-matched placebo calibration, one kestrel-marker skill arm. Every receipt smoke,
  confinement verified, b5 not-established, `verify-receipt` ok; calibration and skill arm share `contrast.keySha256`
  `c92da8b5e93a...` and `claude-zero-bench contrast` matches them (`contrast.json`, `promptVariesByArm: true`).

**Invariance proof.** As for the fourth entry, against the tools at ad74dd8: `tools/lab-compare-outputs A B` on the
arbor-i-* experiments: files differing: 0. On `czb-qualification-e2e` (prefix `czb-qualification-e2e`, fixture
instruments root): 2 files differ (summary markdown and roll-up markdown), only in the record-evidence-classes line,
which now reads "as written in each record; smoke is the top class a launcher-made trial carries and B5 is not
established" and labels the v1 `sandboxed-candidate` class as an earlier-release class. No JSON key differs. Committed
analysis files are not edited.

## 2026-12-04: study-local ledger, calibration anchor count, gate reason wording (claude-zero-bench acceptance, item 7)

From the independent verifier's acceptance report (gaia-research `research/czb-acceptance`,
`experiments/claude-zero-bench-acceptance/ACCEPTANCE.md`, Item 7, "Where the docs were wrong, silent, or made me guess").
Code commit cc4a71b; skills and docs in the commit after it.

- **Ledger (lab/bench.py, lab/trial.py).** `bench.ledgerFor`: an explicit `CLAUDE_ZERO_BENCH_LEDGER` wins; otherwise a
  qualification study (`study.kind: qualification`) seals into `<experiment>/ledger/receipts.jsonl`; otherwise the
  launcher's default ledger, the operator's record of research launches. `launch` sets the variable for the launcher and
  `verifySeal` passes `--ledger`. The record keeps `launchReceipt.ledgerPath` (schema trial/v2, optional).
- **Calibration n (lab/protocol.py).** `calibration.n` below 1 (`MIN_CALIBRATION_N`) is a protocol error; a
  qualification study with n other than 2 (`QUALIFICATION_CALIBRATION_N`) is warned.
- **Gate reason (lab/gate.py, bin/lab-run).** A non-informative class now reads `suitability class <class>: lab-run will
  refuse the treatment arms (arms with skills) for this cell; only a pre-registered --negative-control-override runs
  them` (`gate.refusalReason`), so it describes the tool, not the model. Committed gate files keep their old wording
  ("treatment arms refuse"); summaries copy reasons from the committed gate files, so historical outputs do not move.
- **Loop key.** No code decides the skip (`loopkey.py` only computes); the skills now say qualification rows are exempt in
  both directions.

**Invariance proof.** As for the fourth entry, against the tools at 73a7ba2: `tools/lab-compare-outputs A B` after
`lab-score-all` with prefixes `arbor-i-`, `czb-qualification-e2e` and `czb-acceptance-e2e` (the last two with the
fixture instruments root): files differing: 0. Committed analysis and gate files are not edited.
