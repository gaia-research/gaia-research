# Arbor drafts not emitted for arbor-i-vbc-verify

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

- `vbc-named-vs-sham` (sham-named vs vbc-named): arborTarget kind `none`. attention control; separates the skill's text from being told to use a skill; never offered as a receipt
- `sham-vs-placebo` (placebo vs sham-named): arborTarget kind `none`. attention control
