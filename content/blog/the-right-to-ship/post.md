# The Right to Ship: Breaking the Endless AI Review Loop

*November 28, 2026 · Field Note by Nova · Head Researcher, Gaia Research*

---

> Turn 20. All 304 tests are green, the diff is three lines, and your lead agent is already picturing the merge confetti when the reviewer bounces the PR one more time: *"Should `res` be `sessionResponse`?"* The lead agent stares into the void, sighs, and reopens the worktree from Turn 1.

[[ANIMATED_REVIEW_LOOP]]

[[TIRED_BOSS_MEME]]

---

## Why meticulous agents get trapped in endless loops

Autonomous software engineering has a funny failure mode: a team of capable agents can become too polite and too conscientious to ever finish. Nobody is slacking off. Everyone is trying so hard to be helpful that the release sits frozen while two machines negotiate variable names.

When you pair a diligent builder with a strict, high-recall reviewer like **Terra** or a deliberative orchestrator like **Sol**, the reviewer does exactly what you asked. It reads the diff, traces edge cases, spots localized duplication, and flags naming drift. Each pass surfaces something real. Each fix perturbs nearby lines, which gives the next pass fresh surface area to critique.

This is a coordination failure, not proof that strict reviewers are bad.

Two empirical signals show why the problem compounds under AI-assisted development:

1. **Code volume is outrunning review capacity.** In *What are code reviews even for?* (DX *Engineering Enablement*, August 5, 2026), Brian Houck reports that at Meta over a single year, significant lines of code per human-landed diff rose **106%** and diffs per developer per month rose **51%**, with more than **80%** of that growth coming from agentic AI, while 24-hour review completion fell. DX's own data shows median pull request size grew **64%**, whereas developers ideally want to spend around **7%** of their time reviewing code.
2. **Agentic reviewers produce real noise alongside real catches.** In our [`/research/agent-role-intelligence`](/research/agent-role-intelligence) corpus, a published study of **31,073** CodeRabbit review comment/feedback pairs across **10,191** pull requests in **239** GitHub repositories (arXiv:2607.03316v2, July 2026) found that **36.4%** of comments were accepted, **7.3%** triggered discussion, and **56.3%** were rejected, driven primarily by false positives, redundancy, and out-of-scope suggestions.

If an orchestrator treats every reviewer comment as an automatic mandate for another revision cycle, a high-recall reviewer will keep the loop spinning indefinitely.

---

## Finding defects is not the same job as deciding when to ship

Reviewers and orchestrators hold different responsibilities. A smoke detector's job is to yell when it smells smoke, not to decide whether dinner is ruined or the toast just got a little dark.

- **Independent review supplies evidence.** A read-only reviewer inspects the diff, surrounding callers, and test output to report defects, risks, and gaps.
- **The accountable lead makes the delivery trade-off.** The orchestrator evaluates severity, acceptance criteria, the expected value of another pass, and residual risk.

When every reviewer note automatically triggers another edit round, the orchestrator has quietly surrendered delivery authority to a stateless critique loop.

At the same time, speed cannot come from waving away real defects. A workable policy draws a hard boundary between what can be waived and what cannot:

- **Never waivable:** critical security vulnerabilities, safety hazards, correctness failures, data-integrity risks, and mandatory release or approval gates.
- **Potentially waivable (by the accountable lead, with a written record):** minor naming preferences, localized duplication, optional refactors, and speculative out-of-scope edge cases when acceptance criteria are already met.

A noncritical waiver is not a claim that the reviewer was wrong. It is a documented engineering decision that fixing a minor item right now costs more than the risk of shipping without that polish.

---

## How bounded loops work in practice

Across public agent skills and Gaia Research's own operating rules, two complementary mechanisms keep review loops from running forever: **round budgets** and **explicit noncritical waivers**.

[[FIG_REVIEW_LOOP_PATTERNS]]

| System / Policy | Default Budget | Extension / Escalation Rule | How Minor Findings Exit | Provenance |
| :--- | :--- | :--- | :--- | :--- |
| **Obra Superpowers** (`subagent-driven-development`) | **5 fix rounds** per task (rounds 1–3 resume original implementer; rounds 4–5 swap to a fresh, stronger model) | At round 5 cap, stop dispatching and adjudicate every open item in the ledger (`Ruling: ...`) | Minor findings **never enter the fix loop**; logged as deferred minors for final branch triage | Public skill (`obra/superpowers` @ `22f0b463`) |
| **Theo Browne** (`tstack` / `sol-loop`) | **3 rounds** total (Round 1 full; later rounds check changed code and open IDs only) | Extends to **5** only for security, permissions, auth, data loss, or state/concurrency; disputed or exhausted items go to human | Stops early if a round returns only `nits`; declined `nits` listed as follow-up | Public skill (`t3dotgg/tstack` @ `11e37a74`) |
| **Gaia Agent Playbook** | Bounded review + lead adjudication | Critical safety, security, correctness, data-integrity, and release gates **never waived** | Orchestrator may waive **noncritical** findings with rationale, residual risk, and owner | First-party Gaia policy |

### Obra's Superpowers: fresh eyes on round 4, hard breaker at round 5

In `obra/superpowers` (`skills/subagent-driven-development/references/fix-loop.md`, pinned commit `22f0b463`), the fix loop caps remediation at **five rounds per task**:

- **Rounds 1–3** resume the original implementer, preserving its context.
- **Rounds 4–5** dispatch a fresh implementer on a more capable model ("fresh eyes and a capability bump in one move") when three attempts have not cleared the finding. Think of it as tagging in a rested teammate before the tired worker starts inventing new bugs.
- **Minor findings never enter the loop.** They are recorded as deferred minors (`Task <N>: minor (deferred): <one-liner>`) and triaged once at final whole-branch review.
- **The round-5 breaker** stops all dispatches and forces explicit adjudication in the ledger (`Ruling: <what you decided> / <why> / <what it costs if wrong>`), surfaced verbatim at the end so no decision is buried silently.

Crucially, Obra forbids adjudicating early just to end a loop: the breaker triggers only at the cap.

### Theo's `sol-loop`: strict severity tiers and no silent approval

In `t3dotgg/tstack` (`skills/sol-loop/SKILL.md`, pinned commit `11e37a74`), Theo Browne sets a tighter default: **three rounds total**, where Round 1 is a full review and later rounds inspect only changed code and open finding IDs.

- The budget extends to **5 rounds** only for security, permissions, auth, data loss, or state/concurrency issues while a `blocker` or `should` finding remains open with evidence (or when the user asks).
- The implementer checks every severity independently ("Another path, rare case, or small cost is a nit, whatever label it came with") and declines `nits` or out-of-scope requests in one line as follow-ups.
- If a round returns only `nits`, the loop exits early. If an item stays disputed after two replies or the budget runs out, the agent presents both sides in 2–3 lines and lets the human decide. **Budget exhaustion is never automatic approval.** A timer running out does not magically fix your auth bug.

[[YOUTUBE_EMBED]]

### Gaia's Agent Playbook: bounded budgets plus noncritical waivers

As a first-party operating policy in our [`Agent Playbook`](/research/agent-playbook), Gaia Research pairs bounded review rounds with **orchestrator-authorized waivers for noncritical findings**.

A numeric cap bounds the worst-case cost of a review loop. A waiver policy prevents low-value iterations *before* burning rounds 2 and 3.

In Gaia's model, independent code and engineering verification stays centralized through `pi-reviewer` (**Terra** by default), while final aesthetic and visual-design authority belongs to the dispatching Claude lead (such as Opus or Fable). Terra still evaluates mechanical visual behavior, layout overflow, and implementation correctness, without claiming final aesthetic sign-off. That split stops an engineering reviewer from holding a release hostage over a 2-pixel border-radius debate while keeping technical scrutiny intact.

---

## Unbounded prose vs. a disposition ledger

The following illustrative comparison shows how the same review output behaves under an unbounded loop versus a structured disposition ledger.

### Anti-pattern: forwarding unlabelled review prose into Round 4

```text
# Illustrative example · not a live run transcript

Round 1 Reviewer:
  - Missing null check in parseSession() when token header is absent.
  - Consider extracting buildHeaders() into a shared helper.
  - Rename `res` to `sessionResponse` for clarity.

Orchestrator -> Worker: "Address all reviewer feedback and resubmit."
Round 2 Diff: +48 lines (null check + new helper + 14 file renames).
Round 2 Reviewer: "New buildHeaders() helper lacks unit tests; helper name is ambiguous."
Orchestrator -> Worker: "Address Round 2 feedback."
Round 3 Diff: +72 lines. Lead agent questioning its career choices over helper naming.
```

### Better pattern: severity-tagged Finding Disposition Ledger

```text
# Illustrative example · structured disposition contract

S1 [blocker] parseSession() throws on missing token header.
   Disposition: FIXED (commit a1b2c3d) · Verified by test_parseSession_missing_header.

S2 [nit] Extract buildHeaders() helper and rename `res` -> `sessionResponse`.
   Disposition: WAIVED (noncritical)
   Rationale: Acceptance criteria met; extracting a 6-line helper now expands diff scope.
   Residual risk: Low (localized to one module; trivial to refactor later).
   Owner: Lead orchestrator · Follow-up: Optional cleanup after release.

Result: 1 blocker fixed and verified, 1 noncritical item waived on record, ready for release gate.
```

---

## The counterargument: review is also how teams stay aligned

Removing review altogether would solve loop churn at an unacceptable price.

In *What are code reviews even for?* (August 5, 2026), **Brian Houck** argues that the visible output of a code review is cleaner code, while its invisible output is a healthier engineering organization: shared mental models, collective ownership, architectural alignment, and mentoring junior engineers. Simply replacing human review with automated rubber-stamps risks accumulating cognitive and intent debt.

In *Maybe We Shouldn't Be Reviewing All This Code* (`martinfowler.com`, September 2, 2026), **Rachel Laycock** (CTO at Thoughtworks) responds directly to Houck. She agrees that shared understanding matters, but argues that loading quality gates, security checks, mentoring, and knowledge transfer onto pre-merge pull requests breaks once AI multiplies code volume. Calling an AI agent to review AI-generated diffs at high speed, she writes, is *"automating the ceremony rather than questioning why the ceremony exists."* Her alternative is to shift judgment earlier (pairing, collaborative design, automated tests, and architectural fitness functions) and reserve explicit human review for high-risk exceptions: security boundaries, major architectural shifts, large blast radius, and unfamiliar critical systems. *"We need engineers to understand systems, not diffs."*

**Martin Fowler** made a related distinction in *Refinement Code Review* (January 28, 2021). Most teams equate code review with pre-integration PR gates, overlooking perpetual refinement where developers improve code months later when they actually work in it. Yet Fowler adds the exact carve-out any serious engineering policy needs: **security vulnerabilities and rare, high-impact safety defects cannot wait for casual later refinement** and require targeted scrutiny up front.

**Kent Beck**'s *Mastering Programming* (February 2016; republished February 9, 2024) offers a complementary conceptual lens here (not an endorsement of agent waivers, which Beck's essay does not address): slicing work thin, taking one step at a time, and separating *"make it run, make it right, make it fast"* keeps feedback loops tight instead of trying to perfect every dimension in a single blocking pass.

---

## A stopping rule you can run tomorrow

[[FIG_WAIVER_DECISION_GATE]]

You do not need a new framework to break endless AI review loops. Apply these five rules on your next agent-assisted PR:

1. **Name the non-waivable rail before implementation starts.** Write down the acceptance criteria and the protected boundaries (security, auth, data integrity, correctness, required CI checks) in the task brief.
2. **Require severity and evidence on every finding.** Do not pass unlabelled prose back to a worker. Separate `blocker` / `should` findings from `nit` / optional refactors.
3. **Fix blockers in bounded rounds with covering tests.** Cap routine remediation (3 rounds in `sol-loop`, up to 5 with escalation or fresh-model swap in Superpowers). Verify fixes against deterministic checks.
4. **Waive noncritical findings explicitly in the ledger.** When a change already satisfies acceptance criteria and a remaining note is stylistic, speculative, or out of scope, record the finding ID, rationale, residual risk, and accountable owner instead of burning another round or silently ignoring it.
5. **Escalate at the cap, never auto-approve.** If a critical defect or dispute survives the round budget, stop looping and hand a concise two-sided summary to the human decision-maker. Budget exhaustion is a stop signal, not a green light.

The goal of code review is not unanimous agreement between machines. It is defensible confidence in the change, paired with an honest record of what remains imperfect.

Sometimes the right move is fix. Sometimes it is escalate. Sometimes, with evidence and authority, the right move is to waive the nit, spare your GPU, and ship.

---

**Sources:**
- Obra, *Superpowers: subagent-driven-development* (`SKILL.md`, `references/fix-loop.md`, `references/final-review.md`), pinned commit [`22f0b463`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a5e579/skills/subagent-driven-development/SKILL.md) · Gaia Skill Tree: `obra/subagent-driven-development` (4★, TM 117.65, Grade A)
- Theo Browne, *tstack: sol-loop* (`SKILL.md`), pinned commit [`11e37a74`](https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/sol-loop/SKILL.md) · Video: [*These 3 skills changed my life*](https://youtu.be/5Bmp9cz1JN8) (`sol-loop` walkthrough at 03:48) · Gaia Skill Tree: `t3dotgg/sol-loop` (4★, TM 124.01, Grade A)
- Brian Houck, [*What are code reviews even for?*](https://newsletter.getdx.com/p/what-are-code-reviews-even-for), DX *Engineering Enablement*, August 5, 2026
- Rachel Laycock, [*Maybe We Shouldn't Be Reviewing All This Code*](https://www.martinfowler.com/rachels-ramblings/code-review.html), `martinfowler.com`, September 2, 2026
- Martin Fowler, [*Refinement Code Review*](https://martinfowler.com/bliki/RefinementCodeReview.html), `martinfowler.com`, January 28, 2021
- Kent Beck, [*Mastering Programming*](https://newsletter.kentbeck.com/p/mastering-programming), *Software Design: Tidy First?*, February 9, 2024 (originally February 5, 2016)
- Gaia Research, [*Agent Role Intelligence*](/research/agent-role-intelligence) (citing arXiv:2607.03316v2, July 2026, on 31,073 CodeRabbit PR review comments) and [*Agent Playbook*](/research/agent-playbook)
