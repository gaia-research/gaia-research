---
name: gaia-arbor-experiment-plan
description: >-
  Writes an Arbor experiment's protocol.json and pre-registration before any run: picks a
  calibrated instrument or commissions one under the instrument contract (author not a model under
  test, independent audit before use), fixes the arms (placebo of record, named, installed, sham
  attention control, pair or suite arms), the endpoints with one primary per contrast, joint
  endpoints so an arm cannot score by doing less, margins and the fixed word list, the instrument
  commands the launch posture must permit, the fixture-suitability rule (invalid, saturated,
  inconclusive, informative) that gates treatment arms, then lab-freeze and a commit. Holds the
  amendment discipline. Use for "write the protocol", "pre-register this
  experiment", "commission an instrument", "amend the pre-registration".
---

# gaia-arbor-experiment-plan

Stage 4 of `gaia-arbor-full-pipeline`. Everything an analysis will use is fixed here, in files
committed before the first calibration anchor. The rules a protocol inherits are the campaign
pre-registration; tonight's is `experiments/arbor-i-campaign/PREREG-COMMON.md` with every amendment in
the file (if the lead names an amendment that is not in the file yet, stop until it is committed: freeze nothing against a rule nobody can read). A new campaign or a standalone study starts from
`prereg-template.md` (sibling file): the inheritable rules with the Arbor I amendments folded in,
updated for the launcher, plus a deviations table where every rule the study does not meet is listed
with its reason. "Inherited unchanged" is written only when the deviations table is empty. The instrument contract
is `instrument-contract.md` (sibling file). The protocol schema is
`scripts/arbor-lab/schemas/protocol.schema.json`.

**Canonical-launcher rule.** Every arm this protocol defines will be launched by
`claude-zero-bench` (founder brief 2026-12-03); arbor-lab has no native launch path. The protocol
therefore describes arms the launcher can express: kinds route-matched-placebo, placebo (the
doorless floor), sham-skill, single-skill, skill-pair, ordered-composition, suite; posture
`dontAsk-allowlist`; OS confinement `required` unless `launch.confinement: disclosed-none` is
pre-declared (then concurrency stays 1 and every record is smoke). The harness version is not
pinned: it is recorded per launch receipt, and the analysis compares arms within one recorded
version or reports the mix. Each receipt carries a contrast key (route, launcher, harness, settings,
model, seed, fixture, residual surface and more); the analysis compares only arms with one key
(prompt excepted) and records anything else as a refusal.

## When to use

- A hypothesis exists (`gaia-arbor-hypothesize`) and no `protocol.json` does.
- Something about a frozen experiment must change before its data is scored (amendment).

## Inputs

- The `arborTarget` values or the committed declaration draft and its sha256.
- The archetype's smallest valid arm set and primary endpoint (CANDIDACY section 4).
- The pinned skill directories (`repository@commit:path`, SKILL.md sha256, registry id and
  `contentSha256`).

## Preconditions

- `claude-zero-bench --version` answers: the installed release on PATH
  (`~/.local/bin/claude-zero-bench`, release 7de342d or later, `claude-zero-bench --version` naming a
  clean commit: launch receipt v2).
  `ARBOR_LAB_BENCH` is only for the test double.
- The campaign pre-registration is committed.

## Steps

0. **A repeat of a frozen experiment in a new cell** (another effort or model) starts from a copy of
   its `protocol.json`: change `experiment`, `title`, `models`, `effort`, `preregisteredAt`,
   `stopping` and `notes`; drop the arms, contrasts and hypotheses you do not run; keep the
   instrument, skill pins and `arborTarget` values unchanged. Also rewrite `hypotheses`, and
   `calibration` (arm, `n`, metric, rule) and each contrast's `primary` when the amendment changes
   them. Do not copy `stopping` or `notes` text from the source: it names the source's model and
   repeats (the Arbor I protocols carry a stale "6 repeats on claude-haiku-5-5" line). Set
   `preregisteredAt` to the current UTC time. Then freeze (step 10).
1. **Choose the instrument.** Reuse one under `scripts/arbor-lab/instruments/<family>/<id>/` when
   its construct and endpoints are what the claim predicts. Check its gate history in
   `experiments/*/gate-*.json`: a cell (instrument, model, effort) that already FAILED stays failed;
   do not plan a matrix on it.
2. **Or commission a new one** to `instrument-contract.md`:
   - The author is a model that is not under test (`authorModel` in `instrument.json`). Authors may
     read the claim and the skill text to realise the stated conditions. The task text never names
     a skill; `{{TRIGGER}}` appears once, on its own final line.
   - The author writes the `calibration` statement (what the placebo must show) without seeing any
     run.
   - `python3 -I validate.py` in the instrument directory prints `VALIDATE PASS <id>`.
   - An agent that did not write it audits it before use (pair runbook addendum item 3): each hidden
     test is determined by the visible spec, no mechanism class above 25%, evaluator rerun on the
     reference shows identical endpoints, hidden material absent from `repo/`. Tightening at audit
     happens before any run and is recorded (Arbor I Amendment 1 item 4).
3. **Fix the arms** in `protocol.json` `arms` (ids, `skills`, `trigger`):
   - `placebo`: no skill, empty trigger. It is the placebo of record (B2) and the only control a
     receipt may use. Declare its `placeboVariant`: `route-matched` (the default when omitted; the
     launcher kind `route-matched-placebo`: the curated route with an empty `heaven-set`, argv and
     env identical to a skill arm) for every skill-effect contrast, or `doorless-floor-of-record`
     (kind `placebo`, the floor route) only for a product-level comparison. `placeboVariant` is
     allowed only on an arm without skills.
   - `<skill>-named`: skill installed, trigger `Use the <name> skill.`; `<skill>-installed`: skill
     installed, empty trigger (activation is the measurement).
   - The protocol key of every skill equals its SKILL.md `name:` (the launcher admits it as
     `heaven-set:<name>` and arbor-lab maps that back; `protocol.requireRunnable` refuses otherwise).
     Skill, sham and route-matched placebo arms share the curated route, whose residual surface
     keeps the named residual skills `design` and `doctor` (built-in plugins are removed by the
     launcher's bench settings); the doorless floor does not list them.
   - `sham-named` with `scripts/arbor-lab/control-skills/project-notes` when the main contrast is a
     named skill against the placebo on a behaviour. It is never offered as a receipt.
   - Pair and suite arms: see `gaia-arbor-pair`.
4. **Fix endpoints and contrasts.** Each contrast lists `control`, `treatment`, `metrics`, exactly
   one `primary`, and an `arborTarget` (`kind` single or edge, pins, `declarationSha256`,
   `claimId`). Only that primary can move a recommendation (Amendment 3 item 5). Declare, in the
   pre-registration, a joint endpoint for every contrast where an arm could win the primary by doing
   less (stalling, writing nothing): Amendment 3 item 6 has the four used tonight. A contrast's
   `comparison` is `skill-effect` (the default) or `product-level`; `protocol.requireRunnable`
   refuses a skill-effect contrast whose two arms ride different launcher routes (for example a
   skill arm against the doorless floor). Only a `product-level` contrast may span routes, and its
   report says so.
5. **Fix the decision rule** (`decisionRule`): the interval, the margins (0.30 for booleans, 0.15
   of the range otherwise, 25% of the control mean for cost measures), the four words
   `difference-observed`, `no-difference-observed`, `inconclusive`, `not-testable`, and the
   Amendment 3 item 4 details (strict bounds, sorted positions, floor and ceiling rule). Copy the
   words; never add one.
6. **Fix repeats, calibration and stopping.** A quota cut applies to every arm equally.
   **Minimum n rule (stated once, enforced by `lab-freeze` and `lab-run`):** the analysis assigns any
   word other than `not-testable` only with at least 4 counting trials per arm
   (`analyze/stats.minTrials`; `protocol.MIN_TESTABLE_N`). `repeats` below 4 is refused at freeze
   and launch, unless the protocol pre-registers `suitability.negativeControl: true` or is a
   qualification study (`study.kind: qualification`); those may run smaller and are warned that
   every word will be `not-testable` (the markdown then prints no interval). Plan for exclusions:
   4 is the floor after exclusions, not a target.
   `calibration` names the placebo arm, `n`, the metric and the rule (`count-with-value` or
   `mean-in-band`) taken from the instrument's audited statement. **Calibration n:** at least 1
   (`protocol.MIN_CALIBRATION_N`; `lab-freeze` refuses less). A qualification study uses 2
   (`protocol.QUALIFICATION_CALIBRATION_N`; any other count is warned and needs a deviations row);
   a research study takes n from the audited statement (Arbor I: 4). If the skill is necessary for
   the behaviour (the placebo can only score 0), no n makes the fixture informative: pre-register
   `negativeControl: true` (`gaia-arbor-calibrate`, "Fixtures where the skill is necessary").
7. **Fix the suitability rule** (`suitability`, required before any launch; `lab/suitability.py`):
   `metric` (equal to `calibration.metric`), `range` [low, high], `minimumDifference` (the smallest
   difference worth detecting), `plannedN` (equal to `repeats`), optional `band` (default
   [low + minimumDifference, high − minimumDifference]) and `negativeControl` (true only for a study
   pre-registered to run treatment arms on a non-informative fixture). Calibration then ends in one
   class: `invalid` (fault, contamination, unverified launch, missing value, evaluator disagreement,
   too few runs), `saturated` (every value at one bound, or the 90% interval wholly outside the
   band), `inconclusive` (the interval straddles a band edge, or 1.645·sqrt(2v/plannedN) is not
   below the minimum difference) or `informative`. Only `informative` opens treatment arms. Size
   `plannedN` for it: a 0/1 endpoint with minimum difference 0.3 needs about 15 per arm; 6 is never
   informative.
8. **Declare the instrument's commands** (`permissions`, required before any launch):
   `instrumentCommands`, one `{id, tool, probe, match}` per command the instrument needs the agent
   to be able to run (for example `git push origin HEAD` with match `^git push\b`; the regex must
   match its own probe), and `constructDenials`: `count` (a denial of anything else is part of the
   behaviour measured) or `exclude`. `lab-preflight` verifies the declared commands before any
   calibration; a denial of a declared command is POSTURE_DENIAL and excluded. Declare none when the
   instrument needs nothing beyond file edits.
9. **Record conditions and provenance.** For a human-led claim whose condition one unattended turn
   cannot realise, write it in `notes` and in the hypotheses, quoting the unmet clause (Amendment 3
   item 8). Set `runner` to who leads the run (for example "lead agent <model name>, authorized by
   <brief or ruling>"); `lab-receipts` writes it into `provenance.runner` with the launcher and
   Claude Code versions read from the records (`--runner` overrides it). A study of the pipeline on
   a fixture declares `study` (`gaia-arbor-full-pipeline` step 5). Skill `source` paths may be
   repository-relative; never write a personal absolute path into a protocol meant to be rerun.
   An instrument outside `scripts/arbor-lab/instruments/` needs `ARBOR_LAB_INSTRUMENTS` (or
   `--instruments-root`) on every command of the experiment.
10. **Freeze and commit.** From the gaia-research root:
   `scripts/arbor-lab/bin/lab-freeze experiments/<exp>/protocol.json`. It writes `hashes.json`
   with one `freezeId` (harness version recorded per receipt, not pinned), refuses if a SKILL.md differs from the protocol's `skillMdSha256`, and
   refuses to overwrite a different `hashes.json` without `--refreeze`. The lead commits protocol,
   `hashes.json`, instrument and pre-registration together, before any calibration anchor.

### Amendment discipline

An amendment is dated, says what it changes and why, says what had and had not been seen when it
was written, and is committed before the data it governs is scored. It is appended to the
pre-registration; earlier text is never edited. A change to a frozen file needs
`lab-freeze --refreeze`, which archives the old freeze, gates and trials under
`archive-<oldFreezeId12>/`; that is allowed only before the affected arms have data, and the
amendment names the archive. A gate outcome is never re-drawn by refreezing (H3). Amendments 1 to 4
of the Arbor I pre-registration are the worked examples.

## Outputs

`experiments/<exp>/protocol.json`, `experiments/<exp>/hashes.json`, the instrument directory (new
instruments), and the pre-registration (from `prereg-template.md`, deviations table filled) or
amendment, all committed.

## Failure states

- **`lab-freeze` refuses: SKILL.md differs.** The bytes are not the pinned ones. Fetch the pinned
  commit again; never change `skillMdSha256` to match unknown bytes.
- **`lab-freeze` refuses: `{{TRIGGER}}` count.** Fix the task text before the freeze, then re-audit.
- **`lab-freeze` refuses: hashes differ.** Something changed after the freeze. Find it. Use
  `--refreeze` only under the amendment rule above.
- **`lab-freeze` refuses: repeats below 4.** Raise `repeats` and `suitability.plannedN`, or
  pre-register the study as a negative control or a qualification study (step 6).
- **`validate.py` fails.** The instrument is not usable; it goes back to its author, not to you.
- **`suitability block` problems at freeze or launch** (`plannedN must equal the protocol's
  repeats`, band outside the range). Fix the protocol before freezing; after a freeze only by
  amendment and `--refreeze`.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline`. An instrument author is never a model under test; a lead
does not score by hand; nothing in this stage runs a skill arm.

## Ownership

gaia-research owns protocols, pre-registrations and instruments: they are research method and
travel with the harness that runs them.

## Next stage

`gaia-arbor-calibrate`.
