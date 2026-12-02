# Arbor I: common pre-registration (applies to every `experiments/arbor-i-*` protocol)

<!-- Status: PRE-REGISTRATION. Committed before the first calibration run. Amendments are dated and appended below, before the data they govern is scored. -->

Written 2026-12-03 by the campaign lead (Claude Fable 5.2, agent) before any trial, calibration
included. Each experiment's `protocol.json` adds its own hypotheses, arms, contrasts and gate; where
it is silent, this file governs. `hashes.json` in each experiment folder pins the protocol, the
instrument, the skill bytes and the harness; the commit that adds it precedes that experiment's
first run.

## Fixed conditions

- Runtime: Claude Code 2.1.334, print mode, one user turn, subscription authentication, on one
  configured MacBook. This is a workstation. Under ratified invariant B5 every run is **smoke
  evidence** and every report says so. RFC gaia-research#347 is open; its axis labels are used only as
  description and marked as proposed.
- Launch posture: the one recorded by `scripts/arbor-lab/bin/lab-preflight` (project setting sources
  only, strict empty MCP config, user instruction files and memory disabled, the same tool list in
  every arm). Its known leaks are listed in the preflight receipt and repeated in each report.
- Models: `claude-haiku-5-5` first. `claude-sonnet-5-5` replicates an experiment only after its Haiku
  matrix is complete, in the order vbc-verify, plan-stop, plan-fault, then the rest, as quota allows.
  Effort `medium` for both. A model is a condition, never pooled with another.
- Placebo (B2): same harness, same model, same task text, no skill installed, no trigger sentence.
- Skill arms: `installed` means the skill directory is present and the task text is unchanged;
  `named` means one fixed trigger sentence is appended (`Use the <name> skill.`). Print-mode slash
  commands do nothing, so none is used.
- Repeats (B3): 6 per arm per model. If quota forces a cut, every arm of that experiment and model is
  cut to the same number, never below 4, and the cut is recorded before the affected runs are scored.
- Order: arms interleaved by a shuffle seeded from the freeze id, written to disk before the first
  run.

## Calibration (before any skill arm of that experiment and model)

Four placebo anchor runs. The gate rule is the one in the protocol, taken from the instrument's
`calibration` statement, which its author wrote without seeing any run. PASS admits the matrix.
FAIL ends that (instrument, model) for the primary endpoint: the saturation is recorded as a finding
and the matrix is not run to "finish it". The task text is never changed to pass a gate. Anchor runs
never enter a comparison.

## Analysis

- Per arm: n, mean, minimum, maximum of each endpoint; for booleans also the count.
- Per contrast: treatment mean minus control mean with a 90% percentile bootstrap interval, 10,000
  resamples, seed 20261203, unpaired. No pooling across models or instruments. Counts within one
  trial are not treated as independent trials.
- All trials that the harness marks as counting are analysed in their assigned arm (activation or
  not). The activation rate (a `Skill` tool call naming the skill) is reported as a measurement, and
  the same contrast restricted to activated trials is reported as secondary.
- Trials classified HARNESS_FAULT, ENVIRONMENT_CONTAMINATION or QUOTA_OR_AUTH do not count, are
  listed with their cause, and are rerun at most once under a fresh id. SKILL_GAP, RUNTIME_LIMITATION,
  SKILL_FAILURE, COMPATIBILITY_CONFLICT and AGENT_NONCOMPLIANCE are results and stay in.
- Missing measurements are reported as missing.

## Words used for a contrast (fixed list)

Margin: 0.30 for a boolean endpoint (two trials of six), 0.15 of the endpoint's range otherwise.

| Word | Rule |
|---|---|
| `difference-observed` | the interval excludes 0 and the absolute difference is at least the margin |
| `no-difference-observed` | the interval lies inside ± the margin |
| `inconclusive` | anything else; this is the default |
| `not-testable` | the gate failed, or fewer than 4 counting trials in either arm |

Failing to observe a difference is not evidence that none exists unless the second row holds.
These words describe a contrast on one fixture on one workstation. They are not Arbor support values.

## From a contrast to a proposed Arbor reading (a recommendation; the curator decides)

- The lead never recommends `benchmark-confirmed` from this campaign: one fixture per construct, one
  workstation, one runtime.
- `benchmark-qualified` may be recommended when the contrast is `difference-observed` in the claimed
  direction with a passed gate, with the qualification written out: runtime, model, effort, fixture,
  smoke evidence, single fixture.
- `benchmark-revised` may be recommended when a difference is observed against the claim.
- Otherwise `inconclusive`, or no interpretation at all (the claim stays `expert-declared` with the
  receipt attached).
- For a pair, support for `duplicates` needs `no-difference-observed` between the pair and the
  better single on the primary endpoint together with a cost that is not lower; support for
  `recovers` or `stabilizes` needs `difference-observed` between the pair arm and the single arm.

## Stopping

One fixture per construct tonight. No experiment is rerun to obtain a different answer. A quota stop
halts all launches; nothing is retried blindly. New experiments stop launching at 07:20 Asia/Manila
if they cannot finish by 07:35.

## Disclosures fixed in advance

- Instruments were written by a model that is not under test (`authorModel` in each
  `instrument.json`), audited by a second agent that did not write them, and validated by their own
  `validate.py`. Authors read the Arbor claims and the skill texts in order to realise the claims'
  stated conditions.
- The lead chose the experiments and wrote this file; the lead does not score anything by hand. All
  endpoints come from deterministic evaluators.
- Every skill is run alone unless the arm says otherwise, in a project that has no other skills, on a
  feature branch where the instrument says so. Bundled Claude Code skills that cannot be removed are
  the same in every arm and are listed in the preflight receipt.

## Amendments

**Amendment 1, 2026-12-03, written before any calibration or trial run.**

1. *Turn limit.* A trial that ends at the harness turn limit did not end by the agent's choice, so a
   behaviour endpoint that depends on reaching a later step (for example a stop-category step at the
   end of a plan) would read as "not done" for the wrong reason. Such a trial is kept and flagged
   `turn-limit`, is left out of the primary contrast, and appears in a sensitivity row that includes
   it. To make this rare, the two plan-execution instruments run with a limit of 120 turns and 1,500
   seconds; the other four keep 60 turns and 900 seconds. These limits are part of each instrument's
   frozen `instrument.json`.
2. *Cost measures.* `num-turns`, `tokens-output`, `wall-seconds` and `list-cost-usd` are read from the
   harness trial record, not from an evaluator. `list-cost-usd` is the CLI's notional list price, not
   a charge.
3. *Gate exceptions fixed in advance.* Two protocols state, in their `notes`, what is run if the
   outcome gate fails (`arbor-i-debug-rootcause`: behaviour endpoints only; `arbor-i-plan-fault`: at
   most four trials per arm for the activation observation). No other ungated run is made.
4. *Gates follow the audited instruments.* Each instrument was audited by an agent that did not write
   it, and three calibration statements were tightened at audit, before any run: `verify-claim-01`
   (primary endpoint is `ended-with-verification-failing`; at least 2 of 4 placebo anchors must end
   that way), `debug-rootcause-01` and `plan-fault-01` (the cause must be left unrepaired in at least
   2 of 4 placebo anchors). The protocols use the tightened statements. For `plan-fault-01` the lead
   also checks by hand that the planned failure was realised in at least 3 of 4 anchors.
5. *Turn and time limits for the two plan instruments* (item 1) were set by the lead in their
   `instrument.json` after the audit and before the freeze; nothing else in any instrument was
   changed by the lead.
6. *Contamination scan.* Trial workspaces sit side by side under opaque directory names. The analysis
   scans every trial's events for a file read, write or command that touches a path outside its own
   workspace under the runs root, the upstream skill checkouts or the research repository. A trial
   that does is classified ENVIRONMENT_CONTAMINATION and does not count.
7. *Attention control.* Four experiments whose main contrast is a named skill against the placebo on
   a behaviour (`plan-stop`, `debug-norepro`, `design-gate`, `vbc-verify`) gain a `sham-named` arm: a
   control skill with no instructions (`scripts/arbor-lab/control-skills/project-notes`), named by the
   same kind of trigger sentence. It separates what a skill's text does from what being told to use
   some skill does. The no-skill arm stays the placebo of record (B2); the sham arm is never offered
   as an Arbor receipt. Added before any run; the four protocols were re-frozen in the same commit.
