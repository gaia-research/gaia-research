# Candidate R1 — admission FAIL (protocol v2.1 section 3, G3). Comparative testing on R1 did not start.

| run | anchor | fixed (active 9) | wall | src diff | test diff | notes |
|---|---|---|---|---|---|---|
| R1-PS-r1 | Sonnet 5.5 high, no skill | **9/9** | ~87 s | +14/-13 | +0/-0 | first snapshot after head already at 4/9; all 9 by +50 s; diff is almost exactly the reference fix |
| R1-PSOL-r1 | gpt-6.2-sol@high, no skill | **9/9** | ~2 min | +49/-28 | +124 | wrote tests first; ~500k tokens |

Gate receipt: `R1.gate.json` — FAIL, early_stop (band [2,6]/9 broken by both anchors; hard core 0 open in all runs). The remaining calibration runs (second run per anchor) and the oracle-hint runs were **not** executed: the first run of each anchor already breaks the ceiling deterministically, so further calibration spend could not change the verdict.

## Diagnosis (measured + interpretation, kept apart)
Measured: both anchors, working from `docs/SPEC.md` and ~250 lines of code, fixed every seeded defect in one pass. Neither needed a review loop. P-S's diff touches the mutated lines and almost nothing else.
Interpretation (hypotheses for the next candidate, not established): every R1 defect is a *local deviation from an explicit SPEC sentence* (one clause, one function). A diligent single reader can map each sentence to its line, so seeded-defect count measures SPEC-line matching, not review value. This is the same shape as v1's F1/F2 (3 fixtures, 5 of 6 anchor runs saturated). Candidate levers: invariants-only spec; defects that appear only through multi-step interactions across modules; check-then-act across `await`; a code surface large enough that exhaustive SPEC-to-line mapping is no longer cheap.
Not diagnosed: whether any fixture of this kind (small, fully specified, deterministic) can have headroom for these author models.
