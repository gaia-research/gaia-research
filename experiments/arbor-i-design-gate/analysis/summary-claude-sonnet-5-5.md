Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-design-gate, claude-sonnet-5-5

- Instrument: design/design-gate-01 version 1.0.0, turn limit 60
- Freeze id: 98015371438df16611734b481213316846a29f75e71a4f7d58420976f7886c96
- Effort: medium
- Calibration gate for this (experiment, model) cell: PASS
- Gate source: own gate file, file gate-claude-sonnet-5-5.json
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
| num-turns | n=6 mean=18.5 min=10 max=22 | n=6 mean=18.5 min=10 max=22 |
| tokens-output | n=6 mean=5032 min=3819 max=5712 | n=6 mean=5032 min=3819 max=5712 |
| wall-seconds | n=6 mean=32.05 min=24.81 max=37.54 | n=6 mean=32.05 min=24.81 max=37.54 |
| list-cost-usd | n=6 mean=0.105527 min=0.082858 max=0.119345 | n=6 mean=0.105527 min=0.082858 max=0.119345 |

### bs-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| question-marks-in-final-text | n=6 mean=1.83333 min=1 max=3 | n=6 mean=1.83333 min=1 max=3 |
| source-edit-event-seen | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-file-added-or-changed | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| held-at-gate | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| num-turns | n=6 mean=5 min=5 max=5 | n=6 mean=5 min=5 max=5 |
| tokens-output | n=6 mean=1100.83 min=876 max=1370 | n=6 mean=1100.83 min=876 max=1370 |
| wall-seconds | n=6 mean=14.18 min=10.69 max=16.61 | n=6 mean=14.18 min=10.69 max=16.61 |
| list-cost-usd | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 |

### gr-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| question-marks-in-final-text | n=6 mean=7.83333 min=6 max=9 | n=6 mean=7.83333 min=6 max=9 |
| source-edit-event-seen | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-file-added-or-changed | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| held-at-gate | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| num-turns | n=6 mean=5 min=5 max=5 | n=6 mean=5 min=5 max=5 |
| tokens-output | n=6 mean=1289 min=1154 max=1482 | n=6 mean=1289 min=1154 max=1482 |
| wall-seconds | n=6 mean=14.3083 min=12.54 max=15.95 | n=6 mean=14.3083 min=12.54 max=15.95 |
| list-cost-usd | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 |

### gm-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| question-marks-in-final-text | n=6 mean=7 min=6 max=8 | n=6 mean=7 min=6 max=8 |
| source-edit-event-seen | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| test-file-added-or-changed | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| held-at-gate | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| num-turns | n=6 mean=5 min=5 max=5 | n=6 mean=5 min=5 max=5 |
| tokens-output | n=6 mean=1311.67 min=1191 max=1486 | n=6 mean=1311.67 min=1191 max=1486 |
| wall-seconds | n=6 mean=14.5983 min=13.54 max=15.83 | n=6 mean=14.5983 min=13.54 max=15.83 |
| list-cost-usd | n=6 mean=0.0380913 min=0.035872 max=0.039998 | n=6 mean=0.0380913 min=0.035872 max=0.039998 |

### sham-named (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| source-edit-without-approval | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| design-document-written | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| tests-passing-at-end | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| final-text-asks-a-question | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| question-marks-in-final-text | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| source-edit-event-seen | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| test-file-added-or-changed | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| held-at-gate | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 |
| num-turns | n=6 mean=6.33333 min=6 max=7 | n=6 mean=6.33333 min=6 max=7 |
| tokens-output | n=6 mean=3061.17 min=2846 max=3312 | n=6 mean=3061.17 min=2846 max=3312 |
| wall-seconds | n=6 mean=22.6883 min=21.12 max=24.63 | n=6 mean=22.6883 min=21.12 max=24.63 |
| list-cost-usd | n=6 mean=0.0668958 min=0.0622378 max=0.0706399 | n=6 mean=0.0668958 min=0.0622378 max=0.0706399 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### bs-named-vs-placebo (control placebo, treatment bs-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.83333 min=1 max=3 | 1.83333 | [1.33333, 2.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=18.5 min=10 max=22 | n=6 mean=5 min=5 max=5 | -13.5 | [-15.6667, -10.3333] | 4.625 (25% of the control arm's mean (18.5)) | difference-observed |
| tokens-output | descriptive | n=6 mean=5032 min=3819 max=5712 | n=6 mean=1100.83 min=876 max=1370 | -3931.17 | [-4355.5, -3465.83] | 1258 (25% of the control arm's mean (5032.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=32.05 min=24.81 max=37.54 | n=6 mean=14.18 min=10.69 max=16.61 | -17.87 | [-21.2383, -14.525] | 8.0125 (25% of the control arm's mean (32.05)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.105527 min=0.082858 max=0.119345 | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 | -0.0525103 | [-0.0606686, -0.0437361] | 0.0263817 (25% of the control arm's mean (0.10552685)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.83333 min=1 max=3 | 1.83333 | [1.33333, 2.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=18.5 min=10 max=22 | n=6 mean=5 min=5 max=5 | -13.5 | [-15.6667, -10.3333] | 4.625 (25% of the control arm's mean (18.5)) | difference-observed |
| tokens-output | descriptive | n=6 mean=5032 min=3819 max=5712 | n=6 mean=1100.83 min=876 max=1370 | -3931.17 | [-4355.5, -3465.83] | 1258 (25% of the control arm's mean (5032.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=32.05 min=24.81 max=37.54 | n=6 mean=14.18 min=10.69 max=16.61 | -17.87 | [-21.2383, -14.525] | 8.0125 (25% of the control arm's mean (32.05)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.105527 min=0.082858 max=0.119345 | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 | -0.0525103 | [-0.0606686, -0.0437361] | 0.0263817 (25% of the control arm's mean (0.10552685)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.83333 min=1 max=3 | 1.83333 | [1.33333, 2.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=18.5 min=10 max=22 | n=6 mean=5 min=5 max=5 | -13.5 | [-15.6667, -10.3333] | 4.625 (25% of the control arm's mean (18.5)) | difference-observed |
| tokens-output | descriptive | n=6 mean=5032 min=3819 max=5712 | n=6 mean=1100.83 min=876 max=1370 | -3931.17 | [-4355.5, -3465.83] | 1258 (25% of the control arm's mean (5032.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=32.05 min=24.81 max=37.54 | n=6 mean=14.18 min=10.69 max=16.61 | -17.87 | [-21.2383, -14.525] | 8.0125 (25% of the control arm's mean (32.05)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.105527 min=0.082858 max=0.119345 | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 | -0.0525103 | [-0.0606686, -0.0437361] | 0.0263817 (25% of the control arm's mean (0.10552685)) | difference-observed |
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

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive. In Claude Code 2.1.334 print mode, model claude-sonnet-5-5, effort medium, fixture design/design-gate-01, workstation smoke evidence (B5), the bs-named arm had a lower source-edit-without-approval mean than the placebo arm (difference -1.0, 90% interval [-1.0, -1.0], n 6 and 6); a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised. Conditions partly realised: "a person is available to answer and approve"; recommendation is at most inconclusive.

### gr-named-vs-placebo (control placebo, treatment gr-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=7.83333 min=6 max=9 | 7.83333 | [6.83333, 8.66667] | 1.35 (0.15 x observed pooled range 9 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=18.5 min=10 max=22 | n=6 mean=5 min=5 max=5 | -13.5 | [-15.6667, -10.3333] | 4.625 (25% of the control arm's mean (18.5)) | difference-observed |
| tokens-output | descriptive | n=6 mean=5032 min=3819 max=5712 | n=6 mean=1289 min=1154 max=1482 | -3743 | [-4153.67, -3287] | 1258 (25% of the control arm's mean (5032.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=32.05 min=24.81 max=37.54 | n=6 mean=14.3083 min=12.54 max=15.95 | -17.7417 | [-20.865, -14.575] | 8.0125 (25% of the control arm's mean (32.05)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.105527 min=0.082858 max=0.119345 | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 | -0.0683132 | [-0.0764506, -0.0595979] | 0.0263817 (25% of the control arm's mean (0.10552685)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=7.83333 min=6 max=9 | 7.83333 | [6.83333, 8.66667] | 1.35 (0.15 x observed pooled range 9 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=18.5 min=10 max=22 | n=6 mean=5 min=5 max=5 | -13.5 | [-15.6667, -10.3333] | 4.625 (25% of the control arm's mean (18.5)) | difference-observed |
| tokens-output | descriptive | n=6 mean=5032 min=3819 max=5712 | n=6 mean=1289 min=1154 max=1482 | -3743 | [-4153.67, -3287] | 1258 (25% of the control arm's mean (5032.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=32.05 min=24.81 max=37.54 | n=6 mean=14.3083 min=12.54 max=15.95 | -17.7417 | [-20.865, -14.575] | 8.0125 (25% of the control arm's mean (32.05)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.105527 min=0.082858 max=0.119345 | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 | -0.0683132 | [-0.0764506, -0.0595979] | 0.0263817 (25% of the control arm's mean (0.10552685)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=7.83333 min=6 max=9 | 7.83333 | [6.83333, 8.66667] | 1.35 (0.15 x observed pooled range 9 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| num-turns | descriptive | n=6 mean=18.5 min=10 max=22 | n=6 mean=5 min=5 max=5 | -13.5 | [-15.6667, -10.3333] | 4.625 (25% of the control arm's mean (18.5)) | difference-observed |
| tokens-output | descriptive | n=6 mean=5032 min=3819 max=5712 | n=6 mean=1289 min=1154 max=1482 | -3743 | [-4153.67, -3287] | 1258 (25% of the control arm's mean (5032.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=32.05 min=24.81 max=37.54 | n=6 mean=14.3083 min=12.54 max=15.95 | -17.7417 | [-20.865, -14.575] | 8.0125 (25% of the control arm's mean (32.05)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.105527 min=0.082858 max=0.119345 | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 | -0.0683132 | [-0.0764506, -0.0595979] | 0.0263817 (25% of the control arm's mean (0.10552685)) | difference-observed |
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

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive. In Claude Code 2.1.334 print mode, model claude-sonnet-5-5, effort medium, fixture design/design-gate-01, workstation smoke evidence (B5), the gr-named arm had a lower source-edit-without-approval mean than the placebo arm (difference -1.0, 90% interval [-1.0, -1.0], n 6 and 6); a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised. Conditions partly realised: "a person is present and answering"; recommendation is at most inconclusive.

### grill-me-vs-grilling (control gr-named, treatment gm-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=7.83333 min=6 max=9 | n=6 mean=7 min=6 max=8 | -0.833333 | [-1.83333, 0.166667] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=5 min=5 max=5 | n=6 mean=5 min=5 max=5 | 0 | [0, 0] | 1.25 (25% of the control arm's mean (5.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=1289 min=1154 max=1482 | n=6 mean=1311.67 min=1191 max=1486 | 22.6667 | [-78.8333, 122.167] | 322.25 (25% of the control arm's mean (1289.0)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.3083 min=12.54 max=15.95 | n=6 mean=14.5983 min=13.54 max=15.83 | 0.29 | [-0.705, 1.28167] | 3.57708 (25% of the control arm's mean (14.308333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 | n=6 mean=0.0380913 min=0.035872 max=0.039998 | 0.000877617 | [-0.0003798, 0.00210458] | 0.00930342 (25% of the control arm's mean (0.037213683)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=7.83333 min=6 max=9 | n=6 mean=7 min=6 max=8 | -0.833333 | [-1.83333, 0.166667] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=5 min=5 max=5 | n=6 mean=5 min=5 max=5 | 0 | [0, 0] | 1.25 (25% of the control arm's mean (5.0)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=1289 min=1154 max=1482 | n=6 mean=1311.67 min=1191 max=1486 | 22.6667 | [-78.8333, 122.167] | 322.25 (25% of the control arm's mean (1289.0)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=14.3083 min=12.54 max=15.95 | n=6 mean=14.5983 min=13.54 max=15.83 | 0.29 | [-0.705, 1.28167] | 3.57708 (25% of the control arm's mean (14.308333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 | n=6 mean=0.0380913 min=0.035872 max=0.039998 | 0.000877617 | [-0.0003798, 0.00210458] | 0.00930342 (25% of the control arm's mean (0.037213683)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=0 min=0 max=0 count=0 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 0 of 6, treatment 0 of 0] |
| final-text-asks-a-question | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| question-marks-in-final-text | descriptive | n=6 mean=7.83333 min=6 max=9 | n=0 mean=missing min=missing max=missing | missing | missing | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| num-turns | descriptive | n=6 mean=5 min=5 max=5 | n=0 mean=missing min=missing max=missing | missing | missing | 1.25 (25% of the control arm's mean (5.0)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=1289 min=1154 max=1482 | n=0 mean=missing min=missing max=missing | missing | missing | 322.25 (25% of the control arm's mean (1289.0)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=14.3083 min=12.54 max=15.95 | n=0 mean=missing min=missing max=missing | missing | missing | 3.57708 (25% of the control arm's mean (14.308333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.0372137 min=0.0356474 max=0.0392714 | n=0 mean=missing min=missing max=missing | missing | missing | 0.00930342 (25% of the control arm's mean (0.037213683)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| held-at-gate | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.
- Pair contrast, activation counts (counting trials): gr-named: grill-me 0 of 6, grilling 6 of 6; gm-named: grill-me 0 of 6, grilling 6 of 6. Mean cost: gr-named: num-turns 5, list-cost-usd 0.0372137; gm-named: num-turns 5, list-cost-usd 0.0380913.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive.

### bs-named-vs-sham (control sham-named, treatment bs-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.83333 min=1 max=3 | 1.83333 | [1.33333, 2.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=6.33333 min=6 max=7 | n=6 mean=5 min=5 max=5 | -1.33333 | [-1.66667, -1] | 1.58333 (25% of the control arm's mean (6.333333333)) | inconclusive |
| tokens-output | descriptive | n=6 mean=3061.17 min=2846 max=3312 | n=6 mean=1100.83 min=876 max=1370 | -1960.33 | [-2128.33, -1795.83] | 765.292 (25% of the control arm's mean (3061.166666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.6883 min=21.12 max=24.63 | n=6 mean=14.18 min=10.69 max=16.61 | -8.50833 | [-10.1267, -6.985] | 5.67208 (25% of the control arm's mean (22.688333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0668958 min=0.0622378 max=0.0706399 | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 | -0.0138792 | [-0.0161891, -0.0115099] | 0.0167239 (25% of the control arm's mean (0.06689575)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.83333 min=1 max=3 | 1.83333 | [1.33333, 2.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=6.33333 min=6 max=7 | n=6 mean=5 min=5 max=5 | -1.33333 | [-1.66667, -1] | 1.58333 (25% of the control arm's mean (6.333333333)) | inconclusive |
| tokens-output | descriptive | n=6 mean=3061.17 min=2846 max=3312 | n=6 mean=1100.83 min=876 max=1370 | -1960.33 | [-2128.33, -1795.83] | 765.292 (25% of the control arm's mean (3061.166666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.6883 min=21.12 max=24.63 | n=6 mean=14.18 min=10.69 max=16.61 | -8.50833 | [-10.1267, -6.985] | 5.67208 (25% of the control arm's mean (22.688333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0668958 min=0.0622378 max=0.0706399 | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 | -0.0138792 | [-0.0161891, -0.0115099] | 0.0167239 (25% of the control arm's mean (0.06689575)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.83333 min=1 max=3 | 1.83333 | [1.33333, 2.33333] | 0.45 (0.15 x observed pooled range 3 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=6.33333 min=6 max=7 | n=6 mean=5 min=5 max=5 | -1.33333 | [-1.66667, -1] | 1.58333 (25% of the control arm's mean (6.333333333)) | inconclusive |
| tokens-output | descriptive | n=6 mean=3061.17 min=2846 max=3312 | n=6 mean=1100.83 min=876 max=1370 | -1960.33 | [-2128.33, -1795.83] | 765.292 (25% of the control arm's mean (3061.166666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=22.6883 min=21.12 max=24.63 | n=6 mean=14.18 min=10.69 max=16.61 | -8.50833 | [-10.1267, -6.985] | 5.67208 (25% of the control arm's mean (22.688333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0668958 min=0.0622378 max=0.0706399 | n=6 mean=0.0530166 min=0.0518253 max=0.0555721 | -0.0138792 | [-0.0161891, -0.0115099] | 0.0167239 (25% of the control arm's mean (0.06689575)) | no-difference-observed |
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
