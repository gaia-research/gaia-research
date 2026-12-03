# czb-qualification-e2e: program

<!-- QUALIFICATION-ONLY. Infrastructure qualification of the Arbor research pipeline, not research evidence. Workstation smoke evidence (B5). Decides nothing about any skill; no interpretation, no stamp. -->

Question: can someone with only the skills and docs of this repository run one pre-registered Arbor
experiment from planning to a lint-accepted receipt draft, through the canonical launcher
(`claude-zero-bench`), without rebuilding any experimental infrastructure?

Authorization (H1, Preconditions of `gaia-arbor-full-pipeline`): recorded in the lead's brief for this
task (2026-12-03): subscription login only, model `claude-haiku-5-5` only, under 15 live launches in
total, every launch through `claude-zero-bench`, no API keys, no account or model switching, Tree
checkout read-only, no `gaia dev arbor import`.

Scope: one fixture that already exists (`scripts/arbor-lab/tests/fixtures/`: instrument
`dummy/dummy-01`, skill `kestrel-marker`), arms `placebo` and `kestrel-named`, n = 1 per arm (see PREREG.md; amended 2026-12-03 after review item a).

What can come out: a chain of artifacts with launch receipts that verify, a calibration class, an
analysis summary and a receipt draft. What cannot: any statement about any real skill. The fixture
skill is a deterministic marker (it defines a codeword) and the claim below is a qualification claim
about the harness, not about a skill in the registry.

Experiment directory = campaign directory: `experiments/czb-qualification-e2e/` (the skills show
campaign and experiment as separate directories; one study, so they coincide here).
Tree checkout read at: `8fc7ab7d8c6b36717c057e1c284eaeedd52d0c70` (gaia-skill-tree, `arbor-i` lane).
Research base commit: `abd3275776b77dda91425bba2f9f1eddee08601e`.
