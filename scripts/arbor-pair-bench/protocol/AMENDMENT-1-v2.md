# Protocol v2.1 — Amendment 1 (written BEFORE any R2 authoring; K1)

Dated 2026-11-29. Written after candidate R1 failed admission and after Opus checkpoint 2 (`opus-review-2.md`, verbatim, verdict BUILD-R2-REDESIGN-TASK). Preserves PROTOCOL-v2.md unchanged except where stated. No treatment data of any kind exists for any v2 fixture.

## A. Record: R1 admission result (procedural note)
R1 failed G3: one P-S run and one P-Sol run, each fixed 9/9 (87 s and ~2 min). `evidence/calibration/R1/R1.gate.json` = FAIL, `early_stop: true`. The second run per anchor and the oracle-hint runs were **not** executed because one 9/9 run already breaks the pre-registered ceiling deterministically. The early-stop rule was not written into v2.1 beforehand; it is recorded here as a procedural note, and Opus accepted it. R1 is UNSUITABLE. Slot 1 of 3 is consumed.

## B. Construct change
R1, F1 and F2 measure **Q1-repair** (fix seeded deviations from an explicit SPEC). Across the three fixtures 7 of 8 no-skill anchor runs fixed every seeded defect; the construct is spec-diffing, which strong authors do well. The new candidate measures **Q1-build**: an author implements a feature from a SPEC on a frozen base, there are no seeded defects, and hidden behavioural tests are the ground truth. Q1-build and Q1-repair are **never pooled or compared** (K6). The saturation record (v1 + R1) ships in the report whatever R2 does.
Per-defect attribution (G4) is unchanged in form: the hidden tests failing at the snapshot taken before the first review are the **author's errors**; tests that flip to passing after a review round are attributed to that round. P-Sol and P-SS keep their roles. Skill arms are invoked after implementation (Sol Loop: "before filing a pull request"; Office: its native plan, lane, review pipeline), with the same task text apart from the declared invocation.

## C. R2 (the only remaining candidate) — design constraints
1. Frozen base repo with a small existing module surface and a SPEC for a new feature; the author writes ~300–500 lines.
2. SPEC states **invariants and worked examples**, not per-function rules. Every hidden test traces to a SPEC clause or invariant (traceability matrix).
3. 12–15 hidden behavioural tests, including multi-step sequences across ≥2 modules, interleavings and stale-derived-state cases. Async check-then-act tests are allowed; **no single mechanism class exceeds 25% of the hidden tests**; every `Promise.all`-style test passes **20 of 20** reruns on the reference or is removed.
4. Visible tests are example-level, pass on the reference, and do not reveal hidden behaviour. Guards and nit-bait as in v2.1 section 2.
5. **Only allowed input to the design:** `evidence/calibration/R1/DIAGNOSIS.md` (diagnosis of R1). Anchor outputs for R1 contain no model-specific miss (both saturated), so there is nothing model-specific to tune on; difficulty contamination from having seen saturation is real and disclosed.
6. **Pre-anchor ambiguity audit (K3):** a non-arm model (Opus, fixed prompt; it audits the instrument, it scores no experiment data) receives the SPEC and each hidden test and answers "is this behaviour determined by the SPEC, and by which clause?". Any "no" removes the test before hashing. The oracle-hint check remains after calibration for tests that stay hard.
7. **G2 is replaced for R2** by a hashed **build manifest**: SPEC, reference implementation, hidden tests, test-to-clause traceability matrix, guards, nit-bait, evaluator, task text, audit transcript (K2). Hashed before the first anchor run. The pool/swap mechanism does not apply.

## D. Admission gate for R2 (replaces the R1 band; tooling-enforced)
- 2 P-S runs and 2 P-Sol runs (calibration, tag `calib`; they never enter the comparison, G1).
- Every anchor run fails **at least 3** hidden tests **and** passes **at least 40%** of them (floor excludes an unbuildable/unclear task).
- **At least 2** hidden tests fail in all four anchor runs (hard core).
- Early stop is allowed once the gate is mathematically broken.
- Both anchors must satisfy it: if Sol-as-author saturates while Sonnet does not, R2 fails.
- Oracle-hint for the hard-core tests after calibration: a P-S run told the failing test's clause must be able to satisfy it.

## E. Terminal rules (K5, enforced by `bin/gate-check`)
- **R2 is the last candidate.** `gate-check` refuses any candidate id other than R1 (already FAIL) and R2. **Slot 3 is voided in writing**; no R3 will be built and no further amendment to G3 will be made.
- **Authoring cap: one working session (~4 hours) to a frozen, validated, hashed, audited manifest.** Authoring clock starts at the commit time of this amendment (recorded in the commit). If the manifest is not frozen inside the cap, STOP: no partial-fixture calibration.
- **If R2 fails admission:** stop. Q1-build and Q1-repair are both INCONCLUSIVE, reported as "no headroom found" with the saturation record as a first-class negative (B4). Only Q0 and Q6–Q8 proceed. The comparative matrix (P-S, P-Sol, P-SS, A1, A2, B, C, D) is **not run**.

## F. Gates carried over unchanged
G1, G3–G10 and K1–K6. Reserve-pool and swap language in v2.1 section 2 applies to R1 only.
