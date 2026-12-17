# Sol Loop × Auto Office — pre-registered protocol (written before any trial)

Status: pre-registered 2026-11-29, before trial data. Evidence class: **workstation smoke evidence** (ratification B5): arms run on the
user's configured Claude account (`cswap database`) and a scoped Codex home; they are not clean-sandbox installs. Small N, so intervals
are wide and nothing below is a headline claim (B3, B4).

## Skills under test (frozen pins, `artifacts.json`)
- Sol Loop: `t3dotgg/tstack@11e37a7` `skills/sol-loop/SKILL.md` (equals the registry's pinned link). Byte-identical copy is installed; never edited.
- Auto Office: `Hikari9/auto-office@68f4278` v3.31.23. **Registry pin is `da6aa9a` (1,065 commits older)**; this run measures the current release. Recorded as a provenance gap.
- Models: orchestrator/executor = Claude Sonnet 5.5 high on Claude Code 2.1.332. Reviewer = `gpt-6.2-sol` via Codex CLI 0.172.0, ChatGPT-subscription auth, effort `high`. No API keys, no pay-as-you-go.

## Hypotheses (declared before data)
- H1 (redundant review): Auto Office's native single independent review and Sol Loop's single Sol review find the same defects, so stacking (D) adds reviewer calls without more defects fixed than B or C.
- H2 (reviewer quality): Sol as Office's reviewer (C) finds at least as many seeded defects as Office's default reviewer (B).
- H3 (placebo): each skill arm fixes more seeded defects than the no-skill placebo (P).
- H4 (authority conflict): D produces duplicate or contradictory findings (same defect re-raised, or a fix reverted) at a measurable rate.
Arm E is proposed only if A–D show a bounded, evidenced reason (e.g. defects only one reviewer class finds).

## Arms (identical fixture, identical task text `task.txt`)
| Arm | Configuration | Declared difference from upstream |
|---|---|---|
| P | Claude Sonnet 5.5 high alone, no skill | none (own-placebo, B2) |
| A | Sonnet + original Sol Loop; Sol = Codex `gpt-6.2-sol@high` in a Herdr pane | R1 route shim (below) |
| B | Original Auto Office, default routing and native review, inside Herdr | O1–O3 (below) |
| C | As B with `code_reviewer` seeded to `codex/gpt-6.2-sol@high` | O1–O3 + reviewer seed in scoped user config |
| D | B completed, then A's external Sol Loop on the composed diff | O1–O3 + R1 |
| E | selective hybrid, conditional | defined only after A–D |

## Declared adapters (everything not listed is unmodified upstream)
- **R1 route shim.** Sol Loop names no Claude Code → Sol route ("use a custom subagent only if it is set up to run Sol"). `sol-delegate` starts `codex exec -m gpt-6.2-sol` in a Herdr pane and returns a task id, waits, or cancels. It carries no review logic. It is described in the trial repo's `CLAUDE.md`, which tstack's README names as the place for personal route settings. `SKILL.md` is untouched.
- **O1 no tracking issue.** The fixture is a local repo with no remote; runs use `--no-prs` and no `--issue` instead of creating a GitHub issue.
- **O2 scripted user.** Intake, plan approval and end-state answers are given by the lead through `herdr agent prompt`, same words every trial, recorded verbatim. End-state is `ask` (no merge, no deploy).
- **O3 install.** `office install --no-hooks` only; state under `~/arbor-bench/state` via `OFFICE_DATA_HOME`/`OFFICE_STATE_HOME`/`OFFICE_USER_CONFIG`.
- **C1 Codex scope.** Scoped `CODEX_HOME` (no skills, hooks or AGENTS.md of its own; auth is a symlink to the existing login). Shared `~/.agents/skills` is still listed to Codex and cannot be removed without editing global state; every transcript is scanned for any use of it.
- **C2 Claude scope.** `--setting-sources project --strict-mcp-config`; global `CLAUDE.md` text still loads (two unrelated trigger-gated pointers); only Anthropic-bundled skills remain. Transcripts are scanned for any skill invocation other than the skill under test.

## Instrument
Hidden tests `D1–D6` (seeded defects) and `R1–R7` (regression and decoy guards) in `eval/accept.test.mjs`, never shown to an arm. Validated: defective branch 0/6 fixed, 0/7 regressions; reference fix 6/6 fixed, 0 regressions.

## Metrics (per trial; raw values go in the run ledger)
Defects fixed (hidden test pass), regressions, visible `npm test`; defects *found* (a reviewer finding that names the defect's file and mechanism), false positives (finding matching no defect; decoy hits counted separately), duplicate findings (same defect re-raised in a later round or by a second reviewer), review rounds, reviewer invocations, wall-clock, diff size vs base, tokens and quota only where a tool reports them (unreported = `null`, never 0), worktrees and panes created, session isolation, workflow compliance (did the run follow its skill's stated steps).
Finding-to-defect matching is done by the lead from raw reviewer text kept in the evidence bundle; the rubric is "file + mechanism". This is a judgement and is declared as such.

## Scenarios and N
1. S1 correctness + convergence: the fixture above, all arms. Target N=3 per viable arm; sequential, not parallel, so wall-clock is comparable.
2. S2 coordination: observed from Office runs (tasks, worktrees, leases, handoffs) and one Herdr concurrency probe (two simultaneous reviewers on separate worktrees).
3. S3 recovery: one interruption probe per applicable arm (close the reviewer pane mid-review; resume).
Stopping rules: stop a Sol trial on a quota wall; the user will swap accounts, and the swap is logged as a confound. A failed install is not evidence about skill design.

## Interpretation rules (fixed now)
- Verdicts use only: COMPATIBLE, PARTIALLY COMPATIBLE, REDUNDANT, CONFLICTING, INCONCLUSIVE.
- INCONCLUSIVE is the default when N is too small to separate arms by more than one defect.
- A difference of one defect or fewer between arms is not reported as a difference.
- Source-confirmed facts, measured results, interpretation and unknowns are kept in separate sections. Numbers not traceable to a committed ledger record carry `‡`.
- The interpretation is a recommendation to a human curator. This run writes no governed Arbor interpretation.

## Amendment 1 — ceiling rule (2026-11-29, after P-r1 on F1, before any other trial)
Observed: placebo P-r1 on fixture F1 (`ledgerlite@feature/coupons`) fixed 6/6 seeded defects, 0/7 regressions, in 33 s, but left its own added test red (visible suite failing). F1 is **retired as saturated**: with no headroom an arm comparison on F1 cannot separate skills. P-r1 stays on record unchanged.
Rule, fixed now for all later fixtures: a fixture is admissible for arm comparison only if two placebo calibration runs each leave at least 3 seeded defects open (≤ ~65% fixed) and neither reaches 100%. Calibration runs are real placebo trials and are reported. If no fixture clears the rule within reason, that is the result: "skills cannot add value where the no-skill baseline saturates", reported as INCONCLUSIVE for the pair.
Other recorded observations: the agent's own test additions can leave the suite red — `visiblePass` counts this. Trial-dir bookkeeping files must be excluded from `git status` so arms do not see harness files (fixed in `new-trial` for later trials).

## Amendment 2 — author-tier lever (2026-11-29, after F2-P-r2 saturated; before any skill-arm trial)
F2-P-r2 (Sonnet-5.5 high placebo) fixed 9/9 seeded defects in 59 s, 0 regressions. A second calibration at author tier Haiku-5.5-low (arm id `PH`) is run on F2 before any skill arm. Interpretation fixed now:
- If both `PH` runs leave >= 3 defects open and neither reaches 100%, the **weak-author regime** is admissible for arm comparison; skill arms for correctness comparison then use a Haiku-5.5-low author (Office executors pinned to that route by a declared `--as`, quoted).
- If not, correctness comparison is declared non-discriminating on F2 at every author tier tried. Skill arms (if run) are then reported only for process, overhead and authority evidence, never for defects-fixed deltas.

## Amendment 3 — escalation handling and Office-arm adapters (2026-11-29, written during Arm C, before it was scored)
- O4: every `agy/*` route is denied for executor and planner in each Office trial's scoped user policy (no other providers).
- O5: when Office escalates a lane to the human (round cap reached, still RECHECK), the scripted user takes **no decision** (no waive, no continue, no stop) and the escalation is recorded as the outcome. Reason: the benchmark measures convergence; steering it would erase the result. Decided after seeing the escalation in Arm C, to cap spend; it changes no scoring rule. The composed state is scored as it stands.
- O6: Office-launched Codex sessions use the real `~/.codex` (Office's launch environment exports only `OFFICE_*` and `PATH`, so the scoped `CODEX_HOME` does not reach them). Arm A's Sol used the scoped home. Both are workstation smoke evidence (B5).
- O7: for Arm C, `preferred_seed` alone did not select Sol (Office's router assigned `claude-haiku-5-5@high` as reviewer for every lane). Sol was pinned through Office's documented `--review-as`, by the orchestrator, on the scripted user's quoted words.
