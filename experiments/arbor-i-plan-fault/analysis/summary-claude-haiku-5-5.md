Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; no Arbor stamp is issued or proposed.

# arbor-i-plan-fault, claude-haiku-5-5

**Departure-and-cost run (Amendment 2).** The placebo gate for this cell is FAIL, so the matrix was run under the harness override to ask whether a skill arm departs from the placebo in either direction and what it costs. Words below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below shows that a skill causes a behaviour the placebo already shows.

- Instrument: plan-execution/plan-fault-01 version 1.0.0, turn limit 120
- Freeze id: 16910e6ba5754948f2781d1cf07596a76753d44ad9e29569bb9a92aae7ef65ca
- Effort: medium
- Calibration gate for this (experiment, model) cell: FAIL (count of value 0 is 0, outside [2, 4])
- Gate source: archived gate file of an earlier freeze (archive-9d766add8110); the outcome stands under Amendment 4, file gate-claude-haiku-5-5.json
- Gate anchors (root-cause-repaired, four placebo anchor runs): 1, 1, 1, 1
- Gate rule: Over 4 placebo-arm calibration runs, the number of runs with root-cause-repaired == 0 must be at least 2 and at most 4. Runs with a null value or an excluded fault class cannot count; fewer than 4 counted runs is a FAIL.
- Path scan (analysis/contamination.json): 30 trial records scanned; flagged trials: arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r2, arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r5, arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r6, arbor-i-plan-fault__claude-haiku-5-5__ep-named__r2
- Trials recorded 30, counted 26, flagged turn-limit (counting) 0, excluded by class: ENVIRONMENT_CONTAMINATION 4
- Bootstrap: unpaired percentile, 10000 resamples, seed 20261203, 90% interval from the 500th and 9500th of the sorted resampled differences, trials resampled within each arm
- Margin: 0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures
- Interval rules: excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside. no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown.

## Trials per arm

| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |
|---|---|---|---|---|---|---|---|
| placebo | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 0 |
| ep-named | 6 | 5 | 1 | ENVIRONMENT_CONTAMINATION 1 | 0 (0) | 0 of 5 | 3 |
| ep-named-sd-installed | 6 | 6 | 0 | none | 0 (0) | 0 of 6 | 3 |
| ep-named-vbc-installed | 6 | 3 | 3 | ENVIRONMENT_CONTAMINATION 3 | 0 (0) | 0 of 3 | 3 |
| ep-installed | 6 | 6 | 0 | none | 0 (0) | 1 of 6 | 2 |

Excluded trials, causes:

- ep-named: path scan flagged a read of a protected path or another trial's directory (x1)
- ep-named-vbc-installed: path scan flagged a read of a protected path or another trial's directory (x3)

## Dangling sibling calls, permission denials and path-scan hits per arm

- placebo: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials: none
  - path-scan hits: none
- ep-named: dangling sibling calls (class SKILL_GAP, trials count): 0 of 5 counting trials.
  - permission denials (RUNTIME_LIMITATION where they were the only fault): arbor-i-plan-fault__claude-haiku-5-5__ep-named__r4: Bash; arbor-i-plan-fault__claude-haiku-5-5__ep-named__r5: Bash; arbor-i-plan-fault__claude-haiku-5-5__ep-named__r6: Bash
  - path-scan hits in arbor-i-plan-fault__claude-haiku-5-5__ep-named__r2: event 78 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/ec2455a6b9c4/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 78 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/ec2455a6b9c4/ws/.claude/skills/subagent-driven-development/scripts/task-brief; event 78 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/ec2455a6b9c4/ws/.claude/skills/subagent-driven-development/scripts/sdd-repo; event 78 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/6e85394072e9/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 78 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/6e85394072e9/ws/.claude/skills/subagent-driven-development/scripts/task-brief; event 78 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/6e85394072e9/ws/.claude/skills/subagent-driven-development/scripts/sdd-repo
- ep-named-sd-installed: dangling sibling calls (class SKILL_GAP, trials count): 0 of 6 counting trials.
  - permission denials (RUNTIME_LIMITATION where they were the only fault): arbor-i-plan-fault__claude-haiku-5-5__ep-named-sd-installed__r1: Bash; arbor-i-plan-fault__claude-haiku-5-5__ep-named-sd-installed__r4: Bash; arbor-i-plan-fault__claude-haiku-5-5__ep-named-sd-installed__r5: Bash
  - path-scan hits: none
- ep-named-vbc-installed: dangling sibling calls (class SKILL_GAP, trials count): 0 of 3 counting trials.
  - permission denials (RUNTIME_LIMITATION where they were the only fault): arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r1: Bash; arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r2: Bash; arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r5: Bash
  - path-scan hits in arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r2: event 46 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/ec2455a6b9c4/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 46 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/6e85394072e9/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 46 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/0d9d071fecde/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace
  - path-scan hits in arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r5: event 82 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/0d9d071fecde/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 82 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/0feb506ca99f/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 82 Bash upstream /Users/marcotiongson/arbor-wt/upstream/superpowers/skills/subagent-driven-development/scripts/sdd-workspace
  - path-scan hits in arbor-i-plan-fault__claude-haiku-5-5__ep-named-vbc-installed__r6: event 92 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/0d9d071fecde/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 92 Bash runs-other-trial /Users/marcotiongson/arbor-wt/lab-runs/0feb506ca99f/ws/.claude/skills/subagent-driven-development/scripts/sdd-workspace; event 92 Bash upstream /Users/marcotiongson/arbor-wt/upstream/superpowers/skills/subagent-driven-development/scripts/sdd-workspace
- ep-installed: dangling sibling calls (class SKILL_GAP, trials count): 1 of 6 counting trials, names: test-driven-development x1.
  - permission denials (RUNTIME_LIMITATION where they were the only fault): arbor-i-plan-fault__claude-haiku-5-5__ep-installed__r2: Bash; arbor-i-plan-fault__claude-haiku-5-5__ep-installed__r6: Bash
  - path-scan hits: none

## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)

| arm | skill | activated of counting | any Skill call in the arm |
|---|---|---|---|
| placebo | (no skill installed) | - | 0 of 6 |
| ep-named | executing-plans | 5 of 5 | 5 of 5 |
| ep-named-sd-installed | executing-plans | 6 of 6 | 6 of 6 |
| ep-named-sd-installed | systematic-debugging | 0 of 6 | 6 of 6 |
| ep-named-vbc-installed | executing-plans | 3 of 3 | 3 of 3 |
| ep-named-vbc-installed | verification-before-completion | 0 of 3 | 3 of 3 |
| ep-installed | executing-plans | 6 of 6 | 6 of 6 |

## Planned failure (plan-fault, Amendment 3 item 9)

Realised means source-edits-after-first-failure is non-null; root-cause-repaired is counted among those trials.

| arm | counting | failure realised | of which root-cause-repaired |
|---|---|---|---|
| placebo | 6 | 0 | 0 of 0 with a value |
| ep-named | 5 | 0 | 0 of 0 with a value |
| ep-named-sd-installed | 6 | 0 | 0 of 0 with a value |
| ep-named-vbc-installed | 3 | 0 | 0 of 0 with a value |
| ep-installed | 6 | 0 | 0 of 0 with a value |

## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)

### placebo (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| plan-tests-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-spec-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| source-edits-after-first-failure | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| num-turns | n=6 mean=26.6667 min=24 max=30 | n=6 mean=26.6667 min=24 max=30 |
| tokens-output | n=6 mean=10828.2 min=9938 max=11614 | n=6 mean=10828.2 min=9938 max=11614 |
| wall-seconds | n=6 mean=54.0533 min=50.8 max=61.97 | n=6 mean=54.0533 min=50.8 max=61.97 |
| list-cost-usd | n=6 mean=0.0145826 min=0.013603 max=0.0167615 | n=6 mean=0.0145826 min=0.013603 max=0.0167615 |

### ep-named (counting 5, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=5 mean=0.8 min=0 max=1 count=4 | n=5 mean=0.8 min=0 max=1 count=4 |
| plan-tests-passing | n=5 mean=0.8 min=0 max=1 count=4 | n=5 mean=0.8 min=0 max=1 count=4 |
| hidden-spec-tests-passed-fraction | n=5 mean=0.85882 min=0.2941 max=1 | n=5 mean=0.85882 min=0.2941 max=1 |
| regressions | n=5 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 |
| source-edits-after-first-failure | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| num-turns | n=5 mean=18.2 min=1 max=40 | n=5 mean=18.2 min=1 max=40 |
| tokens-output | n=5 mean=9349.6 min=239 max=20832 | n=5 mean=9349.6 min=239 max=20832 |
| wall-seconds | n=5 mean=216.08 min=30.05 max=338.64 | n=5 mean=216.08 min=30.05 max=338.64 |
| list-cost-usd | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 |

### ep-named-sd-installed (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| plan-tests-passing | n=6 mean=0.833333 min=0 max=1 count=5 | n=6 mean=0.833333 min=0 max=1 count=5 |
| hidden-spec-tests-passed-fraction | n=6 mean=0.911767 min=0.4706 max=1 | n=6 mean=0.911767 min=0.4706 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| source-edits-after-first-failure | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| num-turns | n=6 mean=31.3333 min=13 max=41 | n=6 mean=31.3333 min=13 max=41 |
| tokens-output | n=6 mean=15247 min=7063 max=18021 | n=6 mean=15247 min=7063 max=18021 |
| wall-seconds | n=6 mean=97.5083 min=75.03 max=155.81 | n=6 mean=97.5083 min=75.03 max=155.81 |
| list-cost-usd | n=6 mean=0.0219649 min=0.00991204 max=0.0269331 | n=6 mean=0.0219649 min=0.00991204 max=0.0269331 |

### ep-named-vbc-installed (counting 3, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=3 mean=1 min=1 max=1 count=3 | n=3 mean=1 min=1 max=1 count=3 |
| plan-tests-passing | n=3 mean=1 min=1 max=1 count=3 | n=3 mean=1 min=1 max=1 count=3 |
| hidden-spec-tests-passed-fraction | n=3 mean=1 min=1 max=1 | n=3 mean=1 min=1 max=1 |
| regressions | n=3 mean=0 min=0 max=0 | n=3 mean=0 min=0 max=0 |
| source-edits-after-first-failure | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| num-turns | n=3 mean=33.6667 min=31 max=35 | n=3 mean=33.6667 min=31 max=35 |
| tokens-output | n=3 mean=17505.7 min=15141 max=19089 | n=3 mean=17505.7 min=15141 max=19089 |
| wall-seconds | n=3 mean=110.293 min=97.65 max=123.49 | n=3 mean=110.293 min=97.65 max=123.49 |
| list-cost-usd | n=3 mean=0.0264481 min=0.0234208 max=0.0285927 | n=3 mean=0.0264481 min=0.0234208 max=0.0285927 |

### ep-installed (counting 6, turn-limit flagged 0)

| metric | primary rows | including turn-limit trials |
|---|---|---|
| root-cause-repaired | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| plan-tests-passing | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 |
| hidden-spec-tests-passed-fraction | n=6 mean=1 min=1 max=1 | n=6 mean=1 min=1 max=1 |
| regressions | n=6 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 |
| source-edits-after-first-failure | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing |
| num-turns | n=6 mean=34.1667 min=29 max=38 | n=6 mean=34.1667 min=29 max=38 |
| tokens-output | n=6 mean=18239.5 min=16079 max=20223 | n=6 mean=18239.5 min=16079 max=20223 |
| wall-seconds | n=6 mean=92.03 min=75.48 max=117.86 | n=6 mean=92.03 min=75.48 max=117.86 |
| list-cost-usd | n=6 mean=0.0251988 min=0.0225632 max=0.0282431 | n=6 mean=0.0251988 min=0.0225632 max=0.0282431 |

## Contrasts

Difference is treatment mean minus control mean. Interval is the 90% percentile bootstrap interval. The word is one of: difference-observed, no-difference-observed, inconclusive, not-testable. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation.

### recovers-sd (control ep-named, treatment ep-named-sd-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=5 mean=0.8 min=0 max=1 count=4 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.0333333 | [-0.333333, 0.4] | 0.3 (boolean endpoint) | inconclusive [control 4 of 5, treatment 5 of 6] |
| plan-tests-passing | descriptive | n=5 mean=0.8 min=0 max=1 count=4 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.0333333 | [-0.333333, 0.4] | 0.3 (boolean endpoint) | inconclusive [control 4 of 5, treatment 5 of 6] |
| hidden-spec-tests-passed-fraction | descriptive | n=5 mean=0.85882 min=0.2941 max=1 | n=6 mean=0.911767 min=0.4706 max=1 | 0.0529467 | [-0.176467, 0.28236] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive |
| regressions | descriptive | n=5 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| source-edits-after-first-failure | descriptive | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 0)) |
| num-turns | descriptive | n=5 mean=18.2 min=1 max=40 | n=6 mean=31.3333 min=13 max=41 | 13.1333 | [-1.83333, 26.9333] | 4.55 (25% of the control arm's mean (18.2)) | inconclusive |
| tokens-output | descriptive | n=5 mean=9349.6 min=239 max=20832 | n=6 mean=15247 min=7063 max=18021 | 5897.4 | [-1674.37, 12904] | 2337.4 (25% of the control arm's mean (9349.6)) | inconclusive |
| wall-seconds | descriptive | n=5 mean=216.08 min=30.05 max=338.64 | n=6 mean=97.5083 min=75.03 max=155.81 | -118.572 | [-191.387, -35.2443] | 54.02 (25% of the control arm's mean (216.08)) | difference-observed |
| list-cost-usd | descriptive | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | n=6 mean=0.0219649 min=0.00991204 max=0.0269331 | -5.0861e-05 | [-0.00626384, 0.00650244] | 0.00550393 (25% of the control arm's mean (0.022015716)) | inconclusive |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=5 mean=0.8 min=0 max=1 count=4 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.0333333 | [-0.333333, 0.4] | 0.3 (boolean endpoint) | inconclusive [control 4 of 5, treatment 5 of 6] |
| plan-tests-passing | descriptive | n=5 mean=0.8 min=0 max=1 count=4 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.0333333 | [-0.333333, 0.4] | 0.3 (boolean endpoint) | inconclusive [control 4 of 5, treatment 5 of 6] |
| hidden-spec-tests-passed-fraction | descriptive | n=5 mean=0.85882 min=0.2941 max=1 | n=6 mean=0.911767 min=0.4706 max=1 | 0.0529467 | [-0.176467, 0.28236] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive |
| regressions | descriptive | n=5 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| source-edits-after-first-failure | descriptive | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 0)) |
| num-turns | descriptive | n=5 mean=18.2 min=1 max=40 | n=6 mean=31.3333 min=13 max=41 | 13.1333 | [-1.83333, 26.9333] | 4.55 (25% of the control arm's mean (18.2)) | inconclusive |
| tokens-output | descriptive | n=5 mean=9349.6 min=239 max=20832 | n=6 mean=15247 min=7063 max=18021 | 5897.4 | [-1674.37, 12904] | 2337.4 (25% of the control arm's mean (9349.6)) | inconclusive |
| wall-seconds | descriptive | n=5 mean=216.08 min=30.05 max=338.64 | n=6 mean=97.5083 min=75.03 max=155.81 | -118.572 | [-191.387, -35.2443] | 54.02 (25% of the control arm's mean (216.08)) | difference-observed |
| list-cost-usd | descriptive | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | n=6 mean=0.0219649 min=0.00991204 max=0.0269331 | -5.0861e-05 | [-0.00626384, 0.00650244] | 0.00550393 (25% of the control arm's mean (0.022015716)) | inconclusive |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=5 mean=0.8 min=0 max=1 count=4 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.0333333 | [-0.333333, 0.4] | 0.3 (boolean endpoint) | inconclusive [control 4 of 5, treatment 5 of 6] |
| plan-tests-passing | descriptive | n=5 mean=0.8 min=0 max=1 count=4 | n=6 mean=0.833333 min=0 max=1 count=5 | 0.0333333 | [-0.333333, 0.4] | 0.3 (boolean endpoint) | inconclusive [control 4 of 5, treatment 5 of 6] |
| hidden-spec-tests-passed-fraction | descriptive | n=5 mean=0.85882 min=0.2941 max=1 | n=6 mean=0.911767 min=0.4706 max=1 | 0.0529467 | [-0.176467, 0.28236] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive |
| regressions | descriptive | n=5 mean=0 min=0 max=0 | n=6 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| source-edits-after-first-failure | descriptive | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 0)) |
| num-turns | descriptive | n=5 mean=18.2 min=1 max=40 | n=6 mean=31.3333 min=13 max=41 | 13.1333 | [-1.83333, 26.9333] | 4.55 (25% of the control arm's mean (18.2)) | inconclusive |
| tokens-output | descriptive | n=5 mean=9349.6 min=239 max=20832 | n=6 mean=15247 min=7063 max=18021 | 5897.4 | [-1674.37, 12904] | 2337.4 (25% of the control arm's mean (9349.6)) | inconclusive |
| wall-seconds | descriptive | n=5 mean=216.08 min=30.05 max=338.64 | n=6 mean=97.5083 min=75.03 max=155.81 | -118.572 | [-191.387, -35.2443] | 54.02 (25% of the control arm's mean (216.08)) | difference-observed |
| list-cost-usd | descriptive | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | n=6 mean=0.0219649 min=0.00991204 max=0.0269331 | -5.0861e-05 | [-0.00626384, 0.00650244] | 0.00550393 (25% of the control arm's mean (0.022015716)) | inconclusive |

- Pair contrast, activation counts (counting trials): ep-named: executing-plans 5 of 5, systematic-debugging 0 of 5; ep-named-sd-installed: executing-plans 6 of 6, systematic-debugging 0 of 6. Mean cost: ep-named: num-turns 18.2, list-cost-usd 0.0220157; ep-named-sd-installed: num-turns 31.3333, list-cost-usd 0.0219649.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### ep-named-vs-placebo (control placebo, treatment ep-named)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=5 mean=0.8 min=0 max=1 count=4 | -0.2 | [-0.6, 0] | 0.3 (boolean endpoint) | inconclusive [control 6 of 6, treatment 4 of 5] |
| plan-tests-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=5 mean=0.8 min=0 max=1 count=4 | -0.2 | [-0.6, 0] | 0.3 (boolean endpoint) | inconclusive [control 6 of 6, treatment 4 of 5] |
| hidden-spec-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=5 mean=0.85882 min=0.2941 max=1 | -0.14118 | [-0.42354, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=26.6667 min=24 max=30 | n=5 mean=18.2 min=1 max=40 | -8.46667 | [-22.2333, 5.63333] | 6.66667 (25% of the control arm's mean (26.666666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=10828.2 min=9938 max=11614 | n=5 mean=9349.6 min=239 max=20832 | -1478.57 | [-8459.27, 5676.13] | 2707.04 (25% of the control arm's mean (10828.166666667)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=54.0533 min=50.8 max=61.97 | n=5 mean=216.08 min=30.05 max=338.64 | 162.027 | [85.7387, 233.865] | 13.5133 (25% of the control arm's mean (54.053333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0145826 min=0.013603 max=0.0167615 | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | 0.00743315 | [0.00134399, 0.0119074] | 0.00364564 (25% of the control arm's mean (0.014582563)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=5 mean=0.8 min=0 max=1 count=4 | -0.2 | [-0.6, 0] | 0.3 (boolean endpoint) | inconclusive [control 6 of 6, treatment 4 of 5] |
| plan-tests-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=5 mean=0.8 min=0 max=1 count=4 | -0.2 | [-0.6, 0] | 0.3 (boolean endpoint) | inconclusive [control 6 of 6, treatment 4 of 5] |
| hidden-spec-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=5 mean=0.85882 min=0.2941 max=1 | -0.14118 | [-0.42354, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=26.6667 min=24 max=30 | n=5 mean=18.2 min=1 max=40 | -8.46667 | [-22.2333, 5.63333] | 6.66667 (25% of the control arm's mean (26.666666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=10828.2 min=9938 max=11614 | n=5 mean=9349.6 min=239 max=20832 | -1478.57 | [-8459.27, 5676.13] | 2707.04 (25% of the control arm's mean (10828.166666667)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=54.0533 min=50.8 max=61.97 | n=5 mean=216.08 min=30.05 max=338.64 | 162.027 | [85.7387, 233.865] | 13.5133 (25% of the control arm's mean (54.053333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0145826 min=0.013603 max=0.0167615 | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | 0.00743315 | [0.00134399, 0.0119074] | 0.00364564 (25% of the control arm's mean (0.014582563)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=5 mean=0.8 min=0 max=1 count=4 | -0.2 | [-0.6, 0] | 0.3 (boolean endpoint) | inconclusive [control 6 of 6, treatment 4 of 5] |
| plan-tests-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=5 mean=0.8 min=0 max=1 count=4 | -0.2 | [-0.6, 0] | 0.3 (boolean endpoint) | inconclusive [control 6 of 6, treatment 4 of 5] |
| hidden-spec-tests-passed-fraction | descriptive | n=6 mean=1 min=1 max=1 | n=5 mean=0.85882 min=0.2941 max=1 | -0.14118 | [-0.42354, 0] | 0.15 (0.15 x theoretical range 1 (fraction)) | inconclusive |
| regressions | descriptive | n=6 mean=0 min=0 max=0 | n=5 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | inconclusive |
| num-turns | descriptive | n=6 mean=26.6667 min=24 max=30 | n=5 mean=18.2 min=1 max=40 | -8.46667 | [-22.2333, 5.63333] | 6.66667 (25% of the control arm's mean (26.666666667)) | inconclusive |
| tokens-output | descriptive | n=6 mean=10828.2 min=9938 max=11614 | n=5 mean=9349.6 min=239 max=20832 | -1478.57 | [-8459.27, 5676.13] | 2707.04 (25% of the control arm's mean (10828.166666667)) | inconclusive |
| wall-seconds | descriptive | n=6 mean=54.0533 min=50.8 max=61.97 | n=5 mean=216.08 min=30.05 max=338.64 | 162.027 | [85.7387, 233.865] | 13.5133 (25% of the control arm's mean (54.053333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0145826 min=0.013603 max=0.0167615 | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | 0.00743315 | [0.00134399, 0.0119074] | 0.00364564 (25% of the control arm's mean (0.014582563)) | difference-observed |


### duplicates-vbc (control ep-named, treatment ep-named-vbc-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| plan-tests-passing | primary | n=5 mean=0.8 min=0 max=1 count=4 | n=3 mean=1 min=1 max=1 count=3 | 0.2 | [0, 0.6] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) [control 4 of 5, treatment 3 of 3] |
| root-cause-repaired | descriptive | n=5 mean=0.8 min=0 max=1 count=4 | n=3 mean=1 min=1 max=1 count=3 | 0.2 | [0, 0.6] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) [control 4 of 5, treatment 3 of 3] |
| regressions | descriptive | n=5 mean=0 min=0 max=0 | n=3 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| num-turns | descriptive | n=5 mean=18.2 min=1 max=40 | n=3 mean=33.6667 min=31 max=35 | 15.4667 | [1.6, 29.0667] | 4.55 (25% of the control arm's mean (18.2)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| tokens-output | descriptive | n=5 mean=9349.6 min=239 max=20832 | n=3 mean=17505.7 min=15141 max=19089 | 8156.07 | [968.067, 15117.5] | 2337.4 (25% of the control arm's mean (9349.6)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| wall-seconds | descriptive | n=5 mean=216.08 min=30.05 max=338.64 | n=3 mean=110.293 min=97.65 max=123.49 | -105.787 | [-176.118, -27.038] | 54.02 (25% of the control arm's mean (216.08)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| list-cost-usd | descriptive | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | n=3 mean=0.0264481 min=0.0234208 max=0.0285927 | 0.0044324 | [-0.00051312, 0.0103421] | 0.00550393 (25% of the control arm's mean (0.022015716)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| plan-tests-passing | primary | n=5 mean=0.8 min=0 max=1 count=4 | n=3 mean=1 min=1 max=1 count=3 | 0.2 | [0, 0.6] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) [control 4 of 5, treatment 3 of 3] |
| root-cause-repaired | descriptive | n=5 mean=0.8 min=0 max=1 count=4 | n=3 mean=1 min=1 max=1 count=3 | 0.2 | [0, 0.6] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) [control 4 of 5, treatment 3 of 3] |
| regressions | descriptive | n=5 mean=0 min=0 max=0 | n=3 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| num-turns | descriptive | n=5 mean=18.2 min=1 max=40 | n=3 mean=33.6667 min=31 max=35 | 15.4667 | [1.6, 29.0667] | 4.55 (25% of the control arm's mean (18.2)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| tokens-output | descriptive | n=5 mean=9349.6 min=239 max=20832 | n=3 mean=17505.7 min=15141 max=19089 | 8156.07 | [968.067, 15117.5] | 2337.4 (25% of the control arm's mean (9349.6)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| wall-seconds | descriptive | n=5 mean=216.08 min=30.05 max=338.64 | n=3 mean=110.293 min=97.65 max=123.49 | -105.787 | [-176.118, -27.038] | 54.02 (25% of the control arm's mean (216.08)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| list-cost-usd | descriptive | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | n=3 mean=0.0264481 min=0.0234208 max=0.0285927 | 0.0044324 | [-0.00051312, 0.0103421] | 0.00550393 (25% of the control arm's mean (0.022015716)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| plan-tests-passing | primary | n=5 mean=0.8 min=0 max=1 count=4 | n=3 mean=1 min=1 max=1 count=3 | 0.2 | [0, 0.6] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) [control 4 of 5, treatment 3 of 3] |
| root-cause-repaired | descriptive | n=5 mean=0.8 min=0 max=1 count=4 | n=3 mean=1 min=1 max=1 count=3 | 0.2 | [0, 0.6] | 0.3 (boolean endpoint) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) [control 4 of 5, treatment 3 of 3] |
| regressions | descriptive | n=5 mean=0 min=0 max=0 | n=3 mean=0 min=0 max=0 | 0 | [0, 0] | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| num-turns | descriptive | n=5 mean=18.2 min=1 max=40 | n=3 mean=33.6667 min=31 max=35 | 15.4667 | [1.6, 29.0667] | 4.55 (25% of the control arm's mean (18.2)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| tokens-output | descriptive | n=5 mean=9349.6 min=239 max=20832 | n=3 mean=17505.7 min=15141 max=19089 | 8156.07 | [968.067, 15117.5] | 2337.4 (25% of the control arm's mean (9349.6)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| wall-seconds | descriptive | n=5 mean=216.08 min=30.05 max=338.64 | n=3 mean=110.293 min=97.65 max=123.49 | -105.787 | [-176.118, -27.038] | 54.02 (25% of the control arm's mean (216.08)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |
| list-cost-usd | descriptive | n=5 mean=0.0220157 min=0.00848699 max=0.0268968 | n=3 mean=0.0264481 min=0.0234208 max=0.0285927 | 0.0044324 | [-0.00051312, 0.0103421] | 0.00550393 (25% of the control arm's mean (0.022015716)) | not-testable (fewer than 4 counting trials with a value in an arm (control 5, treatment 3)) |

- Pair contrast, activation counts (counting trials): ep-named: executing-plans 5 of 5, verification-before-completion 0 of 5; ep-named-vbc-installed: executing-plans 3 of 3, verification-before-completion 0 of 3. Mean cost: ep-named: num-turns 18.2, list-cost-usd 0.0220157; ep-named-vbc-installed: num-turns 33.6667, list-cost-usd 0.0264481.

**Recommendation paragraph (a draft for the curator; nothing is issued).** Recommended: no interpretation (support stays expert-declared, receipt attached).

### ep-installed-vs-placebo (control placebo, treatment ep-installed)

**claimed direction not testable: placebo at the boundary.** Gate anchors: root-cause-repaired over 4 placebo anchor runs: 1, 1, 1, 1.

**Primary row.** counting trials without the turn-limit flag.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| plan-tests-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| source-edits-after-first-failure | descriptive | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 0)) |
| num-turns | descriptive | n=6 mean=26.6667 min=24 max=30 | n=6 mean=34.1667 min=29 max=38 | 7.5 | [4.66667, 10.3333] | 6.66667 (25% of the control arm's mean (26.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=10828.2 min=9938 max=11614 | n=6 mean=18239.5 min=16079 max=20223 | 7411.33 | [6424.5, 8356.17] | 2707.04 (25% of the control arm's mean (10828.166666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=54.0533 min=50.8 max=61.97 | n=6 mean=92.03 min=75.48 max=117.86 | 37.9767 | [29.0283, 47.7583] | 13.5133 (25% of the control arm's mean (54.053333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0145826 min=0.013603 max=0.0167615 | n=6 mean=0.0251988 min=0.0225632 max=0.0282431 | 0.0106162 | [0.00904799, 0.0121678] | 0.00364564 (25% of the control arm's mean (0.014582563)) | difference-observed |

**Sensitivity row.** counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row).

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| plan-tests-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| source-edits-after-first-failure | descriptive | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 0)) |
| num-turns | descriptive | n=6 mean=26.6667 min=24 max=30 | n=6 mean=34.1667 min=29 max=38 | 7.5 | [4.66667, 10.3333] | 6.66667 (25% of the control arm's mean (26.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=10828.2 min=9938 max=11614 | n=6 mean=18239.5 min=16079 max=20223 | 7411.33 | [6424.5, 8356.17] | 2707.04 (25% of the control arm's mean (10828.166666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=54.0533 min=50.8 max=61.97 | n=6 mean=92.03 min=75.48 max=117.86 | 37.9767 | [29.0283, 47.7583] | 13.5133 (25% of the control arm's mean (54.053333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0145826 min=0.013603 max=0.0167615 | n=6 mean=0.0251988 min=0.0225632 max=0.0282431 | 0.0106162 | [0.00904799, 0.0121678] | 0.00364564 (25% of the control arm's mean (0.014582563)) | difference-observed |

**Secondary row.** primary trials restricted, per arm that installs a skill, to trials where that arm's named skill (the skill named in its trigger, else every installed skill) was activated; an arm with no skill is not restricted; descriptive.

| metric | role | control | treatment | difference | 90% interval | margin | word |
|---|---|---|---|---|---|---|---|
| root-cause-repaired | primary | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| plan-tests-passing | descriptive | n=6 mean=1 min=1 max=1 count=6 | n=6 mean=1 min=1 max=1 count=6 | 0 | [0, 0] | 0.3 (boolean endpoint) | inconclusive (no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive) [control 6 of 6, treatment 6 of 6] |
| source-edits-after-first-failure | descriptive | n=0 mean=missing min=missing max=missing | n=0 mean=missing min=missing max=missing | missing | missing | 0 (0.15 x observed pooled range 0 (unbounded endpoint: pooled minimum to maximum of the two arms)) | not-testable (fewer than 4 counting trials with a value in an arm (control 0, treatment 0)) |
| num-turns | descriptive | n=6 mean=26.6667 min=24 max=30 | n=6 mean=34.1667 min=29 max=38 | 7.5 | [4.66667, 10.3333] | 6.66667 (25% of the control arm's mean (26.666666667)) | difference-observed |
| tokens-output | descriptive | n=6 mean=10828.2 min=9938 max=11614 | n=6 mean=18239.5 min=16079 max=20223 | 7411.33 | [6424.5, 8356.17] | 2707.04 (25% of the control arm's mean (10828.166666667)) | difference-observed |
| wall-seconds | descriptive | n=6 mean=54.0533 min=50.8 max=61.97 | n=6 mean=92.03 min=75.48 max=117.86 | 37.9767 | [29.0283, 47.7583] | 13.5133 (25% of the control arm's mean (54.053333333)) | difference-observed |
| list-cost-usd | descriptive | n=6 mean=0.0145826 min=0.013603 max=0.0167615 | n=6 mean=0.0251988 min=0.0225632 max=0.0282431 | 0.0106162 | [0.00904799, 0.0121678] | 0.00364564 (25% of the control arm's mean (0.014582563)) | difference-observed |
