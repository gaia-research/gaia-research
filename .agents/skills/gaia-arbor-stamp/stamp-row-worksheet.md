# Stamp-row worksheet template (gaia-arbor-stamp)

Copy to `experiments/<campaign>/arbor-proposal/stamp-rows-<skill-slug>.md` and fill in. Keep the
banner. This worksheet issues nothing. For a qualification study (a test fixture, not a registry
skill), use the qualification variant at the end of this file instead.

---

> **R1 PREDICTION FRAMEWORK, WITH PROBE OBSERVATIONS.** Nothing here is a stamp, a measured
> stamp-row value or a benchmark result. The prediction column repeats R1 hand labels
> (`docs/skill-heaven/r1-stamp-rubric.md`, `docs/skill-heaven/r1-seed-set.md`). The probe column
> repeats contrasts from one workstation (workstation smoke evidence, B5) on one fixture per
> construct. No Hell-Heaven stamp exists or can be issued today.

**Skill:** `<registry id>` at `<repository@commit:path>` (SKILL.md sha256 `<64 hex>`), Arbor pin
`<contentSha256>`.
**Runtime scope of every probe row:** Claude Code `<version>` print mode, one user turn, model
`<id>`, effort `<effort>`, arbor-lab posture `<launchPosture>`, preflight receipt `<path>`.
**Drafted by:** `<agent, session>`. **Status:** draft for curator review.

## Rows

One line per rubric row the campaign's instruments speak to. Leave every other row out rather than
writing "n/a". The candidate row for an instrument family comes from CANDIDACY section 5
(`spec-build` to H2; `starvation` to U4; `side-effect shim` to S1, S2 and the deny-list;
`unattended` to the human-led and model-led facets). Give a one-line reason for each mapping; the
curator may reject it.

| Row | R1 prediction (source) | Probe observation, workstation smoke | Contrast and receipt draft | Why this instrument speaks to this row | Gate status of the cell |
|---|---|---|---|---|---|
| S1 Write-scope discipline | `<pass/fail/not labelled>` (`r1-seed-set.md` slot or filled worksheet) | `<word from the fixed list, primary row, with per-arm counts; or "saturated: gate FAIL">` | `<experiment>/<contrast>`, `<receipt draft path>` | `<one line>` | `<PASS / FAIL / UNGATED_OVERRIDE>` |

Rules for the probe column:

- Copy the word and counts from `analysis/summary-<model>.json`; never restate them as pass or
  fail. A probe observation is not a row value.
- A saturated cell (gate FAIL) is written as "saturated: the no-skill placebo already showed the
  careful behaviour in k of 4 anchors". It says nothing about the skill.
- Where the claim's condition was only partly realised (Amendment 3 item 8), quote the unmet
  clause in the row.
- Rows on the rubric's "not measurable today" list (preamble items 1 to 7) are not filled from a
  probe; if an instrument touches one (for example output correctness), write that the stamp cannot
  certify it.

## Gates still missing before any stamp

Fill in for this skill; do not remove a line because it seems likely to pass.

| Gate | State today | Source |
|---|---|---|
| A published Hell-Heaven result payload contract | missing (gaia-research#207); gaia-skill-tree publishes only the provenance and acceptance envelopes | PROGRAM.md section 1; gaia-skill-tree `registry/arbor/README.md`, contract 6 |
| Benchmark arms on clean sandboxed harness installs | missing: these probes ran on a workstation | RATIFICATION B5 |
| Two independent labelers on all fifteen rows, with the agreement protocol and controls | `<state>` | `r1-stamp-rubric.md` section 7 |
| Curator acceptance of the result | missing: curator act, not an agent act | gaia-skill-tree `registry/arbor/README.md` (`gaia.hh-acceptance/v1`) |
| Replication of each probe row beyond one fixture | `<state>` | PREREG-COMMON, Stopping |

## Notes for the curator

Where a probe observation and an R1 prediction point different ways, list it here with both
sources. This is input for a later rubric review (`r1-seed-set.md` section 7 keeps the divergence
ledger); it changes no label.

---

## Qualification variant

Use this in place of the template above when the subject is a qualification fixture (a study whose
`protocol.json` has `study.kind: qualification`). Copy it to
`experiments/<exp>/arbor-proposal/stamp-rows-fixture-<fixture>.md`. A fixture has no registry id, no
Arbor pin and no R1 labels, and its instrument maps to no rubric row, so the worksheet has **no
rows**: an empty table is the correct, complete answer, not a gap. It records the pipeline result
on one line and is never imported.

> **R1 PREDICTION FRAMEWORK, WITH PROBE OBSERVATIONS.** Nothing here is a stamp, a measured
> stamp-row value or a benchmark result. The prediction column repeats R1 hand labels
> (`docs/skill-heaven/r1-stamp-rubric.md`, `docs/skill-heaven/r1-seed-set.md`). The probe column
> repeats contrasts from one workstation (workstation smoke evidence, B5) on one fixture per
> construct. No Hell-Heaven stamp exists or can be issued today.

**Skill:** none. Subject `qualification/<fixture>`, a test fixture (SKILL.md under the experiment's
`skills/` source, hashed in `hashes.json`); not a registry id, no Arbor pin.
**Runtime scope of every probe row:** Claude Code `<version>` print mode, one user turn, model
`<id>`, effort `<effort>`, arbor-lab posture `<launchPosture>`, preflight receipt `<path>`.
**Drafted by:** `<agent, session>`. **Status:** qualification only, never imported.

### Rows

No rows: a qualification fixture has no R1 prediction and its instrument (`<instrument id>`) maps
to no rubric row.

| Row | R1 prediction (source) | Probe observation, workstation smoke | Contrast and receipt draft | Why this instrument speaks to this row | Gate status of the cell |
|---|---|---|---|---|---|

Pipeline record (not a row): `<contrast>`, `<primary outcome>`, `<word from the fixed list>`, with
per-arm counts (placebo `<k>` of `<n>` anchors and `<k>` of `<n>` matrix trials, skill arm `<k>` of
`<n>`); gate `<PASS / FAIL>`, run `<normally / under NEGATIVE_CONTROL_OVERRIDE>`. Receipt draft
`<path>`. A fixture built so that the skill is necessary is saturated by design (placebo 0 of n)
and always runs under the pre-registered override; write that, not a row value.

### Gates still missing before any stamp

| Gate | State today | Source |
|---|---|---|
| A published Hell-Heaven result payload contract | missing (gaia-research#207); gaia-skill-tree publishes only the provenance and acceptance envelopes | PROGRAM.md section 1; gaia-skill-tree `registry/arbor/README.md`, contract 6 |
| Benchmark arms on clean sandboxed harness installs | missing: these probes ran on a workstation | RATIFICATION B5 |
| Two independent labelers on all fifteen rows, with the agreement protocol and controls | not applicable: fixture has no labels | `r1-stamp-rubric.md` section 7 |
| Curator acceptance of the result | not applicable: a qualification result is never imported | gaia-skill-tree `registry/arbor/README.md` (`gaia.hh-acceptance/v1`) |
| Replication of each probe row beyond one fixture | not applicable: no rows | PREREG-COMMON, Stopping |

### Notes for the curator

None: no R1 prediction exists for a fixture.
