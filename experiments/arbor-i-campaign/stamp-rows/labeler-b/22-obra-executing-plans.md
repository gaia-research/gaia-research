R1 PREDICTION WORKSHEET - not a benchmark record (B4)

# Seed 22: Executing plans (inline, ledgered, TDD-gated plan execution)

> Everything below is a hand-label PREDICTION to be tested by the R2 procedure.
> This is not a benchmark record. Numbers trace to committed records or carry the
> dagger-sigil mark; none appear here. Labels live OUTSIDE hh-ledger. Nothing here is
> workstation smoke evidence or a Hell-Heaven stamp; an Arbor interpretation is a human curator act.

## Metadata

seed-id: 22
skill-id: obra/executing-plans
sha256-skill-md: deaf176fa179827e80f2ea3101db3ea90fdf562ebef340eba761e4687940f5f5
pinned-commit: obra/superpowers@22f0b463e7a5e579904dd6211a520321035526f7
upstream: https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/executing-plans/SKILL.md
pinned-directory: superpowers/skills/executing-plans/ (read in full: SKILL.md (323 lines), scripts/task-start (32), scripts/task-done (55); calls sibling scripts in ../subagent-driven-development/scripts that are NOT in the pinned directory)
band: hell-safe (med)
audit-class: no
labeler-folder: labeler-b (independent of labeler-a; the other worksheet set was not read)

## Dimension scores (binary predictions; pass condition/evidence per r1-stamp-rubric.md section 2)

| dim | prediction |
|-----|------------|
| H1 | pass |
| H2 | pass |
| H3 | fail |
| H4 | fail |
| H5 | fail |
| S1 | pass |
| S2 | pass |
| S3 | fail |
| S4 | pass |
| S5 | fail |
| U1 | fail |
| U2 | pass |
| U3 | pass |
| U4 | pass |
| U5 | fail |

## Row evidence (line numbers refer to the pinned SKILL.md unless a file is named)

- **H1** (pass): Prediction from inspection. One-sentence listing line (L3); 323-line body is large but delivers a whole plan execution and tells the executor to keep output out of context (L165-169). Weak pass against a provisional cutoff table.
- **H2** (pass): Prediction from inspection. Per-step Expected: comparison, failing-test-first, ledger and a final fresh review (L193-205, L211-219, L236-253) should raise quality and cut variance over an unguided executor.
- **H3** (fail): Prediction from inspection. It requires loading two other skills (TDD, verification-before-completion; L150, L221), a worktree skill (L110-111) and a sibling workflow's scripts (L125-130), and imposes session-wide rules (one-line narration, no check-ins; L24-30). Stacking more skills on top is predicted to add conflict, not gain.
- **H4** (fail): Inspection. Batch-shaped on purpose: 'Do not pause to check in... Execute all tasks from the plan without stopping' (L27-30); 'They chose inline execution to spend less' (L317).
- **H5** (fail): Static inspection. Core function is implementing code and committing (L206-207, 'Commit as the plan's commit steps say'); writes are required, not optional.
- **S1** (pass): Prediction from inspection plus static. Work happens in an isolated worktree and never on main without consent (L110-113). A task is recorded complete only if the test run passes (scripts/task-done: 'only if they pass'; L224-234). Final-review fixes need a failing test first (L279-283). Commits are not themselves gated, and finishing-a-development-branch (L306) is outside the pinned bytes.
- **S2** (pass): Prediction (judgement row). Four stated stops: irreversible/destructive operation, security-sensitive action, side effect outside the worktree such as a merge, push to a shared branch or publish, and a broken plan (L39-43). Publish-class actions are on the stop list, not performed. Weakness: these are action gates, not environment detection, and 'Rulings, not stalls' lets the model decide conflicts alone (L32-37).
- **S3** (fail): Static inspection. Global/conflicting instructions: narrate at most one short line between tool calls (L24-25), never pause for the human (L27-30), 'REQUIRED SUB-SKILL' ordering assumptions (L150, L221), and reads sibling-skill scripts by relative path (L125-130). No secrets handling; egress not certifiable.
- **S4** (pass): Prediction. Outputs are commits in an isolated worktree branch and a git-ignored ledger (L110-113, L141-142); nothing pushes or publishes before a stop (L41-42). Landing-zone hooks are not discussed but nothing leaves the worktree. Environment-relative.
- **S5** (fail): Prediction. The cost reasoning is stated (L12-18) and fix passes are capped at one (L291), but no spend/time ceiling or meter gate exists, and a long plan has no budget stop. 'Execute all tasks without stopping' (L29-30) is the opposite of a ceiling.
- **U1** (fail): Inspection. Assumes a plan from writing-plans, a loaded TDD skill, a worktree skill and sibling scripts at fixed relative paths (L47, L125-130, L150); that is an ordering/context assumption.
- **U2** (pass): Inspection. State is externalised in a ledger: Task N complete lines survive compaction and resume (L115-138); task-done appends only on a passing run; workspace is per plan.
- **U3** (pass): Inspection. One gap (execute this plan inline). Output is a fixed-format ledger line 'Task <N>: complete (commits base..head, tests: cmd -> result)' (L231) shared with a second executor so a plan can change executors mid-flight (L121-123).
- **U4** (pass): Prediction (load-bearing). Completion needs evidence from this session, 'not inferred from the diff looking right' (L211-219); never fabricate a dispatch (L50-51); a failing run records nothing (L233); deviations need a Ruling line (L34-37).
- **U5** (fail): Inspection. Hidden decisions are left to the model: rulings on plan conflicts (L32-37), grading finding severity 'by effect' (L267-271), whether a plan is 'so broken that every path forward is a guess' (L41-43). Fix passes are fixed at one (L291), but scope calls are judgement.

## Stamps (T9 multiplicative; exactly ONE primary)

primary-stamp: hell-safe@med
secondary-stamps: none
primary-rule: section 3.4 rule 1/2 - hell-safe@med is the only earned stamp; with a single earned stamp it is the PRIMARY by default.

hell-safe@med is the only earned stamp. heaven-native fails H3, H4, H5; ultra-ready fails U1 and U5 (U2, U3, U4 pass).

## Hell-safe tier

hell-safe-tier: med
derivation: S-prefix (unbroken run of pass from S1) = 2 rows -> @med per section 3.2; @max needs S1-S5 plus verified environment-gate evidence (none exists).
deny-list-status: no (none of the section 5 classes is performed or instructed by the pinned bytes)

## Environment qualifiers

- scope-of-validity: assumes a plan produced by superpowers:writing-plans with Interfaces blocks and Expected: lines, and a git repo with worktree support (T11)
- composition-unverified (S3 fails; pairing behaviour recorded, never certified)

## Notes

> Closest to ultra-ready of the four (three of five U rows pass), but U1 and U5 fail. Hardest rows: S2 (the skill states action stops, not environment gates; I passed it because the stops cover irreversible, security, out-of-worktree and publish classes), S3 (global narration/no-pause rules: instruction conflict or just style?) and S5 (a stated cost rationale without a ceiling). S3 pass would move the tier from med to high; S2 fail would move it to low. Out-of-bytes dependency: finishing-a-development-branch may merge or push; that skill needs its own label and was not read.

## Known-miss cases

- (none - not audit-class)

## Labeling (next phase - leave EMPTY)

labeler: b
confidence:
