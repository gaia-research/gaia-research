# Arbor drafts not emitted for arbor-i-design-gate-sonnet-low

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

- `bs-named-vs-sham` (sham-named vs bs-named): arborTarget kind `none`. attention control; separates the skill's text from being told to use a skill; never offered as a receipt
- `sham-vs-placebo` (placebo vs sham-named): arborTarget kind `none`. attention control
