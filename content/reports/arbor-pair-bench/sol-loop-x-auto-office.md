> **Status (2026-11-29): superseded in part by [round 2](sol-loop-x-auto-office-v2.md).** This round-1 report is preserved unchanged below. Round 2 audits its statements (section 9 of the round-2 report): the functional observations stand; the "leaning" statements and section 6's architecture recommendation rest on comparisons that cannot rank arms (the no-skill baselines saturated) and are retired; Office arms B, C and D are excluded from comparison (environment contamination; mixed reviewer routing).

# Sol Loop × Auto Office — a controlled skill-pair benchmark (smoke evidence)

<!-- Status: WORKSTATION SMOKE EVIDENCE, small N, one fixture family. Not a headline claim (ratification B3, B4, B5). -->

**Verdict: INCONCLUSIVE** on whether the pair adds value, with a stated lean: *redundant* for review value on this fixture, and *conflicting* when
Sol is made the lane reviewer inside Auto Office. **Recommended architecture: keep the workflows separate by default; test one bounded hybrid
once a fixture with headroom exists** (section 6). Nothing here is a governed interpretation. A human curator decides what, if anything, Arbor records.

Every number below traces to [`scripts/arbor-pair-bench/data/runs.jsonl`](../../../scripts/arbor-pair-bench/data/runs.jsonl) or to a file under
`scripts/arbor-pair-bench/evidence/`. The method was written before any trial: [`PROTOCOL.md`](../../../scripts/arbor-pair-bench/protocol/PROTOCOL.md)
(three dated amendments, each made before the data it affects was scored).

## 1. What was tested

| | |
|---|---|
| Sol Loop | `t3dotgg/tstack@11e37a7`, `skills/sol-loop/SKILL.md` (equals the commit the Gaia registry pins). Installed byte-identical, never edited. MIT. |
| Auto Office | `Hikari9/auto-office@68f4278`, v3.31.23. **The registry pins `da6aa9a`, 1,065 commits older.** License field says Proprietary, so this report cites by commit and copies none of its source. |
| Models | Orchestrator and executors: Claude Sonnet 5.5 high (Office also routed Claude Haiku 5.5). Reviewer: Codex `gpt-6.2-sol@high` (verified by the CLI banner: provider openai, ChatGPT login, no API key). Office's default reviewer was `gpt-6-luna@high`. |
| Runtime | Herdr 0.9.5, Codex CLI 0.172.0, Claude Code 2.1.332. Panes ran in the user's own Herdr session, in a labelled workspace. |
| Fixture | Two small zero-dependency Node libraries, each a feature branch with seeded defects, a spec, and hidden acceptance tests (one per defect plus regression and decoy guards). F1: 6 defects. F2: 9 defects. Both validated: defective branch fixes 0 defects, reference fix fixes all, no regressions on either. |

Arms: **P** no skill (own placebo, B2) · **A** Sol Loop · **B** Auto Office native · **C** Auto Office with Sol as its reviewer · **D** Auto Office then Sol Loop · **E** not run (section 6).

## 2. Source-confirmed facts

- Sol Loop is a procedure for the orchestrating agent, not a program. Its reviewer must be GPT Sol; budget is 3 rounds (5 for security, permissions, data loss or state/concurrency); one reviewer; the orchestrator keeps the ledger and decides each finding. In Claude Code it names no route to Sol: "use a custom subagent only if it is set up to run Sol. If no route runs Sol, report the blocker. Do not substitute a model."
- Auto Office is a Python CLI plus a lifecycle skill. Its runtime owns state; independent review is mandatory at every gear, including XS; convergence review has a 3-round cap, with verdicts APPROVED, RECHECK or INTAKE_GAP. It has native Herdr integration.
- **Auto Office does not invoke or reference Sol Loop.** A search for `sol-loop`, `tstack` and `t3dotgg` in its source found only false matches (`ExitStack`).
- Auto Office's effective policy lists `codex/gpt-6.2-sol@high` as dispatchable for the code-reviewer role. Its default seeds are `claude/opus@low` and `codex/luna@high`.
- Both skills are canonical registry skills. Auto Office has Arbor declarations (pinned to the older bytes). Sol Loop has **no** Arbor record yet; per the Arbor doctrine that is absence, not evidence.

## 3. Measured results

Valid trials only (four void harness-fault trials are in `data/VOID.md`). "Fixed" = hidden defect tests passing. Wall-clock includes the scripted user's approval pauses.

| Trial | Fixed | Regressions | Reviewer calls | Wall (s) | Claude out-tokens | External in / out tokens | Diff vs fixture head |
|---|---|---|---|---|---|---|---|
| F1 · P r1 | 6/6 | 0 | 0 | 33 | 4,485 | n/a | +46 −14 |
| F2 · P r1 | 9/9 | 0 | 0 | 78 | 11,543 | n/a | +103 −31 |
| F2 · P r2 | 9/9 | 0 | 0 | 59 | 9,100 | n/a | +114 −30 |
| F2 · PH r1 (Haiku low) | 9/9 | 0 | 0 | 56 | 13,209 | n/a | +60 −23 |
| F2 · PH r2 (Haiku low) | 8/9 | 0 | 0 | 56 | 13,291 | n/a | +72 −34 |
| F2 · A r2 | 9/9 | 0 | 2 (Sol) | 427 | 15,728 | 433,671 / 11,634 | +46 −23 (+8 added tests, untracked) |
| F2 · B r3 | 9/9 | 0 | 3 (Luna) | 1,129 | 222,804 | 878,863 / 11,635 | +528 −37 |
| F2 · C r1 | 9/9 | 0 | 7 (Sol 4, Haiku 3) | 3,328 | 701,150 | 1,789,178 / 19,617 | +1,443 −57 |
| F2 · D r2 (on B's output) | 9/9 | 0 | 3 (Sol), after B's 3 | 473 | 16,054 | 726,870 / 10,866 | +544 −39 |

**Ceiling.** The no-skill placebo fixed every seeded defect in 4 of 5 runs across two fixtures and two model tiers (the fifth fixed 8/9). Under the pre-registered ceiling rule
(Amendment 1, 2) correctness cannot separate the arms. Defect counts are therefore reported but never used to rank arms.

**Sol Loop (A).** Sol's round 1 returned 13 findings; S1–S9 matched all 9 seeded defects, S10–S13 were unseeded. Round 2 re-raised three fixed mechanisms as new variants, carried three earlier items, and added two new findings, one of which (`Math.max` spread failing at about 150,000 transactions) came from the orchestrator's own fix for round-1 finding S5. The orchestrator stopped when round 2 returned only nits, declined six items with reasons, fixed nine defects plus one extra (fractional cents), said plainly that Sol never approved the final code, reported usage, and flagged a string-versus-numeric id-ordering ambiguity for a human. These are the skill's own stated behaviours.

**Auto Office native (B).** Three parallel executors in separate worktrees (Haiku, Sonnet, Haiku), three independent lane reviews by `gpt-6-luna@high`, all APPROVED in round 1, one low non-blocking finding that the orchestrator dismissed. Each executor changed only its declared scope files. Executors added unrequested checks and error codes, which the reviewers approved.

**Office with Sol as reviewer (C).** `preferred_seed` alone did **not** select Sol: Office's router assigned `claude-haiku-5-5@high` as reviewer for every lane until the orchestrator pinned Sol with `--review-as` on the scripted user's quoted words. After that: Sol returned RECHECK on all 4 of its reviews; Haiku returned APPROVED twice and RECHECK once. Lane L-T2 reached the 3-round cap and **escalated to the human with 5 blocking findings** (memo objects with exotic properties, `MAX_SAFE_INTEGER` overflow, nine-digit timestamp fractions, a posting getter returning different values on successive reads). The orchestrator judged most of them beyond the spec but did not dismiss them, offering the human continue, waive or stop instead; Office's rule is that blocking findings need a fix, a waiver or a human decision. The scripted user took no decision (O5). The composed state still fixed 9/9.

**Stacked (D).** Starting from B's approved output, Sol ran 3 rounds, never reached APPROVE, and found nothing in the seeded inventory. The orchestrator made two fixes and Sol then caught two regressions that those fixes introduced. Office's low finding (non-UTC cursor timestamps) and Sol's S5 (minute-precision timestamps) are the same finding class.

**Herdr probes.** Orchestrator death: Office's convergence record was byte-identical after the orchestrator pane was closed (persistence only; resumption by a fresh orchestrator was not tested). Isolation: three concurrent executors stayed inside their declared file scopes; two simultaneous Sol reviewers in separate worktrees each reported only their own directory and HEAD, in an identical 10-second window. All n=1.

## 4. Answers to the six preflight questions

1. **Does Auto Office already invoke Sol Loop or run an equivalent loop?** It does not invoke it (source-confirmed). It runs an equivalent mandatory single-reviewer convergence loop with a 3-round cap.
2. **Can Auto Office use Codex GPT Sol as a native reviewer?** Yes, but only by explicit pin. Dispatchable per policy (source-confirmed); selected only via `--review-as` (measured, arm C).
3. **Can original Sol Loop run inside Herdr without modification?** The skill text ran unmodified (measured, A and D). The Sol route needed a shim, because the skill defines none for Claude Code (declared adapter R1).
4. **Can the two coexist without duplicated review authority or competing convergence loops?** Not cleanly. As a stack (D) there are two independent authorities and neither can signal "done" to the other. Inside Office (C), the reviewer's severity binds the lane while Sol Loop's rule is to decline nits. n=1 each.
5. **Which auth paths use existing subscriptions?** Codex via ChatGPT login (verified), Claude via the `database` account. No API key or pay-as-you-go path was used. Office's own usage economics are off by default (`unknown`, not 0); tokens here are reconstructed from transcripts.
6. **Reproducible without the custom Gaia skills?** Yes, with disclosed residue (section 7).

## 5. Interpretation (not measured)

- On this fixture family the skills cannot be told apart on defects fixed because a no-skill author already saturates. That is a result about the instrument as much as about the skills.
- What did differ is process cost and diff growth. Measured against the two Sonnet placebo runs (about 139 changed lines on average), the Office arms changed about 4× as many lines (B, 565) and about 11× as many (C, 1,500), counting the tests the executors added; Sol Loop alone (A) changed fewer (69, plus 8 untracked tests). In C the loop also failed to converge. This is consistent with reviewers continuing to find items after the in-scope defects were gone.
- Sol Loop and Auto Office disagree about **who disposes a finding**. Sol Loop gives the orchestrating agent that job and biases it toward the smallest change. Auto Office gives severity-bound gates to the runtime and humans. Combining them without choosing one owner is where the friction appeared.

## 6. Architecture decision

Evidence supports **D. No integration by default** (weakly: n=1 per arm). It does not support A (Office-native Sol as the default lane reviewer) or B (always-on sequential composition): neither fixed anything the single loop had not, and both cost more. **C. Selective hybrid is the one integration worth a future test**; it is *not* tested here (arm E not run), because no arm showed Sol adding value to justify designing it. A test needs a fixture where the no-skill baseline leaves headroom.

Proposed bounds for that future test: Auto Office keeps lifecycle authority and its one lane review. Sol Loop runs only where its own text extends the budget (security, permissions, auth, data loss, state/concurrency), once, after Office's lane is APPROVED, on the composed diff.

| Question | Owner in the proposed hybrid |
|---|---|
| Finding disposition | Auto Office's orchestrator for lane findings; the Sol Loop orchestrator for Sol findings, under Sol Loop's minimality rule. One owner per finding, never both. |
| Retry budget | Office: 3 lane rounds. Sol Loop: 1 round in the hybrid. No nested loops; a Sol finding never reopens an Office lane. |
| Reviewer independence | Office runtime (distinct session); Sol is a second, separate reviewer class. |
| Final approval | A human. Neither skill's APPROVE is final approval. |
| Herdr | Runs and observes sessions; holds no authority to approve, merge or deploy. |

## 7. Declared adapters and limits

Declared in the protocol: R1 (Sol route shim, no review logic), O1 (no tracking issue, local repo), O2 (scripted user for intake and plan approval, same words each time), O3 (`office install --no-hooks`, scoped state), O4 (every `agy/*` route denied), O5 (no decision on escalation), O6 (Office-launched Codex runs under the real `~/.codex`, because Office's launch environment passes only `OFFICE_*` and `PATH`), O7 (Sol pinned by `--review-as`), C1/C2 (scoped Codex home and project-only Claude settings, with residual global instructions and the shared skill list still visible).

**This is workstation smoke evidence (B5).** Not clean sandboxed installs. N is 1 per skill arm. No confidence intervals can be stated. Finding-to-defect matching is the lead's judgement from raw reviewer text (kept in `evidence/`). The fixtures were written by the lead. Auto Office was tested at a different version from the one the registry pins. Four trials were void for harness faults (a missing flag, slash-command delivery twice, a directory permission) and are excluded.

## 8. Unknowns

Whether results hold at the registry's older Auto Office pin; whether C's non-convergence reproduces (orchestrator behaviour varied between trials on the same `office doctor` output); whether a fixture with headroom lets Sol or Office's reviewer add measurable value; whether a fresh orchestrator can resume an Office run after the root agent dies; what Sol's quota cost was in subscription terms (only token counts are observable); whether account changes occurred during the run (none were requested).
