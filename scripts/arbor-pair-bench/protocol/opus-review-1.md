<!-- Saved verbatim from the Opus methodology reviewer's final reply, checkpoint 1, 2026-11-29. Not edited by the lead. Lead responses: opus-response-1.md -->
# Opus methodology review 1 of PROTOCOL-v2 (adversarial)

**Verdict: PROCEED-WITH-CORRECTIONS.** Calibration can start once hard gates G1–G10 below are written into v2 and hashed. No treatment arm may run until the gate passes. As drafted, v2 would end up attributing two things to "the skill" that are really model diversity and extra compute.

## A. Answers to §8

1. **Metric split.** The split is good at the top level but leaves out the variable that matters most: **per-defect attribution over time**. For each defect, record three things: whether it was fixed by the author before the first review, whether it was fixed after a reviewer finding named it, and whether it was never fixed. Without this, Q1 mixes "the author did it anyway" with "review caused it", and those are the two effects you are trying to separate. Getting it needs a tree snapshot (hash and hidden-test run) at the start of every review round and at the end of the run (G4).
   - **Double counting.** Regressions appear in both Q1 and Q5. Keep them in Q5 only. Q4 "reopened findings" depends on the same finding-identity matching as Q2, so it inherits the matcher's error. Mark Q4 as matcher-dependent.
   - **Q5 diff growth.** Split it into src lines and test lines, because Office executors add tests. v1's "4× / 11×" comparison mixed the two.
   - **Q2 for placebos is incoherent.** "Scored from the run's own reasoning" compares an author's prose with a reviewer's findings. Restrict Q2 and Q3 to arms that produce reviewer text. Placebos are compared on Q1 only.

2. **Calibration bias.** Yes, the draft is biased. Calibrating only against P-S keeps the defects that Sonnet misses. Every treatment arm adds a model that is not Sonnet (Sol, Luna, Haiku), so the fixture is selected for *model diversity* and any gain gets credited to the procedure.
   - **Rule:** both anchors must satisfy the ceiling on both runs. That forces the fixture to be hard for Sol as an author too, which is the only condition under which A2 > P-S can say anything about the loop.
   - **Second rule:** both anchors miss **at least 2 defects in all 4 runs** (a "hard core"). Otherwise the headroom may just be stochastic misses that any second pass of any model recovers.
   - **Replace the floor with an oracle-detectability check (G3):** a P-S run told the defect's file and function must fix it. A defect no one can fix even with a hint is SPEC ambiguity, not headroom. Remove it.
   - **Regression to the mean (G1):** a fixture chosen because P-S scored low will see P-S score higher on later runs. Calibration runs must **never** count as P-S comparison reps. Run fresh P-S and P-Sol reps inside the interleaved matrix.

3. **Band, budget and firewall.**
   - The [2,6] band is acceptable, with the hard-core rule from point 2 added.
   - The 12-run budget is acceptable. Add up to 9 oracle-hint runs per candidate (1 per defect, or one run per batched hint set). These are validation runs and are kept separate from calibration.
   - **The firewall is not sufficient.** "Revise using only placebo output" still lets the lead author new defects after seeing what P-Sol (that is, Sol) missed. That tunes the fixture against Sol's blind spots, the opposite bias.
   - The lead also saw v1 Sol's unseeded findings (MAX_SAFE_INTEGER, timestamp precision, spread RangeError). The v2 "required spread" (rounding, boundary/time) overlaps with Sol's demonstrated strengths.
   - **Fix (G2):** before R1, write and hash a **reserve pool of at least 9 extra defects**, each with a mechanism and a hidden test. A revision may only swap defects in from that pool. No new authoring after any anchor output has been seen. Disclose which seeded classes overlap v1 reviewer findings, and source the 3 "author's judgement" defects from outside v1 outputs.

4. **Is Q1 a fair common task?** Not neutral.
   - **It favours single-pass authors.** The task text already says "find and fix real defects… per SPEC", so the placebo is told to self-review against a spec. That is why it saturated, and it will be the same in v2.
   - **It disadvantages Office.** Office is a plan → lane → review *build* pipeline. Planning lanes for unknown defects is off-purpose, and file-scoped lanes are structurally weak on the seeded **cross-file contract** defect, because there is no integration review when lanes are independent. That is a genuine Office property, but report it as "Office on a repair task", not as Office's value.
   - **It mostly fits Sol Loop.** Sol Loop reviews a change. A frozen branch "with no independent review" fits it, except that its scope step assumes the orchestrator's *own* change.
   - **It rewards compute.** Arms differ by 10–100× in tokens and there is no budget parity, so more passes means more defects.
   - **Required:** report Q1 next to compute, with conditional phrasing ("at ~Nx the reviewer tokens"), and add the loop placebo P-SS (G5).

5. **Blind matcher.** Not defensible as drafted.
   - **Arm identity leaks through format:** Sol Loop's `S1 [blocker]`, Office's APPROVED/RECHECK, Luna versus Sol style. Run a **normalization step** first that turns every finding into `{file, line, claim, suggested fix}` with format, ids and verdict words removed. Then match.
   - **Matcher model:** neither Sonnet nor Sol (both are in arms). Opus at fixed effort with a fixed prompt, with hashes recorded.
   - **Rubric:** "file + mechanism + the suggested fix would fix it". A keyword hit alone scores 0, because keyword rubrics over-credit vague findings.
   - **Check on the matcher:** the lead hand-labels every normalized finding in a ≥30% stratified sample (by arm and round), blind, before seeing matcher output. Cohen's κ ≥ 0.8 is required. If it fails, Q2 and Q3 are not reported.
   - **Unseeded "test-verified" defects** (they enter Q3 precision): the verifying test must be written from the normalized finding text alone, without the arm label, and adjudicated before unblinding. Otherwise the lead decides post hoc, unblinded, what counts as a true positive.

6. **Is N=3 enough?** Only for existence claims and descriptive ranges.
   - With 3 against 3, the smallest exact Mann–Whitney p is 0.10, so no test can reach significance.
   - Drop the pooled Clopper–Pearson interval. It treats defect×rep as independent (pseudo-replication) and will look like a CI that satisfies B3 when it does not.
   - Replace it with a per-defect fix-rate table (defect × arm, k/3).
   - Pre-register a **separation rule:** "arm X ≥ arm Y + 2 in every pairing / min(X) ≥ max(Y)+1 and median difference ≥ 2", otherwise "not separated".
   - Run **N=5 for P-S, P-Sol and A2.** They are cheap (1–7 min) and make up the primary contrast. Use N=3 for the Office arms.
   - Raise N for high-variance arms only by a rule written now, never after seeing data.

7. **Failure schema.** The classes overlap and one is missing.
   - **Decision rules to add:**
     - SKILL_GAP: the skill text has no instruction for this route or situation.
     - RUNTIME_LIMITATION: the skill requires a capability the runtime lacks (no T3 tool, no read-only child, no audit stream).
     - COMPATIBILITY_CONFLICT: two components' rules contradict.
     - SKILL_FAILURE: the instruction exists, was followed, and the outcome was bad.
   - **Missing class AGENT_NONCOMPLIANCE:** the instruction exists and the model did not follow it. That is a model effect, not a skill defect, and today it would be filed as SKILL_FAILURE.
   - **Other additions:** QUOTA_OR_AUTH (external, retry, excluded) and SCORER_FAULT (evaluator bug, distinct from METHODOLOGY_FAULT).
   - **Classification blinding:** classify from the trace *before* hidden tests are run on that attempt.
   - **Penalty question:** counting RUNTIME_LIMITATION as a result is correct only if every claim is scoped to the **(skill, runtime, route)** tuple, never to the skill alone. Add a required `route` field.
   - **Retry rules:** cap retries at 2 per arm. Report the harness-fault rate per arm. If an arm has more than 2 faults, flag it as fragile, because exclusion biases toward runs that did not time out or crash.

8. **Gates to add:** see C.

## B. Weaknesses you have not listed (ranked)

1. **Author and reviewer models vary within and across arms.** In v1, Office arm B routed executors to Haiku/Sonnet/Haiku, and arm C had Haiku-fallback reviewers. H2 (C vs B) compares reviewers only if executor routes match. Pin executor routes identically in B and C (declared `--as`), or drop H2.
   - A C rep with any non-Sol gate counts for Q1 as the arm actually behaved, but is excluded from H2.
2. **A1 is a different experiment from A2:**
   - author: Sol vs Sonnet
   - reviewer effort: low vs high
   - sandbox: reviewer has workspace-write
   - reviewer text: unauditable

   A1 vs A2 differences are **never** skill effects. A1's only clean contrast is A1 vs P-Sol (same author model). Effort=low is a runtime default and the skill does not set it. Run A1 as shipped and record effort from the rollout `turn_context`. A1 is excluded from Q2/Q3, because a paraphrase filtered by the orchestrator is not reviewer output. Get A1 reviewer tokens from the rollout, not from the orchestrator's report.
   - An A1-high variant may be added only as a declared adapter and only if A1 shows headroom.
   - The orchestrator saying "usage unavailable" is *compliant* with the skill ("usage if exposed, else say not"). Do not score it as a miss.
3. **A reviewer with workspace-write can edit code.** "Review only" is just an instruction. Hash the tree before and after every reviewer turn (G4). Any change made by the reviewer means that round's fixes cannot be attributed. Record it as COMPATIBILITY_CONFLICT for (skill, Codex-native) and exclude the rep from Q1 attribution.
4. **There is no loop placebo.** A2 > P-S conflates "a second independent pass", "a different model" and "the Sol Loop procedure". P-Sol only separates out Sol-as-author. See G5.
5. **The lead controls every instrument** (fixture, SPEC, hidden tests, rubric, dispatch, classification, scoring) and has seen v1 Sol output. Mitigations are G2, G6 and G7. Disclose the remaining risk in the report.
6. **Contamination.** Possible carriers:
   - Office reviewers run under the real `~/.codex` (O6): history, memories, global AGENTS.md.
   - Claude auto-memory and global instructions reference the arbor-bench work.
   - Fixture names close to v1's (ledgerlite / coupons / statements) could cue recall.

   Use fresh fixture names and domain. Run the PATH shim so Office reviewers get the scoped CODEX_HOME, or record which home each reviewer actually used. Grep every transcript for v1 identifiers.
7. **Multiplicity.** About 7 arms × 6 metrics × pairwise contrasts will produce "a difference" by chance. Pre-register at most 3 primary contrasts (G8). Everything else is exploratory and labelled.
8. **D inherits B's ceiling.** D vs B_k is uninterpretable on Q1 when B_k leaves fewer than 2 defects open. Pre-register that condition. Q4/Q5 for D are still reported.
9. **The registry description of sol-loop does not match SKILL.md.** That is a separate curator finding. Record it, keep it out of the experiment, and do not use the registry text in any prompt.
10. **Same-family "independence".** A1 is Sol reviewing Sol. Call it "separate context", never "independent model".

## C. Required corrections

**Hard gates. v2 cannot be pre-registered without all of them:**

- **G1:** Calibration runs never enter the comparison. Fresh P-S and P-Sol reps are interleaved with the arms.
- **G2:** The reserve defect pool (≥9) is hashed before R1. Revisions are swaps from the pool only. Overlap with v1 reviewer findings is disclosed.
- **G3:** Admission criteria:
  - each seeded defect passes the oracle-hint check;
  - both anchors fix [2,6] of 9 on both runs;
  - at least 2 defects are missed by all 4 anchor runs.
- **G4:** Snapshots at each review-round start and run end: tree hash plus hidden tests, with per-defect attribution. A reviewer-write check runs on every reviewer turn.
- **G5:** P-SS (Sonnet author plus a fresh-context Sonnet reviewer, the same brief, a 3-round budget, run as a control and not as the skill) is in the matrix. Without it, no claim may attribute value to Sol or to the Sol Loop procedure, only to "arm A2 as a package".
- **G6:** The matcher pipeline: normalization, a non-arm matcher, κ ≥ 0.8 on a blinded ≥30% sample, and unseeded-defect verification blinded and done before unblinding. If any step fails, Q2/Q3 are dropped.
- **G7:** Failure classes:
  - add AGENT_NONCOMPLIANCE, QUOTA_OR_AUTH and SCORER_FAULT, with written decision rules;
  - add a required `route` field;
  - classify before scoring;
  - cap retries at 2 per arm.
- **G8:** Primary contrasts are fixed at 3 with the separation rule from A6:
  1. A2 vs P-S on Q1
  2. A2 vs P-SS on Q1
  3. D vs B_k (paired) on Q1, only if B_k leaves 2 or more defects open

  H2 is primary only with pinned identical executors.
- **G9:** Per-dispatch model and effort are recorded from the authoritative source (rollout, not the `--json` stream). A rep whose reviewer differs from the declared arm is descriptive-only for reviewer claims.
- **G10:** Per-arm caps are declared now:
  - wall-clock: A 30 min, Office 90 min
  - rounds: the skill's own budget
  - reviewer token ceiling: one value, declared now

  Hitting a cap is a result. Q1 is always reported next to Q8.

**Recommendations:**
- N=5 for P-S, P-Sol, A2 and P-SS.
- Report src and test lines separately.
- Drop the pooled Clopper–Pearson interval.
- Put the scoped CODEX_HOME PATH shim in for Office reviewers.
- Use fresh fixture naming.
- Add a "repair-task" caveat on Office in every Q1 table.
- Report the harness-fault rate per arm.

## D. What N=3 can and cannot support

**Can support:**
- Q0 existence claims ("activates on route X", "obtains a separate Sol child natively", "child inherits workspace-write", "reviewer text not auditable on native Codex").
- Descriptive per-arm ranges for Q1 and Q4–Q8.
- Per-defect fix tables.
- "Not separated", or "consistently separated under the pre-registered rule" for the 3 primary contrasts only.
- Q7 probe outcomes as n=1 observations.

**Report must NOT claim:**
- any ranking or "better" verdict;
- percentage improvements, CIs on differences, or significance;
- that a skill effect generalizes beyond this fixture, author tier or runtime versions;
- any value attributed to Sol or the procedure without P-SS;
- any A1-vs-A2 difference as a skill effect;
- Q2/Q3 for A1;
- reviewer independence for Sol→Sol;
- REDUNDANT or CONFLICTING as properties of the skills rather than of (configuration, fixture, route);
- anything about the registry's Auto Office pin `da6aa9a`;
- anything beyond smoke evidence (B5);
- Office's value as a build pipeline, from a repair task.

If G3 fails on R1–R3, the only Q1 result is "no headroom found under a design that controls for model diversity". That is a first-class negative finding (B4), not a failure of the study.

## E. Verdict

**PROCEED-WITH-CORRECTIONS.** The gated, two-anchor calibration is the right idea, but without fresh placebo reps, a hashed reserve pool, per-round attribution, a loop placebo and a validated blind matcher, any gain the design reports would come from model diversity, extra compute and the lead's choices rather than from Sol Loop or Auto Office.
