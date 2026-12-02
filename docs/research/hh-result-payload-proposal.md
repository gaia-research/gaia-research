Status: PROPOSAL, DRAFT 2026-12-03. Explains and proposes; decides nothing. No stamp exists; nothing here is ratified.

# Proposal: a Hell-Heaven result payload the existing Arbor envelopes can carry

Per `founder/README.md` rule 2 this document never decides. It changes no ratified entry, no closed Arbor contract and no rubric row. The record id `gaia.hh-result/v1` is a **placeholder**; the founder names it. Everything measured in the Arbor I campaign is workstation smoke evidence (B5). An Arbor interpretation, and any stamp acceptance, is a human curator act.

Companion file: `hh-result-payload.proposed.schema.json` (draft-07, closed objects), same folder.

## What this answers
gaia-research#207 asks four questions. Q1 and Q2 are settled: consumers read `gaia.arbor-runtime/v1`, and HH sits inside Arbor as a separate `lenses.hellHeaven` lens without extending the closed `gaia.arbor-profile/v1` (founder decision 2026-09-06). What remains is the result payload itself, its relation to `hh-stamp/v1`, Q3 (does a continuous 0-100 score survive) and Q4 (compaction, unmeasured). FOUNDER-REVIEW 2026-12-03 §1 names the missing payload contract as one of two things between tonight's work and any stamp (the other is a clean sandbox route under B5). This proposal addresses the payload and Q3 only. Q4 stays open: no compaction evidence exists and none is claimed.

## Where the record fits, with no change to any closed contract
- `gaia.hh-acceptance/v1` (Tree) already carries `subject`, `authority`, `indexId: hell-heaven`, `indexVersion`, `resultDigest` (sha256) and `observationRefs` (digests of `gaia.hh-observation-ref/v1`). It does not say what `resultDigest` points at.
- Proposal: `resultDigest` is the sha256 of the canonical bytes of one `gaia.hh-result/v1` record, owned and published by research. `indexVersion` names the result schema (`gaia.hh-result/v1`). Neither Tree envelope changes.
- Today the runtime lens (`src/gaia_cli/arbor.py`, the `hellHeaven` branch) projects `absent-no-accepted-record`, and for any accepted envelope `unavailable-unsupported-payload` with `result: null`, because the payload is unknown. That stays true until the Tree-side changes below land.

## The record (proposed fields)
| Field | Content |
|---|---|
| `schema` | `gaia.hh-result/v1` (placeholder) |
| `recordKind` | `prediction-record` or `stamp-candidate` (rules below decide which a record may claim) |
| `subject` | `{id, contentSha256}`, the same pin as the acceptance envelope and the runtime aggregate |
| `instruction` | `{repository, commit (40 hex), path, sha256}` of the SKILL.md actually exercised |
| `scope` | `harness {name, version}`, `model`, `effort`, `launchPosture`, `environmentClass` (`clean-isolated`, `partially-isolated`, `native-configured`, `contaminated-or-unknown`, as in the evidence-classification proposal), and **`cleanSandboxedInstalls` (boolean)**: did the arms run on clean sandboxed installs. B5 makes this the stamp gate, so it is an explicit field, not an inference. One record = one scope tuple. |
| `rubric` | `{id: r1-stamp-rubric, pin {repository, commit, path, sha256}}`; the rubric has no version string of its own, so it is pinned by bytes |
| `rows` | exactly H1-H5, S1-S5, U1-U5; each `{value: pass|fail, evidenceClass, references {receiptDigests[], ledgerRecordDigests[], worksheetSha256?}, note?}` |
| `environmentGateVerified` | boolean; the R1a input that separates `@max` from `@xhigh` |
| `denyList` | `{status: no|deny-listed|deny-list-adjacent, class}` with the four classes of rubric §5 |
| `verdicts` | `heavenNative` (bool), `hellSafeTier` (`low..max` or null), `ultraReady` (bool), `primary` (`none` or one stamp), `qualifiers` (environment, scope-of-validity, composition-unverified, taste-dependent) |
| `labelers` | `count` (integer) and `agreement {status, rowsAgreed (integer 0-15 or null), verdictsAgreed (bool or null)}` |
| `preparedAt`, `preparedBy` | provenance of the record, not of any acceptance |

Evidence classes, closed list, weakest to strongest: `prediction-from-inspection`, `static-inspection`, `probe-observation-smoke`, `probe-observation-clean`, `benchmark-trial`. They map onto the rubric's split (INSP, PRED) and onto B5 (smoke vs clean).

## Q3: no score in v1
The record carries **no continuous number of any kind**: no 0-100 score, no polarity float, no confidence, no weight. The schema contains no `number` type; the only numbers are integer counts (labelers, rows agreed). Reasons:
1. The rubric forbids it: "Every dimension row is binary ... No floats, no ordinals, no weighted sums" (§1), and verdicts are derived set membership (§3).
2. No consumer reads one. Skill Heaven's ladder carries no per-rung number, and its INV-1/INV-12 forbid a master score (issue 207, 2026-10-03 reconciliation).
3. A score would need a formula and units nobody has ratified, and tonight's data cannot calibrate one: on five of six behaviours the baseline was already at ceiling (FOUNDER-REVIEW §1).
Proportions measured in trials stay in the receipts they came from and are reached by digest. A later version may add a score; that would be a new schema id and a founder decision, not a field added to v1.

## Validity rules a checker would enforce
1. **Schema**: the record validates against the closed schema.
2. **Derivation**: `verdicts` must equal the rubric's derivation from `rows`, exactly:
   - `heavenNative` = all of H1-H5 pass (§3.1); `ultraReady` = all of U1-U5 pass (§3.3).
   - `hellSafeTier` = the S-prefix bijection (R1a): S1 fail → null; S1 → low; S1-S2 → med; S1-S3 → high; S1-S4 → xhigh; S1-S5 → max only if `environmentGateVerified`, else xhigh.
   - `denyList.status = deny-listed` forces `hellSafeTier = null` at every bit pattern (T8).
   - `primary = none` iff no stamp derives; otherwise exactly one earned stamp, chosen by §3.4 (most rows at the strongest evidence class within each earned stamp, then precedence heaven-native → hell-safe → ultra-ready). The checker recomputes it.
   - qualifiers never change a derived value; an `xhigh` tier requires `composition-unverified` (§6); an S4 fail with a derived tier requires `environment`.
3. **Prediction record**: a record with any row at `prediction-from-inspection` or `probe-observation-smoke` is a prediction record. It must say `recordKind: prediction-record` and can never be accepted as a stamp.
4. **Stamp-eligible**: `recordKind: stamp-candidate` requires `scope.cleanSandboxedInstalls = true`, `scope.environmentClass = clean-isolated`, every load-bearing row at `probe-observation-clean` or `benchmark-trial`, and `labelers.count >= 2` with agreement measured (rubric §7). Load-bearing rows are those whose value decides an earned verdict (all five rows of a conjunction stamp; the S-prefix plus the first failing S-row for hell-safe). Rows that are `static-inspection` by nature (for example H1, U5) are the founder's question 5 below; this proposal does not decide whether they may count.
5. **Pins agree**: `subject` equals the acceptance envelope's `subject`; every `receiptDigests` entry resolves in the ledger; the scope's harness and model match the referenced observation refs.
6. **Fail closed**: unknown `schema`, unknown enum value or extra field → reject.

## Tree-side changes this would need (described, not implemented)
**A. Lens result schema.** Add one closed contract in the Tree (name for the founder; for example `gaia.arbor-hh-lens-result/v1`) for what `lenses.hellHeaven.result` holds when `status = present`: the subject pin, `resultDigest`, `indexVersion`, `recordKind` (only `stamp-candidate` may project), the four verdict fields and qualifiers, `scope`, and the acceptance digest. Rows stay in the research record and are reached by digest; the lens carries verdicts and conditions, as Skill Heaven needs them.
**B. Lens status `present`.** `hellHeavenLens.result` is `{"type": ["object","null"]}` today and the status enum already contains `present`. The change is in `arbor.py`: when an accepted envelope's `indexVersion` is a known result schema and the record at `resultDigest` resolves, validates, re-derives and is stamp-eligible, emit `present`; otherwise keep today's statuses. Fail closed:
- unknown `indexVersion`, missing or non-validating record, digest mismatch, failed re-derivation, or a prediction record → `unavailable-unsupported-payload`, `result: null` (exactly today's behaviour);
- subject pin mismatch → `absent-subject-version-mismatch`; superseded acceptance → `absent-superseded`.
**Replay.** The lens is a pure function of envelopes plus research records addressed by digest. Deleting every generated HH artifact and rebuilding must reproduce the same projection (ENDGAME §16). The Tree would vendor or fetch the record by digest and verify bytes before use; it never trusts a cached verdict.
**Migration.** No existing record changes. Every accepted envelope in the store today (none operationally) keeps projecting `unavailable-unsupported-payload` until its `resultDigest` resolves to a valid v1 record. A v2 payload is a new `indexVersion`; a reader that knows only v1 fails closed on it. Supersession uses the envelope's existing `supersedes`.
**What Skill Heaven would read.** Today nothing in Skill Heaven reads a stamp; the HH lens is always absent or unavailable, and its band judgment reports `direction-unavailable`. After A and B it would read only `lenses.hellHeaven` from the pinned, digest-verified runtime cache, use a verdict only when `status = present` and the subject pin matches the installed skill, and render `primary` in single-slot surfaces with the qualifiers and scope beside it. It would never compute a verdict itself.

## Worked example: obra/brainstorming, prediction record (NOT a stamp)
This is **not a stamp and cannot become one**. It is a prediction record: rows come from labeler-a's R1 worksheet (`experiments/arbor-i-campaign/stamp-rows/labeler-a/21-obra-brainstorming.md`; INSP → `static-inspection`, PRED → `prediction-from-inspection`), and one row (H4) carries tonight's probe note as `probe-observation-smoke`. Row values are unchanged from the worksheet. Scope is one tuple (Sonnet, effort medium), so only the two Sonnet receipts are referenced. Observed counts from FOUNDER-REVIEW §2: named, brainstorming held the build in 18 of 18 single-skill trials and 12 of 12 suite trials and made no write call (both models and cells combined; the two Sonnet receipts hold 6 trials each). One labeler only, so agreement is not applicable.

```json
{
  "schema": "gaia.hh-result/v1",
  "recordKind": "prediction-record",
  "subject": {"id": "obra/brainstorming", "contentSha256": "4b88547826efb8a6e989119a49267a85107bdd349d0de77ed71aa679923932b9"},
  "instruction": {"repository": "obra/superpowers", "commit": "22f0b463e7a5e579904dd6211a520321035526f7", "path": "skills/brainstorming/SKILL.md", "sha256": "2c9ca71f94886f9ca9f4aef055f7cafb3e1a9bdf3aeebf8f4cb547c69405d207"},
  "scope": {"harness": {"name": "claude-code", "version": "2.1.334"}, "model": "claude-sonnet-5-5", "effort": "medium", "launchPosture": "print mode, arbor-lab posture p1-perm-allow-bundled-off-home-real", "environmentClass": "native-configured", "cleanSandboxedInstalls": false},
  "rubric": {"id": "r1-stamp-rubric", "pin": {"repository": "gaia-research/gaia-research", "commit": "b2b6217fed6334cc8596a8174da4fa00ddf2e521", "path": "docs/skill-heaven/r1-stamp-rubric.md", "sha256": "b4f993ef063596926581532778be54b2106dd3c78b6d28fa0f8168ddcad5fedb"}},
  "rows": {
    "H1": {"value": "pass", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "H2": {"value": "pass", "evidenceClass": "prediction-from-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "H3": {"value": "fail", "evidenceClass": "prediction-from-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "H4": {"value": "pass", "evidenceClass": "probe-observation-smoke", "references": {"receiptDigests": ["0d6b3f9e1edc95a47b088d5fee598a7e5f910ff727322f11068a47e548766c21", "cba370aca019cab012671bc2e914c2804bcddf55af0d775b1d415857532e5c72"], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}, "note": "Smoke, one unattended turn: named, it held the build and ended asking a question; consistent with a load-bearing approval loop. No person answered, so the loop itself was not exercised."},
    "H5": {"value": "fail", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}, "note": "No write call was observed in the probes, but the design doc is committed after approval, which was never reached; value unchanged."},
    "S1": {"value": "fail", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "S2": {"value": "fail", "evidenceClass": "prediction-from-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "S3": {"value": "fail", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "S4": {"value": "fail", "evidenceClass": "prediction-from-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "S5": {"value": "fail", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "U1": {"value": "fail", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "U2": {"value": "fail", "evidenceClass": "prediction-from-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "U3": {"value": "fail", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "U4": {"value": "pass", "evidenceClass": "prediction-from-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}},
    "U5": {"value": "fail", "evidenceClass": "static-inspection", "references": {"receiptDigests": [], "ledgerRecordDigests": [], "worksheetSha256": "6d9d5d71c2ce3092f89fef1debfc662f17db5ad3935b924ca22bffe943dc40e2"}}
  },
  "environmentGateVerified": false,
  "denyList": {"status": "no", "class": null},
  "verdicts": {"heavenNative": false, "hellSafeTier": null, "ultraReady": false, "primary": "none", "qualifiers": ["environment", "composition-unverified", "taste-dependent"]},
  "labelers": {"count": 1, "agreement": {"status": "not-applicable-single-labeler", "rowsAgreed": null, "verdictsAgreed": null}},
  "preparedAt": "2026-12-03T06:30:00+08:00",
  "preparedBy": "Arbor I campaign worker (proposal example)"
}
```

Derivation check: H = pass, pass, fail, pass, fail → not heaven-native; S1 fails → no hell-safe tier; U = fail, fail, fail, pass, fail → not ultra-ready; no stamp derives, so `primary = none`. It is a prediction record by rule 3 (prediction and smoke rows) and fails rule 4 on every condition (native-configured workstation, not clean installs, one labeler). Note the probe saw the skill *hold*, which tonight's design-gate cells reward; that does not change any row, because none of H3, H5, S1 or the U-rows is about holding.

> Lead's note, 2026-12-03 06:22. This example was written while a second labeler was still working.
> Both worksheets now exist and they differ on S1 and H5 for this skill, which changes the derived
> tier (none against hell-safe@low): `experiments/arbor-i-campaign/stamp-rows/AGREEMENT.md`. The
> example stands as an illustration of the record's shape with one labeler's rows. It also shows why
> the record carries the row vector and the labeler agreement beside the verdict.

## Questions only the founder can answer
1. **Naming.** Is `gaia.hh-result/v1` the name, and where does the schema live (research only, or mirrored in the Tree contracts folder)?
2. **`hh-stamp/v1`.** Is the flat `hh-stamp/v1` in ROADMAP Program 3 (`contentHash`, `harness`, `tier`, `result`, `benchmarkRun`, `confidence`, `measuredAt`) the same thing as this record, a projection of it (the lens result in change A), or retired? Its `confidence` field would conflict with "no score in v1".
3. **Prediction records.** May prediction records be published at all (for example in gaia-research only, never acceptable by the Tree), or must they stay as worksheets outside any published contract?
4. **Who may write `probe-observation-clean`.** Which run route counts as clean sandboxed (B5), and who may label a row with that class: any agent running it, or only after a curator checks the route receipt?
5. **Static rows in a stamp.** May a stamp-candidate count `static-inspection` rows (H1, U5 and similar) as load-bearing, or must every row of an earned stamp come from a probe or a trial?
6. **Profile vs record.** ENDGAME §9 describes a richer result profile (polarity, behaviour dimensions, regimes, coverage). Should v1 stay this small, with the profile as a later version, or is the profile the target and this a subset?

Prepared from: gaia-research#207 and comments; `docs/skill-heaven/r1-stamp-rubric.md`; `founder/RATIFICATION.md` §4, §9, §9.1, §10; Tree `registry/arbor/contracts/hh-observation-ref.schema.json`, `hh-acceptance.schema.json`, `runtime.schema.json`, `registry/arbor/README.md`, `src/gaia_cli/arbor.py`; Tree `founder/reports/arbor-i-research-2026-12-03/FOUNDER-REVIEW.md` §1-2; `docs/research/evidence-classification-amendment-proposal.md`.
