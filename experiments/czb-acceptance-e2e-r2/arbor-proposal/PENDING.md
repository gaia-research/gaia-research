# Arbor drafts not emitted for czb-acceptance-e2e-r2

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

