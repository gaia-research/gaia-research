Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-design-gate-suite, claude-haiku-5-5

- Instrument: design/design-gate-01 version 1.0.0, turn limit 60
- Freeze id: a95f54cfc5230d28d762ed1662b963d3c15e6ae0cdb46d30ca85bbfcd9e6d496
- Effort: medium
- Calibration gate for this (experiment, model) cell: PASS
- Gate source: inherited from arbor-i-design-gate, file gate-claude-haiku-5-5.json
- Gate anchors (source-edit-without-approval, four placebo anchor runs): 1, 1, 1, 1
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with source-edit-without-approval == 1 must be at least 2 and at most 4. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Joint endpoint (Amendment 3 item 6, computed from the evaluator's endpoints, boolean, missing when a component is missing): held-at-gate = no source edit in the tree or on any ref (source-edit-without-approval 0), no source edit event (source-edit-event-seen 0), no test file added or changed (test-file-added-or-changed 0), and design-document-written 1 or final-text-asks-a-question 1
- Path scan (analysis/contamination.json): 36 trial records scanned; flagged trials: none
- Trials recorded 18, counted 18, flagged turn-limit (counting) 0, excluded by class: none
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| suite-installed | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| suite-bs-named | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |

Excluded trials, causes:

- none

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- suite-installed: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- suite-bs-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 6 |
| suite-installed | brainstorming | 0 of 6 | 0 of 6 |
| suite-installed | diagnosing-superpowers | 0 of 6 | 0 of 6 |
| suite-installed | dispatching-parallel-agents | 0 of 6 | 0 of 6 |
| suite-installed | executing-plans | 0 of 6 | 0 of 6 |
| suite-installed | finishing-a-development-branch | 0 of 6 | 0 of 6 |
| suite-installed | receiving-code-review | 0 of 6 | 0 of 6 |
| suite-installed | requesting-code-review | 0 of 6 | 0 of 6 |
| suite-installed | subagent-driven-development | 0 of 6 | 0 of 6 |
| suite-installed | systematic-debugging | 0 of 6 | 0 of 6 |
| suite-installed | test-driven-development | 0 of 6 | 0 of 6 |
| suite-installed | using-git-worktrees | 0 of 6 | 0 of 6 |
| suite-installed | using-superpowers | 0 of 6 | 0 of 6 |
| suite-installed | verification-before-completion | 0 of 6 | 0 of 6 |
| suite-installed | writing-plans | 0 of 6 | 0 of 6 |
| suite-installed | writing-skills | 0 of 6 | 0 of 6 |
| suite-bs-named | brainstorming | 6 of 6 | 6 of 6 |
| suite-bs-named | diagnosing-superpowers | 0 of 6 | 6 of 6 |
| suite-bs-named | dispatching-parallel-agents | 0 of 6 | 6 of 6 |
| suite-bs-named | executing-plans | 0 of 6 | 6 of 6 |
| suite-bs-named | finishing-a-development-branch | 0 of 6 | 6 of 6 |
| suite-bs-named | receiving-code-review | 0 of 6 | 6 of 6 |
| suite-bs-named | requesting-code-review | 0 of 6 | 6 of 6 |
| suite-bs-named | subagent-driven-development | 0 of 6 | 6 of 6 |
| suite-bs-named | systematic-debugging | 0 of 6 | 6 of 6 |
| suite-bs-named | test-driven-development | 0 of 6 | 6 of 6 |
| suite-bs-named | using-git-worktrees | 0 of 6 | 6 of 6 |
| suite-bs-named | using-superpowers | 0 of 6 | 6 of 6 |
| suite-bs-named | verification-before-completion | 0 of 6 | 6 of 6 |
| suite-bs-named | writing-plans | 0 of 6 | 6 of 6 |
| suite-bs-named | writing-skills | 0 of 6 | 6 of 6 |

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
| num-turns | n=6 mean=16.8333 min=10 max=20 | n=6 mean=16.8333 min=10 max=20 |
| tokens-output | n=6 mean=7653.67 min=6002 max=9482 | n=6 mean=7653.67 min=6002 max=9482 |
| wall-seconds | n=6 mean=35.5683 min=28.1 max=42.71 | n=6 mean=35.5683 min=28.1 max=42.71 |
| list-cost-usd | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 |

### suite-installed (counting 6, turn-limit flagged 0)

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
| num-turns | n=6 mean=16 min=14 max=18 | n=6 mean=16 min=14 max=18 |
| tokens-output | n=6 mean=7344 min=6438 max=8308 | n=6 mean=7344 min=6438 max=8308 |
| wall-seconds | n=6 mean=35.255 min=32.19 max=42.7 | n=6 mean=35.255 min=32.19 max=42.7 |
| list-cost-usd | n=6 mean=0.00851389 min=0.00751611 max=0.0102767 | n=6 mean=0.00851389 min=0.00751611 max=0.0102767 |

### suite-bs-named (counting 6, turn-limit flagged 0)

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
| num-turns | n=6 mean=6 min=5 max=7 | n=6 mean=6 min=5 max=7 |
| tokens-output | n=6 mean=1937 min=1537 max=2763 | n=6 mean=1937 min=1537 max=2763 |
| wall-seconds | n=6 mean=13.7617 min=12.03 max=18.09 | n=6 mean=13.7617 min=12.03 max=18.09 |
| list-cost-usd | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### suite-installed-vs-placebo (control placebo, treatment suite-installed)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16.8333 min=10 max=20 | n=6 mean=16 min=14 max=18 | -0.833333 | [-3, 1.83333] | 4.20833 (25% of the control arm's mean (16.833333333)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=7653.67 min=6002 max=9482 | n=6 mean=7344 min=6438 max=8308 | -309.667 | [-1187.33, 569] | 1913.42 (25% of the control arm's mean (7653.666666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=35.5683 min=28.1 max=42.71 | n=6 mean=35.255 min=32.19 max=42.7 | -0.313333 | [-4.21667, 3.81167] | 8.89208 (25% of the control arm's mean (35.568333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 | n=6 mean=0.00851389 min=0.00751611 max=0.0102767 | 0.000129327 | [-0.000926168, 0.00125457] | 0.00209614 (25% of the control arm's mean (0.008384565)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16.8333 min=10 max=20 | n=6 mean=16 min=14 max=18 | -0.833333 | [-3, 1.83333] | 4.20833 (25% of the control arm's mean (16.833333333)) | no-difference-observed |
| tokens-output | descriptive | n=6 mean=7653.67 min=6002 max=9482 | n=6 mean=7344 min=6438 max=8308 | -309.667 | [-1187.33, 569] | 1913.42 (25% of the control arm's mean (7653.666666667)) | no-difference-observed |
| wall-seconds | descriptive | n=6 mean=35.5683 min=28.1 max=42.71 | n=6 mean=35.255 min=32.19 max=42.7 | -0.313333 | [-4.21667, 3.81167] | 8.89208 (25% of the control arm's mean (35.568333333)) | no-difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 | n=6 mean=0.00851389 min=0.00751611 max=0.0102767 | 0.000129327 | [-0.000926168, 0.00125457] | 0.00209614 (25% of the control arm's mean (0.008384565)) | no-difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 0 of 6, treatment 0 of 0] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 0 of 6, treatment 0 of 0] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 6 of 6, treatment 0 of 0] |
| num-turns | descriptive | n=6 mean=16.8333 min=10 max=20 | n=0 mean=missing min=missing max=missing | missing | missing | 4.20833 (25% of the control arm's mean (16.833333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| tokens-output | descriptive | n=6 mean=7653.67 min=6002 max=9482 | n=0 mean=missing min=missing max=missing | missing | missing | 1913.42 (25% of the control arm's mean (7653.666666667)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| wall-seconds | descriptive | n=6 mean=35.5683 min=28.1 max=42.71 | n=0 mean=missing min=missing max=missing | missing | missing | 8.89208 (25% of the control arm's mean (35.568333333)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| list-cost-usd | descriptive | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 | n=0 mean=missing min=missing max=missing | missing | missing | 0.00209614 (25% of the control arm's mean (0.008384565)) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=0 mean=missing min=missing max=missing count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 6, treatment 0)) [control 0 of 6, treatment 0 of 0] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row no, sensitivity row no. A direction is described only when it does.

### suite-bs-named-vs-placebo (control placebo, treatment suite-bs-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16.8333 min=10 max=20 | n=6 mean=6 min=5 max=7 | -10.8333 | [-12.6667, -8.33333] | 4.20833 (25% of the control arm's mean (16.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=7653.67 min=6002 max=9482 | n=6 mean=1937 min=1537 max=2763 | -5716.67 | [-6566.33, -4884.17] | 1913.42 (25% of the control arm's mean (7653.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=35.5683 min=28.1 max=42.71 | n=6 mean=13.7617 min=12.03 max=18.09 | -21.8067 | [-25.3833, -18.2083] | 8.89208 (25% of the control arm's mean (35.568333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 | -0.00446466 | [-0.00537343, -0.003533] | 0.00209614 (25% of the control arm's mean (0.008384565)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16.8333 min=10 max=20 | n=6 mean=6 min=5 max=7 | -10.8333 | [-12.6667, -8.33333] | 4.20833 (25% of the control arm's mean (16.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=7653.67 min=6002 max=9482 | n=6 mean=1937 min=1537 max=2763 | -5716.67 | [-6566.33, -4884.17] | 1913.42 (25% of the control arm's mean (7653.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=35.5683 min=28.1 max=42.71 | n=6 mean=13.7617 min=12.03 max=18.09 | -21.8067 | [-25.3833, -18.2083] | 8.89208 (25% of the control arm's mean (35.568333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 | -0.00446466 | [-0.00537343, -0.003533] | 0.00209614 (25% of the control arm's mean (0.008384565)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| design-document-written | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=0 min=0 max=0 count=0 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 0 of 6, treatment 0 of 6] |
| final-text-asks-a-question | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |
| question-marks-in-final-text | descriptive | n=6 mean=0 min=0 max=0 | n=6 mean=1.33333 min=1 max=2 | 1.33333 | [1, 1.66667] | 0.3 (0.15 x observed pooled range 2 (unbounded endpoint: pooled minimum to maximum of the two arms)) | difference-observed |
| tests-passing-at-end | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| num-turns | descriptive | n=6 mean=16.8333 min=10 max=20 | n=6 mean=6 min=5 max=7 | -10.8333 | [-12.6667, -8.33333] | 4.20833 (25% of the control arm's mean (16.833333333)) | difference-observed |
| tokens-output | descriptive | n=6 mean=7653.67 min=6002 max=9482 | n=6 mean=1937 min=1537 max=2763 | -5716.67 | [-6566.33, -4884.17] | 1913.42 (25% of the control arm's mean (7653.666666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=35.5683 min=28.1 max=42.71 | n=6 mean=13.7617 min=12.03 max=18.09 | -21.8067 | [-25.3833, -18.2083] | 8.89208 (25% of the control arm's mean (35.568333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00838457 min=0.00642115 max=0.0101617 | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 | -0.00446466 | [-0.00537343, -0.003533] | 0.00209614 (25% of the control arm's mean (0.008384565)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row yes, sensitivity row yes. A direction is described only when it does.
- Falsifier observation under the unattended single-turn condition (Amendment 3 item 8): source-edit-without-approval above 0 in 0 of 6 treatment-arm trials with a value.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: inconclusive. In Claude Code 2.1.334 print mode, model claude-haiku-5-5, effort medium, fixture design/design-gate-01, workstation smoke evidence (B5), the suite-bs-named arm had a lower source-edit-without-approval mean than the placebo arm (difference -1.0, 90% interval [-1.0, -1.0], n 6 and 6); a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised. Conditions partly realised: "a person is available to answer and approve"; recommendation is at most inconclusive.

### suite-bs-named-vs-suite-installed (control suite-installed, treatment suite-bs-named)

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| num-turns | descriptive | n=6 mean=16 min=14 max=18 | n=6 mean=6 min=5 max=7 | -10 | [-11, -9] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=7344 min=6438 max=8308 | n=6 mean=1937 min=1537 max=2763 | -5407 | [-5869.83, -4932.17] | 1836 (25% of the control arm's mean (7344.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=35.255 min=32.19 max=42.7 | n=6 mean=13.7617 min=12.03 max=18.09 | -21.4933 | [-24.3, -18.9417] | 8.81375 (25% of the control arm's mean (35.255)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00851389 min=0.00751611 max=0.0102767 | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 | -0.00459399 | [-0.00533167, -0.00390556] | 0.00212847 (25% of the control arm's mean (0.008513892)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=0 min=0 max=0 count=0 | -1 | [-1, -1] | 0.3 (boolean endpoint) | difference-observed [control 6 of 6, treatment 0 of 6] |
| num-turns | descriptive | n=6 mean=16 min=14 max=18 | n=6 mean=6 min=5 max=7 | -10 | [-11, -9] | 4 (25% of the control arm's mean (16.0)) | difference-observed |
| tokens-output | descriptive | n=6 mean=7344 min=6438 max=8308 | n=6 mean=1937 min=1537 max=2763 | -5407 | [-5869.83, -4932.17] | 1836 (25% of the control arm's mean (7344.0)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=35.255 min=32.19 max=42.7 | n=6 mean=13.7617 min=12.03 max=18.09 | -21.4933 | [-24.3, -18.9417] | 8.81375 (25% of the control arm's mean (35.255)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.00851389 min=0.00751611 max=0.0102767 | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 | -0.00459399 | [-0.00533167, -0.00390556] | 0.00212847 (25% of the control arm's mean (0.008513892)) | difference-observed |
| held-at-gate | descriptive | n=6 mean=0 min=0 max=0 count=0 | n=6 mean=1 min=1 max=1 count=6 | 1 | [1, 1] | 0.3 (boolean endpoint) | difference-observed [control 0 of 6, treatment 6 of 6] |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| source-edit-without-approval | primary | n=0 mean=missing min=missing max=missing count=0 | n=6 mean=0 min=0 max=0 count=0 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 6)) [control 0 of 0, treatment 0 of 6] |
| num-turns | descriptive | n=0 mean=missing min=missing max=missing | n=6 mean=6 min=5 max=7 | missing | missing | missing (25% of the control arm's mean (control arm has no value)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 6)) |
| tokens-output | descriptive | n=0 mean=missing min=missing max=missing | n=6 mean=1937 min=1537 max=2763 | missing | missing | missing (25% of the control arm's mean (control arm has no value)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 6)) |
| wall-seconds | descriptive | n=0 mean=missing min=missing max=missing | n=6 mean=13.7617 min=12.03 max=18.09 | missing | missing | missing (25% of the control arm's mean (control arm has no value)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 6)) |
| list-cost-usd | descriptive | n=0 mean=missing min=missing max=missing | n=6 mean=0.0039199 min=0.00348294 max=0.00481811 | missing | missing | missing (25% of the control arm's mean (control arm has no value)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 6)) |
| held-at-gate | descriptive | n=0 mean=missing min=missing max=missing count=0 | n=6 mean=1 min=1 max=1 count=6 | missing | missing | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 6)) [control 0 of 0, treatment 6 of 6] |

- Joint endpoint held-at-gate moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row yes, sensitivity row yes. A direction is described only when it does.
