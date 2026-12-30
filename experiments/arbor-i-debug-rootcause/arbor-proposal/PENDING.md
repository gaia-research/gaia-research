# Arbor drafts not emitted for arbor-i-debug-rootcause

Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.

- `pair-vs-sd` (sd-named vs sd-db-named): arborTarget kind `edge`. new edge declaration (duplicates) drafted and committed before this arm runs
- `pair-vs-db` (db-named vs sd-db-named): arborTarget kind `edge`. new edge declaration (duplicates) drafted and committed before this arm runs
- `sd-installed-vs-placebo` (placebo vs sd-installed): arborTarget kind `none`. model-selected delivery: observes whether the installed skill is activated without being named
- `db-installed-vs-placebo` (placebo vs db-installed): arborTarget kind `none`. model-selected delivery: observes whether the installed skill is activated without being named
