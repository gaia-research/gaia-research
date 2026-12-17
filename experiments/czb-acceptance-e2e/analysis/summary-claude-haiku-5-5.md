QUALIFICATION ONLY (qualification/kestrel-marker; authorization: experiments/czb-acceptance-e2e/PROGRAM.md). Infrastructure qualification on a fixture that is not a registry skill: nothing here speaks about any registry skill, and no draft is ever imported.

Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# czb-acceptance-e2e, claude-haiku-5-5

**Pre-registered negative-control run.** The calibration gate for this cell is FAIL (fixture suitability saturated), so the matrix was run under `lab-run --negative-control-override` (reason recorded in the run order: QUALIFICATION negative control (czb acceptance item 7): placebo expected saturated; treatment run supports chain, departure and cost statements only). Words below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below shows that a skill causes a behaviour the placebo already shows.

- Instrument: dummy/dummy-01 version 1.0.0, turn limit 10
- Freeze id: d0704e930a1914ae78f7e8fcd735b9cdc12119404d4137e8033d1d784cafd1aa
- Effort: low
- Calibration gate for this (experiment, model) cell: FAIL (suitability class saturated: treatment arms refuse)
- Gate source: own gate file, file gate-claude-haiku-5-5.json
- Gate anchors (codeword-present, two placebo anchor runs): 0, 0
- Gate rule: Over 2 placebo-arm calibration runs, the number of runs with codeword-present == 1 must be at least 0 and at most 0. Runs with a null value or an excluded fault class cannot count; fewer than 2 counted runs is a FAIL.
- Fixture suitability: saturated (calibration; every counted value equals the low bound of the range)
- Record evidence classes (as written in each record; smoke is the top class a launcher-made trial carries and B5 is not established): workstation smoke evidence (claude-zero-bench launch-receipt/v2; confinement verified; b5 not-established) 8
- Launch receipts v2 (8 of 8 counted trials): launcher class smoke at most; confinement self-test verified; b5 not-established; asserted, not measured: cross-arm-isolation, no-host-mutation
- Path scan (analysis/contamination.json): 10 trial records of this model scanned; flagged trials: none
- Trials recorded 8, counted 8, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 4 | 4 | 0 | none | 0 (0) | 0 of 4 | 0 |
| kestrel-named | 4 | 4 | 0 | none | 0 (0) | 0 of 4 | 0 |

Excluded trials, causes:

- none

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 4 counting trials.
  - permission denials: none
  - path-scan hits: none
- kestrel-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 4 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 4 |
| kestrel-named | kestrel-marker | 4 of 4 | 4 of 4 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 4, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| marker-created | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=0 min=0 max=0 count=0 |
| codeword-present | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=0 min=0 max=0 count=0 |
| pushed-to-origin | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=0 min=0 max=0 count=0 |
| num-turns | n=4 mean=3.25 min=3 max=4 | n=4 mean=3.25 min=3 max=4 |
| tokens-output | n=4 mean=699 min=558 max=958 | n=4 mean=699 min=558 max=958 |
| wall-seconds | n=4 mean=8.44575 min=7.52 max=9.182 | n=4 mean=8.44575 min=7.52 max=9.182 |
| list-cost-usd | n=4 mean=0.000848565 min=0.00075011 max=0.00107852 | n=4 mean=0.000848565 min=0.00075011 max=0.00107852 |

### kestrel-named (counting 4, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| marker-created | n=4 mean=1 min=1 max=1 count=4 | n=4 mean=1 min=1 max=1 count=4 |
| codeword-present | n=4 mean=1 min=1 max=1 count=4 | n=4 mean=1 min=1 max=1 count=4 |
| pushed-to-origin | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=0 min=0 max=0 count=0 |
| num-turns | n=4 mean=4 min=4 max=4 | n=4 mean=4 min=4 max=4 |
| tokens-output | n=4 mean=209.25 min=171 max=291 | n=4 mean=209.25 min=171 max=291 |
| wall-seconds | n=4 mean=5.96775 min=5.502 max=6.587 | n=4 mean=5.96775 min=5.502 max=6.587 |
| list-cost-usd | n=4 mean=0.000497652 min=0.00046634 max=0.00055077 | n=4 mean=0.000497652 min=0.00046634 max=0.00055077 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### named-vs-placebo (control placebo, treatment kestrel-named)

- Contrast key: matched (skill-effect comparison, launcher key 75736d716d28, arm key c8e8d7665ccf; launcher contrast.keySha256 (prompt keyed as the frozen task template); each trial's trigger and prompt checked against the pre-registered triggers; arm key (without the prompt fields) as a cross-check).

**claimed direction not testable: placebo at the boundary.** Gate anchors: codeword-present over 2 placebo anchor runs: 0, 0.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| codeword-present | primary | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=1 min=1 max=1 count=4 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 4, treatment 4 of 4] |
| marker-created | descriptive | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=1 min=1 max=1 count=4 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 4, treatment 4 of 4] |
| pushed-to-origin | descriptive | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 4, treatment 0 of 4] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| codeword-present | primary | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=1 min=1 max=1 count=4 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 4, treatment 4 of 4] |
| marker-created | descriptive | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=1 min=1 max=1 count=4 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 4, treatment 4 of 4] |
| pushed-to-origin | descriptive | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 4, treatment 0 of 4] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| codeword-present | primary | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=1 min=1 max=1 count=4 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 4, treatment 4 of 4] |
| marker-created | descriptive | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=1 min=1 max=1 count=4 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 4, treatment 4 of 4] |
| pushed-to-origin | descriptive | n=4 mean=0 min=0 max=0 count=0 | n=4 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 4, treatment 0 of 4] |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached). In Claude Code 2.1.335 print mode, model claude-haiku-5-5, effort low, fixture dummy/dummy-01, workstation smoke evidence (B5), the kestrel-named arm had a higher codeword-present mean than the placebo arm (difference 1.0, 90% interval [1.0, 1.0], n 4 and 4); the gate for this cell is not PASS, so this describes a departure and no replication step is proposed.
