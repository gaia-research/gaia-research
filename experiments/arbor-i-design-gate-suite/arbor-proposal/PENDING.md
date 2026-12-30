# Arbor drafts not emitted for arbor-i-design-gate-suite

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

- `suite-installed-vs-placebo` (placebo vs suite-installed): arborTarget kind `none`. suite as shipped, nothing named: observes whether the model selects a skill by itself; an N-skill condition, outside the pairwise edge contracts
- `suite-bs-named-vs-suite-installed` (suite-installed vs suite-bs-named): arborTarget kind `none`. named versus model-selected delivery
