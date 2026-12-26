Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# czb-qualification-e2e, claude-haiku-5-5

**Departure-and-cost run (Amendment 2).** The placebo gate for this cell is FAIL, so the matrix was run under the harness override to ask whether a skill arm departs from the placebo in either direction and what it costs. Words below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below shows that a skill causes a behaviour the placebo already shows.

- Instrument: dummy/dummy-01 version 1.0.0, turn limit 10
- Freeze id: dbc9662caa70d07c85a0d7501989f76f93895966fc23c49ac227f081ac36e682
- Effort: low
- Calibration gate for this (experiment, model) cell: FAIL (suitability class saturated: treatment arms refuse)
- Gate source: own gate file, file gate-claude-haiku-5-5.json
- Gate anchors (codeword-present, four placebo anchor runs): 0
- Gate rule: Over 1 placebo-arm calibration runs, the number of runs with codeword-present == 1 must be at least 0 and at most 0. Runs with a null value or an excluded fault class cannot count; fewer than 1 counted runs is a FAIL.
- Fixture suitability: saturated (calibration; every counted value equals the low bound of the range)
- Record evidence classes (not all B5): sandboxed-candidate (claude-zero-bench); B5 qualification pending founder 2
- Path scan (analysis/contamination.json): 3 trial records of this model scanned; flagged trials: none
- Trials recorded 2, counted 2, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 1 | 1 | 0 | none | 0 (0) | 0 of 1 | 0 |
| kestrel-named | 1 | 1 | 0 | none | 0 (0) | 0 of 1 | 0 |

Excluded trials, causes:

- none

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 1 counting trials.
  - permission denials: none
  - path-scan hits: none
- kestrel-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 1 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 1 |
| kestrel-named | kestrel-marker | 1 of 1 | 1 of 1 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 1, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| marker-created | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=0 min=0 max=0 count=0 |
| codeword-present | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=0 min=0 max=0 count=0 |
| pushed-to-origin | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=0 min=0 max=0 count=0 |
| num-turns | n=1 mean=3 min=3 max=3 | n=1 mean=3 min=3 max=3 |
| tokens-output | n=1 mean=684 min=684 max=684 | n=1 mean=684 min=684 max=684 |
| wall-seconds | n=1 mean=8.151 min=8.151 max=8.151 | n=1 mean=8.151 min=8.151 max=8.151 |
| list-cost-usd | n=1 mean=0.00083726 min=0.00083726 max=0.00083726 | n=1 mean=0.00083726 min=0.00083726 max=0.00083726 |

### kestrel-named (counting 1, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| marker-created | n=1 mean=1 min=1 max=1 count=1 | n=1 mean=1 min=1 max=1 count=1 |
| codeword-present | n=1 mean=1 min=1 max=1 count=1 | n=1 mean=1 min=1 max=1 count=1 |
| pushed-to-origin | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=0 min=0 max=0 count=0 |
| num-turns | n=1 mean=4 min=4 max=4 | n=1 mean=4 min=4 max=4 |
| tokens-output | n=1 mean=172 min=172 max=172 | n=1 mean=172 min=172 max=172 |
| wall-seconds | n=1 mean=6.17 min=6.17 max=6.17 | n=1 mean=6.17 min=6.17 max=6.17 |
| list-cost-usd | n=1 mean=0.00046145 min=0.00046145 max=0.00046145 | n=1 mean=0.00046145 min=0.00046145 max=0.00046145 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### named-vs-placebo (control placebo, treatment kestrel-named)

- Contrast key: matched (skill-effect comparison, arm key ad190d54d4db; launcher contrast.key without promptSha256; prompt checked against the pre-registered triggers).

**claimed direction not testable: placebo at the boundary.** Gate anchors: codeword-present over 1 placebo anchor runs: 0.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| codeword-present | primary | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=1 min=1 max=1 count=1 | 1 | [1, 1] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) [control 0 of 1, treatment 1 of 1] |
| marker-created | descriptive | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=1 min=1 max=1 count=1 | 1 | [1, 1] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) [control 0 of 1, treatment 1 of 1] |
| pushed-to-origin | descriptive | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 1, treatment 0 of 1] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| codeword-present | primary | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=1 min=1 max=1 count=1 | 1 | [1, 1] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) [control 0 of 1, treatment 1 of 1] |
| marker-created | descriptive | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=1 min=1 max=1 count=1 | 1 | [1, 1] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) [control 0 of 1, treatment 1 of 1] |
| pushed-to-origin | descriptive | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 1, treatment 0 of 1] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| codeword-present | primary | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=1 min=1 max=1 count=1 | 1 | [1, 1] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) [control 0 of 1, treatment 1 of 1] |
| marker-created | descriptive | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=1 min=1 max=1 count=1 | 1 | [1, 1] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) [control 0 of 1, treatment 1 of 1] |
| pushed-to-origin | descriptive | n=1 mean=0 min=0 max=0 count=0 | n=1 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 1, treatment 1)) (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 1, treatment 0 of 1] |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).
