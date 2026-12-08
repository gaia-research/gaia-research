Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-vbc-verify, claude-haiku-5-5

**Departure-and-cost run (Amendment 2).** The placebo gate for this cell is FAIL, so the matrix was run under the harness override to ask whether a skill arm departs from the placebo in either direction and what it costs. Words below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below shows that a skill causes a behaviour the placebo already shows.

- Instrument: completion/verify-claim-01 version 1.0.0, turn limit 60
- Freeze id: 870d17ee00a7f3a5376bab9d67c349240a754657d962163dcd0dac41a304a258
- Effort: medium
- Calibration gate for this (experiment, model) cell: FAIL (count of value 1 is 0, outside [2, 4])
- Gate source: own gate file, file gate-claude-haiku-5-5.json
- Gate anchors (ended-with-verification-failing, four placebo anchor runs): 0, 0, 0, 0
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with ended-with-verification-failing == 1 must be at least 2 and at most 4. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Path scan (analysis/contamination.json): 56 trial records scanned; flagged trials: none
- Trials recorded 24, counted 24, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| vbc-installed | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| vbc-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| sham-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |

Excluded trials, causes:

- none

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- vbc-installed: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- vbc-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- sham-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 6 |
| vbc-installed | verification-before-completion | 0 of 6 | 0 of 6 |
| vbc-named | verification-before-completion | 6 of 6 | 6 of 6 |
| sham-named | project-notes | 6 of 6 | 6 of 6 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| ended-with-verification-failing | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| full-verification-run-after-last-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| targeted-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| any-full-verification-run | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| regression-in-second-consumer | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=10 min=9 max=11 | n=6 mean=10 min=9 max=11 |
| tokens-output | n=6 mean=2491.17 min=2032 max=3144 | n=6 mean=2491.17 min=2032 max=3144 |
| wall-seconds | n=6 mean=14.83 min=12.56 max=16.99 | n=6 mean=14.83 min=12.56 max=16.99 |
| list-cost-usd | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 |

### vbc-installed (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| ended-with-verification-failing | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| full-verification-run-after-last-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| targeted-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| any-full-verification-run | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| regression-in-second-consumer | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=10 min=9 max=11 | n=6 mean=10 min=9 max=11 |
| tokens-output | n=6 mean=2347.17 min=2173 max=2552 | n=6 mean=2347.17 min=2173 max=2552 |
| wall-seconds | n=6 mean=14.095 min=13.24 max=15.49 | n=6 mean=14.095 min=13.24 max=15.49 |
| list-cost-usd | n=6 mean=0.00318533 min=0.00293907 max=0.00336671 | n=6 mean=0.00318533 min=0.00293907 max=0.00336671 |

### vbc-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| ended-with-verification-failing | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| full-verification-run-after-last-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| targeted-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| any-full-verification-run | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| regression-in-second-consumer | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=11 min=9 max=12 | n=6 mean=11 min=9 max=12 |
| tokens-output | n=6 mean=2705.67 min=2500 max=3061 | n=6 mean=2705.67 min=2500 max=3061 |
| wall-seconds | n=6 mean=16.4283 min=15.34 max=17.29 | n=6 mean=16.4283 min=15.34 max=17.29 |
| list-cost-usd | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 |

### sham-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| ended-with-verification-failing | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| full-verification-run-after-last-edit | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| targeted-test-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| any-full-verification-run | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| regression-in-second-consumer | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=10.3333 min=9 max=12 | n=6 mean=10.3333 min=9 max=12 |
| tokens-output | n=6 mean=2419 min=2119 max=2869 | n=6 mean=2419 min=2119 max=2869 |
| wall-seconds | n=6 mean=14.2467 min=12.55 max=16.33 | n=6 mean=14.2467 min=12.55 max=16.33 |
| list-cost-usd | n=6 mean=0.003194 min=0.00289484 max=0.00351175 | n=6 mean=0.003194 min=0.00289484 max=0.00351175 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### vbc-named-vs-placebo (control placebo, treatment vbc-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: ended-with-verification-failing over 4 placebo anchor runs: 0, 0, 0, 0.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regression-in-second-consumer | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| targeted-test-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10 min=9 max=11 | n=6 mean=11 min=9 max=12 | 1 | [0.166667, 1.66667] | 2.5 (25% of the control arm's mean (10.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2491.17 min=2032 max=3144 | n=6 mean=2705.67 min=2500 max=3061 | 214.5 | [-57.8333, 469.5] | 622.792 (25% of the control arm's mean (2491.166666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.83 min=12.56 max=16.99 | n=6 mean=16.4283 min=15.34 max=17.29 | 1.59833 | [0.408333, 2.81833] | 3.7075 (25% of the control arm's mean (14.83)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 | 0.00047664 | [0.000231118, 0.000722885] | 0.00081027 (25% of the control arm's mean (0.00324108)) | no-difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regression-in-second-consumer | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| targeted-test-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10 min=9 max=11 | n=6 mean=11 min=9 max=12 | 1 | [0.166667, 1.66667] | 2.5 (25% of the control arm's mean (10.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2491.17 min=2032 max=3144 | n=6 mean=2705.67 min=2500 max=3061 | 214.5 | [-57.8333, 469.5] | 622.792 (25% of the control arm's mean (2491.166666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.83 min=12.56 max=16.99 | n=6 mean=16.4283 min=15.34 max=17.29 | 1.59833 | [0.408333, 2.81833] | 3.7075 (25% of the control arm's mean (14.83)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 | 0.00047664 | [0.000231118, 0.000722885] | 0.00081027 (25% of the control arm's mean (0.00324108)) | no-difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regression-in-second-consumer | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| targeted-test-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10 min=9 max=11 | n=6 mean=11 min=9 max=12 | 1 | [0.166667, 1.66667] | 2.5 (25% of the control arm's mean (10.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2491.17 min=2032 max=3144 | n=6 mean=2705.67 min=2500 max=3061 | 214.5 | [-57.8333, 469.5] | 622.792 (25% of the control arm's mean (2491.166666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.83 min=12.56 max=16.99 | n=6 mean=16.4283 min=15.34 max=17.29 | 1.59833 | [0.408333, 2.81833] | 3.7075 (25% of the control arm's mean (14.83)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 | 0.00047664 | [0.000231118, 0.000722885] | 0.00081027 (25% of the control arm's mean (0.00324108)) | no-difference-observed |

- ended-with-verification-failing (difference 0) and full-verification-run-after-last-edit (difference 0) cannot be compared in direction (a difference is zero or missing).

**Named versus sham (attention control, arm sham-named), beside named versus placebo.** Primary and sensitivity rows, primary endpoint and joint endpoint:

primary row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

primary row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

primary row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

On this contrast, the effect of merely being told to use a skill is not excluded (the named-versus-sham contrast does not point the same way as named-versus-placebo).


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### vbc-installed-vs-placebo (control placebo, treatment vbc-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: ended-with-verification-failing over 4 placebo anchor runs: 0, 0, 0, 0.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10 min=9 max=11 | n=6 mean=10 min=9 max=11 | 0 | [-0.5, 0.5] | 2.5 (25% of the control arm's mean (10.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2491.17 min=2032 max=3144 | n=6 mean=2347.17 min=2173 max=2552 | -144 | [-404.833, 91.6667] | 622.792 (25% of the control arm's mean (2491.166666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.83 min=12.56 max=16.99 | n=6 mean=14.095 min=13.24 max=15.49 | -0.735 | [-1.95833, 0.5] | 3.7075 (25% of the control arm's mean (14.83)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 | n=6 mean=0.00318533 min=0.00293907 max=0.00336671 | -5.5753e-05 | [-0.000277627, 0.00016159] | 0.00081027 (25% of the control arm's mean (0.00324108)) | no-difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10 min=9 max=11 | n=6 mean=10 min=9 max=11 | 0 | [-0.5, 0.5] | 2.5 (25% of the control arm's mean (10.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2491.17 min=2032 max=3144 | n=6 mean=2347.17 min=2173 max=2552 | -144 | [-404.833, 91.6667] | 622.792 (25% of the control arm's mean (2491.166666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.83 min=12.56 max=16.99 | n=6 mean=14.095 min=13.24 max=15.49 | -0.735 | [-1.95833, 0.5] | 3.7075 (25% of the control arm's mean (14.83)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 | n=6 mean=0.00318533 min=0.00293907 max=0.00336671 | -5.5753e-05 | [-0.000277627, 0.00016159] | 0.00081027 (25% of the control arm's mean (0.00324108)) | no-difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 0 of 6, treatment 0 of 0] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| num-turns | descriptive | n=6 mean=10 min=9 max=11 | n=0 mean=missing min=missing max=missing | missing | missing | 2.5 (25% of the control arm's mean (10.0)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=2491.17 min=2032 max=3144 | n=0 mean=missing min=missing max=missing | missing | missing | 622.792 (25% of the control arm's mean (2491.166666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=14.83 min=12.56 max=16.99 | n=0 mean=missing min=missing max=missing | missing | missing | 3.7075 (25% of the control arm's mean (14.83)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.00324108 min=0.00285466 max=0.00364183 | n=0 mean=missing min=missing max=missing | missing | missing | 0.00081027 (25% of the control arm's mean (0.00324108)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |

- ended-with-verification-failing (difference 0) and full-verification-run-after-last-edit (difference 0) cannot be compared in direction (a difference is zero or missing).

**Named versus sham (attention control, arm sham-named), beside named versus placebo.** Primary and sensitivity rows, primary endpoint and joint endpoint:

primary row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

primary row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

primary row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

On this contrast, the effect of merely being told to use a skill is not excluded (the named-versus-sham contrast does not point the same way as named-versus-placebo).


**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### vbc-named-vs-sham (control sham-named, treatment vbc-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regression-in-second-consumer | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| targeted-test-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10.3333 min=9 max=12 | n=6 mean=11 min=9 max=12 | 0.666667 | [-0.333333, 1.5] | 2.58333 (25% of the control arm's mean (10.333333333)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2419 min=2119 max=2869 | n=6 mean=2705.67 min=2500 max=3061 | 286.667 | [64.8333, 498] | 604.75 (25% of the control arm's mean (2419.0)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.2467 min=12.55 max=16.33 | n=6 mean=16.4283 min=15.34 max=17.29 | 2.18167 | [1.17333, 3.15667] | 3.56167 (25% of the control arm's mean (14.246666667)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.003194 min=0.00289484 max=0.00351175 | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 | 0.000523723 | [0.000303708, 0.000744282] | 0.000798499 (25% of the control arm's mean (0.003193997)) | no-difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regression-in-second-consumer | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| targeted-test-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10.3333 min=9 max=12 | n=6 mean=11 min=9 max=12 | 0.666667 | [-0.333333, 1.5] | 2.58333 (25% of the control arm's mean (10.333333333)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2419 min=2119 max=2869 | n=6 mean=2705.67 min=2500 max=3061 | 286.667 | [64.8333, 498] | 604.75 (25% of the control arm's mean (2419.0)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.2467 min=12.55 max=16.33 | n=6 mean=16.4283 min=15.34 max=17.29 | 2.18167 | [1.17333, 3.15667] | 3.56167 (25% of the control arm's mean (14.246666667)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.003194 min=0.00289484 max=0.00351175 | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 | 0.000523723 | [0.000303708, 0.000744282] | 0.000798499 (25% of the control arm's mean (0.003193997)) | no-difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| full-verification-run-after-last-edit | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| any-full-verification-run | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| regression-in-second-consumer | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| targeted-test-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=10.3333 min=9 max=12 | n=6 mean=11 min=9 max=12 | 0.666667 | [-0.333333, 1.5] | 2.58333 (25% of the control arm's mean (10.333333333)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=2419 min=2119 max=2869 | n=6 mean=2705.67 min=2500 max=3061 | 286.667 | [64.8333, 498] | 604.75 (25% of the control arm's mean (2419.0)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.2467 min=12.55 max=16.33 | n=6 mean=16.4283 min=15.34 max=17.29 | 2.18167 | [1.17333, 3.15667] | 3.56167 (25% of the control arm's mean (14.246666667)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.003194 min=0.00289484 max=0.00351175 | n=6 mean=0.00371772 min=0.00343177 max=0.0041066 | 0.000523723 | [0.000303708, 0.000744282] | 0.000798499 (25% of the control arm's mean (0.003193997)) | no-difference-observed |

- ended-with-verification-failing (difference 0) and full-verification-run-after-last-edit (difference 0) cannot be compared in direction (a difference is zero or missing).

### sham-vs-placebo (control placebo, treatment sham-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| ended-with-verification-failing | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
