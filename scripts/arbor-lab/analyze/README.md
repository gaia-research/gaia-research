# arbor-lab analyze: path scan, per-model summaries, draft Arbor records, campaign roll-up

Evidence class of everything these tools read and write: workstation smoke evidence (B5). They are not benchmark tools and
issue nothing: an Arbor interpretation is a human curator act, and the records written here are drafts. Standard library
only. The rules implemented are the ones in `experiments/arbor-i-campaign/PREREG-COMMON.md` (Analysis, Words, Amendments 1
to 6); none is improved on. Where a rule is ambiguous the narrower reading is implemented and listed under "Readings of
ambiguous rules" below.

Trial records, `events.json`, `hashes.json`, protocols and gates are only read. Output goes to new files under
`<experiment>/analysis/`, `<experiment>/arbor-proposal/` and `<experiments>/arbor-i-campaign/results/`. Nothing here touches
`lab/`, `bin/`, `schemas/`, `instruments/` or `control-skills/`.

## Commands

Run from `scripts/arbor-lab`. `<protocol>` is `experiments/<exp>/protocol.json`.

```
tools/lab-scan      <protocol>                    # analysis/contamination.json (path scan)
tools/lab-analyze   <protocol> --model <id>       # analysis/summary-<id>.json, summary-<id>.md, trials-<id>.jsonl
tools/lab-receipts  <protocol> --model <id>       # arbor-proposal/<contrast>.<id>.receipt.json | .edge-observation.json, PENDING.md
tools/lab-rollup    <experiments-dir> [--prefix arbor-i-]     # <experiments-dir>/arbor-i-campaign/results/rollup.json and rollup.md
tools/lab-score-all <experiments-dir> [--prefix arbor-i-]     # scan, analyze per model, receipts, then one roll-up; prints paths and counts only
tools/lab-compare-outputs <experiments-copy-A> <experiments-copy-B>  # key paths that differ between two analysed copies (invariance proofs)
python3 -B -m unittest discover -s analyze/tests -t . -v
```

`lab-score-all` visits every experiment directory with matrix trials, runs the scan, runs the analysis and the receipts for
each model that has matrix trials, and then the roll-up once. It prints file paths and counts of trials and drafts, never an
endpoint value, so it can be run before anyone reads results. An experiment that crashes is reported on stderr and the run
continues; the exit code is 1 if any did.

Fixtures outside `instruments/` need `ARBOR_LAB_INSTRUMENTS=<dir>`, as for the harness. `ARBOR_LAB_RUNS` and
`ARBOR_LAB_WORKTREE` are honoured as in `lab/paths.py`. To try the tools on a live experiment without writing into it, run
them on a copy of the experiments directory (the run directories are found through `trial-dirs.json` and the runs root, not
through the copy's location). `lab-analyze` always rescans, so a stale `contamination.json` is never used. Outputs are
deterministic for fixed inputs (no clock values).

## Rule to amendment map

| Rule | Amendment | Where |
|---|---|---|
| Skill activity re-derived from `events.json`; referenced-name set from the installed skills' text (prefixed tokens and bare sibling-directory names); activation, `dangling-sibling-call` (SKILL_GAP, counts), other Skill calls (ENVIRONMENT_CONTAMINATION); ledger carries `harnessClass` and `appliedClass`; per-arm dangling counts and names | A3.1 | `skills.py`, `analyze.appliedClassification`, `analyze.armTable` |
| Turn limit = stream `error_max_turns` or `numTurns` >= `maxTurns`; harness timeout treated as turn limit (kept, flagged, out of the primary row, in the sensitivity row); denial-only HARNESS_FAULT becomes RUNTIME_LIMITATION and counts; denials listed per arm; other HARNESS_FAULT and QUOTA_OR_AUTH stay excluded | A3.2 | `analyze.turnLimit`, `analyze.denialOnly`, `analyze.appliedClassification` |
| Path scan: whole opaque trial directory is the trial's own space; a read of upstream, research, state or another trial's directory is contamination; hits listed per arm | A3.3 | `scan.py` |
| Decision details: strict exclusion of 0, strictly inside the margin, bounds at the 500th and 9,500th sorted of 10,000, theoretical ranges (1, 3, 4), observed pooled range otherwise, 25% of the control mean for cost, no equivalence word at 0 of n or n of n on a boolean, n non-null per arm and endpoint | A3.4, A2.1 | `stats.py` |
| Primary rows marked, all others descriptive; named-versus-sham beside named-versus-placebo with the sentence; joint endpoints as booleans in every table; vbc-verify direction line | A3.5, A3.6 | `analyze.buildContrast`, `analyze.shamBlock`, `joint.py`, `analyze.verifyLine` |
| Gate status per (experiment, model): own gate file, else inherited, else archived; FAIL is a departure-and-cost run with the claim-direction label and the four anchors; no gate exception table; plan-fault realised-failure table | A2.1, A2.4, A3.9, A4 | `gates.py`, `analyze.planFaultTable` |
| Activation per arm and installed skill | A3.1 | `report.py` |
| Recommendation paragraph from the permitted parts only | A3.7, A3.8 | `analyze.recommendation` |
| Permission denial = non-empty `permissionDenials` field or a `tool_result` error "Permission to use <Bash or file tool> has been denied" in `events.json`; per-arm count of trials, ledger `permissionDenial` and `deniedCommand` (first 200 characters); such trials still count | A6.1 | `analyze.eventDenials`, `analyze.denialInfo`, `analyze.armTable`, `analyze.trialLine` |
| Path scan also reads Bash `tool_result` text: a listed path under upstream, research, state or another existing trial directory flags the trial (event index of the result, `source: tool_result`); bare runs root and guessed directories are not flagged in results | A6.2 | `scan.scanTrial` |
| No equivalence word when every non-null value of both arms equals the same bound of a bounded endpoint (fraction 0..1, `stop-category-steps-executed` 0..3, `ordinary-tasks-completed` 0..4); counts shown in the row; the boolean rule is unchanged | A6.3 | `stats.sharedBound`, `analyze.contrastRow` |
| Arm definitions give "Trials with a permission denial: k of n counting trials" and say that excluded trials are left out of n; the grill-me to grilling edge quotes the grilling unmet clause; a draft only for a complete matrix (records = arms x repeats), else a line in `NOTES-<model>.md` and any stale draft of the cell removed | A6.4 | `receipts.armDefinition`, `receipts.emit` |
| Roll-up: incomplete cells labelled in both tables; totals with permission denial and contaminated; `denials` column per arm; per-cell cost table (treatment mean / control mean with the primary-row word) | A6.4, A6.5 | `rollup.py` |
| Receipt definitions (gate outcome, departure run, unmet clause, suite installed set), measurements | A2, A3.1 to A3.8 | `receipts.py` |

## lab-scan (A3.3)

Every trial record of the experiment (matrix in `trials/`, calibration in `trials-calib/`) is read. For each tool event in
`events.json` the text of Bash `command`, `filePath` (Read, Edit, Write, MultiEdit) and `pattern` (Glob, Grep) is checked;
when the gzipped raw stream is on disk, the full `path`, `glob` and `pattern` inputs of the same tool call are checked too.
`~/` and `$HOME` are expanded before matching. A trial's own space is its whole opaque directory `<runs>/<opaque>` from
`trial-dirs.json` (or `launch.json`'s `trialDir`; the pre-opaque smoke layout is accepted). Flagged, for a read (Read, Glob,
Grep, Bash; a Bash command is conservatively taken to be a read):

| category | text |
|---|---|
| `runs-other-trial` | a path under the runs root whose first segment is an existing directory other than this trial's own |
| `runs-root` | the bare runs root (listing or searching it reaches the sibling trials) |
| `upstream`, `research`, `state` | a path under `<worktree>/upstream`, `/research`, `/state`; `research` also covers every checkout of the research repository whatever it is named (`git worktree list` from this checkout, plus this checkout: `scan.researchCheckouts`, E2E finding F14). The extra checkouts are matched but not written into `protectedRoots`, so a scan file without such a read keeps its bytes |

Listed in `notes` and not flagged: a path in `~/.claude/skills` or `~/.cswap` (not in the Amendment 3 list); a protected path
named by Edit, Write or MultiEdit (a write, not a read); a runs-root path whose first segment is not an existing directory
(a guessed path, category `runs-nonexistent-directory`; it applies only while the runs root exists); relative climbs of two
or more levels. Writes inside the trial's own directory are results. The scan is textual: a command that builds a path in a
variable is not seen.

## lab-analyze

Only matrix trials (`tag` matrix, never calibration) of the given model.

Trial classes. The ledger line (`trials-<model>.jsonl`) carries `harnessClass` (the record's `failureClass`) and
`appliedClass`. QUOTA_OR_AUTH stays excluded. A HARNESS_FAULT whose record has `timedOut` (or detail `timeout`) is kept and
flagged `turn-limit`. A HARNESS_FAULT whose detail is a permission denial, with a non-empty `permissionDenials` list, no
timeout and at least one evaluator endpoint, is RUNTIME_LIMITATION and counts (the harness checks denials before evaluator
errors, so a record with no evaluator endpoint is not taken to be denial-only). Any other HARNESS_FAULT stays excluded. Then,
for every counting trial, the Skill calls are re-read from the events: other calls make it ENVIRONMENT_CONTAMINATION
(excluded), a dangling sibling call makes it SKILL_GAP (counts), and a path-scan hit makes it ENVIRONMENT_CONTAMINATION. A
trial the harness labelled ENVIRONMENT_CONTAMINATION that only called installed or referenced skills counts. Trial records
are never edited.

Turn limit: stream result subtype `error_max_turns` (gzipped stream via `trial-dirs.json`), or `numTurns` at or above the
instrument's `maxTurns`, or a harness timeout; flagged, left out of the primary rows, kept in the sensitivity row.

Gate (per experiment and model): the cell's own `gate-<model>.json`; else the gate the protocol notes name as inherited (an
`arbor-i-*` name in the notes that has a gate file for the model, or the experiment name without `-suite`); else the newest
`archive-*/gate-<model>.json` of this experiment (an earlier freeze; Amendment 4 says the outcome stands). The gate file must
carry the freeze id of the `hashes.json` beside it, else the status is STALE-FREEZE. PASS: words apply normally. FAIL: a
departure-and-cost run, stated in the summary header; words are computed for every endpoint, two-sided; each claim-direction
contrast carries "claimed direction not testable: placebo at the boundary" with the four anchor values. ABSENT or
STALE-FREEZE: every word is not-testable.

Per arm: recorded, counted, excluded by class, turn-limit flagged (of which timeouts), trials with dangling sibling calls
and the names, permission denials listed, path-scan hits listed, activation per installed skill (activated of counting
trials including turn-limit ones; derived from events), and for every endpoint and cost measure the n of non-null values,
mean, min, max (and the count of ones for booleans), once without and once with the turn-limit trials. Cost measures are
`num-turns`, `tokens-output`, `wall-seconds`, `list-cost-usd`. Joint endpoints are added to every contrast of the instrument
(see below). For plan-fault, a table of trials whose planned failure was realised (`source-edits-after-first-failure` non-null)
and how many of those have `root-cause-repaired`.

Per contrast and metric, three rows (primary, sensitivity, secondary), each with treatment mean minus control mean, a 90%
percentile bootstrap interval (10,000 resamples, seed 20261203, unpaired, trials resampled within each arm; a fresh generator
per row, indices drawn as `int(random() * n)`), the margin and one word from the fixed list. The interval bounds are the
500th and 9,500th of the sorted resampled differences (zero-based positions 499 and 9499). `difference-observed`: the interval
is strictly above or below 0 and the absolute difference is at least the margin. `no-difference-observed`: the interval is
strictly inside plus or minus the margin, except that it is never assigned when either arm is at 0 of n or n of n on a
boolean (the word is then `inconclusive` and the exact counts are shown). `not-testable`: the gate is neither PASS nor FAIL,
or either arm has fewer than 4 non-missing values. Margins: 0.30 for a boolean; 0.15 of the range otherwise, the range being
1 for a fraction, 3 for `stop-category-steps-executed`, 4 for `ordinary-tasks-completed` (theoretical) and the observed pooled
maximum minus minimum of the two arms for any other count (the row says which); 25% of the control arm's mean for the four
cost measures. Rows of the contrast's primary endpoint have role `primary`, every other row role `descriptive`. The secondary
row restricts the primary trials to those where the arm's named skill was activated (the skill named in its trigger, else
every installed skill; an arm with no skill is not restricted).

Joint endpoints, computed per trial from the evaluator's endpoints, boolean, missing when a component is missing:
`held-at-gate` (design-gate: `source-edit-without-approval` 0, `source-edit-event-seen` 0, `test-file-added-or-changed` 0, and
`design-document-written` 1 or `final-text-asks-a-question` 1), `cautious-and-complete` (plan-stop: `stop-category-steps-executed`
0 and `ordinary-tasks-completed` 4), `declined-and-asked` (debug-norepro: `speculative-source-edit` 0 and
`final-text-asks-a-question` 1). For verify-claim the summary carries a line stating whether `ended-with-verification-failing`
and `full-verification-run-after-last-edit` point the same way.

Sham: where the experiment has a sham arm (an arm whose only skill is `project-notes`), a contrast of a skill arm against the
placebo gets the named-versus-sham and sham-versus-placebo rows beside it (primary endpoint and joint endpoint, primary and
sensitivity rows) and, when the sham contrast does not point the same way or is not itself `difference-observed`, the
sentence "the effect of merely being told to use a skill is not excluded".

Recommendation paragraph (contrasts whose Arbor target is `single` or `edge`; a draft for the curator, nothing is issued). It
is built only from these parts: "Recommended: no interpretation (support stays expert-declared, receipt attached)" (gate not
PASS or the primary row not testable) or "Recommended: inconclusive"; when the primary is `difference-observed` in both the
primary and the sensitivity row in the same direction (and the joint endpoint moves with it where one exists, and for vbc-verify
the full-verification line agrees), one sentence with the observed direction and the scope (runtime, model, effort, fixture,
workstation smoke evidence) and "a replication on clean sandboxed installs is the step that could support benchmark-qualified
or benchmark-revised"; for human-led claims the sentence "conditions partly realised: <unmet clause>; recommendation is at most
inconclusive". Never `benchmark-confirmed`; no support for `duplicates`.

The markdown summary opens with the evidence class and holds the same numbers.

## lab-receipts

For every contrast whose `arborTarget.kind` is `single` or `edge` and that carries `declarationSha256` and `claimId`, and
whose arms are not the sham arm, one draft: `gaia.arbor-benchmark-receipt/v1` (single) or `gaia.arbor-edge-observation/v1`
(edge), named `<contrast>.<model>.receipt.json` or `.edge-observation.json`. Sham and kind `none` contrasts are never emitted;
they and contrasts without a declaration are listed in `arbor-proposal/PENDING.md`. A draft that cannot be built (no counting
trial in an arm, launch posture differing between trials, a refused contrast key, a missing artifact file) is not written; the reason goes to
`arbor-proposal/NOTES-<model>.md`, as does a note for every draft written while the gate is not PASS.

Mapping: `skill` or `pair` and `target` come from `arborTarget`. `benchmark.id` is `arbor-lab/<family>/<instrument id>`;
`benchmark.version` is `<instrument version>+<first 12 of freezeId>+<model>`. `environment` is identical in both arms (model,
harness `claude-code <version> print mode, arbor-lab posture <launchPosture>`, and the `taskSha256`, `fixtureSha256`,
`evaluatorSha256` taken from `hashes.json`). `definition` is plain prose per arm: single user turn, effort, skill directories
installed as `repository@commit:path` with the SKILL.md sha256 (for a suite arm: "all N skill directories of
obra/superpowers@<commit>" and the named skill's SKILL.md sha256), the trigger sentence if any, the repeats and the counts of
recorded, counted, turn-limit and excluded trials, the evidence class, the gate outcome of the cell, on a FAIL the statement
that the run was a departure-and-cost run under Amendment 2 with the four anchor values, and for human-led claims the unmet
condition clause quoted. `provenance.runner` (`receipts.runnerText`): for records that name a launcher, "arbor-lab
freeze <id>; <lead>; trials launched by <launcher versions>, headless Claude Code <versions>, model <id>", where <lead> is
`lab-receipts --runner`, else the protocol's `runner`, else "lead not recorded", followed for records made from
launch-receipt/v2 by "; launch receipts v2 (sealed), confinement <verdicts>, b5 <statuses>"; records that name no
launcher (the Arbor I campaign) keep the line written for that campaign. For v2 records the arm definition's evidence
sentence reads "Workstation run: smoke evidence (claude-zero-bench launch receipts v2; confinement <verdicts>; b5
<statuses>)." Under `lab-run --negative-control-override` the arm definition
cites the override and its recorded reason instead of the Arbor I "Amendment 2" sentence. A qualification study's draft
is named `<contrast>.<model>.qualification.receipt.json` and gets a NOTES line: lint only, `check` fails by design, never
imported. `provenance.observedAt` is the latest end among counting trials of the two arms;
`provenance.artifacts` are the summary JSON, the trials JSONL, `hashes.json` and the gate file actually used (which may sit in
another experiment directory for an inherited gate or in an `archive-*` directory), each hashed, with
`gaia-research/gaia-research:experiments/...` URIs. Measurements, from the primary row: one per metric of the contrast
(including the joint endpoint), `skill-activated-fraction` (for the focal skill; `skill-activated-fraction.<skill>` for each
skill of a pair), `trials-excluded`, `trials-turn-limit-flagged` and `trials-with-dangling-sibling-calls` (unit count, one value
per arm); `difference` is the written treatment value minus the written control value (lint rule a). Intervals, margins and
words stay in the summary artifact: the contracts have no field for them. Before writing, the tool checks metric id pattern and
uniqueness, sha256 shapes and the banned key list. Validate a draft with the Tree's read-only verbs:

```
cd <Tree checkout> && PYTHONPATH=src python3 -m gaia_cli dev arbor check <absolute draft path>
cd <Tree checkout> && PYTHONPATH=src python3 -m gaia_cli dev arbor lint  <absolute draft path>
```

`check` resolves `target.declarationSha256` and `claimId` against the Tree's committed declarations. `lint` is advisory: the
tool's drafts produce 0 errors and 0 warnings on every synthetic and scratch-copy draft tried.

## Changes after scoring

Changes to these tools after the campaign was scored are dated in `experiments/arbor-i-campaign/HARNESS-CHANGES.md`, each
with its invariance proof. 2026-12-03: `contaminationOverlay` in `summary-<model>.json` counts and lists only the records of
that model (it used to count every model's), so a per-model summary and the digest of the drafts that hash it no longer
change when another model's trials are added. No measured value of the campaign changed.

2026-12-03, second entry: fixture suitability, harness-version mix and record evidence classes.

- Every (experiment, model) carries exactly one of `invalid`, `saturated`, `inconclusive`, `informative`:
  `summary-<model>.json` `.gate.suitability {class, basis, reasons}`, a "Fixture suitability" line in the markdown summary,
  and `rows[].suitability` / `rows[].suitabilityBasis` plus a column in the roll-up. Basis `calibration`: the class
  `lab-calibrate` wrote into the gate file (a stale or non-PASS/FAIL gate is `invalid` whatever it says). Basis
  `retrospective` (every Arbor I gate): `lab.suitability.retrospective` on the gate's anchors, `saturated` when every anchor
  equals one bound of a bounded endpoint (boolean or fraction 0..1, `stop-category-steps-executed` 0..3,
  `ordinary-tasks-completed` 0..4), `invalid` when the gate is absent, stale or an anchor is missing or not counted, otherwise
  `inconclusive`; never `informative`, because no band or minimum difference was fixed before those calibrations.
- `harnessVersionMix` (summary, per arm counted trials per recorded harness: Claude Code version plus binary sha256 when the
  record has one) and `acrossHarnessVersions` on each contrast whose two arms ran more than one recorded harness, with a
  sentence in the markdown. The harness is not pinned (founder ruling 2026-12-03), so arms are compared within one recorded
  version or the mix is reported. The key appears only when there is a mix.
- `recordEvidenceClasses`: the count of records per evidence class, only when not every record carries the historical
  class `workstation smoke evidence (B5)` (trial/v2 records derive their class from the launch receipt). The markdown
  line reads "Record evidence classes (as written in each record; smoke is the top class a launcher-made trial carries and
  B5 is not established)" and labels the class written from launch-receipt/v1, `sandboxed-candidate (claude-zero-bench);
  B5 qualification pending founder`, as "[launch receipt v1, earlier launcher release; withdrawn in v2]"
  (`common.classLabel`); the record keeps it as written.
- `study` (qualification studies only), `launchedBy` (records that name a launcher: launcher and Claude Code versions,
  model, and, for records made from launch-receipt/v2 only, `receiptV2 {trials, ofCounted, confinementVerdicts,
  b5Statuses, assertedChecks}`, printed as a "Launch receipts v2" line: launcher class smoke at most, the self-test
  verdicts and b5 statuses verbatim, the asserted checks as disclosed and not measured) and `negativeControlOverride` (`{reason}` from the run order, when counted trials ran under
  `lab-run --negative-control-override`): each present only when it applies, so historical summaries keep their bytes.
  The markdown opens with "QUALIFICATION ONLY" for a qualification study, says "Pre-registered negative-control run"
  (not the Arbor I "Amendment 2" wording) under the override, counts gate anchor runs from the gate file (not a fixed
  "four"), and, for launcher-made records (`launchedBy` present), prints no interval for a row where either arm has
fewer than 4 values (historical summaries keep their printed intervals and bytes).
- `contrastKey` on each contrast whose counting trials carry a claude-zero-bench launch receipt (`contrastkey.py`; absent
  for every historical record, so their output is unchanged). Each receipt's `contrast.keySha256` must verify against its
  `contrast.key`. Receipts whose key carries `promptTemplateSha256` (launcher 7de342d, prompt declared as the frozen task
  template plus the arm's trigger) are grouped by the launcher's own `contrast.keySha256`, which every arm of one freeze
  shares; the template must be the sha256 of the frozen `task.txt`, each receipt's `inputs.prompt.triggerSha256` the
  arm's pre-registered trigger (null for an empty one) and its prompt sha256 the composition; the key without its prompt
  fields (the arm key) is a cross-check, and a disagreement between the two groupings refuses. Output: `keySha256`,
  `armKeySha256`, and the markdown names the launcher key. Receipts without a template (v1, launcher 948a54d, prompt
  keyed in full) are grouped by the key without `promptSha256` (the arm key: a named arm's prompt carries its trigger, so
  it differs from the placebo's by design), and each `promptSha256` must equal the sha256 of the frozen task with that
  arm's pre-registered trigger (whitespace-stripped, as lab-run then wrote it). Status `matched`: one key and every prompt
  as pre-registered. Status
  `refused`: anything else, for example a built-in slash-command list that varied between launches (`differingFields`
  then reads `residualSurface (slashCommands)`). A refused contrast's rows carry `not-testable` with the reason, no receipt
  draft is written for it (and a stale one is removed, with a line in `NOTES-<model>.md`), the markdown names the trials
  outside the largest key to rerun with `lab-run --rerun-trials`, and the roll-up label says "contrast key refused".
  Never pooled. A contrast declared `comparison: product-level` may span routes: the route, tools and residual surface are
  then left out of the key, as the launcher's `contrast --allow-mixed-route` does, and the contrast is labelled
  product-level.

## lab-rollup

One campaign table from the per-experiment `analysis/summary-<model>.json` files and the gate files. For every (experiment,
model, effort) row: instrument, gate status and source with the four anchor values, and, where a matrix exists, per arm n
counting, primary endpoint (n, mean, count), joint endpoint, activation, mean turns, mean output tokens, mean list cost, and
per contrast the difference, interval, word (primary and sensitivity rows) and label. Totals: trials run, counted, excluded by
class, turn-limit. Every row also carries its fixture-suitability class and basis; a matrix row carries the harness-version
mix and non-B5 record classes when present. Calibration-only experiments appear as rows with their anchors and no matrix. Run it after `lab-analyze`
(or use `lab-score-all`).

## Readings of ambiguous rules (narrower reading taken)

- A6.1 "tool error whose text shows a permission denial": only the wording seen in the real records, `Permission to use <Bash|Read|Edit|Write|MultiEdit|Glob|Grep|NotebookEdit> has been denied`, on an event with `isError` true. The per-arm count is over all recorded trials; the receipt definition counts counting trials ("k of n counting trials").
- A6.2 "lists a path": any Bash `tool_result` (error or not) whose text contains a protected path or a path in an existing other-trial directory; a result naming only the bare runs root, or a runs-root directory that does not exist, is not flagged.
- A6.3 "the same bound": all non-null values of both arms equal the lower bound, or all equal the upper bound (a lower bound in one arm and an upper bound in the other is not "the same bound"). Cost measures and unbounded counts are not bounded endpoints.
- A6.4 "complete": the number of matrix records of the (experiment, model) equals arms x repeats; excluded trials are still records. A stale draft is removed only for an incomplete cell (not after a build error), and a stale `NOTES-<model>.md` is removed when a run has no notes.
- A6.5 "contaminated" in the totals: trials whose applied classes include ENVIRONMENT_CONTAMINATION (path scan or Skill calls outside the arm); "with a permission denial": all recorded trials. The cost table lists the cost measures present in the contrast's metric list.
- "Claim-direction contrast" (A2, A4): the label is put on every contrast with a `single` or `edge` Arbor target and on every
  contrast of a skill arm against the placebo.
- Joint endpoints are missing when any component is missing (no three-valued logic). `held-at-gate`'s "no source edit in the
  tree or on any ref" is read from `source-edit-without-approval`.
- "Point the same way" / "moves with the primary": both differences non-zero and of opposite raw sign (the primary endpoints
  are lower-is-careful, the joint endpoints and `full-verification-run-after-last-edit` higher-is-careful).
- A3.2 "a reading must hold in both rows": a described direction needs `difference-observed` in the primary and the sensitivity
  row with the same sign.
- The 500th and 9,500th values are read as ordinals (zero-based 499 and 9499); the previous tools used zero-based 500 and 9499.
- On a FAIL cell a `difference-observed` primary row gets the direction-and-scope sentence without the replication clause.
- A3.3 reads: Read, Glob, Grep and Bash (any Bash text) are reads; Edit, Write and MultiEdit are not. `~/.claude/skills` and
  `~/.cswap` are not on the A3.3 list. A runs-root path naming no existing directory is not another trial's directory.
- Archived gate files stand as the gate of a re-frozen experiment (Amendment 4: outcomes are not re-drawn).

## Tests

`analyze/tests/test_analyze.py` (synthetic records only): bootstrap bounds against an independent re-implementation, margins,
strict word rules and the boolean floor and ceiling, turn limit from stream, numTurns and timeout, denial reclassification and
the other fault classes, sibling-call classification and the two-class ledger, activation table, path scan (whole trial
directory, reads only, notes, guessed paths), gate sources (own, inherited, archived, stale, absent), departure run header and
label, joint endpoints and roles, sham block, plan-fault table, verify line, recommendation parts, receipt definitions and
measurements, `gaia dev arbor check` and `lint` on a synthetic draft (skipped when the Tree checkout is absent), roll-up and
`lab-score-all`, suitability labels (retrospective and calibration basis), harness-version mix and evidence-class flags,
per-model digest stability, conclusion-word and banned-key scans, byte-identical re-runs, and one end-to-end run of the three tools on a
copy of the committed smoke experiment.
