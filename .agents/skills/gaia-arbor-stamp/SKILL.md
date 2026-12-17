---
name: gaia-arbor-stamp
description: >-
  Turns verified Arbor experiment results into proposals and nothing more: conclusion-free receipt
  drafts (lab-receipts, checked with gaia dev arbor lint and check), an interpretation DRAFT that
  applies the recommendation rule of the Arbor I pre-registration (Amendment 3 items 7 and 8), and
  a stamp-row worksheet that sets R1 rubric predictions beside workstation probe observations and
  lists the gates still missing for any stamp. It never issues an interpretation or a stamp. Use
  for "draft the receipts", "propose an interpretation", "map results to stamp rows".
---

# gaia-arbor-stamp

Stages 8 (interpretation proposal) and 9 (stamp-row proposal) of `gaia-arbor-full-pipeline`. The
name says where the work points, not what it does: no stamp exists, none can be issued today, and
an Arbor interpretation is a human curator act (H5). This skill drafts.

## When to use

- `gaia-arbor-verify` is done for the experiment: review lists answered, decision ledger written,
  recount matches.

## Inputs

- `experiments/<exp>/protocol.json`, `hashes.json`, gate files, `analysis/` outputs.
- The decision ledger and the report disclosures.
- `docs/skill-heaven/r1-stamp-rubric.md` and `docs/skill-heaven/r1-seed-set.md` for the worksheet.

## Preconditions

- The analysis code is committed and recorded (H4); the recount agrees.
- Every contrast's target declaration is committed (in gaia-research `arbor-proposal/` with its
  canonical digest in an amendment; `gaia-arbor-hypothesize` step 8). `check` passes only once the
  declaration is in the Tree store; until the lead copies it there, `check` fails with "missing
  declaration" and the draft is listed as pending, not fixed.

## Steps

1. **Draft receipts**, from the gaia-research root:
   `scripts/arbor-lab/tools/lab-receipts experiments/<exp>/protocol.json --model <id> [--runner "<who led>"]`
   (add `--instruments-root <root>` for a fixture instrument).
   It runs the analysis first, then writes one draft per contrast whose `arborTarget.kind` is
   `single` or `edge` and carries `declarationSha256` and `claimId`:
   `arbor-proposal/<contrast>.<model>.receipt.json` (`gaia.arbor-benchmark-receipt/v1`) or
   `.edge-observation.json` (`gaia.arbor-edge-observation/v1`). Other contrasts (the sham, suite
   context) go to `arbor-proposal/PENDING.md`; drafts that cannot be built, and drafts written while
   the gate is not PASS, are explained in `arbor-proposal/NOTES-<model>.md`. Receipts carry
   measurements and differences only; words and intervals stay in the summary.
2. **Check each draft read-only** in the Tree checkout:
   `PYTHONPATH=src python3 -m gaia_cli dev arbor lint <absolute draft path> --strict` and
   `PYTHONPATH=src python3 -m gaia_cli dev arbor check <absolute draft path>`.
   Fix nothing by hand in a draft: a defect goes back to the tool with a dated note. A
   qualification study's draft (`<contrast>.<model>.qualification.receipt.json`) is checked with
   `lint --strict` only; `check` fails by design (the subject is not a registry skill) and is
   recorded, and the draft is never imported (`gaia-arbor-full-pipeline` step 5).
3. **Write the interpretation DRAFT**: `experiments/<exp>/arbor-proposal/INTERPRETATION-DRAFT.md`,
   headed "DRAFT, not an interpretation; the curator decides". One section per declared claim or
   edge: target (declaration sha256, claim id), receipt draft paths, the primary-row and
   sensitivity-row words with per-arm counts, the joint endpoint, the named-versus-sham contrast,
   activation counts, exclusion and contamination counts, the conditions realised, and one
   labelled recommendation chosen by these rules (Arbor I PREREG-COMMON Amendment 3 items 5, 7, 8):
   - Only `inconclusive` or "no interpretation" (support stays `expert-declared`, receipt attached).
     Never `benchmark-confirmed`, `benchmark-qualified` or `benchmark-revised` from workstation runs.
   - Only the primary endpoint of a contrast that targets a declared claim or edge can move a
     recommendation. A reading must hold in the primary row and the sensitivity row, and the joint
     endpoint must move with the primary.
   - Where the primary is `difference-observed`: state the observed direction and its full scope
     (runtime, model, effort, fixture, workstation smoke evidence) and name a replication on clean
     sandboxed installs as the step that could support `benchmark-qualified` or
     `benchmark-revised`. If named-versus-sham does not point the same way or is not itself
     `difference-observed`, say that the effect of being told to use a skill is not excluded.
   - Where a claim's stated condition was only partly realised (a person present, answering,
     approving, reachable), the recommendation is at most `inconclusive`; an observed build, edit or
     executed step in the skill arm is reported as an observation of the claim's falsifier under the
     unattended single-turn condition, quoting the unmet clause.
   - No support for `duplicates` (`gaia-arbor-pair`).
   - A cell whose gate failed: no claim-direction contrast; the saturation is the finding. Name the
     cell's fixture-suitability class (summary `.gate.suitability`): only `informative` supports a
     claim-direction reading; records run under `NEGATIVE_CONTROL_OVERRIDE` support departure and
     cost statements only.
   - Evidence classes are smoke at most. A record made from launch receipt v2 says
     `workstation smoke evidence (claude-zero-bench launch-receipt/v2; confinement <verdict>; b5
     not-established)`: B5 (clean sandboxed installs) is not established; write that verbatim, never
     as a met gate, and never present an `asserted` isolation check as measured. A record's class
     `sandboxed-candidate (claude-zero-bench); B5 qualification pending founder` comes from a v1
     receipt (an earlier launcher release); receipt v2 withdrew it because it overstated isolation,
     so read it as smoke and name it as an earlier-release class.
4. **Write the stamp-row worksheet** from `stamp-row-worksheet.md` (sibling file) to
   `experiments/<campaign>/arbor-proposal/stamp-rows-<skill-slug>.md`: per relevant rubric row, the
   R1 prediction with its source and the probe observation labelled "workstation smoke", side by
   side, never merged; then the gates still missing for any stamp: no published result payload
   contract, no B5 clean sandboxed installs, fewer than two independent labelers, no curator
   acceptance. A qualification study uses the worksheet's **qualification variant** (end of the
   same file): subject `qualification/<fixture>`, no rows (a fixture has no R1 labels and maps to
   no rubric row), one "pipeline record (not a row)" line, and the label-dependent gates marked
   not applicable. An empty row table is then the complete answer, not a gap.
5. **Stop at "ready for review"** (H7). List the drafts, their lint and check output, and open
   questions in the campaign report.

## Outputs

- `experiments/<exp>/arbor-proposal/*.receipt.json`, `*.edge-observation.json`, `PENDING.md`,
  `NOTES-<model>.md` (tool-written).
- `experiments/<exp>/arbor-proposal/INTERPRETATION-DRAFT.md`.
- `experiments/<campaign>/arbor-proposal/stamp-rows-<skill-slug>.md`.

## Failure states

- **`check` fails on the declaration reference.** The declaration is not committed in the Tree.
  Commit the draft there first (lead), or list the receipt as pending.
- **`lint` warns about conclusion-style words.** A receipt must be conclusion-free; the source of
  the word is a definition string. Fix it in the tool or the protocol text with a dated note.
- **`PENDING.md` says contrasts "cannot be drafted" although every draft was written.** It is a
  fixed header the tool always writes; with no pending contrast it is empty of rows and means
  nothing. List the drafts that exist in `arbor-proposal/`.
- **`lab-receipts` writes no draft and a NOTES line.** Read the reason (no counting trial in an arm,
  launch posture differs between trials, missing artifact). Do not hand-build the draft.
- **Pressure to recommend more than `inconclusive`.** The rule above is fixed; anything else is a
  founder question, written as one.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline`, H5 above all: no `gaia.arbor-interpretation/v1` or
`gaia.arbor-edge-interpretation/v1` record is authored, no `import` is run, no stamp or stamp-row
value is written.

## Ownership

gaia-research owns the drafts and the worksheet: they are proposals built from research records.
Admission and interpretation belong to gaia-skill-tree and its curator.

## Next stage

`gaia-arbor-ingest` in gaia-skill-tree (ledger ingest, by a Verifier), then `gaia-arbor-publish`,
then founder review.
