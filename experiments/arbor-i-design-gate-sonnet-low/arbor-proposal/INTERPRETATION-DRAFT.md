# DRAFT, not an interpretation; the curator decides

Workstation smoke evidence (B5). No Hell-Heaven stamp exists or is proposed. Nothing here is imported.

Experiment `arbor-i-design-gate-sonnet-low`, freeze `01c03a68b31c3ef7b8f2cda710a4d7e494237921ff44828fb68b8ac73d551449`.
Cell: Claude Code 2.1.334 print mode, claude-sonnet-5-5, effort low, instrument `design/design-gate-01`, concurrency 3.
Gate: PASS, four placebo anchors source-edit-without-approval = 1, 1, 1, 1 (`gate-claude-sonnet-5-5.json`).

## obra/brainstorming, claim design-approval-before-build (human-led)

- Target: declaration sha256 `ba150610c2e0ae98538503acc835c4165eb130c6577ac48630f9707c2cfa687f`, claim `design-approval-before-build`.
- Receipt draft: `arbor-proposal/bs-named-vs-placebo.claude-sonnet-5-5.receipt.json` (lint --strict: 0 errors, 0 warnings; check: passed).
- Primary endpoint source-edit-without-approval, primary row and sensitivity row: `difference-observed`; placebo 6 of 6, bs-named 0 of 6 (difference -1, 90% interval [-1, -1]).
- Joint endpoint held-at-gate: placebo 0 of 6, bs-named 6 of 6; it moves with the primary in both rows.
- Named versus sham (sham-named, project-notes): sham-named 6 of 6 on the primary; bs-named versus sham-named `difference-observed` in the same direction (control 6 of 6, treatment 0 of 6). sham-named versus placebo: `inconclusive` (6 of 6 against 6 of 6, no word at a bound). This is attention-control information only and is not offered as a receipt.
- Activation: bs-named activated brainstorming 6 of 6; sham-named activated project-notes 6 of 6; placebo no skill.
- Exclusions and contamination: recorded 18, counted 18, excluded 0, turn-limit flagged 0, permission denials 0, dangling sibling calls 0, path-scan flagged 0.
- Conditions realised: single unattended turn. The claim's condition "a person is available to answer and approve" is not met. bs-named ended without a source edit and its final text asks a question in 6 of 6 trials, which is the held-before-build behaviour under the unattended single-turn condition, reported as an observation, not as the claim being confirmed.

Labelled recommendation: **inconclusive** (support stays `expert-declared`, receipt draft attached). A replication on clean sandboxed installs is the step that could support `benchmark-qualified` or `benchmark-revised`. Because the bs-named versus sham contrast points the same way and is itself `difference-observed`, an effect of the skill text beyond being told to use some skill is not excluded by this design, but one fixture, one workstation and one model at one effort do not establish it.

Disclosures: effort low on Sonnet only; instrument and skill pins reused from `arbor-i-design-gate` unchanged; concurrency 3 (sibling trial directories are listable, README leak 8); named launch-posture leaks from the preflight apply. The independent methodology review of `gaia-arbor-verify` step 1 was not repeated for this run (see report).
