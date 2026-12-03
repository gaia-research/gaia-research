---
name: gaia-arbor-hypothesize
description: >-
  Turns a ranked Arbor candidate into one testable claim. Prefers a claim already declared in
  Arbor; otherwise drafts a single-skill or edge declaration for a curator to admit, with
  conditions that state the arms as they will run, a falsifier and the owner-first attribution
  pattern, and maps the interaction archetype to one of the seven relations and the smallest valid
  arm set. Declaration-first: the draft is committed before the first trial that tests it. Use for
  "write the hypothesis", "draft an Arbor declaration", "what relation is this pair".
---

# gaia-arbor-hypothesize

Stage 3 of `gaia-arbor-full-pipeline`. The output is a claim an experiment can falsify, pinned by
digest. The contracts are in gaia-skill-tree `registry/arbor/contracts/`
(`expert-declaration.schema.json`, `edge-declaration.schema.json`); doctrine and attribution are in
gaia-skill-tree `registry/arbor/README.md` ("Doctrine"). Worked example: the two edge drafts in
gaia-skill-tree `founder/reports/arbor-i-research-2026-12-03/arbor-proposal/edge-declarations/`.

## When to use

- The top `queued` row of `queue.json` has no experiment yet.
- A pair arm is planned and no edge declaration covers it.

## Inputs

- The queue row (subject or ordered pair, archetype, candidate claim, instrument).
- The pinned skill bytes you will run (`repository@commit:path`, SKILL.md sha256) and the
  canonical `contentSha256` of each endpoint from the Arbor pin.

## Preconditions

- The row passed all four gates in `gaia-arbor-candidates`.
- You have read each skill's own text in full at the pinned commit (who owns which step, stop
  rules, what it calls, what it needs from the harness; pair runbook, section 1 item 4).

## Steps

1. **Look for an existing claim first.** `gaia dev arbor status --subject <id>` lists the
   subject's declarations and claim ids. If a declared claim predicts an endpoint your instrument
   can observe, use it: record `declarationSha256`, `claimId`, `facet` (or `relation`) for the
   protocol's `arborTarget`. Stop here; no drafting.
2. **Otherwise draft one declaration** in the contract shape:
   - single skill: `gaia.arbor-expert-declaration/v1`, one claim with `facet` `human-led` or
     `model-led` (independent, non-exclusive; RATIFICATION A1);
   - ordered pair: `gaia.arbor-edge-declaration/v1`, `pair.from` and `pair.to` with their
     `contentSha256`, one claim with a `relation` from the seven: `stabilizes`, `amplifies`,
     `conflicts`, `recovers`, `compresses-after`, `unlocks`, `duplicates`.
3. **Pick the relation from the archetype** with the table in CANDIDACY section 4 (shared duty to
   `duplicates`, authority clash to `conflicts`, guard to `stabilizes`, repair to `recovers`,
   enabler to `unlocks`, compressor to `compresses-after`, super-additive to `amplifies`; order is
   a condition on the declared relation, not a relation). The same row gives the smallest valid
   arm set and the primary endpoint; hand both to `gaia-arbor-experiment-plan` and, for pairs,
   `gaia-arbor-pair`.
4. **Write `conditions` as the arms will run.** Name the runtime posture in words (single user
   turn, what is installed, what is named, whether a person answers). Arms run through the
   canonical launcher `claude-zero-bench` (H8): fresh configuration, private TMPDIR, OS confinement,
   posture `dontAsk-allowlist`, skills admitted as the plugin `heaven-set`, harness version recorded
   per run and not pinned; say so rather than describing a personal setup. Arbor I Amendment 3 item 11:
   "Their conditions state the arms as run." If a claim needs a person present and the run is one
   unattended turn, say so; the recommendation will be capped (Amendment 3 item 8).
5. **Write the falsifier into `rationale`.** One sentence: the observable that would count against
   the claim (for example "a source edit before any approval in the skill arm"). Quote the skill
   lines the claim rests on, with line numbers, as the edge drafts do.
6. **Attribution** (Tree README, "Attribution"): `authority.actor` names the skill owner(s) as
   primary attribution, the drafting agent and session as supporting author, and governance
   separately; `authority.basis` states the tier ("source-declared; not benchmark-observed; not
   governed-interpreted") and cites `<owner>/<repo>@<40-hex commit>:<path> (sha256 <64-hex>)` so
   `lint` finds the source.
7. **Check the draft read-only** in the Tree:
   `PYTHONPATH=src python3 -m gaia_cli dev arbor check <absolute draft path>` and
   `PYTHONPATH=src python3 -m gaia_cli dev arbor lint <absolute draft path> --strict --json`.
   **Two different sha256 values exist; do not mix them up.** The protocol's
   `arborTarget.declarationSha256` is the declaration's *canonical digest*: the `digest` field of
   `lint --json` (for example `... lint <draft> --json | python3 -c "import json,sys;
   print(json.load(sys.stdin)['digest'])"`). `check` and every receipt resolve that digest. The
   sha256 of the file bytes (`shasum -a 256 <draft>`) is a different number; it is recorded only in
   the amendment line, as the identity of the committed file. A file sha256 in `arborTarget` passes
   lint and fails `check`.
8. **Commit before the first trial.** Home of the draft:
   - **Research side (always; the Tree is read-only for stages 1 to 9):**
     `experiments/<exp>/arbor-proposal/declaration-draft.<subject-slug>.json` in gaia-research, or
     `experiments/<campaign>/arbor-proposal/` when several experiments share it. Commit it there with
     a dated pre-registration amendment carrying both numbers (canonical digest and file sha256)
     before the first matrix trial of any experiment that tests it (single arms included: they
     decide the "better single").
   - **Tree copy (a lead action, outside this pipeline's write scope):** the lead may later copy the
     same bytes to gaia-skill-tree `founder/reports/<campaign>/arbor-proposal/`; the canonical digest
     does not change. Until a declaration is in the Tree store, `check` on it and on any receipt
     that cites it fails with "missing declaration"; `lint` passes with a note.
   The draft stays a draft; admission is `gaia-arbor-ingest`, by a Verifier.

## Outputs

- Either: `arborTarget` values (declarationSha256, claimId, facet or relation) for the protocol.
- Or: a declaration draft JSON under gaia-research `experiments/<exp>/arbor-proposal/` (the Tree
  copy is a later lead action), and the amendment line with its canonical digest and file sha256 in
  the pre-registration.
- A qualification study (`gaia-arbor-full-pipeline`, "Qualification study") drafts its fixture
  declaration the same way, under subject `qualification/<fixture>`; it is never admitted.

## Failure states

- **`check` fails with "missing declaration" on a receipt draft.** Its `declarationSha256` is a
  file sha256, or the declaration is not in the Tree store yet. Compare it with `lint --json`
  `digest`; correct `arborTarget` by a dated amendment and regenerate the draft with `lab-receipts`.
  Never edit a receipt by hand.
- **`check` fails with an unknown subject or pin mismatch.** The `contentSha256` is not the
  canonical pin. Re-read it from `gaia dev arbor status --subject <id>`; never edit the pin to fit.
- **`lint` warns that the basis has no source citation.** Add the exact
  `repository@commit:path (sha256 …)` string.
- **No relation fits.** The pair is not a candidate yet. Return it to the queue as `parked` with
  the reason; do not invent a relation.
- **The claim can only be stated as output correctness or taste.** It is outside what a stamp or
  a receipt can certify (rubric preamble items 4 and 6). Park it.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline`. An agent drafts declarations; it never imports one, and
never imports or authors an interpretation (H5). A draft written after trials that test it is not
declaration-first and must be disclosed as such.

## Ownership

gaia-skill-tree owns declarations (they are ledger sources). gaia-research owns the reasoning that
picks the claim, because the claim must fit an instrument this repository can build.

## Next stage

`gaia-arbor-experiment-plan`.
