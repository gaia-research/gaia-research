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

(none yet)
