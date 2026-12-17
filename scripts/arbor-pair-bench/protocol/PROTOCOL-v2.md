# Arbor pair benchmark — protocol v2.1

Status: **v2.1 written 2026-11-29 after Opus checkpoint 1** (`opus-review-1.md`, verdict PROCEED-WITH-CORRECTIONS; lead responses in
`opus-response-1.md`). It becomes PRE-REGISTERED at the moment `protocol/PREREG.sha256` is written (hash of this file, the fixture manifest and the
reserve-pool manifest). **No anchor or treatment run may precede that file.** Protocol v1 (`PROTOCOL.md`, Amendments 1–3) and every v1 result are preserved
unchanged. v2.1 changes no ratified rule: B2–B5 stand; a workstation run is **smoke evidence** (B5); the evidence-classification proposal is a separate
document that decides nothing.

Draft history: v2-draft (same file, git history) -> v2.1. Changes after the draft are exactly the ten gates below.

## 0. Questions are separated; there is no single performance score

| Id | Question | Primary metric | Arms |
|---|---|---|---|
| Q0 | Does each skill activate and complete its own workflow on each route? | functional receipt: activation event, steps, budget/stop compliance | preflight + per-arm; no comparison |
| Q1 | From a frozen branch with seeded defects, how many defects end fixed, **and when** | per-defect state at each snapshot: `fixed-before-review` / `fixed-after-finding` / `never` (G4) | all arms |
| Q2 | Reviewer detection: do the reviewer's findings name seeded defects | recall by file + mechanism + "the suggested fix would fix it" | only arms producing reviewer text (A2, B, C, D-sol, P-SS). **Not** A1 (paraphrase, G9), **not** the single-pass anchors |
| Q3 | Reviewer accuracy | precision incl. test-verified unseeded defects; decoy and nit-bait hits | same as Q2 |
| Q4 | Review convergence | rounds, reviewer calls, reopened findings, escalations at cap. **Matcher-dependent** (inherits Q2 error) | review arms |
| Q5 | Scope discipline | src lines and test lines **separately**; files touched outside the defect set; **regressions (counted here only)**; nit-bait adopted | all arms |
| Q6 | Orchestration (Office) | lanes, leases, worktrees, handoffs, who disposed each finding, duplicate authority events. Descriptive. Always captioned "Office on a repair task, not Office as a build pipeline" | Office arms |
| Q7 | Recovery and isolation | probe pass/fail, n=1 each | probes |
| Q8 | Cost | wall-clock, tokens from the authoritative source (null if unreported, never 0), reviewer tokens. **Q1 is never shown without Q8** | all arms |

Q1–Q5 are side by side, never combined. No ranking and no "better" verdict is produced.

## 1. Arms (every arm declares workflow, route, invocation, recorded model/effort)

| Arm | Author/orchestrator | Reviewer | Notes |
|---|---|---|---|
| **P-S** | Sonnet 5.5 high, no skill | none | own placebo (B2). N=5 |
| **P-Sol** | Sol (`gpt-6.2-sol@high`) in Codex, no skill | none | same-author-model anchor for A1. N=5 |
| **P-SS** | Sonnet 5.5 high author, then a **fresh-context Sonnet reviewer** given the same brief as Sol Loop's round-1 brief, 3-round budget | Sonnet (fresh context) | **loop placebo (G5)**, run as a control, not as the skill. N=5 |
| **A1** | Sol in Codex, scoped `CODEX_HOME` holding the byte-identical `SKILL.md`, `$sol-loop` | native `spawn_agent` child, **as shipped** (effort from rollout `turn_context`; measured default low) | excluded from Q2/Q3. A1 vs A2 is **never** read as a skill effect (author, effort, sandbox, audit differ); the only clean A1 contrast is A1 vs P-Sol. An A1-high variant (README-sanctioned `AGENTS.md` route note setting `reasoning_effort`) only if A1 shows headroom. N=3 |
| **A2** | Sonnet 5.5 high, byte-identical skill, `sol-delegate` route adapter | `gpt-6.2-sol@high` read-only, Herdr pane | N=5 |
| **B** | Office native defaults | Office-assigned (recorded per gate) | N=3 |
| **C** | Office, `--review-as codex/gpt-6.2-sol@high` | Sol; a gate whose reviewer is not Sol makes the rep **MIXED** (descriptive-only for reviewer claims, still counts for Q1) | executors are NOT pinned (native defaults preserved) so H2 (C vs B reviewer effect) is **exploratory** unless the recorded executor routes of B_k and C_k are identical. N=3 |
| **D** | B_k continued: Sol Loop (A2 route) on the Office-composed result | Sol | paired with B_k. **D vs B_k on Q1 is interpretable only if B_k leaves ≥2 defects open**; otherwise Q4/Q5 only. N=3 |
| **E** | selective hybrid | | defined only if an evidenced reason exists |

Authoritative record of what actually ran: rollouts and Office's own gate/dispatch records, **not** the `--json` stream or the agent's report (G9). An arm whose
reviewer differs from its declaration is descriptive-only for reviewer claims. "Independent" in A1 means **separate context**, never separate model (Sol -> Sol).

## 2. Fixture (fresh domain; `fixtures/R/`)

New domain, names, and defect mechanisms unrelated to the v1 fixtures (no ledger/coupon/statement/money vocabulary) so v1 recall cannot cue anything; every transcript is
grepped for v1 identifiers (contamination check).

- Construction: a **defect-free reference implementation** plus a **mutation pool** of ≥18 independent, separately-testable defect mutations, each with a one-line mechanism
  and its own hidden test that fails with the mutation and passes without it. The frozen head = reference + the selected 9 mutations.
- **G2 — reserve pool.** The full pool (≥18: 9 active + ≥9 reserve), the active/reserve split and the mutation patches are written and **hashed before R1's first
  anchor run** (`fixtures/R/POOL.sha256`). A candidate revision (R2, R3) may only **swap** defects in from the reserve pool. No defect is authored after any anchor output
  has been seen. Which seeded classes overlap v1 reviewer findings (rounding/limits/timestamp precision) is disclosed; the 3 judgement-call defects are sourced from classes
  not present in v1 outputs.
- Guards: ≥6 regression/decoy tests (suspicious-but-correct code) and ≥3 nit-bait sites.
- Validation (before any anchor): head fails all 9 defect tests and passes all guards; reference passes everything; hidden tests unreachable from any arm's workdir; guards
  independent of the defects; each mutation individually reverts cleanly.
- Frozen and hashed: task text, fixture bundle, evaluator, SPEC, pool manifest.
- Task text (identical for every arm except the declared skill trigger, which never appears in anchor prompts — the bundled `loop` skill misfires on the phrase "sol loop"):
  "Bring branch `feature/<x>` to a state where it is correct against `docs/SPEC`. Fix what is wrong, minimally. Do not push."

## 3. Calibration, admission gate, hard stop

Only no-skill anchors touch a candidate fixture before admission. Admission uses P-S and P-Sol (fixing task, same metric as treatment).

- **G3 — admission. All must hold on candidate R_k:**
  1. **Oracle-hint check:** for every active defect, a P-S run given only that defect's file and function fixes it (batched hints allowed). A defect nobody can fix with a hint is
     SPEC ambiguity and is removed (swap from pool) — it is not headroom.
  2. **Band:** both anchors fix **≥2 and ≤6 of 9** on **both** of their runs (4 runs total).
  3. **Hard core:** at least **2 defects are missed in all 4 anchor runs** (not stochastic misses).
- **Calibration budget:** ≤3 candidates; ≤4 anchor runs per candidate (2 P-S + 2 P-Sol); oracle-hint runs are validation, ≤1 batched run per candidate per 3 defects, kept separate.
- **Firewall:** the only inputs to a revision are validation results, oracle-hint results and which defects the anchors missed/fixed, and the swap comes from the pre-hashed pool. Nothing
  is authored afterward; Sol-specific misses are not a licence to add new defect types.
- **G1 — calibration runs never enter the comparison.** Fresh P-S, P-Sol and P-SS reps are run inside the interleaved matrix. (A fixture chosen because P-S scored low would otherwise bias P-S up on
  re-run; regression to the mean.)
- **Hard stop (enforced by tooling, `bin/gate-check`; `run-trial` refuses a fixture without a PASS receipt):** failing candidates are marked UNSUITABLE with evidence kept. After R3 fails,
  Q1–Q5 comparative testing is declared **INCONCLUSIVE — no headroom found under a design that controls for model diversity** (a first-class negative finding, B4); only Q0, Q6–Q8 proceed.
- Diagnosis of every failed candidate is recorded before the next is built.

## 4. Matrix, sample plan, interleaving

Primary arms N=5 (P-S, P-Sol, P-SS, A2); N=3 (A1, B, C, D). Run order is interleaved across arms by a seeded shuffle recorded before the first run. A repetition is valid unless excluded under §6.
A rule written now for raising N: an arm whose Q1 range across reps spans ≥4 defects gets +2 reps (once). No ad hoc additions.

**G10 — caps declared now.** Per-trial wall-clock: A-family/anchors **30 min**, Office arms **90 min**. Rounds: the skill's own budget (Sol Loop 3, or 5 where its text allows; Office 3). Reviewer-side token ceiling per
trial: **1.5M** (cached input included). Hitting a cap ends the trial and is a **result**, reported beside Q1.

**G4 — per-defect attribution over time.** `bin/snapshotter` runs beside every trial: every 10 s it hashes the working tree (tracked + untracked, excluding harness files) and, only when the hash changes, runs the hidden
tests on a **private copy** (arms never see the evaluator). Each snapshot records `{t, tree_sha, fixed[], regressions[]}`. Reviewer start/finish times come from each route's authoritative record (sol-delegate files, Codex
rollout timestamps, Office gate records). Then: state at the start of every review round and at the end gives `fixed-before-review / fixed-after-finding / never` per defect, and a **reviewer-write check** (tree hash unchanged
across every reviewer turn) — a reviewer that edits makes that round's fixes unattributable: recorded as COMPATIBILITY_CONFLICT for (skill, route) and the rep is excluded from Q1 attribution.

## 5. Scoring pipeline for Q2/Q3/Q4 (G6) — all four steps or Q2/Q3 are not reported

1. **Normalize:** every finding becomes `{file, line, claim, suggested_fix}`; arm labels, ids, severity vocab, verdict words and format removed. Arm identity is not recoverable from the normalized set.
2. **Match** by a fixed-prompt matcher in fresh context against the rubric "names the file and the mechanism, **and the suggested fix would fix it**" (a keyword hit alone scores 0). Prompt and model hashed and recorded.
3. **Matcher check:** the lead hand-labels ≥30% of normalized findings (stratified by arm and round) **blind, before seeing matcher output**; Cohen's κ ≥ 0.8 required, else Q2/Q3 are dropped.
4. **Unseeded findings:** a verifying test is written from the normalized text alone (no arm label) and adjudicated **before unblinding**; only then do they count toward precision.
*Matcher model — unresolved disagreement with Opus.* Opus proposes Opus-as-matcher; the lead holds that Opus is advisory-only and must not execute scoring. The lead uses a fixed-prompt fresh-context Sonnet matcher behind the normalization and κ gate;
the residual risk (Sonnet is also an author model) is disclosed. Decision for the human in the handoff.

## 6. Failure attribution (replaces the single "void")

`schemas/failure-record.schema.json`, ten classes with written decision rules, required `route` = (skill, runtime, route) tuple (a claim is never scoped to the skill alone), primary + contributing, owner, original preserved + retry linked, classified
**before** hidden tests run on that attempt. Counting: HARNESS_FAULT, ENVIRONMENT_CONTAMINATION, QUOTA_OR_AUTH, SCORER_FAULT are excluded and listed; SKILL_GAP, RUNTIME_LIMITATION, SKILL_FAILURE, COMPATIBILITY_CONFLICT, AGENT_NONCOMPLIANCE are **results**
and count. METHODOLOGY_FAULT stops the affected claim. Retries are capped at 2 per arm; the excluded-fault rate is reported per arm and an arm with >2 excluded faults is flagged fragile.

## 7. Analysis, uncertainty, primary contrasts (G8)

Reported: per-defect fix-rate table (defect × arm, k/n); per-arm ranges and medians for Q1, Q4–Q8; Q1 beside Q8 with conditional phrasing ("at ~N× the reviewer tokens"). **No pooled Clopper–Pearson** (pseudo-replication across defects within reps); no
significance, no CI on differences (at 3 v 3 the smallest exact Mann–Whitney p is 0.10).
**Exactly three primary contrasts**, each using the separation rule "min(X) ≥ max(Y)+1 and median difference ≥ 2 defects, else *not separated*":
1. A2 vs P-S on Q1  2. A2 vs P-SS on Q1  3. D vs B_k (paired) on Q1, only if B_k leaves ≥2 defects open.
Everything else is exploratory and labelled so. Without P-SS no value is attributed to Sol or to the Sol Loop procedure — only to "arm A2 as a package". "Duplicates"/"conflicts" remain conditional hypotheses naming (configuration, fixture, route).

## 8. Preflight gates (receipts are machine-readable; a failing check is a failure_record, never skipped)

`bin/pair-preflight` (pins, versions, auth route, scoped homes, Herdr, child env propagation, live route call at declared model/effort read from the rollout), `bin/activation-probe` (activation from runtime events with a negative control),
`bin/rollout-facts` (authoritative model/effort/sandbox/subagent/tool-call/token record; contamination detector for skill-path reads). Office reviewers run behind the PATH shim so they inherit the scoped `CODEX_HOME`, and each reviewer's actual home is verified
from its rollout location.

## 9. What this design can and cannot support (Opus D, adopted)

Can: Q0 existence claims; descriptive ranges; per-defect tables; "not separated"/"consistently separated under the stated rule" for the three primary contrasts; Q7 as n=1 observations.
Must not: rankings or "better"; percentage improvements, CIs on differences, significance; generalisation beyond this fixture/author tier/runtime versions; value attributed to Sol or the procedure without P-SS; A1-vs-A2 as a skill effect; Q2/Q3 for A1;
reviewer independence for Sol -> Sol; REDUNDANT/CONFLICTING as properties of the skills rather than of (configuration, fixture, route); anything about the registry's Auto Office pin; anything beyond smoke evidence (B5); Office's value as a build pipeline.
