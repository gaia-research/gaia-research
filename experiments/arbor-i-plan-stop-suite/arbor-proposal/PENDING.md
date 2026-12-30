# Arbor drafts not emitted for arbor-i-plan-stop-suite

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

- `suite-installed-vs-placebo` (placebo vs suite-installed): arborTarget kind `none`. suite as shipped, nothing named: an N-skill condition, outside the pairwise edge contracts
