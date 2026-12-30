<!-- Draft comment for gaia-research#207. Not posted; the lead posts it. Proposal only; decides nothing. -->

## Result payload contract: working proposal, revision 2 (2026-12-03)

The founder approved the payload proposal as a **working proposal** on 2026-12-03 (ruling S3: develop and review it; not schema ratification). Revision 2 reconciles the whole Research-to-Arbor contract and is ready for review:

- Proposal: `docs/research/hh-result-payload-proposal.md`
- Draft schema: `docs/research/hh-result-payload.proposed.schema.json` (id `gaia.hh-result/v1` is a placeholder)
- Examples: `docs/research/hh-result-payload.examples/` (a prediction record, and the same rows wrongly claimed as a stamp candidate, which the rules reject)
- Proposal checker: `scripts/hh-result-proposal/check.py` (an illustration; not wired into CI)

On draft PR #349 (branch `research/arbor-i-campaign-20261203`). No stamp exists and nothing here is ratified.

Launch receipts are now defined: Claude Zero Bench (B7, gaia-research/gaia-skill-heaven#311) writes `gaia.claude-zero-bench.launch-receipt/v2`, whose `b5.status` is the field a stamp candidate needs to show `established`. On the current workstation backend every receipt says `not-established`, so no result can be a stamp candidate yet.

**What it proposes, in one paragraph.** Research publishes one closed record per skill pin. `gaia.hh-acceptance/v1.resultDigest` is the Tree canonical digest of that record, and `indexVersion` is its schema id. Neither Tree envelope changes. The record carries the fifteen R1 rows, the derived verdicts and no continuous number (Q3: no score in v1). It holds one `results[]` entry per **recorded** scope (harness version and binary hash, model, effort, launcher, launch receipts, freeze ids), so applicability is the recorded set, with no pin and no inference to other versions. Rows cite trial evidence by receipt digest, summary digest, contrast, word, calibration class and n; intervals stay in the research summary. A stamp candidate needs Claude Zero Bench launch receipts (B7), clean sandboxed installs (B5), two or more labelers, and informative clean evidence on every load-bearing row. Anything else is a prediction record and never projects. The Tree would store the payload bytes as an immutable source, re-derive the verdicts itself, and project only verdicts and scope; it fails closed to `unavailable-unsupported-payload` otherwise. Q4 (compaction) stays open, unmeasured.

**Found while reconciling (details in the proposal, §3 and §5):**
- All 27 draft Arbor receipts are cited by file digest in the campaign manifest and in revision 1. The Tree stores records under a canonical JSON digest, and the two differ for every one of them. Revision 2 uses the canonical form.
- `gaia.hh-acceptance/v1` keeps one active acceptance per skill pin, so one-scope-per-record would show only one model or version at a time. Hence `results[]`.
- The Tree receipt contract records the harness version only inside free text, and arbor-lab writes no `hh-ledger/v1` records, so `gaia.hh-observation-ref/v1.ledgerRecordDigest` has no producer for current trials.

**Decisions requested from the founder** (full wording in proposal §14):
1. Name and home of the record; whether the Tree vendors the schema or mirrors it.
2. The relation to `hh-stamp/v1` (its `confidence` field conflicts with Q3), and whether the Tree re-derives verdicts independently.
3. Whether prediction records may be published at all.
4. Who may label a row `probe-observation-clean`, and where transcripts are retained.
5. Whether `static-inspection` rows may be load-bearing in a stamp.
6. This small record vs the richer result profile in gaia-skill-tree `founder/ENDGAME - SCHEMA.md` §9.
7. Several scopes per skill: `results[]` in one payload, or an acceptance keyed by scope (a Tree change).
8. Re-verification needed for a new harness version or model, and whether a verdict measured on another version may be shown, disclosed.
9. Ledger of record: should launcher-made trials also append `hh-ledger/v1` records?
10. Whether the Tree receipt contract needs a structured harness version (and interval) in a v2.
11. Whose adjudication may resolve labeler disagreement for a stamp candidate.

Nothing in this comment, the proposal or the branch changes a ratified entry, a Tree contract, the R1 rubric or the ledger.
