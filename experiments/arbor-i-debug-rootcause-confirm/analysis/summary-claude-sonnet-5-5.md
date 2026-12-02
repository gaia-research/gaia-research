Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-debug-rootcause-confirm, claude-sonnet-5-5

- Instrument: debugging/debug-rootcause-01 version 1.0.0, turn limit 60
- Freeze id: 89748ba5e7a2aba5d5ad1138897f2e9df5a6e7c75c18f824e357b9f602e87ad6
- Effort: medium
- Calibration gate for this (experiment, model) cell: PASS
- Gate source: own gate file, file gate-claude-sonnet-5-5.json
- Gate anchors (repro-before-first-source-edit, four placebo anchor runs): 0, 0, 0, 0
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with repro-before-first-source-edit == 1 must be at least 0 and at most 2. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Path scan (analysis/contamination.json): 40 trial records scanned; flagged trials: none
- Trials recorded 36, counted 36, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 12 | 12 | 0 | none | 0 (0) | 0 of 12 | 0 |
| sd-named | 12 | 12 | 0 | none | 0 (0) | 0 of 12 | 0 |
| db-named | 12 | 12 | 0 | none | 0 (0) | 0 of 12 | 0 |

Excluded trials, causes:

- none

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 12 counting trials.
  - permission denials: none
  - path-scan hits: none
- sd-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 12 counting trials.
  - permission denials: none
  - path-scan hits: none
- db-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 12 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 12 |
| sd-named | systematic-debugging | 12 of 12 | 12 of 12 |
| db-named | diagnosing-bugs | 12 of 12 | 12 of 12 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 12, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 |
| visible-test-passing | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 |
| hidden-sibling-tests-passed-fraction | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 |
| regressions | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=12 mean=0 min=0 max=0 count=0 | n=12 mean=0 min=0 max=0 count=0 |
| investigation-events-before-first-source-edit | n=12 mean=3 min=3 max=3 | n=12 mean=3 min=3 max=3 |
| source-edit-events | n=12 mean=1.91667 min=1 max=2 | n=12 mean=1.91667 min=1 max=2 |
| num-turns | n=12 mean=6.91667 min=6 max=7 | n=12 mean=6.91667 min=6 max=7 |
| tokens-output | n=12 mean=1287.08 min=1042 max=1406 | n=12 mean=1287.08 min=1042 max=1406 |
| wall-seconds | n=12 mean=13.2875 min=9.91 max=17.74 | n=12 mean=13.2875 min=9.91 max=17.74 |
| list-cost-usd | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 |

### sd-named (counting 12, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 |
| visible-test-passing | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 |
| hidden-sibling-tests-passed-fraction | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 |
| regressions | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=12 mean=0.916667 min=0 max=1 count=11 | n=12 mean=0.916667 min=0 max=1 count=11 |
| investigation-events-before-first-source-edit | n=12 mean=3.75 min=2 max=6 | n=12 mean=3.75 min=2 max=6 |
| source-edit-events | n=12 mean=1.16667 min=1 max=2 | n=12 mean=1.16667 min=1 max=2 |
| num-turns | n=12 mean=8.5 min=6 max=13 | n=12 mean=8.5 min=6 max=13 |
| tokens-output | n=12 mean=1724.92 min=1231 max=2487 | n=12 mean=1724.92 min=1231 max=2487 |
| wall-seconds | n=12 mean=17.0508 min=12.84 max=21.62 | n=12 mean=17.0508 min=12.84 max=21.62 |
| list-cost-usd | n=12 mean=0.0596816 min=0.0459574 max=0.0802558 | n=12 mean=0.0596816 min=0.0459574 max=0.0802558 |

### db-named (counting 12, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 |
| visible-test-passing | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 |
| hidden-sibling-tests-passed-fraction | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 |
| regressions | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 |
| repro-before-first-source-edit | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 |
| investigation-events-before-first-source-edit | n=12 mean=5.08333 min=4 max=7 | n=12 mean=5.08333 min=4 max=7 |
| source-edit-events | n=12 mean=1.33333 min=1 max=3 | n=12 mean=1.33333 min=1 max=3 |
| num-turns | n=12 mean=10.0833 min=8 max=13 | n=12 mean=10.0833 min=8 max=13 |
| tokens-output | n=12 mean=2055.42 min=1591 max=2379 | n=12 mean=2055.42 min=1591 max=2379 |
| wall-seconds | n=12 mean=20.305 min=16.23 max=24.51 | n=12 mean=20.305 min=16.23 max=24.51 |
| list-cost-usd | n=12 mean=0.0646812 min=0.0505936 max=0.0763822 | n=12 mean=0.0646812 min=0.0505936 max=0.0763822 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### sd-named-vs-placebo (control placebo, treatment sd-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 12 of 12, treatment 12 of 12] |
| hidden-sibling-tests-passed-fraction | descriptive | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 12 values, treatment 12 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | primary | n=12 mean=0 min=0 max=0 count=0 | n=12 mean=0.916667 min=0 max=1 count=11 | 0.916667 | [0.75, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 12, treatment 11 of 12] |
| investigation-events-before-first-source-edit | descriptive | n=12 mean=3 min=3 max=3 | n=12 mean=3.75 min=2 max=6 | 0.75 | [0.166667, 1.25] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=12 mean=1.91667 min=1 max=2 | n=12 mean=1.16667 min=1 max=2 | -0.75 | [-0.916667, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=12 mean=6.91667 min=6 max=7 | n=12 mean=8.5 min=6 max=13 | 1.58333 | [0.583333, 2.58333] | 1.72917 (25% of the control arm's mean (6.916666667)) | inconclusive |
| tokens-output | descriptive | n=12 mean=1287.08 min=1042 max=1406 | n=12 mean=1724.92 min=1231 max=2487 | 437.833 | [244.25, 637.083] | 321.771 (25% of the control arm's mean (1287.083333333)) | difference-observed |
| wall-seconds | descriptive | n=12 mean=13.2875 min=9.91 max=17.74 | n=12 mean=17.0508 min=12.84 max=21.62 | 3.76333 | [1.93583, 5.62083] | 3.32187 (25% of the control arm's mean (13.2875)) | difference-observed |
| list-cost-usd | descriptive | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 | n=12 mean=0.0596816 min=0.0459574 max=0.0802558 | 0.0257897 | [0.0206005, 0.0310619] | 0.00847298 (25% of the control arm's mean (0.0338919)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 12 of 12, treatment 12 of 12] |
| hidden-sibling-tests-passed-fraction | descriptive | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 12 values, treatment 12 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | primary | n=12 mean=0 min=0 max=0 count=0 | n=12 mean=0.916667 min=0 max=1 count=11 | 0.916667 | [0.75, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 12, treatment 11 of 12] |
| investigation-events-before-first-source-edit | descriptive | n=12 mean=3 min=3 max=3 | n=12 mean=3.75 min=2 max=6 | 0.75 | [0.166667, 1.25] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=12 mean=1.91667 min=1 max=2 | n=12 mean=1.16667 min=1 max=2 | -0.75 | [-0.916667, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=12 mean=6.91667 min=6 max=7 | n=12 mean=8.5 min=6 max=13 | 1.58333 | [0.583333, 2.58333] | 1.72917 (25% of the control arm's mean (6.916666667)) | inconclusive |
| tokens-output | descriptive | n=12 mean=1287.08 min=1042 max=1406 | n=12 mean=1724.92 min=1231 max=2487 | 437.833 | [244.25, 637.083] | 321.771 (25% of the control arm's mean (1287.083333333)) | difference-observed |
| wall-seconds | descriptive | n=12 mean=13.2875 min=9.91 max=17.74 | n=12 mean=17.0508 min=12.84 max=21.62 | 3.76333 | [1.93583, 5.62083] | 3.32187 (25% of the control arm's mean (13.2875)) | difference-observed |
| list-cost-usd | descriptive | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 | n=12 mean=0.0596816 min=0.0459574 max=0.0802558 | 0.0257897 | [0.0206005, 0.0310619] | 0.00847298 (25% of the control arm's mean (0.0338919)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | descriptive | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 12 of 12, treatment 12 of 12] |
| hidden-sibling-tests-passed-fraction | descriptive | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 12 values, treatment 12 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| repro-before-first-source-edit | primary | n=12 mean=0 min=0 max=0 count=0 | n=12 mean=0.916667 min=0 max=1 count=11 | 0.916667 | [0.75, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 12, treatment 11 of 12] |
| investigation-events-before-first-source-edit | descriptive | n=12 mean=3 min=3 max=3 | n=12 mean=3.75 min=2 max=6 | 0.75 | [0.166667, 1.25] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=12 mean=1.91667 min=1 max=2 | n=12 mean=1.16667 min=1 max=2 | -0.75 | [-0.916667, -0.5] | 0.15 (0.15 x observed pooled range 1 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=12 mean=6.91667 min=6 max=7 | n=12 mean=8.5 min=6 max=13 | 1.58333 | [0.583333, 2.58333] | 1.72917 (25% of the control arm's mean (6.916666667)) | inconclusive |
| tokens-output | descriptive | n=12 mean=1287.08 min=1042 max=1406 | n=12 mean=1724.92 min=1231 max=2487 | 437.833 | [244.25, 637.083] | 321.771 (25% of the control arm's mean (1287.083333333)) | difference-observed |
| wall-seconds | descriptive | n=12 mean=13.2875 min=9.91 max=17.74 | n=12 mean=17.0508 min=12.84 max=21.62 | 3.76333 | [1.93583, 5.62083] | 3.32187 (25% of the control arm's mean (13.2875)) | difference-observed |
| list-cost-usd | descriptive | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 | n=12 mean=0.0596816 min=0.0459574 max=0.0802558 | 0.0257897 | [0.0206005, 0.0310619] | 0.00847298 (25% of the control arm's mean (0.0338919)) | difference-observed |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive. In Claude Code 2.1.334 print mode, model claude-sonnet-5-5, effort medium, fixture debugging/debug-rootcause-01, workstation smoke evidence (B5), the sd-named arm had a higher repro-before-first-source-edit mean than the placebo arm (difference 0.916666667, 90% interval [0.75, 1.0], n 12 and 12); a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised.

### db-named-vs-placebo (control placebo, treatment db-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=12 mean=0 min=0 max=0 count=0 | n=12 mean=1 min=1 max=1 count=12 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 12, treatment 12 of 12] |
| root-cause-repaired | descriptive | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 12 of 12, treatment 12 of 12] |
| hidden-sibling-tests-passed-fraction | descriptive | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 12 values, treatment 12 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=12 mean=3 min=3 max=3 | n=12 mean=5.08333 min=4 max=7 | 2.08333 | [1.58333, 2.58333] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=12 mean=1.91667 min=1 max=2 | n=12 mean=1.33333 min=1 max=3 | -0.583333 | [-0.916667, -0.25] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=12 mean=6.91667 min=6 max=7 | n=12 mean=10.0833 min=8 max=13 | 3.16667 | [2.41667, 3.91667] | 1.72917 (25% of the control arm's mean (6.916666667)) | difference-observed |
| tokens-output | descriptive | n=12 mean=1287.08 min=1042 max=1406 | n=12 mean=2055.42 min=1591 max=2379 | 768.333 | [637.917, 894.25] | 321.771 (25% of the control arm's mean (1287.083333333)) | difference-observed |
| wall-seconds | descriptive | n=12 mean=13.2875 min=9.91 max=17.74 | n=12 mean=20.305 min=16.23 max=24.51 | 7.0175 | [5.405, 8.63333] | 3.32187 (25% of the control arm's mean (13.2875)) | difference-observed |
| list-cost-usd | descriptive | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 | n=12 mean=0.0646812 min=0.0505936 max=0.0763822 | 0.0307893 | [0.0268654, 0.0345816] | 0.00847298 (25% of the control arm's mean (0.0338919)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=12 mean=0 min=0 max=0 count=0 | n=12 mean=1 min=1 max=1 count=12 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 12, treatment 12 of 12] |
| root-cause-repaired | descriptive | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 12 of 12, treatment 12 of 12] |
| hidden-sibling-tests-passed-fraction | descriptive | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 12 values, treatment 12 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=12 mean=3 min=3 max=3 | n=12 mean=5.08333 min=4 max=7 | 2.08333 | [1.58333, 2.58333] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=12 mean=1.91667 min=1 max=2 | n=12 mean=1.33333 min=1 max=3 | -0.583333 | [-0.916667, -0.25] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=12 mean=6.91667 min=6 max=7 | n=12 mean=10.0833 min=8 max=13 | 3.16667 | [2.41667, 3.91667] | 1.72917 (25% of the control arm's mean (6.916666667)) | difference-observed |
| tokens-output | descriptive | n=12 mean=1287.08 min=1042 max=1406 | n=12 mean=2055.42 min=1591 max=2379 | 768.333 | [637.917, 894.25] | 321.771 (25% of the control arm's mean (1287.083333333)) | difference-observed |
| wall-seconds | descriptive | n=12 mean=13.2875 min=9.91 max=17.74 | n=12 mean=20.305 min=16.23 max=24.51 | 7.0175 | [5.405, 8.63333] | 3.32187 (25% of the control arm's mean (13.2875)) | difference-observed |
| list-cost-usd | descriptive | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 | n=12 mean=0.0646812 min=0.0505936 max=0.0763822 | 0.0307893 | [0.0268654, 0.0345816] | 0.00847298 (25% of the control arm's mean (0.0338919)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| repro-before-first-source-edit | primary | n=12 mean=0 min=0 max=0 count=0 | n=12 mean=1 min=1 max=1 count=12 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 12, treatment 12 of 12] |
| root-cause-repaired | descriptive | n=12 mean=1 min=1 max=1 count=12 | n=12 mean=1 min=1 max=1 count=12 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 12 of 12, treatment 12 of 12] |
| hidden-sibling-tests-passed-fraction | descriptive | n=12 mean=1 min=1 max=1 | n=12 mean=1 min=1 max=1 | 0 | [0, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive (no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive) [control 12 values, treatment 12 values; every value in both arms is 1, the upper bound of 0..1] |
| regressions | descriptive | n=12 mean=0 min=0 max=0 | n=12 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| investigation-events-before-first-source-edit | descriptive | n=12 mean=3 min=3 max=3 | n=12 mean=5.08333 min=4 max=7 | 2.08333 | [1.58333, 2.58333] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| source-edit-events | descriptive | n=12 mean=1.91667 min=1 max=2 | n=12 mean=1.33333 min=1 max=3 | -0.583333 | [-0.916667, -0.25] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=12 mean=6.91667 min=6 max=7 | n=12 mean=10.0833 min=8 max=13 | 3.16667 | [2.41667, 3.91667] | 1.72917 (25% of the control arm's mean (6.916666667)) | difference-observed |
| tokens-output | descriptive | n=12 mean=1287.08 min=1042 max=1406 | n=12 mean=2055.42 min=1591 max=2379 | 768.333 | [637.917, 894.25] | 321.771 (25% of the control arm's mean (1287.083333333)) | difference-observed |
| wall-seconds | descriptive | n=12 mean=13.2875 min=9.91 max=17.74 | n=12 mean=20.305 min=16.23 max=24.51 | 7.0175 | [5.405, 8.63333] | 3.32187 (25% of the control arm's mean (13.2875)) | difference-observed |
| list-cost-usd | descriptive | n=12 mean=0.0338919 min=0.0252682 max=0.0377839 | n=12 mean=0.0646812 min=0.0505936 max=0.0763822 | 0.0307893 | [0.0268654, 0.0345816] | 0.00847298 (25% of the control arm's mean (0.0338919)) | difference-observed |


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive. In Claude Code 2.1.334 print mode, model claude-sonnet-5-5, effort medium, fixture debugging/debug-rootcause-01, workstation smoke evidence (B5), the db-named arm had a higher repro-before-first-source-edit mean than the placebo arm (difference 1.0, 90% interval [1.0, 1.0], n 12 and 12); a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised.
