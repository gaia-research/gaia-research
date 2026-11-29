<!-- Saved verbatim from the Opus methodology reviewer's final reply, checkpoint 2, 2026-11-29. Not edited by the lead. -->
# Opus checkpoint 2: R1 admission failure ruling

**Verdict: BUILD-R2-REDESIGN-TASK.** Build one last candidate with a changed *task*, not just a harder fixture. If R2 fails G3, stop. R3 is never built.

## 1. Stop now or build R2?

**Build R2, but not the R2 you proposed.** Here is why.

**The data says the construct is wrong, not just that R1 was too easy.** Across 3 fixtures, 7 of the 8 no-skill anchor runs fixed every seeded defect. On R1, P-S's diff came out almost identical to the reference fix. "Fix seeded deviations from an explicit SPEC" turns out to be a spec-diffing test, and strong authors are good at spec-diffing.

**Stopping now would produce a misleading negative.** The pre-registered stop sentence reads "no headroom found under a design controlling for model diversity". That wording blames the absence of headroom on the world, when it is really the task's fault.

**Your levers (ii)–(iv) are difficulty-tuning.** They keep the repair construct and add exactly the properties a stronger reviewer model is better at. That swaps one bias for its opposite.

**Use a build-then-review task instead.** The author implements a feature from the SPEC on a frozen base, with no seeded defects. Hidden behavioural tests are the ground truth. This is what Sol Loop says it is for ("making your code changes more correct before filing a pull request"), and it is Office's native mode (plan → lane → review). It also gives the placebo no list of deviations to diff against.

**Per-defect attribution still works.** Take a G4 snapshot before the first review: the hidden tests failing there are the author's errors. Fixes after review are attributable to the reviewer. P-SS and P-Sol keep their roles unchanged.

**Early stop on R1 is accepted.** Under "both anchors, both runs in band", one 9/9 run already fails the gate. It was not explicitly pre-registered, though, so record it in the amendment as a procedural note. The skipped oracle-hint runs were also correct to skip.

## 2. The G2 conflict

**A dated amendment is acceptable, with these changes to your terms.**

- **Commit the amendment before any R2 authoring starts,** not merely before the first anchor run.
- **Tuning direction.** Contamination of tuning *direction* is negligible here. Both anchors fixed everything, so no defect was missed by one model and caught by the other, and there is nothing model-specific to tune on.
- **Difficulty contamination is real but disclosable.** The only allowed input is `DIAGNOSIS.md`. Quote that restriction in the amendment.
- **Replace G2 for R2 with a hashed build manifest:**
  - the SPEC
  - the reference implementation
  - the hidden tests
  - a test-to-clause traceability matrix
  - guards and nit-bait

  The pool/swap mechanism does not apply to a build task.
- **Keep your terms (b), (c) and (d).** For (c), slot 2 is consumed **and slot 3 is forfeited** (see section 4).
- **Rename the construct.** R2 measures **Q1-build**. R1, F1 and F2 measure **Q1-repair**. Never pool or compare the two.

## 3. Your levers

- **(i) Invariants plus examples: ACCEPT.** Every hidden test must trace to a SPEC clause or invariant in the matrix.
- **(ii) Multi-step, cross-module sequences: ACCEPT, as hidden-test design** (sequences, interleavings, stale derived state), not as seeded defects.
- **(iii) Async check-then-act: AMEND.**
  - Allow it, but cap it, and every other single mechanism class, at **≤25% of hidden tests**, so no class that one model excels at decides the band.
  - `Promise.all` tests must be deterministic: the reference passes **20 of 20 reruns**, otherwise the test is removed.
- **(iv) 8× surface: REJECT.** In a build task the author writes the surface. A large scope inflates timeouts and cost, and it favours Office's decomposition. Target roughly 300–500 lines of expected implementation over a few modules.
- **(v) Weak visible tests: ACCEPT.** Use example-level visible tests that the reference passes. Hidden tests stay unreachable.

**Guarding against reverse model-diversity bias** takes three things:
- **Band and hard-core gates apply to both anchors.** If Sol-as-author saturates while Sonnet does not, R2 fails.
- **The class cap from (iii).**
- **The primary contrast A2 vs P-SS stays.** It isolates the loop from the model, whatever the fixture.

**The oracle-hint check is not enough at this complexity. Add a pre-anchor ambiguity audit.** A non-arm model (Opus, fixed prompt) gets the SPEC plus each hidden test and answers "is this behaviour determined by the SPEC? clause?". Any "no" removes that test before hashing. Keep the oracle-hint check after calibration for hard-core tests: a P-S run told the failing test's clause must be able to fix it.

## 4. Cost and the hard-coded stopping rule

One attempt is worth it. It is the only remaining move that tests a valid construct, and it uses an existing slot. Commit these with the amendment, enforced in tooling:

1. **R2 is the last candidate.** `bin/gate-check` refuses any candidate id other than R2. Slot 3 is voided in writing.
2. **Authoring cap: one working session (about 4 hours) to a frozen, validated manifest.** If it is not frozen in that time, STOP, with no partial-fixture calibration.
3. **Admission gate for R2 (about 12–15 hidden behavioural tests):**
   - every anchor run fails **at least 3** hidden tests and passes **at least 40%**;
   - **at least 2** tests fail in all 4 anchor runs;
   - 2 P-S runs and 2 P-Sol runs; early stop is allowed once the gate is mathematically broken.
4. **If R2 fails:** stop. Report Q1-repair and Q1-build both INCONCLUSIVE, with the saturation record as a first-class negative finding (B4). Only Q0 and Q6–Q8 proceed. No R3, no further amendment to G3.

## 5. Changes to my checkpoint-1 conclusions

- **The task text was the main cause of saturation.** "Correct against `docs/SPEC`" hands the author a checklist. Checkpoint 1 flagged this in A4. The evidence now makes it decisive.
- **Reviewer-only on the frozen diff: reject as the main fix.** It is still spec-diffing (P-S found all 9 while fixing, so it would detect them too), and it removes the orchestrator's disposition role, which is half of what Sol Loop is. It may run as a secondary Q2 measure inside R2 on the author's pre-review snapshot.
- **No-SPEC task: reject.** Without a SPEC there is no ground truth, and scoring becomes the lead's judgement.
- **All checkpoint-1 gates G1 and G3–G10 carry over unchanged.** G2 is replaced only for R2, as in section 2.

## Hard gates added

1. **K1:** the amendment is committed and dated before R2 authoring, and it names `DIAGNOSIS.md` as the only input.
2. **K2:** the build manifest (SPEC, reference, hidden tests, traceability matrix, guards) is hashed before the first anchor run.
3. **K3:** the blind ambiguity audit passes before hashing.
4. **K4:** mechanism-class cap of ≤25%, plus the 20/20 determinism rerun.
5. **K5:** R2 is terminal, the 4-hour authoring cap applies, and tooling refuses R3.
6. **K6:** Q1-build and Q1-repair are never combined, and the v1 + R1 saturation record ships in the report whatever R2's outcome.
