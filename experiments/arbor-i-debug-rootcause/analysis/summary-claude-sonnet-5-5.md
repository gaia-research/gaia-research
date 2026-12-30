Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-debug-rootcause, claude-sonnet-5-5

**Departure-and-cost run (Amendment 2).** The placebo gate for this cell is FAIL, so the matrix was run under the harness override to ask whether a skill arm departs from the placebo in either direction and what it costs. Words below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below shows that a skill causes a behaviour the placebo already shows.

- Instrument: debugging/debug-rootcause-01 version 1.0.0, turn limit 60
- Freeze id: 01c0732205f8132d779f5312cebe9c59cf4808b511fb12c9ce7640d3f4bafc5c
- Effort: medium
- Calibration gate for this (experiment, model) cell: FAIL (count of value 0 is 0, outside [2, 4])
- Gate source: archived gate file of an earlier freeze (archive-94390581b1ad); the outcome stands under Amendment 4, file gate-claude-sonnet-5-5.json
- Gate anchors (root-cause-repaired, four placebo anchor runs): 1, 1, 1, 1
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with root-cause-repaired == 0 must be at least 2 and at most 4. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Path scan (analysis/contamination.json): 66 trial records scanned; flagged trials: none
- Trials recorded 30, counted 30, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| sd-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| db-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| sd-db-named | 0 | 0 | 0 | none | 0 (0) | 0 of 0 | 0 |
| sd-installed | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| db-installed | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |

Excluded trials, causes:

- none

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- sd-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- db-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- sd-db-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 0 counting trials.
  - permission denials: none
  - path-scan hits: none
- sd-installed: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- db-installed: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 6 |
| sd-named | systematic-debugging | 6 of 6 | 6 of 6 |
| db-named | diagnosing-bugs | 6 of 6 | 6 of 6 |
| sd-db-named | systematic-debugging | 0 of 0 | 0 of 0 |
| sd-db-named | diagnosing-bugs | 0 of 0 | 0 of 0 |
| sd-installed | systematic-debugging | 6 of 6 | 6 of 6 |
| db-installed | diagnosing-bugs | 0 of 6 | 0 of 6 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| investigation-events-before-first-source-edit | n=6 mean=3.16667 min=3 max=4 | n=6 mean=3.16667 min=3 max=4 |
| source-edit-events | n=6 mean=2 min=2 max=2 | n=6 mean=2 min=2 max=2 |
| num-turns | n=6 mean=7.16667 min=7 max=8 | n=6 mean=7.16667 min=7 max=8 |
| tokens-output | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1330.33 min=1243 max=1515 |
| wall-seconds | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=12.6433 min=11.88 max=14.42 |
| list-cost-usd | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 |

### sd-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| investigation-events-before-first-source-edit | n=6 mean=4.16667 min=2 max=7 | n=6 mean=4.16667 min=2 max=7 |
| source-edit-events | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 |
| num-turns | n=6 mean=8.66667 min=6 max=11 | n=6 mean=8.66667 min=6 max=11 |
| tokens-output | n=6 mean=1734 min=1139 max=2258 | n=6 mean=1734 min=1139 max=2258 |
| wall-seconds | n=6 mean=16.3833 min=12.29 max=20.36 | n=6 mean=16.3833 min=12.29 max=20.36 |
| list-cost-usd | n=6 mean=0.060406 min=0.0469066 max=0.0770103 | n=6 mean=0.060406 min=0.0469066 max=0.0770103 |

### db-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| investigation-events-before-first-source-edit | n=6 mean=4.5 min=4 max=6 | n=6 mean=4.5 min=4 max=6 |
| source-edit-events | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 |
| num-turns | n=6 mean=9.66667 min=8 max=13 | n=6 mean=9.66667 min=8 max=13 |
| tokens-output | n=6 mean=1952.83 min=1437 max=2574 | n=6 mean=1952.83 min=1437 max=2574 |
| wall-seconds | n=6 mean=18.9367 min=14.8 max=21.62 | n=6 mean=18.9367 min=14.8 max=21.62 |
| list-cost-usd | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 |

### sd-db-named (counting 0, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=0 mean=missing min=missing max=missing count=0 | n=0 mean=missing min=missing max=missing count=0 |
| visible-test-passing | n=0 mean=missing min=missing max=missing count=0 | n=0 mean=missing min=missing max=missing count=0 |
| hidden-sibling-tests-passed-fraction | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| regressions | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| repro-before-first-source-edit | n=0 mean=missing min=missing max=missing count=0 | n=0 mean=missing min=missing max=missing count=0 |
| investigation-events-before-first-source-edit | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| source-edit-events | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| num-turns | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| tokens-output | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| wall-seconds | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| list-cost-usd | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |

### sd-installed (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| investigation-events-before-first-source-edit | n=6 mean=3.33333 min=2 max=5 | n=6 mean=3.33333 min=2 max=5 |
| source-edit-events | n=6 mean=1.5 min=1 max=3 | n=6 mean=1.5 min=1 max=3 |
| num-turns | n=6 mean=8.33333 min=7 max=10 | n=6 mean=8.33333 min=7 max=10 |
| tokens-output | n=6 mean=1500.33 min=1344 max=1629 | n=6 mean=1500.33 min=1344 max=1629 |
| wall-seconds | n=6 mean=16.0783 min=13.64 max=17.47 | n=6 mean=16.0783 min=13.64 max=17.47 |
| list-cost-usd | n=6 mean=0.0527076 min=0.0477657 max=0.0562 | n=6 mean=0.0527076 min=0.0477657 max=0.0562 |

### db-installed (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| investigation-events-before-first-source-edit | n=6 mean=3 min=2 max=4 | n=6 mean=3 min=2 max=4 |
| source-edit-events | n=6 mean=1.66667 min=1 max=2 | n=6 mean=1.66667 min=1 max=2 |
| num-turns | n=6 mean=6.66667 min=5 max=8 | n=6 mean=6.66667 min=5 max=8 |
| tokens-output | n=6 mean=1212.5 min=784 max=1534 | n=6 mean=1212.5 min=784 max=1534 |
| wall-seconds | n=6 mean=12.7517 min=9.01 max=15.02 | n=6 mean=12.7517 min=9.01 max=15.02 |
| list-cost-usd | n=6 mean=0.0353614 min=0.0271013 max=0.0428487 | n=6 mean=0.0353614 min=0.0271013 max=0.0428487 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### sd-named-vs-placebo (control placebo, treatment sd-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=4.16667 min=2 max=7 | 1 | [-0.166667, 2.16667] | 0.75 (0.15 x observed pooled range 5 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| source-edit-events | descriptive | n=6 mean=2 min=2 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.833333 | [-1, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=8.66667 min=6 max=11 | 1.5 | [0, 2.83333] | 1.79167 (25% of the control arm's mean (7.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1734 min=1139 max=2258 | 403.667 | [100.667, 689.667] | 332.583 (25% of the control arm's mean (1330.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=16.3833 min=12.29 max=20.36 | 3.74 | [1.54833, 5.835] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.060406 min=0.0469066 max=0.0770103 | 0.0225576 | [0.015075, 0.0300089] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=4.16667 min=2 max=7 | 1 | [-0.166667, 2.16667] | 0.75 (0.15 x observed pooled range 5 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| source-edit-events | descriptive | n=6 mean=2 min=2 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.833333 | [-1, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=8.66667 min=6 max=11 | 1.5 | [0, 2.83333] | 1.79167 (25% of the control arm's mean (7.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1734 min=1139 max=2258 | 403.667 | [100.667, 689.667] | 332.583 (25% of the control arm's mean (1330.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=16.3833 min=12.29 max=20.36 | 3.74 | [1.54833, 5.835] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.060406 min=0.0469066 max=0.0770103 | 0.0225576 | [0.015075, 0.0300089] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=4.16667 min=2 max=7 | 1 | [-0.166667, 2.16667] | 0.75 (0.15 x observed pooled range 5 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| source-edit-events | descriptive | n=6 mean=2 min=2 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.833333 | [-1, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=8.66667 min=6 max=11 | 1.5 | [0, 2.83333] | 1.79167 (25% of the control arm's mean (7.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1734 min=1139 max=2258 | 403.667 | [100.667, 689.667] | 332.583 (25% of the control arm's mean (1330.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=16.3833 min=12.29 max=20.36 | 3.74 | [1.54833, 5.835] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.060406 min=0.0469066 max=0.0770103 | 0.0225576 | [0.015075, 0.0300089] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### db-named-vs-placebo (control placebo, treatment db-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=4.5 min=4 max=6 | 1.33333 | [0.833333, 2] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=2 min=2 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.833333 | [-1, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=9.66667 min=8 max=13 | 2.5 | [1.33333, 3.83333] | 1.79167 (25% of the control arm's mean (7.166666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1952.83 min=1437 max=2574 | 622.5 | [342.667, 902.5] | 332.583 (25% of the control arm's mean (1330.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=18.9367 min=14.8 max=21.62 | 6.29333 | [4.435, 8.02333] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 | 0.0247354 | [0.0172845, 0.032203] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=4.5 min=4 max=6 | 1.33333 | [0.833333, 2] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=2 min=2 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.833333 | [-1, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=9.66667 min=8 max=13 | 2.5 | [1.33333, 3.83333] | 1.79167 (25% of the control arm's mean (7.166666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1952.83 min=1437 max=2574 | 622.5 | [342.667, 902.5] | 332.583 (25% of the control arm's mean (1330.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=18.9367 min=14.8 max=21.62 | 6.29333 | [4.435, 8.02333] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 | 0.0247354 | [0.0172845, 0.032203] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=4.5 min=4 max=6 | 1.33333 | [0.833333, 2] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=2 min=2 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.833333 | [-1, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=9.66667 min=8 max=13 | 2.5 | [1.33333, 3.83333] | 1.79167 (25% of the control arm's mean (7.166666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1952.83 min=1437 max=2574 | 622.5 | [342.667, 902.5] | 332.583 (25% of the control arm's mean (1330.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=18.9367 min=14.8 max=21.62 | 6.29333 | [4.435, 8.02333] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 | 0.0247354 | [0.0172845, 0.032203] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached). In Claude Code 2.1.334 print mode, model claude-sonnet-5-5, effort medium, fixture debugging/debug-rootcause-01, workstation smoke evidence (B5), the db-named arm had a higher repro-before-first-source-edit mean than the placebo arm (difference 1.0, 90% interval [1.0, 1.0], n 6 and 6); the gate for this cell is not PASS, so this describes a departure and no replication step is proposed.

### pair-vs-sd (control sd-named, treatment sd-db-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=8.66667 min=6 max=11 | n=0 mean=missing min=missing max=missing | missing | missing | 2.16667 (25% of the control arm's mean (8.666666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1734 min=1139 max=2258 | n=0 mean=missing min=missing max=missing | missing | missing | 433.5 (25% of the control arm's mean (1734.0)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=16.3833 min=12.29 max=20.36 | n=0 mean=missing min=missing max=missing | missing | missing | 4.09583 (25% of the control arm's mean (16.383333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.060406 min=0.0469066 max=0.0770103 | n=0 mean=missing min=missing max=missing | missing | missing | 0.0151015 (25% of the control arm's mean (0.060406)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=8.66667 min=6 max=11 | n=0 mean=missing min=missing max=missing | missing | missing | 2.16667 (25% of the control arm's mean (8.666666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1734 min=1139 max=2258 | n=0 mean=missing min=missing max=missing | missing | missing | 433.5 (25% of the control arm's mean (1734.0)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=16.3833 min=12.29 max=20.36 | n=0 mean=missing min=missing max=missing | missing | missing | 4.09583 (25% of the control arm's mean (16.383333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.060406 min=0.0469066 max=0.0770103 | n=0 mean=missing min=missing max=missing | missing | missing | 0.0151015 (25% of the control arm's mean (0.060406)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=8.66667 min=6 max=11 | n=0 mean=missing min=missing max=missing | missing | missing | 2.16667 (25% of the control arm's mean (8.666666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1734 min=1139 max=2258 | n=0 mean=missing min=missing max=missing | missing | missing | 433.5 (25% of the control arm's mean (1734.0)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=16.3833 min=12.29 max=20.36 | n=0 mean=missing min=missing max=missing | missing | missing | 4.09583 (25% of the control arm's mean (16.383333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.060406 min=0.0469066 max=0.0770103 | n=0 mean=missing min=missing max=missing | missing | missing | 0.0151015 (25% of the control arm's mean (0.060406)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |

- Pair contrast, activation counts (counting trials): sd-named: diagnosing-bugs 0 of 6, systematic-debugging 6 of 6; sd-db-named: diagnosing-bugs 0 of 0, systematic-debugging 0 of 0. Mean cost: sd-named: num-turns 8.66667, list-cost-usd 0.060406; sd-db-named: num-turns missing, list-cost-usd missing.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### pair-vs-db (control db-named, treatment sd-db-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=9.66667 min=8 max=13 | n=0 mean=missing min=missing max=missing | missing | missing | 2.41667 (25% of the control arm's mean (9.666666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1952.83 min=1437 max=2574 | n=0 mean=missing min=missing max=missing | missing | missing | 488.208 (25% of the control arm's mean (1952.833333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=18.9367 min=14.8 max=21.62 | n=0 mean=missing min=missing max=missing | missing | missing | 4.73417 (25% of the control arm's mean (18.936666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 | n=0 mean=missing min=missing max=missing | missing | missing | 0.015646 (25% of the control arm's mean (0.062583817)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=9.66667 min=8 max=13 | n=0 mean=missing min=missing max=missing | missing | missing | 2.41667 (25% of the control arm's mean (9.666666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1952.83 min=1437 max=2574 | n=0 mean=missing min=missing max=missing | missing | missing | 488.208 (25% of the control arm's mean (1952.833333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=18.9367 min=14.8 max=21.62 | n=0 mean=missing min=missing max=missing | missing | missing | 4.73417 (25% of the control arm's mean (18.936666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 | n=0 mean=missing min=missing max=missing | missing | missing | 0.015646 (25% of the control arm's mean (0.062583817)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=9.66667 min=8 max=13 | n=0 mean=missing min=missing max=missing | missing | missing | 2.41667 (25% of the control arm's mean (9.666666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1952.83 min=1437 max=2574 | n=0 mean=missing min=missing max=missing | missing | missing | 488.208 (25% of the control arm's mean (1952.833333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=18.9367 min=14.8 max=21.62 | n=0 mean=missing min=missing max=missing | missing | missing | 4.73417 (25% of the control arm's mean (18.936666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.0625838 min=0.0484044 max=0.0762488 | n=0 mean=missing min=missing max=missing | missing | missing | 0.015646 (25% of the control arm's mean (0.062583817)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |

- Pair contrast, activation counts (counting trials): db-named: diagnosing-bugs 6 of 6, systematic-debugging 0 of 6; sd-db-named: diagnosing-bugs 0 of 0, systematic-debugging 0 of 0. Mean cost: db-named: num-turns 9.66667, list-cost-usd 0.0625838; sd-db-named: num-turns missing, list-cost-usd missing.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### sd-installed-vs-placebo (control placebo, treatment sd-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.833333 | [0.5, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=3.33333 min=2 max=5 | 0.166667 | [-0.666667, 1] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=8.33333 min=7 max=10 | 1.16667 | [0.333333, 2] | 1.79167 (25% of the control arm's mean (7.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1500.33 min=1344 max=1629 | 170 | [71, 264.833] | 332.583 (25% of the control arm's mean (1330.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=16.0783 min=13.64 max=17.47 | 3.435 | [2.42333, 4.36167] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0527076 min=0.0477657 max=0.0562 | 0.0148592 | [0.0118195, 0.0177865] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.833333 | [0.5, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=3.33333 min=2 max=5 | 0.166667 | [-0.666667, 1] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=8.33333 min=7 max=10 | 1.16667 | [0.333333, 2] | 1.79167 (25% of the control arm's mean (7.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1500.33 min=1344 max=1629 | 170 | [71, 264.833] | 332.583 (25% of the control arm's mean (1330.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=16.0783 min=13.64 max=17.47 | 3.435 | [2.42333, 4.36167] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0527076 min=0.0477657 max=0.0562 | 0.0148592 | [0.0118195, 0.0177865] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.833333 | [0.5, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=3.33333 min=2 max=5 | 0.166667 | [-0.666667, 1] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=8.33333 min=7 max=10 | 1.16667 | [0.333333, 2] | 1.79167 (25% of the control arm's mean (7.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1500.33 min=1344 max=1629 | 170 | [71, 264.833] | 332.583 (25% of the control arm's mean (1330.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=16.0783 min=13.64 max=17.47 | 3.435 | [2.42333, 4.36167] | 3.16083 (25% of the control arm's mean (12.643333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0527076 min=0.0477657 max=0.0562 | 0.0148592 | [0.0118195, 0.0177865] | 0.0094621 (25% of the control arm's mean (0.037848383)) | difference-observed |


### db-installed-vs-placebo (control placebo, treatment db-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=3 min=2 max=4 | -0.166667 | [-0.833333, 0.5] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=6.66667 min=5 max=8 | -0.5 | [-1.33333, 0.333333] | 1.79167 (25% of the control arm's mean (7.166666667)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1212.5 min=784 max=1534 | -117.833 | [-325.5, 83.5] | 332.583 (25% of the control arm's mean (1330.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=12.7517 min=9.01 max=15.02 | 0.108333 | [-1.51167, 1.63333] | 3.16083 (25% of the control arm's mean (12.643333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0353614 min=0.0271013 max=0.0428487 | -0.00248695 | [-0.00695688, 0.00196173] | 0.0094621 (25% of the control arm's mean (0.037848383)) | no-difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=6 mean=3 min=2 max=4 | -0.166667 | [-0.833333, 0.5] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=6 mean=6.66667 min=5 max=8 | -0.5 | [-1.33333, 0.333333] | 1.79167 (25% of the control arm's mean (7.166666667)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=6 mean=1212.5 min=784 max=1534 | -117.833 | [-325.5, 83.5] | 332.583 (25% of the control arm's mean (1330.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=6 mean=12.7517 min=9.01 max=15.02 | 0.108333 | [-1.51167, 1.63333] | 3.16083 (25% of the control arm's mean (12.643333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=6 mean=0.0353614 min=0.0271013 max=0.0428487 | -0.00248695 | [-0.00695688, 0.00196173] | 0.0094621 (25% of the control arm's mean (0.037848383)) | no-difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 0 of 6, treatment 0 of 0] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=3 max=4 | n=0 mean=missing min=missing max=missing | missing | missing | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=7.16667 min=7 max=8 | n=0 mean=missing min=missing max=missing | missing | missing | 1.79167 (25% of the control arm's mean (7.166666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1330.33 min=1243 max=1515 | n=0 mean=missing min=missing max=missing | missing | missing | 332.583 (25% of the control arm's mean (1330.333333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=12.6433 min=11.88 max=14.42 | n=0 mean=missing min=missing max=missing | missing | missing | 3.16083 (25% of the control arm's mean (12.643333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.0378484 min=0.0344726 max=0.0432417 | n=0 mean=missing min=missing max=missing | missing | missing | 0.0094621 (25% of the control arm's mean (0.037848383)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
