---
name: gaia-arbor-candidates
description: >-
  Discovery and candidacy for the Arbor research pipeline. Reads what Arbor already knows (gaia dev
  arbor status --json in a gaia-skill-tree checkout, the published docs/graph/arbor files), applies
  the four candidacy gates and the D/U/S/P/C score of CANDIDACY.md, computes each loop key, and
  writes a ranked, reasoned queue file. Use for "which skills should Arbor test next", "rank these
  candidates", "is this pair worth an experiment", "refresh the Arbor queue".
---

# gaia-arbor-candidates

Stages 1 (discovery) and 2 (candidacy) of `gaia-arbor-full-pipeline`. The method is
`experiments/arbor-i-campaign/CANDIDACY.md`; this skill says how to apply it and what to write down.
It does not restate the score definitions: read CANDIDACY sections 1, 2, 3 and 6 before scoring.

## When to use

- Before any new experiment, to pick the next targeted loop (RATIFICATION A2: one loop at a time,
  never a bulk matrix).
- When Arbor records drift on a pinned subject, to mark loops stale and re-queue them.
- When Skill Heaven runtime observations suggest a skill or pair is uncertain or often co-summoned.

## Inputs

- A gaia-skill-tree checkout at a known commit; a gaia-research checkout.
- Optional scope: a skill id, an ordered pair, a question family, or the existing
  `experiments/<campaign>/queue.json`.
- Optional governed runtime observations from gaia-skill-heaven (counts only, with their source).

## Preconditions

- The status verb runs: `PYTHONPATH=src python3 -m gaia_cli dev arbor status --help` in the Tree.
- You know which instruments exist and which cells have a PASS gate, that is a fixture-suitability
  class `informative` (`scripts/arbor-lab/instruments/`, `experiments/*/gate-*.json`; the roll-up
  `experiments/arbor-i-campaign/results/rollup.md` labels every cell invalid, saturated,
  inconclusive or informative). A saturated cell is not a candidate for the same claim direction.
- Every trial a queued row leads to is launched by `claude-zero-bench` (H8); a row whose arms the
  launcher cannot express (arm kinds placebo, sham-skill, single-skill, skill-pair,
  ordered-composition, suite) is parked with that reason.

## Steps

1. **Snapshot what Arbor knows.** In a gaia-skill-tree checkout that you may read (ask the lead
   which one; never a checkout another agent is working in):
   `git rev-parse HEAD` then
   `PYTHONPATH=src python3 -m gaia_cli dev arbor status --json > <scratch>/arbor-status.json`
   and for each subject of interest `... dev arbor status --subject <skill id>`. Copy the JSON to
   `experiments/<campaign>/discovery/arbor-status-<treeCommit12>.json`. Read the sections
   `researchBacklog` (claims and edges with no observation), `awaitingCurator`,
   `staleOrInapplicable`, `declarations`, `edges`. Read the published projection for
   applicability and edges: `docs/graph/arbor/runtime/`, `docs/graph/arbor/edges.json`,
   `docs/graph/arbor/skill-index.json`. Applicability values mean what
   `registry/arbor/README.md` ("Behavioural identity and applicability") says; do not reinterpret.
2. **List candidates as tuples** `(subject or ordered pair, claim, conditions, instrument)`.
   Prefer claims already declared in Arbor (declaration-first is met by history). A subject with no
   instrument is not a candidate yet; record it with `parkedInto: needs-instrument`.
3. **Apply the gates** G-ID, G-APP, G-RUN, G-MEAS (CANDIDACY section 1). For G-APP compare the
   upstream bytes you would run with the baseline the declaration cites (`repository@commit:path`
   and `sha256` in the claim's `authority.basis`); a gap is recorded as a version condition or the
   row is parked `needs-baseline-observation`. A failed gate parks the row with its reason. The one
   exception is a qualification study of the pipeline on a non-registry fixture: its row is
   `state: qualification` with G-ID `waived (qualification)` and the subject
   `qualification/<fixture>` (`gaia-arbor-full-pipeline` step 5); it never becomes a research row.
4. **Score** D, U, S, P, C as 0, 1 or 2, each with a one-line reason from an inspectable fact
   (a line of the skill text, a status section, a gate file). Singles score P = 1. Semantic
   similarity of two descriptions only feeds P; it never raises D, U or S (similar descriptions
   predict co-retrieval, not interaction). Priority = D + U + S + P - C. No weights, no fractions.
5. **Name the archetype for pairs** (CANDIDACY section 4) so `gaia-arbor-hypothesize` and
   `gaia-arbor-pair` can derive the relation and the smallest valid arm set.
6. **Reserve the wildcard.** One loop in five is a wildcard pair from two different functional
   clusters, picked by sorting `sha256(fromPin + toPin + campaignId)` over gated pairs (CANDIDACY
   section 3). Mark it `"wildcard": true`.
7. **Compute loop keys** for rows that have an instrument, from the gaia-research root:
   `python3 -B .agents/skills/gaia-arbor-candidates/loopkey.py --pins <pin>[,<pin>] --claim <claim id> --instrument scripts/arbor-lab/instruments/<family>/<id> --model <id> --effort <effort> --json`
   (or `--hashes experiments/<exp>/hashes.json` for a frozen experiment; both give the same key).
8. **Apply queue discipline** (CANDIDACY section 6): skip a row whose loop key already has a
   research receipt draft or an admitted receipt. Qualification rows are exempt in both
   directions: a `qualification` row is never skipped (two qualification studies of one fixture,
   claim, instrument, model and effort share a key by construction), and a qualification draft
   (`*.qualification.receipt.json`) never counts as the receipt that skips any row; for every subject in the snapshot's
   `subjects.inapplicable` with `instructionStatus: instruction-changed` (or a pin that differs
   from the row's pin), mark its rows `stale` and re-queue them as new rows with U raised by one (capped at 2).
   Runtime observations may raise U or P for a row, with the source written in the reason; they
   never write a receipt and never change support.
9. **Write** `experiments/<campaign>/queue.json` in the format of `queue-format.md` (sibling file),
   sorted mechanically. Report the top rows and every parked row with its reason.

## Outputs

- `experiments/<campaign>/discovery/arbor-status-<treeCommit12>.json` (the snapshot).
- `experiments/<campaign>/queue.json` (ranked rows with gates, reasons, loop keys, states).

## Failure states

- **`status --json` prints a traceback.** Run from the Tree root with `PYTHONPATH=src`; if it still
  fails, record the error and stop. Do not reconstruct the ledger by reading source files by hand.
- **A skill is not found in the registry.** Search unglobbed (`find registry -name '<slug>*'`);
  a truncated listing once gave a false "not in the registry" (pair runbook, section 1).
- **No instrument fits any top candidate.** Park them `needs-instrument`; commissioning one is a
  stage-4 task (`gaia-arbor-experiment-plan`), not a reason to lower G-MEAS.
- **A row would need a construct on the rubric's "not measurable today" list** (output
  correctness, taste, pairwise composition certification): it fails G-MEAS.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline` apply. In particular: the queue is a ranking with reasons,
not a claim about any skill (H5), and nothing here runs a model.

## Ownership

gaia-research owns candidacy, because the queue decides which research runs. The facts it ranks
come from gaia-skill-tree (read-only here). Skill Heaven may only raise U or P.

## Next stage

`gaia-arbor-hypothesize` for the top `queued` row.
