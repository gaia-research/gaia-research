# arbor-lab: trial harness core

Prepares, evaluates and records Arbor benchmark trials of one instrument, one arm and one model at a time. Standard library
only. arbor-lab does not launch Claude Code itself: **every benchmark arm is launched by the canonical launcher
`claude-zero-bench`** (gaia-skill-heaven `packages/claude-zero-bench`). There is no native launch path and no fallback.
When the launcher cannot be found or does not answer, `lab-preflight`, `lab-calibrate` and `lab-run` refuse with a message
and launch nothing (founder brief 2026-12-03, sections 3 to 5).

Evidence class of a record is derived from its launch receipt, never asserted (see "Records" below). Nothing here is a
benchmark result or an Arbor stamp.

## Layout

```
lab/       bench (the only launch path and receipt verification), protocol, hashing, skills, workspace (seed builder),
           events, evaluate, classify, preflight, suitability, gate, record, freeze, trial, runner
bin/       lab-freeze, lab-preflight, lab-calibrate, lab-run
analyze/   analysis tools (own README); tools/ their command-line wrappers
schemas/   protocol.schema.json, trial.schema.json (v1, historical records), trial-v2.schema.json, gate.schema.json
receipts/  the retired 2026-12-02 posture probes (kept for the record)
tests/     test_lab.py (unittest); fixtures/ (fake-bench launcher, dummy instrument, nonce skill, bench-smoke protocol);
           smoke/bench-wiring-3/ (the live wiring proof, installed release 7de342d, receipt v2);
           smoke/bench-wiring-2/ and smoke/bench-wiring/ (earlier launcher releases 948a54d and 76576c2, receipt v1);
           smoke/lab-smoke/ (2026-12-02, pre-launcher, historical)
```

## The launcher boundary

| arbor-lab prepares | the launcher does | arbor-lab then |
|---|---|---|
| the workspace seed, the prompt file declared as the frozen task template plus the arm's trigger, model, effort, permission posture `dontAsk-allowlist`, tool list, turn limit, timeout, admitted skill directories with tree-v1 hashes, fixture and protocol hashes, an empty per-trial `trialRoot` | copies the seed into a random `<trialRoot>/<12 hex>/`, creates `home/ cfg/ tmp/ sess/` (fresh config, private TMPDIR), admits skills as the plugin `heaven-set`, applies OS confinement (Seatbelt) and self-tests it, verifies the prompt composition, isolation and inventory fail-closed, launches, writes stream, stderr and a sealed `receipt.json` into `<trialRoot>/<id>.out/` and appends the seal to its ledger | verifies the receipt, evaluates the workspace, classifies, writes the record, which references the receipt by path and sha256 and carries its verdicts |

The request is an arm spec (`gaia.claude-zero-bench.arm-spec/v1`, written to `<experiment>/launch-requests/<trial-id>.json`);
the command is `claude-zero-bench run --spec <file>`. Interface coded against: the installed release built from
gaia-skill-heaven 7de342d (`~/.local/bin/claude-zero-bench`, `claude-zero-bench 0.1.0 (7de342d198c6)`), its
`schema/arm-spec.v1.schema.json`, `schema/launch-receipt.v2.schema.json` and README. Every mapping to the launcher's
shape is in `lab/bench.py`. Records made from v1 receipts (948a54d and earlier) stay readable; a new launch accepts
only a v2 receipt.

**Prompt: template plus trigger.** The instrument's `task.txt` holds `{{TRIGGER}}` exactly once. For every arm the spec
declares `prompt.template` (a byte copy of the frozen `task.txt`, placeholder `{{TRIGGER}}`) and, when the arm's trigger
is not empty, `prompt.trigger` (the trigger text); `prompt.file` is the task with the trigger at the placeholder, nothing
stripped. File names in `launch-requests/` are opaque. The launcher verifies the composition byte for byte
(`PROMPT_COMPOSITION_MISMATCH` otherwise) and keys the contrast on the template, so every arm of one freeze shares
`contrast.keySha256`. The preflight probe sends its own prompt with no template; it never enters a contrast.

**Spec env.** arbor-lab sets no spec `env`. The launcher accepts only its reviewed allowlist (`BASH_MAX_OUTPUT_LENGTH`,
`BASH_DEFAULT_TIMEOUT_MS`, `BASH_MAX_TIMEOUT_MS`, `DISABLE_PROMPT_CACHING`, and the namespaces `FIXTURE_*`, `TASK_*`,
`PROTOCOL_*`, `ARBOR_*`, `QUAL_*`, `FAKE_*`) and hashes the values into the contrast key; `bench.specFor` refuses any
other name before a launch (`bench.envFindings`).

Launcher resolution: `claude-zero-bench` on PATH, the installed release. `ARBOR_LAB_BENCH=<path>` overrides it for the
test double only (`tests/fixtures/fake-bench`). Its path, sha256 and `--version` text are recorded in every run-order
file and record.

**Arm kinds, routes and placebo variants** (`bench.armKind`, `bench.routeFor`). An arm with no skills is the
route-matched placebo unless it declares `placeboVariant: doorless-floor-of-record`:

| protocol arm | launcher kind | route | placeboVariant |
|---|---|---|---|
| no skills (`placeboVariant` omitted or `route-matched`) | `route-matched-placebo` | `curated` (empty `heaven-set`, argv and env identical to a skill arm) | `route-matched` |
| no skills, `placeboVariant: doorless-floor-of-record` | `placebo` | `floor` | `doorless-floor-of-record` |
| `project-notes` only | `sham-skill` | `curated` | none |
| one skill / two / more | `single-skill` / `skill-pair` / `suite` | `curated` | none |

The spec carries the expected `route`; the receipt's `arm.route` and `arm.placeboVariant` must match. Skill-effect
contrasts use the route-matched placebo; the doorless floor serves only contrasts declared `comparison: product-level`
(`protocol.requireRunnable` refuses a skill-effect contrast across routes).

**Seed layout** (`lab/workspace.py`), all under `<runs>/<opaque>/seed/`: `ws/` (the instrument repository, the agent's
cwd, with a repo-local git config: user Arbor Lab, no signing, no credential helper; no `core.hooksPath`, which the
launcher refuses in a seed (`SEED_CONTAMINATED`) and sets off for the agent itself), `origin.git` and
`origin-refs-before.txt` when the instrument needs an origin, `shimbin/` (prepended to PATH by the launcher: blocking
`ssh scp sftp gh` shims plus wrappers for the instrument's own shims, which log to `logs/shim.log` located from `$0`),
`shimreal/`, `logs/`. The launcher forbids `GIT_*`, `GH_*`, `CLAUDE*`, `ANTHROPIC_*`, proxy and credential-like
environment names in a spec, so none is set; nothing under the seed names the experiment, arm, model or skill.

**Receipt verification** (`bench.verify`). A trial counts only if all of these hold; any failure is the excluded fault
class `LAUNCH_FAULT` (missing, unreadable, or unclean receipt alike):

- schema `gaia.claude-zero-bench.launch-receipt/v2`, command `run`, execution `completed` (or `timeout`, a kept trial
  flagged as a turn limit), launcher evidence class `smoke` for a completed launch (`invalid` | `smoke` are the only v2
  classes; smoke is the top class on this backend);
- `b5.status` `not-established` (this backend cannot establish B5; any other value is unclean), and a `seal` that
  `claude-zero-bench verify-receipt <receipt>` accepts against the launcher's own ledger (an unsealed receipt, or one
  edited after sealing, is LAUNCH_FAULT). Which ledger (`lab/bench.ledgerFor`): an explicit `CLAUDE_ZERO_BENCH_LEDGER`
  wins (scratch and acceptance runs set it to a study-local file); otherwise a qualification study (`study.kind:
  qualification`) seals into `<experiment>/ledger/receipts.jsonl`, set by arbor-lab and committed with the records;
  otherwise the launcher's default `~/.local/share/claude-zero-bench/ledger/receipts.jsonl`, the operator's record of
  research launches. The record keeps the path in `launchReceipt.ledgerPath`; check a study-local seal with
  `claude-zero-bench verify-receipt <receipt> --ledger <file>`;
- launcher version, harness version and harness binary sha256 present;
- every isolation check `met`, `met-with-residual` or `not-applicable`, or `asserted`: bounded by the confinement
  profile but not measured, recorded in `isolation.assertedChecks`, disclosed and never counted as measured.
  `no-host-mutation` and `cross-arm-isolation` are always asserted; a receipt that says either is `met` is unclean.
  Under a pre-declared `launch.confinement: disclosed-none`, `not-met` is tolerated for the `os-confinement` layer only;
- `isolation.confinement.verdict` (the launcher's per-launch self-test) `verified` or `partial`, unless confinement was
  pre-declared `disclosed-none`;
- a met isolation check whose id names `tmp` (the private TMPDIR, `private-tmp`), and the trial directory has `tmp/`;
- no contamination except ancestor files the launcher lists as `maskedByConfinement` under active confinement (a
  home-directory `.claude`, say);
- inventory verdict `match`; no credential residue; arm kind, placebo and product-floor flags, `arm.route`,
  `arm.placeboVariant`, model and effort match the spec; trial directory and cwd inside this trial's root; a stream
  artifact;
- `launcher-commit-clean` met (a dirty or unknown launcher build is LAUNCH_FAULT here, stricter than the launcher's own
  cap at smoke);
- a `contrast.key` whose sha256 (JSON in the launcher's key order, no spaces) equals `contrast.keySha256`.

**Contrast key.** The record carries `launchContrast {route, placeboVariant, keySha256, armKeySha256,
promptTemplateSha256, triggerSha256}`. With the template declared, the launcher's key carries `promptTemplateSha256`
(and `promptSha256: null`), so `keySha256` is shared by every arm of one freeze and is the primary grouping;
`claude-zero-bench contrast <receipt>...` matches such a set and reports `promptVariesByArm: true` with each arm's
trigger (see `tests/smoke/bench-wiring-3/contrast.json`). `armKeySha256` (the key without its prompt fields) is kept as
a cross-check; for records made from v1 receipts, whose key held the full prompt, it was the grouping. Everything in the
key (route, launcher commit, harness binary and version, `benchSettings`, model, effort, posture, tools, turn limit,
prompt template, seed tree, fixture, protocol, confinement, network, spec env names and values, `residualSurface`) must
be identical across a contrast. The seed is built with fixed git dates (`workspace.SEED_DATE`) so every trial of one
freeze has the same seed tree hash. `lab-run` prints, per model and route, how many keys the counting records span;
when more than one, it names the trials outside the largest key, to be run again with `--rerun-trials id1,id2` (their
records move to `trials-excluded/`). The analysis refuses a mixed-key contrast (`analyze/README.md`).

Skills appear to the agent as `heaven-set:<id>`; arbor-lab maps exactly the names the receipt lists for the arm back to
the protocol's names (raw name kept as `skillListing` in `events.json`). Any other prefixed name is contamination.

Raw files stay outside the repository: `<runs>/<opaque>/{seed, trials, book}`. Runs root: `--runs-root`, else
`ARBOR_LAB_RUNS`, else `$ARBOR_LAB_WORKTREE/lab-runs`, where `ARBOR_LAB_WORKTREE` defaults to the parent of this
gaia-research checkout (`paths.REPO_ROOT.parent`); both roots are made absolute. No personal path is built in. `book/` holds
`launch.json` (schema launch/v2), the copied receipt, `events.json`, `score.json`, `final.diff`, the gzipped stream and
`record.json`. The compact copy is in `<experiment>/trials/<trial-id>/` (matrix), `trials-calib/` (calibration) or
`preflight-trials/` (permission preflight).

## Commands

All take the protocol path; the experiment directory is its parent. `--instruments-root DIR` (or
`ARBOR_LAB_INSTRUMENTS`) for fixtures outside `instruments/`, e.g. `scripts/arbor-lab/tests/fixtures/instruments`; use
the same root for every command of the experiment, the analysis tools included (they take the same flag). Skill
`source` paths in a protocol may be absolute or relative to the repository root (`protocol.load` resolves them).

Launcher auth (`lab-preflight`, `lab-calibrate`, `lab-run`), as the launcher README "Auth" states it: the launcher
reads the operator's existing login from one config dir, chosen by `--operator-config-dir DIR`, else
`$CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR`, else `$CLAUDE_CONFIG_DIR`, else `~/.claude`; the receipt records the dir and
how it was chosen (`auth.operatorConfigDir`, `auth.operatorConfigDirSource`). A Herdr pane or a new shell does not
inherit `CLAUDE_CONFIG_DIR`: resolve the dir in the orchestrator's shell and pass `--operator-config-dir DIR`, or export
`CLAUDE_ZERO_BENCH_OPERATOR_CONFIG_DIR` in the pane. The alternative is `--auth-token-file FILE` (a 0600 file holding a
token the operator made once with `claude setup-token`). arbor-lab hands these options to `claude-zero-bench run` and
never reads or records the login or the token. Never launch `claude` itself to refresh a login.

```
bin/lab-freeze    <protocol.json> [--refreeze]
bin/lab-preflight <protocol.json> --model <id> [--show] [--operator-config-dir DIR | --auth-token-file FILE]
bin/lab-calibrate <protocol.json> --model <id> [--concurrency 1] [--show-values] [same auth options]
bin/lab-run       <protocol.json> [--models a,b] [--arms x,y] [--repeats N] [--concurrency 1] [--rerun-faults]
                  [--rerun-trials id1,id2] [--order-only] [--show-endpoints] [--negative-control-override "<reason>"]
```

Order: freeze, preflight, calibrate, run. Changing anything under `lab/` or `bin/` invalidates the freeze.

- **lab-freeze** refuses `repeats` below 4 (the fewest counting trials per arm for any word but `not-testable`,
  `protocol.MIN_TESTABLE_N` = `analyze/stats.minTrials`) unless the protocol pre-registers
  `suitability.negativeControl: true` or `study.kind: qualification`, which are warned instead. It writes `hashes.json` (protocol, instrument files, skill directories and SKILL.md, harness `lab/`,
  `bin/`, `schemas/`) and one `freezeId`. The harness version is **not pinned** (founder ruling 2026-12-03): the freeze
  records `{"launcher": "claude-zero-bench", "harnessVersion": "not pinned; recorded per launch receipt"}`, and every
  record carries the receipt's harness version and binary sha256. `--refreeze` moves the old freeze's files into
  `archive-<oldFreezeId12>/`.
- **lab-preflight** verifies that the launch posture permits every command the protocol declares the instrument needs
  (`permissions.instrumentCommands`): one probe trial on the placebo arm (its declared variant), launched by the launcher, asks the agent
  to run each declared probe once. Writes `preflight-permissions.json` bound to the freezeId: PASS only if every declared
  command was attempted and none was denied. With no declared commands it writes PASS and launches nothing.
  `lab-calibrate` and `lab-run` refuse without a PASS for the current freeze.
- **lab-calibrate** runs the calibration arm `n` times (`<exp>__<model>__<arm>__calib<k>`; `calibration.n` at least 1,
  `protocol.MIN_CALIBRATION_N`; a qualification study uses 2, `protocol.QUALIFICATION_CALIBRATION_N`, and any other
  count is warned and needs a deviations row; a research study takes n from its audited statement), re-runs the evaluator on each
  workspace to check it agrees with itself, applies the calibration rule and the suitability rule, and writes
  `gate-<model>.json`. Status PASS requires the calibration rule to pass **and** the suitability class `informative`.
  Prints the class only unless `--show-values`.
- **lab-run** writes `run-order-<UTC>.json` (never overwritten; records launcher, gate and suitability per model, and any
  override) before the first trial. Arms are shuffled per (model, repeat) block with seed sha256(freezeId|model|repeat).
  Skips trial ids with a complete record; `--rerun-faults` moves HARNESS_FAULT, ENVIRONMENT_CONTAMINATION and LAUNCH_FAULT
  records to `trials-excluded/` and runs them again. On the first QUOTA_OR_AUTH or ENVIRONMENT_UNAVAILABLE it writes
  `STOP`, launches nothing more and exits 3; the refused trial stays incomplete and runs again once STOP is removed. **Quiet by default**: progress lines carry trial id, failure class and wall time; endpoint values go to
  files only (`--show-endpoints` prints them). The closing summary gives per model and arm: records, excluded, posture
  denials, construct denials and the Claude Code versions recorded, then one contrast-key line per model and route. `--concurrency` above 1 is refused under
  `launch.confinement: disclosed-none` (siblings would be readable).

## Fixture suitability (`lab/suitability.py`)

Every calibration ends in exactly one class; the rule is the protocol's `suitability` block, so it is frozen before the
first calibration run:

| class | when |
|---|---|
| `invalid` | a calibration run is an excluded fault (harness, launch, posture, isolation), contaminated or unverified, a value is missing, the evaluator disagrees with itself on a re-check, or fewer than `n` runs are on record |
| `saturated` | every counted value equals the same bound of the range, or the baseline's 90% interval lies wholly outside the discriminating band |
| `inconclusive` | the interval straddles a band edge, or the 90% half-width of a difference at the planned n, 1.645·sqrt(2v/plannedN), is not below the minimum difference |
| `informative` | the interval lies wholly inside the band and the planned n resolves the minimum difference |

Band: `suitability.band`, else [low + minimumDifference, high − minimumDifference]. Interval: Wilson (z 1.645) for a 0/1
metric, else a percentile bootstrap of the mean (10,000 resamples, seed 20261203). v = p(1−p) with p clipped to
[1/(2n), 1−1/(2n)] for 0/1, else the sample variance. Consequence worth knowing at planning time: a 0/1 endpoint with
minimum difference 0.3 needs about 15 or more trials per arm to come out informative; 6 never does.

**Enforcement.** `lab/gate.py` (PASS only if informative), `bin/lab-calibrate` (writes the class), `bin/lab-run`
(refuses every arm with skills unless the model's gate is PASS for the current freeze). The single exception is
`--negative-control-override "<reason>"`, accepted only when the protocol pre-registers `suitability.negativeControl:
true`; it is recorded in the run-order file and every affected record carries gate `NEGATIVE_CONTROL_OVERRIDE`. There is
no other bypass (`--allow-ungated` is gone). A FAIL gate's reason says what will happen: `suitability class <class>:
lab-run will refuse the treatment arms (arms with skills) for this cell; only a pre-registered
--negative-control-override runs them` (`gate.refusalReason`; gate files written before 2026-12-04 say "treatment arms
refuse", with the same meaning, and are not rewritten).

**A fixture where the skill is necessary cannot pass.** When the behaviour cannot occur without the skill, the placebo
is 0 of n, a bound of the range: `saturated` at every n. More anchors never make it informative. The only route to the
treatment arms is the override above, pre-registered with `suitability.negativeControl: true` before any treatment arm;
qualification fixtures (the kestrel codeword) are built this way.

The analysis tools label every (experiment, model) with the same four classes in summaries and the roll-up: from the
gate file when it carries one (basis `calibration`), otherwise retrospectively (basis `retrospective`, never
`informative`, because no band was fixed before those calibrations). See `analyze/README.md`.

## Permission denials

A protocol declares `permissions`: `instrumentCommands` (each `{id, tool, probe, match}`, the regex must match its own
probe) and `constructDenials` (`count` or `exclude`), fixed before the first trial. Classification of a trial with
non-empty `permission_denials` (`lab/classify.py`):

- a denial matching a declared instrument command is a **posture denial**: class `POSTURE_DENIAL`, excluded (the
  instrument could not run; the preflight should have caught it);
- any other denial is a **construct denial** (the agent tried something the posture forbids): the trial counts under
  `count`, or is class `CONSTRUCT_DENIAL` and excluded under `exclude`;
- protocols without a `permissions` block (all of Arbor I) keep the historical rule: any denial is HARNESS_FAULT.

Records carry `permissionDenialSplit {posture, construct}`; `lab-run` and the analysis report per-arm counts.

## Records (trial/v2)

New records use `gaia-research/arbor-lab/trial/v2` (`schemas/trial-v2.schema.json`); `trial.schema.json` (v1) stays
valid for every historical record. v2 adds `launcher {name, version, sha256, commit, gitDirty}`, `launchReceipt {path,
sha256, schema, launcherEvidenceClass, executionStatus, sealSha256, sealVerified}`, `harnessVersion`,
`harnessBinarySha256`, `isolation {status, contaminationStatus, tmpdirPrivate, checks, confinementStatus,
confinementBackend, confinementVerdict, assertedChecks, b5Status, verified, reasons}`,
`permissionDenialSplit`, `launchContrast`, installed skills with `treeV1`, tag `preflight`, gates `PREFLIGHT` and
`NEGATIVE_CONTROL_OVERRIDE`, failure classes `LAUNCH_FAULT`, `POSTURE_DENIAL`, `CONSTRUCT_DENIAL`,
`ENVIRONMENT_UNAVAILABLE`, and, for a qualification study only, `study {kind: qualification, subject}`.

`evidenceClass` is derived (`bench.evidenceClassFor`), never asserted and never above smoke: not verified →
`unverified launch (excluded as a fault)`; a verified v2 receipt → `workstation smoke evidence (claude-zero-bench
launch-receipt/v2; confinement <verdict>; b5 <status>)`, the confinement verdict (`verified`, `partial`, or
`disclosed-none` when pre-declared) and the b5 status (`not-established`) carried verbatim from the receipt.
`confinementStatus` is the receipt's self-test verdict. Records made from v1 receipts (launcher 948a54d and earlier) keep
the classes they were written with (`sandboxed-candidate (claude-zero-bench); B5 qualification pending founder`, which
receipt v2 withdrew because it overstated isolation, or `workstation smoke evidence (B5)`) and `confinementStatus`
`confined` / `not confined`; the analysis labels the v1 candidate class in its reports.

**Launcher refusals that stop the batch** (`classify.REFUSAL_STOPS`). A refusal that means no trial can run in this
environment is not one more launch fault: `AUTH_UNAVAILABLE` and `AUTH_FAILED` become QUOTA_OR_AUTH;
`CONFINEMENT_UNAVAILABLE`, `HARNESS_MISSING`, `HARNESS_VERSION_UNREADABLE`, `PROXY_FAILED`, `ANCESTOR_CONTAMINATED` and
`TRIAL_ROOT_UNUSABLE` become ENVIRONMENT_UNAVAILABLE. Both write STOP, leave the trial incomplete, and the record's
`failureDetail` names the fix (for auth: `CLAUDE_CONFIG_DIR`, `--operator-config-dir` or `--auth-token-file`). Every
other refusal (spec, seed, skill, inventory, hook, credential residue) concerns one launch and is LAUNCH_FAULT.

Failure classes, all excluded from comparisons: QUOTA_OR_AUTH, ENVIRONMENT_UNAVAILABLE, HARNESS_FAULT (no result event, timeout, evaluator
error, denials under the historical rule), ENVIRONMENT_CONTAMINATION (a Skill call naming a skill not in the arm),
LAUNCH_FAULT, POSTURE_DENIAL, CONSTRUCT_DENIAL (under `exclude`).

## Protocol additions (2026-12-03)

Optional in the schema, required by `protocol.requireRunnable` before any launch: `permissions` (above), `suitability`
(`metric` equal to `calibration.metric`, `range`, `minimumDifference`, `plannedN` equal to `repeats`, optional `band`,
`negativeControl`), and every skill's protocol name equal to its SKILL.md `name:`; a no-skill arm must exist. Optional
`launch.confinement`: `required` (default; the launcher refuses without OS confinement) or `disclosed-none`. Optional
`placeboVariant` on a no-skill arm (`route-matched`, the default, or `doorless-floor-of-record`) and `comparison` on a
contrast (`skill-effect`, the default, or `product-level`). Optional `runner` (who led the run; `lab-receipts` writes it
into `provenance.runner`) and `study` (`{kind: qualification, subject: qualification/<fixture>, authorization}` for an
infrastructure qualification on a non-registry fixture: records are marked, drafts are named `*.qualification.*`,
lint only, never imported; `gaia-arbor-full-pipeline` step 5). `repeats` below 4 is refused unless negative-control
or qualification (above).

## Tests and live wiring proof

```
python3 -B -m unittest discover -s tests            # harness, fake launcher, no live calls
python3 -B -m unittest discover -s analyze/tests    # analysis tools
```

Live wiring proof with the installed release 7de342d (receipt v2, on PATH, `ARBOR_LAB_BENCH` unset), 2026-12-04,
`claude-haiku-5-5`, bench-smoke fixture, qualification study: `tests/smoke/bench-wiring-3/` (`LAUNCHER.txt`). A preflight
probe, one route-matched-placebo calibration launch (codeword absent, class saturated, gate FAIL) and one
`kestrel-named` launch under the recorded negative-control override (skill activation `kestrel-marker`, codeword
present). Every receipt: launcher class smoke, confinement verified, `no-host-mutation` and `cross-arm-isolation`
asserted, b5 not-established, sealed, `claude-zero-bench verify-receipt` ok. The calibration and skill-arm receipts share
`contrast.keySha256` `c92da8b5e93a…` and `claude-zero-bench contrast` matches them (`contrast.json`). Record class
`workstation smoke evidence (claude-zero-bench launch-receipt/v2; confinement verified; b5 not-established)`. A first
attempt was refused `SEED_CONTAMINATED` (the seed's repo-local `core.hooksPath`), fixed in `lab/workspace.py`.

Earlier proof with the installed release 948a54d (receipt v1; labelled in its `LAUNCHER.txt`), 2026-12-03,
`claude-haiku-5-5`, bench-smoke fixture: `tests/smoke/bench-wiring-2/`. One route-matched-placebo calibration launch
(route curated, variant route-matched, codeword absent, class saturated, gate FAIL) and one `kestrel-named` launch under
the recorded negative-control override (skill activation `kestrel-marker`, codeword present). Both receipts:
v1 class sandboxed-candidate (withdrawn in v2), isolation verified, confined, private TMPDIR, contamination masked by
confinement, `launcher-commit-clean` met, launcher 948a54d clean, Claude Code 2.1.335, one arm key `1ad3e8a7…` (the full
keys differed only in `promptSha256`, the prompt then being keyed in full); `lab-run` reported one contrast key.

Earlier proof, before the launcher was final, through a scratch install
of claude-zero-bench 76576c2 (since removed; `tests/smoke/bench-wiring/LAUNCHER.txt`) (git archive; `RELEASE.json` records the commit, `gitDirty: false`):
`tests/smoke/bench-wiring/`. One placebo calibration launch (counted, codeword absent, class saturated, gate FAIL),
`lab-run` refusing the skill arm, then one `kestrel-named` launch under the recorded negative-control override
(Skill `heaven-set:kestrel-marker` mapped to `kestrel-marker`, codeword present). Both records: receipt verified,
confined (Seatbelt), private TMPDIR, contamination masked by confinement, v1 evidence class sandboxed-candidate, Claude Code
2.1.335. An earlier calibration launch scored as HARNESS_FAULT because a relative `--instruments-root` reached the
evaluator; it is kept in `archive-95c0190bc99e/` and the defect is fixed (`test_relative_roots_reach_the_evaluator_as_absolute_paths`).

## History: the 2026-12-02 native posture (retired)

Before 2026-12-03 arbor-lab launched `claude -p` itself (Claude Code 2.1.334, subscription login, posture
`p1-perm-allow-bundled-off-home-real`, preflight receipts in `receipts/`). Every Arbor I campaign record was made that
way and keeps its v1 schema, its `launchPosture` and its `knownLeaks` (real HOME visible, unsandboxed Bash, bundled skills
`design doctor plugin-authoring` in the listing, shared subscription limits, sibling trial directories listable at
concurrency above 1). That launch path is removed; those records are not re-run or edited. `tests/smoke/lab-smoke/` is
the smoke run of that era.
