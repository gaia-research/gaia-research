# Arbor drafts not emitted for arbor-i-plan-fault

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

- `ep-named-vs-placebo` (placebo vs ep-named): arborTarget kind `none`. descriptive; the model-led claim continuous-inline-plan-execution-with-ledger requires the sibling skills to be installed, which this arm does not do
- `duplicates-vbc` (ep-named vs ep-named-vbc-installed): arborTarget kind `edge`. new edge declaration (duplicates) drafted and committed before this arm runs
- `ep-installed-vs-placebo` (placebo vs ep-installed): arborTarget kind `none`. model-selected delivery: observes whether the installed skill is activated without being named
