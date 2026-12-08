# czb-acceptance-e2e: program

<!-- QUALIFICATION-ONLY. Infrastructure qualification of the Arbor research pipeline, run as item 7 of the independent claude-zero-bench acceptance. Not research evidence. Workstation smoke evidence (B5). Decides nothing about any skill; no interpretation, no stamp. -->

Question: does the Arbor research chain (docs/research/arbor-pipeline.md and the gaia-arbor-* skills), on launcher receipt v2 (claude-zero-bench 0.1.0, 7de342d), carry one qualification study from planning to a receipt draft that passes the Tree's `gaia dev arbor lint --strict`, with every trial launched by claude-zero-bench and the matrix run from a Herdr pane?

Authorization (H1): the lead's message to the acceptance verifier, 2026-12-03 ("Item 7 is now runnable"), within the acceptance brief: subscription login only (operator config dir `/Users/marcotiongson/.cswap/favor`, passed with `--operator-config-dir`), the cheapest model the launcher accepts (`claude-haiku-5-5`, effort low), two arms (route-matched placebo and one single-skill arm), the minimum 4 trials per arm, under about 15 live launches for this item, every launch through claude-zero-bench, no API keys, no account or model switching, Tree checkout read-only, no `gaia dev arbor import`.

Launch budget: preflight 1 + calibration 2 + matrix 8 = 11 live launches; at most one rerun per faulted trial; total stays under 15.

Scope: existing fixture only (`scripts/arbor-lab/tests/fixtures/`: instrument `dummy/dummy-01`, skill `kestrel-marker`). Subject `qualification/kestrel-marker`.

What can come out: launch receipts that verify, a calibration class, an analysis summary and a qualification receipt draft that passes lint. What cannot: any statement about a registry skill. The outcome is known in advance (the codeword exists only in the fixture skill text), so the matrix shows delivery through the chain, not a skill effect.

Experiment directory = campaign directory: `experiments/czb-acceptance-e2e/`.
Tree checkout read at: `dbd6efcd6bbf9a552a481a5d72e696bcba89a825` (`~/arbor-wt/tree`, read-only; one untracked file present before this run, not touched).
Research base commit: `79f20514d93942c61867ce2fd466dc87970cd148` (branch `research/czb-acceptance`).
