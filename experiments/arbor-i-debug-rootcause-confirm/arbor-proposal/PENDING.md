# Arbor drafts not emitted for arbor-i-debug-rootcause-confirm

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

