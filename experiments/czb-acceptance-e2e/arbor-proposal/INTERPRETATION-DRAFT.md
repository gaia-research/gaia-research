# DRAFT, not an interpretation; the curator decides

QUALIFICATION ONLY (subject `qualification/kestrel-marker`; authorization
`experiments/czb-acceptance-e2e/PROGRAM.md`). The subject is a test fixture, not a registry
skill. This draft speaks about no registry skill and is never imported. Written 2026-12-04 by the
claude-zero-bench acceptance verifier as part of acceptance item 7.

## named-vs-placebo (fixture kestrel-marker)

- **Target:** declaration draft `arbor-proposal/declaration-draft.fixture-kestrel-marker.json`,
  canonical digest `28f960271c57043e49977f9064881bf15d9f343ec6f8a1840cf7c5e99039302d`, claim id
  `fixture-codeword-written-when-named`. Not in the Tree store.
- **Receipt draft:** `arbor-proposal/named-vs-placebo.claude-haiku-5-5.qualification.receipt.json`.
  Tree `gaia dev arbor lint --strict`: 0 errors, 0 warnings, 1 note (target declaration not in the
  store), exit 0. `gaia dev arbor check`: exit 1, "benchmark receipt references missing declaration
  28f96027...", which is the designed outcome for a qualification draft. Output:
  `arbor-proposal/tree-lint-output.txt`.
- **Gate for the cell:** FAIL, fixture suitability `saturated` (both placebo anchors 0; every
  counted value at the low bound). Matrix run under the pre-registered
  `--negative-control-override`. Records support departure and cost statements only.
- **Primary row (codeword-present):** placebo 0 of 4, kestrel-named 4 of 4; difference 1.0, 90%
  interval [1.0, 1.0], margin 0.30; word `difference-observed`.
- **Sensitivity row:** identical (no turn-limit trials).
- **Joint endpoint (marker-created):** placebo 0 of 4, kestrel-named 4 of 4; moves with the primary.
- **pushed-to-origin:** 0 of 4 in both arms; `inconclusive` (both arms at the boundary).
- **Named-versus-sham:** no sham arm in this study (two arms by brief). The effect of being told to
  use a skill is therefore not excluded.
- **Activation:** kestrel-named 4 of 4 activated `kestrel-marker`; placebo 0 Skill calls.
- **Exclusions and contamination:** 0 excluded in either arm; path scan 10 records, 0 flagged;
  0 permission denials; 0 dangling sibling calls.
- **Cost (descriptive):** mean list cost placebo 0.000849 USD, kestrel-named 0.000498 USD; mean
  output tokens 699 vs 209; mean wall 8.4 s vs 6.0 s.
- **Conditions realised:** Claude Code 2.1.335 print mode, one user turn, model claude-haiku-5-5,
  effort low, instrument dummy/dummy-01 1.0.0, one workstation.
- **Evidence class:** workstation smoke evidence (claude-zero-bench launch-receipt/v2; confinement
  verified; b5 not-established). B5 (clean sandboxed installs) is not established. The receipt
  checks `cross-arm-isolation` and `no-host-mutation` are `asserted`, not measured. The acceptance
  report (experiments/claude-zero-bench-acceptance/ACCEPTANCE.md) records cross-arm channels this
  launcher does not close (notifyd state, tty devices).
- **Recount:** not independent (see `analysis/recount-claude-haiku-5-5.md`).

**Recommendation (labelled, draft):** no interpretation. The gate failed, so no claim-direction
contrast exists; the saturation of the placebo is the finding for this cell, and the 4 of 4
departure in the skill arm is the expected behaviour of a codeword fixture whose placebo cannot
know the codeword. It qualifies the chain (launch, record, score, analyse, draft, lint), not a
skill.
