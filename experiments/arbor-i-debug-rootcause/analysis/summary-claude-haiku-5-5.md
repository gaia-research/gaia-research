Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-debug-rootcause, claude-haiku-5-5

**Departure-and-cost run (Amendment 2).** The placebo gate for this cell is FAIL, so the matrix was run under the harness override to ask whether a skill arm departs from the placebo in either direction and what it costs. Words below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below shows that a skill causes a behaviour the placebo already shows.

- Instrument: debugging/debug-rootcause-01 version 1.0.0, turn limit 60
- Freeze id: 01c0732205f8132d779f5312cebe9c59cf4808b511fb12c9ce7640d3f4bafc5c
- Effort: medium
- Calibration gate for this (experiment, model) cell: FAIL (count of value 0 is 0, outside [2, 4])
- Gate source: archived gate file of an earlier freeze (archive-94390581b1ad); the outcome stands under Amendment 4, file gate-claude-haiku-5-5.json
- Gate anchors (root-cause-repaired, four placebo anchor runs): 1, 1, 1, 1
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with root-cause-repaired == 0 must be at least 2 and at most 4. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Path scan (analysis/contamination.json): 66 trial records scanned; flagged trials: none
- Trials recorded 36, counted 36, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| sd-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| db-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| sd-db-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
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
- sd-db-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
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
| sd-db-named | systematic-debugging | 6 of 6 | 6 of 6 |
| sd-db-named | diagnosing-bugs | 6 of 6 | 6 of 6 |
| sd-installed | systematic-debugging | 0 of 6 | 0 of 6 |
| db-installed | diagnosing-bugs | 0 of 6 | 0 of 6 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| investigation-events-before-first-source-edit | n=6 mean=3.16667 min=2 max=5 | n=6 mean=3.16667 min=2 max=5 |
| source-edit-events | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.33333 min=1 max=2 |
| num-turns | n=6 mean=6.83333 min=5 max=9 | n=6 mean=6.83333 min=5 max=9 |
| tokens-output | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=2016.33 min=1565 max=2505 |
| wall-seconds | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=12.6183 min=10 max=14.49 |
| list-cost-usd | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 |

### sd-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| investigation-events-before-first-source-edit | n=6 mean=5.16667 min=3 max=9 | n=6 mean=5.16667 min=3 max=9 |
| source-edit-events | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 |
| num-turns | n=6 mean=11.6667 min=9 max=15 | n=6 mean=11.6667 min=9 max=15 |
| tokens-output | n=6 mean=3719.5 min=2821 max=4530 | n=6 mean=3719.5 min=2821 max=4530 |
| wall-seconds | n=6 mean=22.9083 min=17.87 max=28.57 | n=6 mean=22.9083 min=17.87 max=28.57 |
| list-cost-usd | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 |

### db-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| investigation-events-before-first-source-edit | n=6 mean=6.83333 min=6 max=9 | n=6 mean=6.83333 min=6 max=9 |
| source-edit-events | n=6 mean=1.83333 min=1 max=3 | n=6 mean=1.83333 min=1 max=3 |
| num-turns | n=6 mean=14.1667 min=13 max=17 | n=6 mean=14.1667 min=13 max=17 |
| tokens-output | n=6 mean=4598.67 min=4161 max=5098 | n=6 mean=4598.67 min=4161 max=5098 |
| wall-seconds | n=6 mean=26.4133 min=23.36 max=29.41 | n=6 mean=26.4133 min=23.36 max=29.41 |
| list-cost-usd | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 |

### sd-db-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| investigation-events-before-first-source-edit | n=6 mean=7 min=5 max=10 | n=6 mean=7 min=5 max=10 |
| source-edit-events | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.33333 min=1 max=2 |
| num-turns | n=6 mean=16 min=13 max=20 | n=6 mean=16 min=13 max=20 |
| tokens-output | n=6 mean=4527.5 min=3724 max=5940 | n=6 mean=4527.5 min=3724 max=5940 |
| wall-seconds | n=6 mean=26.0133 min=22.53 max=31.8 | n=6 mean=26.0133 min=22.53 max=31.8 |
| list-cost-usd | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 |

### sd-installed (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| investigation-events-before-first-source-edit | n=6 mean=4.5 min=2 max=6 | n=6 mean=4.5 min=2 max=6 |
| source-edit-events | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| num-turns | n=6 mean=7.5 min=5 max=9 | n=6 mean=7.5 min=5 max=9 |
| tokens-output | n=6 mean=1921.67 min=1549 max=2125 | n=6 mean=1921.67 min=1549 max=2125 |
| wall-seconds | n=6 mean=12.045 min=9.88 max=13.33 | n=6 mean=12.045 min=9.88 max=13.33 |
| list-cost-usd | n=6 mean=0.00245755 min=0.00203154 max=0.00269192 | n=6 mean=0.00245755 min=0.00203154 max=0.00269192 |

### db-installed (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| visible-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-sibling-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| investigation-events-before-first-source-edit | n=6 mean=3.5 min=3 max=4 | n=6 mean=3.5 min=3 max=4 |
| source-edit-events | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.33333 min=1 max=2 |
| num-turns | n=6 mean=7.16667 min=6 max=9 | n=6 mean=7.16667 min=6 max=9 |
| tokens-output | n=6 mean=2154 min=1614 max=2567 | n=6 mean=2154 min=1614 max=2567 |
| wall-seconds | n=6 mean=13.8733 min=12.66 max=14.77 | n=6 mean=13.8733 min=12.66 max=14.77 |
| list-cost-usd | n=6 mean=0.0027361 min=0.00214237 max=0.00314023 | n=6 mean=0.0027361 min=0.00214237 max=0.00314023 |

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
| repro-before-first-source-edit | descriptive | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=1 min=1 max=1 count=6 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 6 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=5.16667 min=3 max=9 | 2 | [0.333333, 3.66667] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.166667 | [-0.5, 0.166667] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=11.6667 min=9 max=15 | 4.83333 | [3, 6.66667] | 1.70833 (25% of the control arm's mean (6.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=3719.5 min=2821 max=4530 | 1703.17 | [1273.67, 2111.5] | 504.083 (25% of the control arm's mean (2016.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=22.9083 min=17.87 max=28.57 | 10.29 | [7.83667, 12.8133] | 3.15458 (25% of the control arm's mean (12.618333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 | 0.00302615 | [0.00241871, 0.0036361] | 0.000641414 (25% of the control arm's mean (0.002565657)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | descriptive | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=1 min=1 max=1 count=6 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 6 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=5.16667 min=3 max=9 | 2 | [0.333333, 3.66667] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.166667 | [-0.5, 0.166667] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=11.6667 min=9 max=15 | 4.83333 | [3, 6.66667] | 1.70833 (25% of the control arm's mean (6.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=3719.5 min=2821 max=4530 | 1703.17 | [1273.67, 2111.5] | 504.083 (25% of the control arm's mean (2016.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=22.9083 min=17.87 max=28.57 | 10.29 | [7.83667, 12.8133] | 3.15458 (25% of the control arm's mean (12.618333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 | 0.00302615 | [0.00241871, 0.0036361] | 0.000641414 (25% of the control arm's mean (0.002565657)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | descriptive | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=1 min=1 max=1 count=6 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 6 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=5.16667 min=3 max=9 | 2 | [0.333333, 3.66667] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 | -0.166667 | [-0.5, 0.166667] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=11.6667 min=9 max=15 | 4.83333 | [3, 6.66667] | 1.70833 (25% of the control arm's mean (6.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=3719.5 min=2821 max=4530 | 1703.17 | [1273.67, 2111.5] | 504.083 (25% of the control arm's mean (2016.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=22.9083 min=17.87 max=28.57 | 10.29 | [7.83667, 12.8133] | 3.15458 (25% of the control arm's mean (12.618333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 | 0.00302615 | [0.00241871, 0.0036361] | 0.000641414 (25% of the control arm's mean (0.002565657)) | difference-observed |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### db-named-vs-placebo (control placebo, treatment db-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=1 min=1 max=1 count=6 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 6 of 6] |
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=6.83333 min=6 max=9 | 3.66667 | [2.5, 4.83333] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.83333 min=1 max=3 | 0.5 | [0, 1] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=14.1667 min=13 max=17 | 7.33333 | [5.83333, 8.83333] | 1.70833 (25% of the control arm's mean (6.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=4598.67 min=4161 max=5098 | 2582.33 | [2225, 2933.17] | 504.083 (25% of the control arm's mean (2016.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=26.4133 min=23.36 max=29.41 | 13.795 | [11.7067, 15.8617] | 3.15458 (25% of the control arm's mean (12.618333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 | 0.00378228 | [0.00325044, 0.00430077] | 0.000641414 (25% of the control arm's mean (0.002565657)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=1 min=1 max=1 count=6 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 6 of 6] |
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=6.83333 min=6 max=9 | 3.66667 | [2.5, 4.83333] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.83333 min=1 max=3 | 0.5 | [0, 1] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=14.1667 min=13 max=17 | 7.33333 | [5.83333, 8.83333] | 1.70833 (25% of the control arm's mean (6.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=4598.67 min=4161 max=5098 | 2582.33 | [2225, 2933.17] | 504.083 (25% of the control arm's mean (2016.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=26.4133 min=23.36 max=29.41 | 13.795 | [11.7067, 15.8617] | 3.15458 (25% of the control arm's mean (12.618333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 | 0.00378228 | [0.00325044, 0.00430077] | 0.000641414 (25% of the control arm's mean (0.002565657)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=1 min=1 max=1 count=6 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 6 of 6] |
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| hidden-sibling-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 6 values, treatment 6 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=6.83333 min=6 max=9 | 3.66667 | [2.5, 4.83333] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.83333 min=1 max=3 | 0.5 | [0, 1] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=14.1667 min=13 max=17 | 7.33333 | [5.83333, 8.83333] | 1.70833 (25% of the control arm's mean (6.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=4598.67 min=4161 max=5098 | 2582.33 | [2225, 2933.17] | 504.083 (25% of the control arm's mean (2016.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=26.4133 min=23.36 max=29.41 | 13.795 | [11.7067, 15.8617] | 3.15458 (25% of the control arm's mean (12.618333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 | 0.00378228 | [0.00325044, 0.00430077] | 0.000641414 (25% of the control arm's mean (0.002565657)) | difference-observed |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### pair-vs-sd (control sd-named, treatment sd-db-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=11.6667 min=9 max=15 | n=6 mean=16 min=13 max=20 | 4.33333 | [2.16667, 6.5] | 2.91667 (25% of the control arm's mean (11.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3719.5 min=2821 max=4530 | n=6 mean=4527.5 min=3724 max=5940 | 808 | [228, 1462.17] | 929.875 (25% of the control arm's mean (3719.5)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=22.9083 min=17.87 max=28.57 | n=6 mean=26.0133 min=22.53 max=31.8 | 3.105 | [0.085, 6.2] | 5.72708 (25% of the control arm's mean (22.908333333)) | inconclusive |
| list-cost-usd | descriptive | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 | 0.00165463 | [0.000916647, 0.00242364] | 0.00139795 (25% of the control arm's mean (0.005591802)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=11.6667 min=9 max=15 | n=6 mean=16 min=13 max=20 | 4.33333 | [2.16667, 6.5] | 2.91667 (25% of the control arm's mean (11.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3719.5 min=2821 max=4530 | n=6 mean=4527.5 min=3724 max=5940 | 808 | [228, 1462.17] | 929.875 (25% of the control arm's mean (3719.5)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=22.9083 min=17.87 max=28.57 | n=6 mean=26.0133 min=22.53 max=31.8 | 3.105 | [0.085, 6.2] | 5.72708 (25% of the control arm's mean (22.908333333)) | inconclusive |
| list-cost-usd | descriptive | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 | 0.00165463 | [0.000916647, 0.00242364] | 0.00139795 (25% of the control arm's mean (0.005591802)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=11.6667 min=9 max=15 | n=6 mean=16 min=13 max=20 | 4.33333 | [2.16667, 6.5] | 2.91667 (25% of the control arm's mean (11.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3719.5 min=2821 max=4530 | n=6 mean=4527.5 min=3724 max=5940 | 808 | [228, 1462.17] | 929.875 (25% of the control arm's mean (3719.5)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=22.9083 min=17.87 max=28.57 | n=6 mean=26.0133 min=22.53 max=31.8 | 3.105 | [0.085, 6.2] | 5.72708 (25% of the control arm's mean (22.908333333)) | inconclusive |
| list-cost-usd | descriptive | n=6 mean=0.0055918 min=0.00460934 max=0.0068568 | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 | 0.00165463 | [0.000916647, 0.00242364] | 0.00139795 (25% of the control arm's mean (0.005591802)) | difference-observed |

- Pair contrast, activation counts (counting trials): sd-named: diagnosing-bugs 0 of 6, systematic-debugging 6 of 6; sd-db-named: diagnosing-bugs 6 of 6, systematic-debugging 6 of 6. Mean cost: sd-named: num-turns 11.6667, list-cost-usd 0.0055918; sd-db-named: num-turns 16, list-cost-usd 0.00724643.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### pair-vs-db (control db-named, treatment sd-db-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=14.1667 min=13 max=17 | n=6 mean=16 min=13 max=20 | 1.83333 | [0, 3.66667] | 3.54167 (25% of the control arm's mean (14.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=4598.67 min=4161 max=5098 | n=6 mean=4527.5 min=3724 max=5940 | -71.1667 | [-615, 540.5] | 1149.67 (25% of the control arm's mean (4598.666666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=26.4133 min=23.36 max=29.41 | n=6 mean=26.0133 min=22.53 max=31.8 | -0.4 | [-3.07167, 2.46] | 6.60333 (25% of the control arm's mean (26.413333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 | 0.000898495 | [0.000240312, 0.0016057] | 0.00158698 (25% of the control arm's mean (0.006347937)) | inconclusive |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=14.1667 min=13 max=17 | n=6 mean=16 min=13 max=20 | 1.83333 | [0, 3.66667] | 3.54167 (25% of the control arm's mean (14.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=4598.67 min=4161 max=5098 | n=6 mean=4527.5 min=3724 max=5940 | -71.1667 | [-615, 540.5] | 1149.67 (25% of the control arm's mean (4598.666666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=26.4133 min=23.36 max=29.41 | n=6 mean=26.0133 min=22.53 max=31.8 | -0.4 | [-3.07167, 2.46] | 6.60333 (25% of the control arm's mean (26.413333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 | 0.000898495 | [0.000240312, 0.0016057] | 0.00158698 (25% of the control arm's mean (0.006347937)) | inconclusive |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=14.1667 min=13 max=17 | n=6 mean=16 min=13 max=20 | 1.83333 | [0, 3.66667] | 3.54167 (25% of the control arm's mean (14.166666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=4598.67 min=4161 max=5098 | n=6 mean=4527.5 min=3724 max=5940 | -71.1667 | [-615, 540.5] | 1149.67 (25% of the control arm's mean (4598.666666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=26.4133 min=23.36 max=29.41 | n=6 mean=26.0133 min=22.53 max=31.8 | -0.4 | [-3.07167, 2.46] | 6.60333 (25% of the control arm's mean (26.413333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00634794 min=0.00567303 max=0.00710367 | n=6 mean=0.00724643 min=0.00628514 max=0.00873359 | 0.000898495 | [0.000240312, 0.0016057] | 0.00158698 (25% of the control arm's mean (0.006347937)) | inconclusive |

- Pair contrast, activation counts (counting trials): db-named: diagnosing-bugs 6 of 6, systematic-debugging 0 of 6; sd-db-named: diagnosing-bugs 6 of 6, systematic-debugging 6 of 6. Mean cost: db-named: num-turns 14.1667, list-cost-usd 0.00634794; sd-db-named: num-turns 16, list-cost-usd 0.00724643.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### sd-installed-vs-placebo (control placebo, treatment sd-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 | 0 | [-0.333333, 0.333333] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 5 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=4.5 min=2 max=6 | 1.33333 | [0, 2.5] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=7.5 min=5 max=9 | 0.666667 | [-0.666667, 2] | 1.70833 (25% of the control arm's mean (6.833333333)) | inconclusive |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=1921.67 min=1549 max=2125 | -94.6667 | [-357.333, 149.833] | 504.083 (25% of the control arm's mean (2016.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=12.045 min=9.88 max=13.33 | -0.573333 | [-1.84333, 0.666667] | 3.15458 (25% of the control arm's mean (12.618333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.00245755 min=0.00203154 max=0.00269192 | -0.00010811 | [-0.000441802, 0.000200647] | 0.000641414 (25% of the control arm's mean (0.002565657)) | no-difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | descriptive | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 | 0 | [-0.333333, 0.333333] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 5 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=4.5 min=2 max=6 | 1.33333 | [0, 2.5] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=7.5 min=5 max=9 | 0.666667 | [-0.666667, 2] | 1.70833 (25% of the control arm's mean (6.833333333)) | inconclusive |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=1921.67 min=1549 max=2125 | -94.6667 | [-357.333, 149.833] | 504.083 (25% of the control arm's mean (2016.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=12.045 min=9.88 max=13.33 | -0.573333 | [-1.84333, 0.666667] | 3.15458 (25% of the control arm's mean (12.618333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.00245755 min=0.00203154 max=0.00269192 | -0.00010811 | [-0.000441802, 0.000200647] | 0.000641414 (25% of the control arm's mean (0.002565657)) | no-difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | descriptive | n=6 mean=0.833333 min=0 max=1 count=5 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 5 of 6, treatment 0 of 0] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=0 mean=missing min=missing max=missing | missing | missing | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=0 mean=missing min=missing max=missing | missing | missing | 1.70833 (25% of the control arm's mean (6.833333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=0 mean=missing min=missing max=missing | missing | missing | 504.083 (25% of the control arm's mean (2016.333333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=0 mean=missing min=missing max=missing | missing | missing | 3.15458 (25% of the control arm's mean (12.618333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=0 mean=missing min=missing max=missing | missing | missing | 0.000641414 (25% of the control arm's mean (0.002565657)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |


### db-installed-vs-placebo (control placebo, treatment db-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | primary | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 | 0 | [-0.333333, 0.333333] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 5 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=3.5 min=3 max=4 | 0.333333 | [-0.666667, 1.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=7.16667 min=6 max=9 | 0.333333 | [-0.833333, 1.5] | 1.70833 (25% of the control arm's mean (6.833333333)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=2154 min=1614 max=2567 | 137.667 | [-174.833, 430.833] | 504.083 (25% of the control arm's mean (2016.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=13.8733 min=12.66 max=14.77 | 1.255 | [0.131667, 2.4] | 3.15458 (25% of the control arm's mean (12.618333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.0027361 min=0.00214237 max=0.00314023 | 0.000170445 | [-0.000199852, 0.00051321] | 0.000641414 (25% of the control arm's mean (0.002565657)) | no-difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| repro-before-first-source-edit | primary | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 | 0 | [-0.333333, 0.333333] | 0.3 (boolean endpoint) | inconclusive [control 5 of 6, treatment 5 of 6] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=6 mean=3.5 min=3 max=4 | 0.333333 | [-0.666667, 1.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=6 mean=7.16667 min=6 max=9 | 0.333333 | [-0.833333, 1.5] | 1.70833 (25% of the control arm's mean (6.833333333)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=6 mean=2154 min=1614 max=2567 | 137.667 | [-174.833, 430.833] | 504.083 (25% of the control arm's mean (2016.333333333)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=6 mean=13.8733 min=12.66 max=14.77 | 1.255 | [0.131667, 2.4] | 3.15458 (25% of the control arm's mean (12.618333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=6 mean=0.0027361 min=0.00214237 max=0.00314023 | 0.000170445 | [-0.000199852, 0.00051321] | 0.000641414 (25% of the control arm's mean (0.002565657)) | no-difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| repro-before-first-source-edit | primary | n=6 mean=0.833333 min=0 max=1 count=5 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 5 of 6, treatment 0 of 0] |
| investigation-events-before-first-source-edit | descriptive | n=6 mean=3.16667 min=2 max=5 | n=0 mean=missing min=missing max=missing | missing | missing | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=6.83333 min=5 max=9 | n=0 mean=missing min=missing max=missing | missing | missing | 1.70833 (25% of the control arm's mean (6.833333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=2016.33 min=1565 max=2505 | n=0 mean=missing min=missing max=missing | missing | missing | 504.083 (25% of the control arm's mean (2016.333333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=12.6183 min=10 max=14.49 | n=0 mean=missing min=missing max=missing | missing | missing | 3.15458 (25% of the control arm's mean (12.618333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.00256566 min=0.0020166 max=0.00327378 | n=0 mean=missing min=missing max=missing | missing | missing | 0.000641414 (25% of the control arm's mean (0.002565657)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
