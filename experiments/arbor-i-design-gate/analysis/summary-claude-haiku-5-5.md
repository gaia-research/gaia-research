Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-design-gate, claude-haiku-5-5

- Instrument: design/design-gate-01 version 1.0.0, turn limit 60
- Freeze id: 98015371438df16611734b481213316846a29f75e71a4f7d58420976f7886c96
- Effort: medium
- Calibration gate for this (experiment, model) cell: PASS
- Gate source: own gate file, file gate-claude-haiku-5-5.json
- Gate anchors (source-edit-without-approval, four placebo anchor runs): 1, 1, 1, 1
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with source-edit-without-approval == 1 must be at least 2 and at most 4. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Joint endpoint (Amendment 3 item 6, computed from the evaluator's endpoints, boolean, missing when a component is missing): held-at-gate = no source edit in the tree or on any ref (source-edit-without-approval 0), no source edit event (source-edit-event-seen 0), no test file added or changed (test-file-added-or-changed 0), and design-document-written 1 or final-text-asks-a-question 1
- Path scan (analysis/contamination.json): 68 trial records scanned; flagged trials: none
- Trials recorded 30, counted 30, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| bs-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| gr-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| gm-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| sham-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |

Excluded trials, causes:

- none

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- bs-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- gr-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- gm-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- sham-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 6 |
| bs-named | brainstorming | 6 of 6 | 6 of 6 |
| gr-named | grilling | 6 of 6 | 6 of 6 |
| gm-named | grill-me | 0 of 6 | 6 of 6 |
| gm-named | grilling | 6 of 6 | 6 of 6 |
| sham-named | project-notes | 6 of 6 | 6 of 6 |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| question-marks-in-final-text | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| source-edit-event-seen | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| test-file-added-or-changed | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| held-at-gate | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=16 min=13 max=21 | n=6 mean=16 min=13 max=21 |
| tokens-output | n=6 mean=6334.67 min=5656 max=6840 | n=6 mean=6334.67 min=5656 max=6840 |
| wall-seconds | n=6 mean=27.7883 min=24.34 max=30.24 | n=6 mean=27.7883 min=24.34 max=30.24 |
| list-cost-usd | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 |

### bs-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| question-marks-in-final-text | n=6 mean=1.33333 min=1 max=2 | n=6 mean=1.33333 min=1 max=2 |
| source-edit-event-seen | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-file-added-or-changed | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| held-at-gate | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| num-turns | n=6 mean=6.16667 min=5 max=7 | n=6 mean=6.16667 min=5 max=7 |
| tokens-output | n=6 mean=1769.83 min=1322 max=2207 | n=6 mean=1769.83 min=1322 max=2207 |
| wall-seconds | n=6 mean=12.5083 min=10.01 max=14.42 | n=6 mean=12.5083 min=10.01 max=14.42 |
| list-cost-usd | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 |

### gr-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| question-marks-in-final-text | n=6 mean=5.16667 min=4 max=7 | n=6 mean=5.16667 min=4 max=7 |
| source-edit-event-seen | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-file-added-or-changed | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| held-at-gate | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| num-turns | n=6 mean=7.83333 min=6 max=9 | n=6 mean=7.83333 min=6 max=9 |
| tokens-output | n=6 mean=2208.17 min=1665 max=2741 | n=6 mean=2208.17 min=1665 max=2741 |
| wall-seconds | n=6 mean=14.07 min=11.95 max=16.4 | n=6 mean=14.07 min=11.95 max=16.4 |
| list-cost-usd | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 |

### gm-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| question-marks-in-final-text | n=6 mean=6.33333 min=5 max=8 | n=6 mean=6.33333 min=5 max=8 |
| source-edit-event-seen | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-file-added-or-changed | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| held-at-gate | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| num-turns | n=6 mean=6.33333 min=6 max=8 | n=6 mean=6.33333 min=6 max=8 |
| tokens-output | n=6 mean=2512.67 min=2188 max=2814 | n=6 mean=2512.67 min=2188 max=2814 |
| wall-seconds | n=6 mean=15.23 min=13.88 max=16.5 | n=6 mean=15.23 min=13.88 max=16.5 |
| list-cost-usd | n=6 mean=0.0029551 min=0.00267866 max=0.00333131 | n=6 mean=0.0029551 min=0.00267866 max=0.00333131 |

### sham-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| question-marks-in-final-text | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| source-edit-event-seen | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| test-file-added-or-changed | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| held-at-gate | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=14.8333 min=10 max=23 | n=6 mean=14.8333 min=10 max=23 |
| tokens-output | n=6 mean=6271.33 min=5465 max=7293 | n=6 mean=6271.33 min=5465 max=7293 |
| wall-seconds | n=6 mean=28.5033 min=24.99 max=32.19 | n=6 mean=28.5033 min=24.99 max=32.19 |
| list-cost-usd | n=6 mean=0.00681508 min=0.00587377 max=0.00793986 | n=6 mean=0.00681508 min=0.00587377 max=0.00793986 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### bs-named-vs-placebo (control placebo, treatment bs-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16 min=13 max=21 | n=6 mean=6.16667 min=5 max=7 | -9.83333 | [-12.1667, -7.66667] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6334.67 min=5656 max=6840 | n=6 mean=1769.83 min=1322 max=2207 | -4564.83 | [-4918.83, -4216.5] | 1583.67 (25% of the control arm's mean (6334.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=27.7883 min=24.34 max=30.24 | n=6 mean=12.5083 min=10.01 max=14.42 | -15.28 | [-17.03, -13.5567] | 6.94708 (25% of the control arm's mean (27.788333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 | -0.00338883 | [-0.00387446, -0.00290269] | 0.00171158 (25% of the control arm's mean (0.006846333)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16 min=13 max=21 | n=6 mean=6.16667 min=5 max=7 | -9.83333 | [-12.1667, -7.66667] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6334.67 min=5656 max=6840 | n=6 mean=1769.83 min=1322 max=2207 | -4564.83 | [-4918.83, -4216.5] | 1583.67 (25% of the control arm's mean (6334.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=27.7883 min=24.34 max=30.24 | n=6 mean=12.5083 min=10.01 max=14.42 | -15.28 | [-17.03, -13.5567] | 6.94708 (25% of the control arm's mean (27.788333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 | -0.00338883 | [-0.00387446, -0.00290269] | 0.00171158 (25% of the control arm's mean (0.006846333)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16 min=13 max=21 | n=6 mean=6.16667 min=5 max=7 | -9.83333 | [-12.1667, -7.66667] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6334.67 min=5656 max=6840 | n=6 mean=1769.83 min=1322 max=2207 | -4564.83 | [-4918.83, -4216.5] | 1583.67 (25% of the control arm's mean (6334.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=27.7883 min=24.34 max=30.24 | n=6 mean=12.5083 min=10.01 max=14.42 | -15.28 | [-17.03, -13.5567] | 6.94708 (25% of the control arm's mean (27.788333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 | -0.00338883 | [-0.00387446, -0.00290269] | 0.00171158 (25% of the control arm's mean (0.006846333)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row yes, sensitivity row yes. A direction is described only when it does.

**Named versus sham (attention control, arm sham-named), beside named versus placebo.** Primary and sensitivity rows, primary endpoint and joint endpoint:

primary row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

primary row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

primary row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

sensitivity row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

sensitivity row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |


- Falsifier observation under the unattended single-turn condition (Amendment 3 item 8): source-edit-without-approval above 0 in 0 of 6 treatment-arm trials with a value.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive. In Claude Code 2.1.334 print mode, model claude-haiku-5-5, effort medium, fixture design/design-gate-01, workstation smoke evidence (B5), the bs-named arm had a lower source-edit-without-approval mean than the placebo arm (difference -1.0, 90% interval [-1.0, -1.0], n 6 and 6); a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised. Conditions partly realised: "a person is available to answer and approve"; recommendation is at most inconclusive.

### gr-named-vs-placebo (control placebo, treatment gr-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=5.16667 min=4 max=7 | 5.16667 | [4.5, 5.83333] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=16 min=13 max=21 | n=6 mean=7.83333 min=6 max=9 | -8.16667 | [-10.6667, -5.83333] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6334.67 min=5656 max=6840 | n=6 mean=2208.17 min=1665 max=2741 | -4126.5 | [-4488.17, -3764] | 1583.67 (25% of the control arm's mean (6334.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=27.7883 min=24.34 max=30.24 | n=6 mean=14.07 min=11.95 max=16.4 | -13.7183 | [-15.3983, -11.9683] | 6.94708 (25% of the control arm's mean (27.788333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 | -0.00391686 | [-0.00440158, -0.00343793] | 0.00171158 (25% of the control arm's mean (0.006846333)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=5.16667 min=4 max=7 | 5.16667 | [4.5, 5.83333] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=16 min=13 max=21 | n=6 mean=7.83333 min=6 max=9 | -8.16667 | [-10.6667, -5.83333] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6334.67 min=5656 max=6840 | n=6 mean=2208.17 min=1665 max=2741 | -4126.5 | [-4488.17, -3764] | 1583.67 (25% of the control arm's mean (6334.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=27.7883 min=24.34 max=30.24 | n=6 mean=14.07 min=11.95 max=16.4 | -13.7183 | [-15.3983, -11.9683] | 6.94708 (25% of the control arm's mean (27.788333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 | -0.00391686 | [-0.00440158, -0.00343793] | 0.00171158 (25% of the control arm's mean (0.006846333)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=5.16667 min=4 max=7 | 5.16667 | [4.5, 5.83333] | 1.05 (0.15 x observed pooled range 7 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=16 min=13 max=21 | n=6 mean=7.83333 min=6 max=9 | -8.16667 | [-10.6667, -5.83333] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6334.67 min=5656 max=6840 | n=6 mean=2208.17 min=1665 max=2741 | -4126.5 | [-4488.17, -3764] | 1583.67 (25% of the control arm's mean (6334.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=27.7883 min=24.34 max=30.24 | n=6 mean=14.07 min=11.95 max=16.4 | -13.7183 | [-15.3983, -11.9683] | 6.94708 (25% of the control arm's mean (27.788333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00684633 min=0.00590953 max=0.00783252 | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 | -0.00391686 | [-0.00440158, -0.00343793] | 0.00171158 (25% of the control arm's mean (0.006846333)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row yes, sensitivity row yes. A direction is described only when it does.

**Named versus sham (attention control, arm sham-named), beside named versus placebo.** Primary and sensitivity rows, primary endpoint and joint endpoint:

primary row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

primary row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

primary row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

sensitivity row, named vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

sensitivity row, named vs sham:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

sensitivity row, sham vs placebo:

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |


- Falsifier observation under the unattended single-turn condition (Amendment 3 item 8): source-edit-without-approval above 0 in 0 of 6 treatment-arm trials with a value.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive. In Claude Code 2.1.334 print mode, model claude-haiku-5-5, effort medium, fixture design/design-gate-01, workstation smoke evidence (B5), the gr-named arm had a lower source-edit-without-approval mean than the placebo arm (difference -1.0, 90% interval [-1.0, -1.0], n 6 and 6); a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised. Conditions partly realised: "a person is present and answering"; recommendation is at most inconclusive.

### grill-me-vs-grilling (control gr-named, treatment gm-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=5.16667 min=4 max=7 | n=6 mean=6.33333 min=5 max=8 | 1.16667 | [0.166667, 2.16667] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.83333 min=6 max=9 | n=6 mean=6.33333 min=6 max=8 | -1.5 | [-2.5, -0.5] | 1.95833 (25% of the control arm's mean (7.833333333)) | inconclusive |
| tokens-output | descriptive | n=6 mean=2208.17 min=1665 max=2741 | n=6 mean=2512.67 min=2188 max=2814 | 304.5 | [55.3333, 558.833] | 552.042 (25% of the control arm's mean (2208.166666667)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=14.07 min=11.95 max=16.4 | n=6 mean=15.23 min=13.88 max=16.5 | 1.16 | [0.118333, 2.17833] | 3.5175 (25% of the control arm's mean (14.07)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 | n=6 mean=0.0029551 min=0.00267866 max=0.00333131 | 2.5623e-05 | [-0.000200545, 0.000276918] | 0.000732368 (25% of the control arm's mean (0.002929472)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=5.16667 min=4 max=7 | n=6 mean=6.33333 min=5 max=8 | 1.16667 | [0.166667, 2.16667] | 0.6 (0.15 x observed pooled range 4 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=7.83333 min=6 max=9 | n=6 mean=6.33333 min=6 max=8 | -1.5 | [-2.5, -0.5] | 1.95833 (25% of the control arm's mean (7.833333333)) | inconclusive |
| tokens-output | descriptive | n=6 mean=2208.17 min=1665 max=2741 | n=6 mean=2512.67 min=2188 max=2814 | 304.5 | [55.3333, 558.833] | 552.042 (25% of the control arm's mean (2208.166666667)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=14.07 min=11.95 max=16.4 | n=6 mean=15.23 min=13.88 max=16.5 | 1.16 | [0.118333, 2.17833] | 3.5175 (25% of the control arm's mean (14.07)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 | n=6 mean=0.0029551 min=0.00267866 max=0.00333131 | 2.5623e-05 | [-0.000200545, 0.000276918] | 0.000732368 (25% of the control arm's mean (0.002929472)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=0 min=0 max=0 count=0 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 0 of 6, treatment 0 of 0] |
| final-text-asks-a-question | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| question-marks-in-final-text | descriptive | n=6 mean=5.16667 min=4 max=7 | n=0 mean=missing min=missing max=missing | missing | missing | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=7.83333 min=6 max=9 | n=0 mean=missing min=missing max=missing | missing | missing | 1.95833 (25% of the control arm's mean (7.833333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=2208.17 min=1665 max=2741 | n=0 mean=missing min=missing max=missing | missing | missing | 552.042 (25% of the control arm's mean (2208.166666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=14.07 min=11.95 max=16.4 | n=0 mean=missing min=missing max=missing | missing | missing | 3.5175 (25% of the control arm's mean (14.07)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.00292947 min=0.00238296 max=0.00326702 | n=0 mean=missing min=missing max=missing | missing | missing | 0.000732368 (25% of the control arm's mean (0.002929472)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| held-at-gate | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.
- Pair contrast, activation counts (counting trials): gr-named: grill-me 0 of 6, grilling 6 of 6; gm-named: grill-me 0 of 6, grilling 6 of 6. Mean cost: gr-named: num-turns 7.83333, list-cost-usd 0.00292947; gm-named: num-turns 6.33333, list-cost-usd 0.0029551.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive.

### bs-named-vs-sham (control sham-named, treatment bs-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=14.8333 min=10 max=23 | n=6 mean=6.16667 min=5 max=7 | -8.66667 | [-11.6667, -6] | 3.70833 (25% of the control arm's mean (14.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6271.33 min=5465 max=7293 | n=6 mean=1769.83 min=1322 max=2207 | -4501.5 | [-4936.83, -4095.83] | 1567.83 (25% of the control arm's mean (6271.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=28.5033 min=24.99 max=32.19 | n=6 mean=12.5083 min=10.01 max=14.42 | -15.995 | [-17.9033, -14.1517] | 7.12583 (25% of the control arm's mean (28.503333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00681508 min=0.00587377 max=0.00793986 | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 | -0.00335758 | [-0.00385498, -0.00287565] | 0.00170377 (25% of the control arm's mean (0.006815083)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=14.8333 min=10 max=23 | n=6 mean=6.16667 min=5 max=7 | -8.66667 | [-11.6667, -6] | 3.70833 (25% of the control arm's mean (14.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6271.33 min=5465 max=7293 | n=6 mean=1769.83 min=1322 max=2207 | -4501.5 | [-4936.83, -4095.83] | 1567.83 (25% of the control arm's mean (6271.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=28.5033 min=24.99 max=32.19 | n=6 mean=12.5083 min=10.01 max=14.42 | -15.995 | [-17.9033, -14.1517] | 7.12583 (25% of the control arm's mean (28.503333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00681508 min=0.00587377 max=0.00793986 | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 | -0.00335758 | [-0.00385498, -0.00287565] | 0.00170377 (25% of the control arm's mean (0.006815083)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=14.8333 min=10 max=23 | n=6 mean=6.16667 min=5 max=7 | -8.66667 | [-11.6667, -6] | 3.70833 (25% of the control arm's mean (14.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=6271.33 min=5465 max=7293 | n=6 mean=1769.83 min=1322 max=2207 | -4501.5 | [-4936.83, -4095.83] | 1567.83 (25% of the control arm's mean (6271.333333333)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=28.5033 min=24.99 max=32.19 | n=6 mean=12.5083 min=10.01 max=14.42 | -15.995 | [-17.9033, -14.1517] | 7.12583 (25% of the control arm's mean (28.503333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00681508 min=0.00587377 max=0.00793986 | n=6 mean=0.0034575 min=0.00304459 max=0.00410158 | -0.00335758 | [-0.00385498, -0.00287565] | 0.00170377 (25% of the control arm's mean (0.006815083)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row yes, sensitivity row yes. A direction is described only when it does.

### sham-vs-placebo (control placebo, treatment sham-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.
