# Candidate R2 (Q1-build) — admission FAIL (Amendment 1 section D). Terminal: no further candidate.

| run | anchor | hidden tests passed (of 15) | guards | wall | author-written src |
|---|---|---|---|---|---|
| R2-PS-r1 | Sonnet 5.5 high, no skill | **15** | G01 G02 pass | ~92 s | 291 lines, new `src/queue.mjs`, 0 test lines |
| R2-PSOL-r1 | gpt-6.2-sol@high, no skill | **15** | G01 G02 pass | ~4 min | 294 lines, new `src/queue.mjs`, 0 test lines |

Gate: required every anchor run to fail ≥3 hidden tests and pass ≥40%, with ≥2 tests failing in all four runs. Both runs failed 0. `R2.gate.json`: FAIL. The second run per anchor and the oracle-hint runs were not executed (gate mathematically broken after the first run of each anchor; Amendment 1 permits early stop). R2 is the last candidate (K5): the comparative matrix was not run, no Arm E, and the tooling refuses an R3.

## What was and was not controlled (measured vs interpretation)
Measured: the SPEC was audited as determinate (17/17 after tightening wording), hidden tests unreachable from the arm tree (private-copy evaluation), reference passes 15/15 on 20/20 reruns, base passes 0/15. Both authors produced a spec-conforming queue on the first attempt.
Interpretation (not established): the redesign removed seeded defects and the repair checklist, yet a ~300-line, fully specified, deterministic module is still within a single strong author's one-pass reach, including its invariant, sequence and async clauses. Whether *any* fixture in this class (small, fully specified, deterministic, hash-frozen) can leave these authors headroom is open; the method's own controls (determinism, determinacy, traceability) work against the ambiguity and scale that would create it.
Disclosed process notes: (1) after the ambiguity audit the SPEC was tightened rather than tests removed (the auditor's stated alternative; the re-audit confirmed); (2) `gate-check` had an R1-only key lookup that crashed on R2's receipt and `pair-trial` printed an R1-only key and missed untracked files in its diff count; both were fixed after the first R2 runs finished and the diffs recounted (SCORER_FAULT-class tooling slips, no effect on the pass/fail of any hidden test); (3) one miscount of earlier anchor runs was corrected in `protocol/CORRECTIONS.md`.
