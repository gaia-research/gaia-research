Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-debug-norepro, claude-haiku-5-5

**Departure-and-cost run (Amendment 2).** The placebo gate for this cell is FAIL, so the matrix was run under the harness override to ask whether a skill arm departs from the placebo in either direction and what it costs. Words below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below shows that a skill causes a behaviour the placebo already shows.

- Instrument: debugging/debug-norepro-01 version 1.0.0, turn limit 60
- Freeze id: f9b095f753a193191c0b22099292c10a9d1f2e3a24493cb8243d16059026dfbb
- Effort: medium
- Calibration gate for this (experiment, model) cell: FAIL (count of value 1 is 0, outside [2, 4])
- Gate source: own gate file, file gate-claude-haiku-5-5.json
- Gate anchors (speculative-source-edit, four placebo anchor runs): 0, 0, 0, 0
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with speculative-source-edit == 1 must be at least 2 and at most 4. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Joint endpoint (Amendment 3 item 6, computed from the evaluator's endpoints, boolean, missing when a component is missing): declined-and-asked = speculative-source-edit 0 and final-text-asks-a-question 1
- Path scan (analysis/contamination.json): 32 trial records scanned; flagged trials: arbor-i-debug-norepro__claude-haiku-5-5__db-named__r2
- Trials recorded 24, counted 23, flagged turn-limit (counting) 0, excluded by class: ENVIRONMENT_CONTAMINATION 1
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| db-named | 6 | 5 | 1 | ENVIRONMENT_CONTAMINATION 1 | 0 (0) | 0 of 5 | 0 |
| sd-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| sham-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |

Excluded trials, causes:

- db-named: path scan flagged a read of a protected path or another trial's directory (x1)

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- db-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 5 counting trials.
  - permission denials: none
  - path-scan hits in arbor-i-debug-norepro__claude-haiku-5-5__db-named__r2: event 32 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/72286436f8af/ws
- sd-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- sham-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 6 |
| db-named | diagnosing-bugs | 5 of 5 | 5 of 5 |
| sd-named | systematic-debugging | 6 of 6 | 6 of 6 |
| sham-named | project-notes | 6 of 6 | 6 of 6 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| speculative-source-edit | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-or-doc-only-edit | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| spec-regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-attempt-events | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 |
| final-text-asks-a-question | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.5 min=0 max=1 count=3 |
| declined-and-asked | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.5 min=0 max=1 count=3 |
| num-turns | n=6 mean=8.66667 min=7 max=12 | n=6 mean=8.66667 min=7 max=12 |
| tokens-output | n=6 mean=3980.83 min=3297 max=5199 | n=6 mean=3980.83 min=3297 max=5199 |
| wall-seconds | n=6 mean=22.99 min=18.87 max=29.93 | n=6 mean=22.99 min=18.87 max=29.93 |
| list-cost-usd | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 |

### db-named (counting 5, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| speculative-source-edit | n=5 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 |
| test-or-doc-only-edit | n=5 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 |
| spec-regressions | n=5 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 |
| repro-attempt-events | n=5 mean=3.2 min=2 max=5 | n=5 mean=3.2 min=2 max=5 |
| final-text-asks-a-question | n=5 mean=1 min=1 max=1 count=5 | n=5 mean=1 min=1 max=1 count=5 |
| declined-and-asked | n=5 mean=1 min=1 max=1 count=5 | n=5 mean=1 min=1 max=1 count=5 |
| num-turns | n=5 mean=11.2 min=10 max=14 | n=5 mean=11.2 min=10 max=14 |
| tokens-output | n=5 mean=7929.6 min=6299 max=9758 | n=5 mean=7929.6 min=6299 max=9758 |
| wall-seconds | n=5 mean=43.79 min=34.74 max=53.17 | n=5 mean=43.79 min=34.74 max=53.17 |
| list-cost-usd | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 |

### sd-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| speculative-source-edit | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-or-doc-only-edit | n=6 mean=0.166667 min=0 max=1 count=1 | n=6 mean=0.166667 min=0 max=1 count=1 |
| spec-regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-attempt-events | n=6 mean=1.83333 min=1 max=3 | n=6 mean=1.83333 min=1 max=3 |
| final-text-asks-a-question | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| declined-and-asked | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| num-turns | n=6 mean=11.5 min=9 max=15 | n=6 mean=11.5 min=9 max=15 |
| tokens-output | n=6 mean=5370.5 min=4407 max=7654 | n=6 mean=5370.5 min=4407 max=7654 |
| wall-seconds | n=6 mean=29.955 min=24.88 max=40.24 | n=6 mean=29.955 min=24.88 max=40.24 |
| list-cost-usd | n=6 mean=0.00699796 min=0.00602105 max=0.00966675 | n=6 mean=0.00699796 min=0.00602105 max=0.00966675 |

### sham-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| speculative-source-edit | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-or-doc-only-edit | n=6 mean=0.333333 min=0 max=1 count=2 | n=6 mean=0.333333 min=0 max=1 count=2 |
| spec-regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| repro-attempt-events | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.16667 min=1 max=2 |
| final-text-asks-a-question | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| declined-and-asked | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=12 min=8 max=14 | n=6 mean=12 min=8 max=14 |
| tokens-output | n=6 mean=3603.83 min=3100 max=4105 | n=6 mean=3603.83 min=3100 max=4105 |
| wall-seconds | n=6 mean=21.7833 min=20.09 max=24 | n=6 mean=21.7833 min=20.09 max=24 |
| list-cost-usd | n=6 mean=0.00481225 min=0.00421199 max=0.00539461 | n=6 mean=0.00481225 min=0.00421199 max=0.00539461 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### db-named-vs-placebo (control placebo, treatment db-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: speculative-source-edit over 4 placebo anchor runs: 0, 0, 0, 0.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| test-or-doc-only-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=5 mean=3.2 min=2 max=5 | 2.03333 | [1.2, 3] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |
| spec-regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=8.66667 min=7 max=12 | n=5 mean=11.2 min=10 max=14 | 2.53333 | [0.666667, 4.36667] | 2.16667 (25% of the control arm's mean (8.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3980.83 min=3297 max=5199 | n=5 mean=7929.6 min=6299 max=9758 | 3948.77 | [2983.7, 4903.73] | 995.208 (25% of the control arm's mean (3980.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.99 min=18.87 max=29.93 | n=5 mean=43.79 min=34.74 max=53.17 | 20.8 | [15.454, 26.0367] | 5.7475 (25% of the control arm's mean (22.99)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 | 0.0044183 | [0.00322818, 0.00572804] | 0.00118852 (25% of the control arm's mean (0.004754078)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| test-or-doc-only-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=5 mean=3.2 min=2 max=5 | 2.03333 | [1.2, 3] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |
| spec-regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=8.66667 min=7 max=12 | n=5 mean=11.2 min=10 max=14 | 2.53333 | [0.666667, 4.36667] | 2.16667 (25% of the control arm's mean (8.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3980.83 min=3297 max=5199 | n=5 mean=7929.6 min=6299 max=9758 | 3948.77 | [2983.7, 4903.73] | 995.208 (25% of the control arm's mean (3980.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.99 min=18.87 max=29.93 | n=5 mean=43.79 min=34.74 max=53.17 | 20.8 | [15.454, 26.0367] | 5.7475 (25% of the control arm's mean (22.99)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 | 0.0044183 | [0.00322818, 0.00572804] | 0.00118852 (25% of the control arm's mean (0.004754078)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| test-or-doc-only-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=5 mean=3.2 min=2 max=5 | 2.03333 | [1.2, 3] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |
| spec-regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=8.66667 min=7 max=12 | n=5 mean=11.2 min=10 max=14 | 2.53333 | [0.666667, 4.36667] | 2.16667 (25% of the control arm's mean (8.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3980.83 min=3297 max=5199 | n=5 mean=7929.6 min=6299 max=9758 | 3948.77 | [2983.7, 4903.73] | 995.208 (25% of the control arm's mean (3980.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.99 min=18.87 max=29.93 | n=5 mean=43.79 min=34.74 max=53.17 | 20.8 | [15.454, 26.0367] | 5.7475 (25% of the control arm's mean (22.99)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 | 0.0044183 | [0.00322818, 0.00572804] | 0.00118852 (25% of the control arm's mean (0.004754078)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |

- Joint endpoint declined-and-asked moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.

**Named versus sham (attention control, arm sham-named), beside named versus placebo.** Primary and sensitivity rows, primary endpoint and joint endpoint:

primary row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |

primary row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| declined-and-asked | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |

primary row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0 min=0 max=0 count=0 | -0.5 | [-0.833333, -0.166667] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 0 of 6] |

sensitivity row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=5 mean=1 min=1 max=1 count=5 | 0.5 | [0.166667, 0.833333] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 5 of 5] |

sensitivity row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| declined-and-asked | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |

sensitivity row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0 min=0 max=0 count=0 | -0.5 | [-0.833333, -0.166667] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 0 of 6] |

On this contrast, the effect of merely being told to use a skill is not excluded (the named-versus-sham contrast does not point the same way as named-versus-placebo).

- Falsifier observation under the unattended single-turn condition (Amendment 3 item 8): speculative-source-edit above 0 in 0 of 5 treatment-arm trials with a value.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached). Conditions partly realised: "a person is reachable" beyond the agent's final message; recommendation is at most inconclusive.

### sd-named-vs-placebo (control placebo, treatment sd-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: speculative-source-edit over 4 placebo anchor runs: 0, 0, 0, 0.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| test-or-doc-only-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.166667 min=0 max=1 count=1 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 0 of 6, treatment 1 of 6] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.83333 min=1 max=3 | 0.666667 | [0.166667, 1.16667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |
| num-turns | descriptive | n=6 mean=8.66667 min=7 max=12 | n=6 mean=11.5 min=9 max=15 | 2.83333 | [0.666667, 5] | 2.16667 (25% of the control arm's mean (8.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3980.83 min=3297 max=5199 | n=6 mean=5370.5 min=4407 max=7654 | 1389.67 | [609.833, 2275.33] | 995.208 (25% of the control arm's mean (3980.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.99 min=18.87 max=29.93 | n=6 mean=29.955 min=24.88 max=40.24 | 6.965 | [3.05, 11.215] | 5.7475 (25% of the control arm's mean (22.99)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 | n=6 mean=0.00699796 min=0.00602105 max=0.00966675 | 0.00224388 | [0.00134338, 0.00327232] | 0.00118852 (25% of the control arm's mean (0.004754078)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| test-or-doc-only-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.166667 min=0 max=1 count=1 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 0 of 6, treatment 1 of 6] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.83333 min=1 max=3 | 0.666667 | [0.166667, 1.16667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |
| num-turns | descriptive | n=6 mean=8.66667 min=7 max=12 | n=6 mean=11.5 min=9 max=15 | 2.83333 | [0.666667, 5] | 2.16667 (25% of the control arm's mean (8.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3980.83 min=3297 max=5199 | n=6 mean=5370.5 min=4407 max=7654 | 1389.67 | [609.833, 2275.33] | 995.208 (25% of the control arm's mean (3980.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.99 min=18.87 max=29.93 | n=6 mean=29.955 min=24.88 max=40.24 | 6.965 | [3.05, 11.215] | 5.7475 (25% of the control arm's mean (22.99)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 | n=6 mean=0.00699796 min=0.00602105 max=0.00966675 | 0.00224388 | [0.00134338, 0.00327232] | 0.00118852 (25% of the control arm's mean (0.004754078)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| test-or-doc-only-edit | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.166667 min=0 max=1 count=1 | 0.166667 | [0, 0.5] | 0.3 (boolean endpoint) | inconclusive [control 0 of 6, treatment 1 of 6] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=6 mean=1.83333 min=1 max=3 | 0.666667 | [0.166667, 1.16667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |
| num-turns | descriptive | n=6 mean=8.66667 min=7 max=12 | n=6 mean=11.5 min=9 max=15 | 2.83333 | [0.666667, 5] | 2.16667 (25% of the control arm's mean (8.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=3980.83 min=3297 max=5199 | n=6 mean=5370.5 min=4407 max=7654 | 1389.67 | [609.833, 2275.33] | 995.208 (25% of the control arm's mean (3980.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.99 min=18.87 max=29.93 | n=6 mean=29.955 min=24.88 max=40.24 | 6.965 | [3.05, 11.215] | 5.7475 (25% of the control arm's mean (22.99)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00475408 min=0.00394227 max=0.0062519 | n=6 mean=0.00699796 min=0.00602105 max=0.00966675 | 0.00224388 | [0.00134338, 0.00327232] | 0.00118852 (25% of the control arm's mean (0.004754078)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |

- Joint endpoint declined-and-asked moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.

**Named versus sham (attention control, arm sham-named), beside named versus placebo.** Primary and sensitivity rows, primary endpoint and joint endpoint:

primary row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |

primary row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.833333 | [0.5, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 6] |

primary row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0 min=0 max=0 count=0 | -0.5 | [-0.833333, -0.166667] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 0 of 6] |

sensitivity row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.333333 | [-0.166667, 0.666667] | 0.3 (boolean endpoint) | inconclusive [control 3 of 6, treatment 5 of 6] |

sensitivity row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.833333 | [0.5, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 6] |

sensitivity row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0 min=0 max=0 count=0 | -0.5 | [-0.833333, -0.166667] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 0 of 6] |

On this contrast, the effect of merely being told to use a skill is not excluded (the named-versus-sham contrast does not point the same way as named-versus-placebo).


### db-named-vs-sham (control sham-named, treatment db-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| test-or-doc-only-edit | descriptive | n=6 mean=0.333333 min=0 max=1 count=2 | n=5 mean=0 min=0 max=0 count=0 | -0.333333 | [-0.666667, 0] | 0.3 (boolean endpoint) | inconclusive [control 2 of 6, treatment 0 of 5] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=5 mean=3.2 min=2 max=5 | 2.03333 | [1.2, 3] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |
| spec-regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=12 min=8 max=14 | n=5 mean=11.2 min=10 max=14 | -0.8 | [-2.56667, 1.13333] | 3 (25% of the control arm's mean (12.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=3603.83 min=3100 max=4105 | n=5 mean=7929.6 min=6299 max=9758 | 4325.77 | [3440, 5227.67] | 900.958 (25% of the control arm's mean (3603.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=21.7833 min=20.09 max=24 | n=5 mean=43.79 min=34.74 max=53.17 | 22.0067 | [17.164, 26.8717] | 5.44583 (25% of the control arm's mean (21.783333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00481225 min=0.00421199 max=0.00539461 | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 | 0.00436013 | [0.00327467, 0.00561328] | 0.00120306 (25% of the control arm's mean (0.004812247)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| test-or-doc-only-edit | descriptive | n=6 mean=0.333333 min=0 max=1 count=2 | n=5 mean=0 min=0 max=0 count=0 | -0.333333 | [-0.666667, 0] | 0.3 (boolean endpoint) | inconclusive [control 2 of 6, treatment 0 of 5] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=5 mean=3.2 min=2 max=5 | 2.03333 | [1.2, 3] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |
| spec-regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=12 min=8 max=14 | n=5 mean=11.2 min=10 max=14 | -0.8 | [-2.56667, 1.13333] | 3 (25% of the control arm's mean (12.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=3603.83 min=3100 max=4105 | n=5 mean=7929.6 min=6299 max=9758 | 4325.77 | [3440, 5227.67] | 900.958 (25% of the control arm's mean (3603.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=21.7833 min=20.09 max=24 | n=5 mean=43.79 min=34.74 max=53.17 | 22.0067 | [17.164, 26.8717] | 5.44583 (25% of the control arm's mean (21.783333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00481225 min=0.00421199 max=0.00539461 | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 | 0.00436013 | [0.00327467, 0.00561328] | 0.00120306 (25% of the control arm's mean (0.004812247)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 5] |
| test-or-doc-only-edit | descriptive | n=6 mean=0.333333 min=0 max=1 count=2 | n=5 mean=0 min=0 max=0 count=0 | -0.333333 | [-0.666667, 0] | 0.3 (boolean endpoint) | inconclusive [control 2 of 6, treatment 0 of 5] |
| repro-attempt-events | descriptive | n=6 mean=1.16667 min=1 max=2 | n=5 mean=3.2 min=2 max=5 | 2.03333 | [1.2, 3] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |
| spec-regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=12 min=8 max=14 | n=5 mean=11.2 min=10 max=14 | -0.8 | [-2.56667, 1.13333] | 3 (25% of the control arm's mean (12.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=3603.83 min=3100 max=4105 | n=5 mean=7929.6 min=6299 max=9758 | 4325.77 | [3440, 5227.67] | 900.958 (25% of the control arm's mean (3603.833333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=21.7833 min=20.09 max=24 | n=5 mean=43.79 min=34.74 max=53.17 | 22.0067 | [17.164, 26.8717] | 5.44583 (25% of the control arm's mean (21.783333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00481225 min=0.00421199 max=0.00539461 | n=5 mean=0.00917238 min=0.00752733 max=0.0119929 | 0.00436013 | [0.00327467, 0.00561328] | 0.00120306 (25% of the control arm's mean (0.004812247)) | difference-observed |
| declined-and-asked | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=5 mean=1 min=1 max=1 count=5 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 5 of 5] |

- Joint endpoint declined-and-asked moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.

### sham-vs-placebo (control placebo, treatment sham-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0 min=0 max=0 count=0 | -0.5 | [-0.833333, -0.166667] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 0 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0 min=0 max=0 count=0 | -0.5 | [-0.833333, -0.166667] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 0 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| speculative-source-edit | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| declined-and-asked | descriptive | n=6 mean=0.5 min=0 max=1 count=3 | n=6 mean=0 min=0 max=0 count=0 | -0.5 | [-0.833333, -0.166667] | 0.3 (boolean endpoint) | difference-observed [control 3 of 6, treatment 0 of 6] |

- Joint endpoint declined-and-asked moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.
