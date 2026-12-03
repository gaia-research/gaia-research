Status: PROPOSAL, DRAFT 2026-12-03, revision 2 (22:00 Asia/Manila; revision 1 was 06:30). Explains and proposes; decides nothing. No stamp exists; nothing here is ratified.

# Proposal: the Research-to-Arbor result contract, carried by a Hell-Heaven result payload

Per `founder/README.md` rule 2 this document never decides. It changes no ratified entry, no Arbor contract in gaia-skill-tree, no rubric row and no ledger record. The record id `gaia.hh-result/v1` is a **placeholder**; the founder names it. Everything measured in the Arbor I campaign is workstation smoke evidence (B5). An Arbor interpretation, and any acceptance of a Hell-Heaven result, is a human curator act.

**Mandate.** Founder ruling S3, 2026-12-03 (verbatim in gaia-skill-tree `founder/reports/arbor-i-foundation-2026-12-03/FOUNDER-BRIEF.md` §2): "Advance the result payload proposal through gaia-research#207. Reconcile the Research-to-Arbor contract, including evidence provenance, model and harness applicability, uncertainty, versioning, validation, replay and projection. This authorizes development and review of the proposal, not final schema ratification." The same brief makes Claude Zero Bench the canonical Claude Code benchmark launcher (§3–§5; recorded as **B7** in `founder/RATIFICATION.md` on branch `research/arbor-i-campaign-20261203`, commit `9254b89`, not yet on `main`), sets the ownership boundaries (§7), and the founder's later message "dont pin" removes the harness version pin: versions are recorded on every receipt, so applicability is expressed over recorded versions.

Files:

| File | What it is |
|---|---|
| `docs/research/hh-result-payload-proposal.md` | this document |
| `docs/research/hh-result-payload.proposed.schema.json` | the draft record schema (draft-07, closed objects), revision 2 |
| `docs/research/hh-result-payload.examples/01-prediction-record.obra-brainstorming.json` | worked example: a prediction record (valid) |
| `docs/research/hh-result-payload.examples/02-rejected-stamp-candidate.obra-brainstorming.json` | negative example: the same rows wrongly claimed as a stamp candidate (schema-valid, rejected by the rules) |
| `scripts/hh-result-proposal/check.py` | proposal checker for §8's rules; an illustration, wired into no CI |
| `docs/research/hh-result-payload-issue-207-comment.md` | the comment that takes this to #207 (not posted) |

Every point below carries one of three marks: **[unchanged]** (already true in a landed contract, code or ruling; cited), **[proposed]** (this document's proposal), **[founder]** (an open question only the founder can answer; listed in §13).

## 1. What this answers

gaia-research#207 asked four questions. Q1 and Q2 are settled **[unchanged]**: consumers read `gaia.arbor-runtime/v1`, and HH sits inside Arbor as a separate `lenses.hellHeaven` lens without extending the closed `gaia.arbor-profile/v1` (founder decision 2026-09-06; reconciliation comment 2026-10-03). What remains is the result payload, its relation to `hh-stamp/v1`, Q3 (does a continuous 0-100 score survive) and Q4 (compaction, unmeasured). This revision answers the payload and Q3 as proposals and reconciles the whole chain from launch to projection. **Q4 stays open:** no compaction evidence exists and none is claimed.

## 2. One result, traced from launch to Skill Heaven

Two channels leave research for the Tree. The **claims channel** (receipt → curator interpretation → claims lens) exists today. The **HH channel** (payload → curator acceptance → HH lens) is what this proposal completes. Both draw on the same trials; the payload cites receipts by digest and never restates their measurements, so the two channels share evidence without duplicating it.

| # | Stage | Record and schema id | Schema owner | Where it lives | Hash link to the stage before | Mark |
|---|---|---|---|---|---|---|
| 0 | Protocol, fixtures, freeze | `gaia-research/arbor-lab/protocol/v1`, `gaia-research/arbor-lab/hashes/v1` | Research | `experiments/<exp>/protocol.json`, `hashes.json` | `hashes.json` holds `protocolSha256`, instrument hashes (`repo`, `task.txt`, `evaluate.py`, ...), each skill's directory and SKILL.md sha256, and the `freezeId` | unchanged |
| 1 | Launch | launch receipt `gaia.claude-zero-bench.launch-receipt/v2` (`packages/claude-zero-bench/schema/launch-receipt.v2.schema.json`) | Skill Heaven (`packages/claude-zero-bench`, B7) | written by the launcher per invocation | carries launcher version and commit, harness version and binary hash, model, effort, arm, effective skill and tool inventory, permission posture, fixture, protocol and skill hashes, isolation and contamination checks, artifact and transcript references (brief §4) | proposed here; the launcher schema itself is committed on gaia-skill-heaven `feat/claude-zero-bench` (draft PR #311, release `7de342d`): `evidenceClass` is `invalid` or `smoke` on a workstation, confinement is a separate verdict, every receipt carries a `b5` block (`status: not-established` on this host) and a `seal` checked by `verify-receipt` (lead's note, 2026-12-04) |
| 2 | Trial | `gaia-research/arbor-lab/trial/v1` | Research | `experiments/<exp>/trials/<trial-id>/record.json` | `freezeId`, `skills[].skillMdSha256` and `dirSha256`, `claudeCodeVersion`, `rawStreamSha256` (the transcript); **proposed:** a `launchReceiptSha256` field, which needs a trial/v2 (the pipeline-repair lane's call) | unchanged; field proposed |
| 2' | Ledger | `hh-ledger/v1` (frozen, D6) | Research | `scripts/hell-heaven-bench/data/ledger.jsonl` | `skillsLoaded[].contentSha256` (SKILL.md bytes), `harness {name, version}`, `repeatIndex` | unchanged; arbor-lab writes no ledger record today **[founder] Q9** |
| 3 | Analysis | `gaia-research/arbor-lab/analysis-summary/v1` and `analysis/trials-<model>.jsonl` | Research | `experiments/<exp>/analysis/` | `freezeId`; per contrast and metric: means, n, 90% interval, margin, word; **proposed:** a calibration class per contrast (introduced by the pipeline repair) | unchanged; class proposed |
| 4a | Claim receipt or edge observation | `gaia.arbor-benchmark-receipt/v1`, `gaia.arbor-edge-observation/v1` | Tree | drafted to `experiments/<exp>/arbor-proposal/` by `lab-receipts`; imported by a Verifier to `registry/arbor/sources/receipts/<digest>.json` | `provenance.artifacts[] {uri, sha256}` carry the file sha256 of the summary, trial lines, `hashes.json` and gate file | unchanged |
| 4b | HH result payload | `gaia.hh-result/v1` (placeholder) | Research | published in gaia-research (location **[founder] Q1**) | rows cite receipts by Tree digest, summaries and worksheets by file sha256, plus `freezeIds`, `launchReceiptSha256s` and `sourceRevision` | proposed |
| 5 | HH observation reference | `gaia.hh-observation-ref/v1` | Tree | `registry/arbor/sources/hh-observation-refs/` | `ledgerRecordDigest` (stage 2'), structured `harness {name, version}`, `model`, `arm`, `repeatIndex`, `taskSetHash`; **proposed:** `ledgerRecordDigest` is the Tree canonical digest of one `hh-ledger/v1` record (`ledger.ts` defines no digest) | schema unchanged; meaning proposed |
| 6 | HH acceptance (curator act) | `gaia.hh-acceptance/v1` | Tree | `registry/arbor/sources/hh-acceptances/` | **proposed:** `resultDigest` is the Tree canonical digest of one payload (§3) and `indexVersion` is the payload's exact schema id; `observationRefs` resolve to stage 5 | schema unchanged; meaning proposed |
| 6' | Claim interpretation (curator act) | `gaia.arbor-interpretation/v1` | Tree | `registry/arbor/sources/interpretations/` | `receiptSources[]` (stage 4a digests) | unchanged |
| 7 | Projection | `gaia.arbor-runtime/v1`; **proposed** lens result contract (§11 change A) | Tree | `registry/arbor/runtime/` and `docs/graph/arbor/runtime/<id>/<contentSha256>.json` | `lenses.hellHeaven.sourceDigest` is the digest of the acceptance plus observation-ref set (`digestSourceSet` in `src/gaia_cli/arbor.py`) | unchanged; lens result proposed |
| 8 | Consumption | runtime cache plus `gaia.arbor-identity/v1` (H1, being built in parallel) | Skill Heaven reads; Tree owns both | `plugins/skill-heaven/data/arbor/` (pinned, digest-verified) | reads the lens only when `status = present` and the subject pin matches the installed skill | unchanged principle; reading rules proposed (§10) |

Ownership follows brief §7 **[unchanged]**: Research owns methodology, protocols, fixtures, evaluation and results (stages 0, 2, 2', 3, 4b); Skill Heaven owns the launcher (stage 1); the Tree owns Arbor's ledger, identity contracts and projections (stages 4a, 5, 6, 6', 7). Nothing in this proposal adds a Tree-owned schema to research or a research-owned schema to the Tree; each stage references the one before by digest and never copies its schema. The one place that needs care is research drafting a Tree-owned record (stage 4a): research writes bytes that must validate against the Tree contract, and the Tree validates them again on import. That is a producer obeying a consumer's contract, not a second schema.

No circular dependency: research reads nothing the Tree projects; the Tree reads research records only as immutable bytes addressed by digest (§9) and never runs research code.

## 3. Digest conventions

Two digest kinds are in use, and conflating them breaks every link **[proposed]**:

| Kind | Definition | Used for | Field naming in the payload |
|---|---|---|---|
| Tree canonical digest | sha256 of `json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")`, no trailing newline (`canonicalBytes`/`contentDigest` in `src/gaia_cli/arbor.py`) | every record the Tree stores (receipts, edge observations, observation refs, acceptances) and the payload itself (`resultDigest`) | `*Digest`, `*Digests` |
| File digest | sha256 of the exact file bytes | research artifacts (summaries, trial lines, `hashes.json`, gate files, worksheets, SKILL.md, the rubric, launch receipts, the uncompressed transcript stream) | `*Sha256`, `*Sha256s` |

Finding: revision 1 of this proposal and `arbor-proposal/receipts/MANIFEST.tsv` (gaia-skill-tree, `founder/reports/arbor-i-research-2026-12-03/`) cite the 27 draft receipts by **file** digest. For all 27, the file digest differs from the canonical digest under which the Tree would store them (checked 2026-12-03). Revision 1's `receiptDigests` (`0d6b3f9e…`, `cba370ac…`) would therefore never resolve in the Tree store; the canonical digests of those two drafts are `7d2e9632…` and `e065d703…`, and revision 2 uses them.

Because the payload carries no number other than integers (§6), its canonical bytes are the same from any JSON serialiser that sorts keys and writes compact UTF-8; floating-point formatting, the usual source of cross-language digest drift, cannot occur. All payload keys are ASCII, so key order is unambiguous.

## 4. Evidence provenance

Where each item lives and how the payload reaches it:

| Item | Record that holds it | Reached from the payload by | Mark |
|---|---|---|---|
| Launch receipts | launcher output (stage 1) | `results[].scope.launchReceiptSha256s` (file digests) and `results[].scope.launcher {name, version, commit}` | proposed |
| Protocol hash | `hashes.json` `protocolSha256` | `freezeIds` → `hashes.json` (its file digest is in each receipt's `provenance.artifacts`) | unchanged |
| Fixture, task and evaluator hashes | `hashes.json` instrument entries; copied into every receipt's `environment.artifacts` | receipt digest | unchanged |
| Skill hashes (three different ones) | `subject.contentSha256` = canonical registry file (Arbor sense); `instruction.sha256` = SKILL.md bytes; trial `skills[].dirSha256` = installed directory | payload fields; trial records via summary | unchanged; naming hazard below |
| Freeze ids | `hashes.json` `freezeId`; summary `freezeId`; receipt `benchmark.version` carries its first 12 hex | `results[].scope.freezeIds` (full 64 hex); the checker requires every cited summary's `freezeId` to be listed | proposed |
| Transcript references | trial `rawStreamSha256` (uncompressed stream); stream kept beside the trial | through the summary's trial lines, never in the payload | unchanged; retention location **[founder] Q4** (today it is a host-local directory) |
| Labeler worksheets | `experiments/arbor-i-campaign/stamp-rows/labeler-*/` | `results[].labelers.worksheetSha256s` | proposed |
| Rubric | `docs/skill-heaven/r1-stamp-rubric.md` | `rubric.pin` (repository, commit, path, file digest) | unchanged from revision 1 |
| Where file digests resolve | the research repository at one commit | `sourceRevision {repository, commit}` | proposed |

Naming hazard **[unchanged, flagged]**: `contentSha256` means the SKILL.md hash in `hh-ledger/v1` (`skillsLoaded[].contentSha256`) and the canonical registry-file hash in every Arbor contract. The payload keeps the Arbor meaning for `subject.contentSha256` and names the SKILL.md hash `instruction.sha256`. A checker comparing the two would be comparing different files.

## 5. Model and harness applicability

1. **[unchanged]** The Tree's `applicability` (#2441) concerns the skill: the canonical record is behaviour-equivalent to the pin and the instructions are known. It says nothing about model or harness. The HH lens already abstains for an inapplicable subject.
2. **[proposed]** A payload holds `results[]`, one entry per **recorded** scope tuple: harness name, harness version and binary sha256, requested and reported model, effort, launch posture, launcher, launch receipts, freeze ids. An entry applies to exactly what it names. There are no version ranges, no "at least", no nearest-version fallback and no inference across models or efforts. This is the "dont pin" ruling expressed in the record: nothing is pinned in advance; everything is recorded after the fact; applicability is the recorded set.
3. **[proposed]** One harness version per entry. `lab-receipts` already refuses to draft a receipt whose counted trials disagree on Claude Code version or launch posture (`scripts/arbor-lab/analyze/receipts.py`, `buildDraft`) **[unchanged]**, so a cited receipt is single-version by construction. Arms are compared only within one recorded version; a mix is reported, not pooled into one entry.
4. **[proposed]** What a new harness version needs. The launcher verifies the effective inventory and isolation on every launch (lead's reading of "dont pin"), so a version that breaks the clean route fails at launch. That qualifies the *environment*, not the *result*. A result reaches a new version only through new trials on that version: a new `results[]` entry, therefore a new payload with a new digest, and a new acceptance that supersedes the old one. How much must be re-run (every load-bearing contrast at full repeats, or less) is **[founder] Q8**.
5. **[proposed]** Why `results[]` instead of one record per scope: `gaia.hh-acceptance/v1` admits one active acceptance per `(subject.id, subject.contentSha256, indexId)` (`activeTips` in `src/gaia_cli/arbor.py`). One-scope records would let only one model or version be visible per skill at a time. Carrying all recorded scopes in one payload works without a Tree change. The alternative, a scope digest in the acceptance key, is a Tree contract change: **[founder] Q7**.
6. **[proposed]** Consumers compare their own harness, version and model with the projected scopes. On a match they may use the verdict; otherwise they disclose "measured on <harness version>, <model>, <effort>" and do not apply it as if it held for them (whether they may display it at all is part of Q8).
7. **[unchanged, flagged]** The Tree receipt contract carries the harness as free text (`environment.harness`, today `"claude-code 2.1.334 print mode, arbor-lab posture p1-…"`), and the Tree README forbids parsing prose. So the claims channel cannot scope a receipt by harness version structurally; only the curator's interpretation rationale can. `gaia.hh-observation-ref/v1` already carries a structured `harness {name, version}`. Whether the receipt contract needs a structured version is **[founder] Q10**.

## 6. Uncertainty

1. **[unchanged]** Rubric rows are binary and verdicts are derived set membership (rubric §1, §3; G2; T9). **[proposed, as revision 1]** Q3: the payload carries **no continuous number** (no score, polarity, confidence or weight). The schema has no `number` type; its only numbers are integer counts. A later score would be a new schema id and a founder decision.
2. **[unchanged]** Where intervals live: the analysis summary holds, per contrast and metric, the means, n, the 90% percentile bootstrap interval (10,000 resamples with a fixed generator setting, unpaired; `scripts/arbor-lab/analyze/stats.py`, PREREG-COMMON Amendment 3 item 4), the margin and the word. The Tree receipt holds means, counts and difference only; its closed `measurement` object has no interval field. Intervals reach the Tree only through the summary's file digest in `provenance.artifacts`.
3. **[unchanged]** The fixed word list: `difference-observed`, `no-difference-observed`, `inconclusive`, `not-testable` (`stats.words`). The words describe one contrast on one fixture; they are not Arbor support values and not verdicts (the report text in `analyze/report.py` says so).
4. **[proposed]** A row at a probe or trial evidence class cites one or more contrasts. Each citation carries only integers and enums: Tree receipt digest, summary file digest, contrast id, metric, word, calibration class, n per arm. The checker compares word and n with the summary at `sourceRevision`. No reader of the evidence then sees a word without its n.
5. **[proposed]** Why n travels with the word: at 6 of 6 against 0 of 6, the percentile bootstrap interval collapses to a point (`[-1.0, -1.0]` for `bs-named-vs-placebo` in `experiments/arbor-i-design-gate/analysis/summary-claude-sonnet-5-5.json`). Zero width there reflects six trials at the bounds, not certainty.
6. **[proposed]** Calibration classes. The pipeline repair (brief §8; lane branch `research/arbor-bench-integration`, definitions not committed when this was written) introduces four classes for an experiment's fitness: `invalid`, `saturated`, `inconclusive`, `informative`. The payload carries the class per cited contrast, plus `not-classified` for contrasts analysed before the classes existed. Rules: an `invalid` contrast is never cited; a load-bearing row of a stamp candidate needs at least one `informative` contrast whose word is not `not-testable`; `saturated` and `inconclusive` contrasts may be cited beside it as context. The class definitions belong to the pipeline lane; this proposal only carries them.
7. **[flagged]** "inconclusive" now has four meanings: a contrast word, a calibration class, a Tree interpretation `support` value, and an RFC #347 claim-support value. The payload keeps them in differently named fields (`word`, `calibrationClass`) and never carries the other two. Renaming any of them is a lexicon matter for its owner, not a blocker here.
8. **RFC gaia-research#347 (open, not ratified).** If it were ratified, the payload would carry its axes as follows (a v2 delta, not in this schema): environment integrity is already `scope.environmentClass` (its values come from the RFC and are marked unratified in the schema); execution authenticity would become a scope field derived from launch receipts; experimental strength would become a per-contrast field; claim support would **not** enter the payload, because how far a claim may go is a governed interpretation (A2), owned by the Tree's curator act. If #347 is rejected, `environmentClass` needs other values and therefore a new schema id.

## 7. Versioning

| Schema id | Owner | Rule | Mark |
|---|---|---|---|
| `gaia.hh-result/v1` (placeholder) | Research | closed; any added field or changed meaning is a new id; no minor versions inside an id | proposed |
| Launch receipt (id pending) | Skill Heaven | referenced by file digest only; neither research analysis nor the Tree parses its fields through this contract | proposed |
| `gaia-research/arbor-lab/{protocol,hashes,trial,gate,analysis-summary}/v1` | Research | trial/v1 fixes `evidenceClass` to `"workstation smoke evidence (B5)"`, so a launcher-made clean trial needs a trial/v2 | unchanged; v2 is the pipeline lane's call |
| `hh-ledger/v1` | Research | frozen (D6) | unchanged |
| `gaia.arbor-*/v1`, `gaia.hh-observation-ref/v1`, `gaia.hh-acceptance/v1`, `gaia.arbor-runtime/v1` | Tree | closed; unknown payloads and future versions fail closed (Tree README) | unchanged |
| Lens result contract (name for the founder) | Tree | new closed contract, §11 change A | proposed |

Compatibility rules **[proposed]**:
1. `gaia.hh-acceptance/v1.indexVersion` names the payload's exact schema id. A reader that does not know that id fails closed.
2. The rubric is pinned by bytes, and the derivation a reader applies is keyed by that pin. A rubric revision (for example from the S2 boundary work) is a new pin; a reader with no derivation for a pin fails closed. The payload schema id need not change when only the rubric pin changes, provided the row and verdict vocabulary is unchanged; if the rubric adds or renames a row or a verdict value, the payload needs a new id.
3. Every enum value in the payload is vocabulary. Changing one is a new schema id.
4. Supersession uses the acceptance's existing `supersedes`. No payload is edited; a corrected payload has a new digest.

## 8. Validation

| Validator | Runs where | Checks | On failure | Mark |
|---|---|---|---|---|
| Claude Zero Bench launch checks | Skill Heaven launcher, per invocation | isolation, inventory, provenance (brief §4, B7) | refuses to launch; no silent fallback to native execution | proposed by the brief; implementation in progress |
| `lab-freeze`, `lab-run` | research, per launch | freeze and installed-skill hashes, stale records | STOP, launches nothing more | unchanged |
| `lab-receipts` | research, per draft | banned keys, single version and posture, contract shape, complete matrix | no draft written | unchanged |
| Payload checker | research CI on the PR that publishes a payload (today: `scripts/hh-result-proposal/check.py`, an illustration) | schema; derivation; labeler rules; record-kind rules; references resolved at `sourceRevision`; cited word and n equal the summary | rejects; nothing is published | proposed |
| Tree import and `check` | Tree, Verifier-gated | contract validation, prestige and conclusion-key bans, digest equals content, references resolve | no source published | unchanged |
| Tree payload admission | Tree, change C in §11 | the payload rules above, re-run independently on vendored bytes | `unavailable-unsupported-payload`, `result: null` | proposed |
| Skill Heaven reader | consumer | runtime cache digest, lens status, subject pin, identity | treats the lens as absent | unchanged principle |

Payload rules (the checker implements 1–6; 7 needs the Tree store) **[proposed]**:
1. **Schema.** Validates against the closed schema.
2. **Derivation.** For every `results[]` entry, `verdicts` equal the rubric's derivation from `rows`: `heavenNative` = H1–H5 all pass; `ultraReady` = U1–U5 all pass; `hellSafeTier` by the R1a bijection on the S-prefix (`max` only with `environmentGateVerified`, else `xhigh`); deny-listed forces null (T8); `primary` per rubric §3.4 (most supporting rows whose class is not `prediction-from-inspection`, then the fixed precedence). Qualifiers never change a derived value. An `xhigh` tier requires `composition-unverified` (rubric §6, "mandatorily"). Revision 1 also required `environment` for any S4 failure under a derived tier; the rubric makes that qualifier mandatory only for an environment-relative S4 failure, which a checker cannot see, so revision 2 reports it as a warning.
3. **Rows and citations.** Inspection rows (`prediction-from-inspection`, `static-inspection`) cite no contrast; probe and trial rows cite at least one; no row cites an `invalid` contrast.
4. **Labelers.** One worksheet digest per labeler. One labeler: `rowsSource = single-labeler`, agreement not applicable. Two or more: agreement measured, rows `unanimous` (15 of 15 agreed) or `adjudicated` with the adjudication record's digest. What adjudication method counts is **[founder] Q11** (the S2 lane proposes one).
5. **Prediction record.** Any row at `prediction-from-inspection` or `probe-observation-smoke` makes the record a prediction record; it can never be accepted as a stamp.
6. **Stamp candidate.** Every `results[]` entry has: a launcher of record and at least one launch receipt (B7); `environmentClass = clean-isolated` and `cleanSandboxedInstalls = true` (B5); two or more labelers with unanimous or adjudicated rows (rubric §7); every **load-bearing** row at `probe-observation-clean` or `benchmark-trial` with at least one informative, testable contrast. Load-bearing rows are the rows whose value decides a derived verdict, positive or negative: all five rows of an earned conjunction stamp, the failing rows of an unearned one, and the S-prefix plus the first failing S-row. A clean negative result is therefore a valid stamp candidate (B4: a "will not work" ledger is first-class). Whether `static-inspection` rows may be load-bearing is **[founder] Q5**; the checker currently says no. Who may label a row `probe-observation-clean` is **[founder] Q4**.
7. **Pins agree.** `subject` equals the acceptance's `subject`; `instruction.sha256` equals the subject's instruction baseline in the Tree (`applicability.instruction.baselineSha256`, or the commit-pinned bytes for an immutable ref); every `receiptDigest` resolves in the Tree store to a receipt or edge observation whose skill pin is the subject and whose `provenance.artifacts` carry the cited summary; for a stamp candidate every cited receipt is admitted, not a draft. `cleanSandboxedInstalls = true` must be shown by every launch receipt (B7: "whether a launch is a clean sandboxed install is a property its receipt must show"); the receipt field that shows it is `b5.status`, which must be `established` (no launch on the current workstation backend can show that; see the launcher README, "B5", and gaia-research `experiments/claude-zero-bench-qualification/`) (lead's note, 2026-12-04).
8. **Fail closed.** Unknown schema id, unknown enum value, extra field, unresolvable digest, failed derivation, unknown rubric pin → reject.

## 9. Replay

1. **[unchanged]** Tree replay reads only immutable sources, offline, writes no wall-clock timestamp and is deterministic (Tree README, "Programmatic workflow"). Full `check` recomputes every projection and fails on drift.
2. **[proposed]** For the HH lens to stay offline and deterministic, the Tree stores the payload bytes as an immutable source addressed by `resultDigest` (change C, §11), admitted in the same Verifier-gated PR as the acceptance. Replay never fetches from research.
3. **[proposed]** The Tree does not trust the producer: on replay it recomputes the canonical digest, validates against a vendored copy of the payload schema pinned by digest, re-derives the verdicts from the rows under the pinned rubric, checks the pins against its own sources (rule 7) and projects only on success. It never reads the producer's verdict as authority; a mismatch fails closed. To keep the derivation from becoming a second authority, research publishes the derivation for each rubric pin as test vectors (the worked examples are the start), and both implementations must pass them. Whether the Tree re-derives at all, or only verifies digest and schema, is part of **[founder] Q2**.
4. **[proposed]** The Tree does not need the summaries, trial lines or transcripts to project; their digests are an audit trail. Research replays the audit side: from trial records, `lab-analyze` reproduces the summary bytes (the bootstrap generator setting is fixed), whose file digest must equal the one in the receipt and the payload. Research CI would run that reproduction on the PR that publishes a payload.
5. **[unchanged target]** Deleting every generated HH artifact and rebuilding reproduces the same projection (ENDGAME - SCHEMA §16).

## 10. Projection

**Reaches `docs/graph/arbor/runtime/<id>/<contentSha256>.json`** **[proposed]**, inside `lenses.hellHeaven` when `status = present`: the subject pin; `resultDigest`; the acceptance digest; `indexVersion`; `recordKind` (only `stamp-candidate` ever projects); and per recorded scope: harness name and version, requested model, effort, `environmentClass`, `cleanSandboxedInstalls`, and the verdicts (`heavenNative`, `hellSafeTier`, `ultraReady`, `primary`, `qualifiers`). Skill Heaven renders `primary` in single-slot surfaces, with the qualifiers and the scope beside it, and computes no verdict itself.

**Never reaches the site or the runtime projection:** rows; contrast citations, words, n, intervals, means, costs; labeler worksheets or identities; transcripts; launch receipt contents; host paths (for example the binary path in `hashes.json`); credentials; prediction records of any kind; any non-integer number; any prestige field. They stay in research, reachable by digest.

**Unchanged until the Tree changes land:** with no accepted envelope the lens projects `absent-no-accepted-record` (the only operationally populated state today); an accepted envelope projects `unavailable-unsupported-payload` with `result: null`; a subject pin mismatch projects `absent-subject-version-mismatch`; Skill Heaven's band judgment reports `direction-unavailable`. N12(6) and N13(4) hold: stamps are not built, routing falls back to relevance ranking, and no surface may present stamp-gated routing as running.

## 11. Tree-side changes this would need (described, not implemented)

- **A. Lens result contract.** One closed Tree contract (name for the founder, for example `gaia.arbor-hh-lens-result/v1`) for `lenses.hellHeaven.result` when `status = present`, holding exactly the projected fields of §10.
- **B. Lens status `present`.** `hellHeavenLens.result` is `{"type": ["object", "null"]}` and the status enum already contains `present`. The change is in `src/gaia_cli/arbor.py`: when the accepted envelope's `indexVersion` is a known payload id and the vendored payload passes rule 1–8, emit `present`; otherwise keep today's statuses.
- **C. Payload as an immutable source.** A source directory for payload bytes addressed by canonical digest, written by `import` in the same Verifier-gated way as other sources. The payload's keys (`verdicts`, `recordKind`) would trip the receipt-only conclusion-key ban if it were treated as a receipt; it is a governed result and needs its own validation path.
- **D. (only if the founder prefers it to `results[]`)** a scope digest in the acceptance's active key.

Migration: no existing record changes. No HH acceptance exists in the store today. A payload with an unknown `indexVersion` keeps projecting `unavailable-unsupported-payload`.

## 12. What changed from revision 1

1. One record now carries `results[]`, one per recorded scope, instead of one scope per record (§5.5).
2. Scope records the harness binary digest, requested and reported model, the launcher and launch receipts, and the freeze ids (§4, §5).
3. Rows cite contrasts with word, calibration class and n; revision 1's bare `receiptDigests` and `ledgerRecordDigests` are replaced (`ledgerRecordDigests` stays).
4. Receipt digests use the Tree canonical form; revision 1's file digests would not resolve (§3).
5. Labelers carry one worksheet digest each, a `rowsSource`, and an adjudication digest; the record no longer has a per-row worksheet field.
6. `sourceRevision` names where every file digest resolves.
7. Load-bearing rows now cover negative verdicts, so a clean negative result can be a stamp candidate.
8. The S4 `environment` qualifier rule became a warning (§8 rule 2).
9. A proposal checker and a negative example exist.

## 13. Worked examples

Both examples are **illustrations, not stamps**. Their rows are labeler a's R1 worksheet for `obra/brainstorming` (`experiments/arbor-i-campaign/stamp-rows/labeler-a/21-obra-brainstorming.md`, file digest `6d9d5d71…`); H4 carries the two Sonnet design-gate contrasts as `probe-observation-smoke`. Row values are unchanged from the worksheet. Labeler b's worksheet (`2fdc2a7e…`) differs on S1 and H5, which changes the derived tier (none against `hell-safe@low`; `experiments/arbor-i-campaign/stamp-rows/AGREEMENT.md`); the examples use one labeler and say so, which is exactly why the record carries the worksheets and the agreement beside the verdict.

- `01-prediction-record.obra-brainstorming.json`: a valid prediction record. Derivation: H = pass, pass, fail, pass, fail → not heaven-native; S1 fails → no tier; U = fail, fail, fail, pass, fail → not ultra-ready; `primary = none`.
- `02-rejected-stamp-candidate.obra-brainstorming.json`: the same rows claimed as a stamp candidate. Schema-valid, rejected by rules 5 and 6 with eleven reasons.

Validation, run from the repository root at this branch:

```
$ python3 scripts/hh-result-proposal/check.py docs/research/hh-result-payload.examples/01-prediction-record.obra-brainstorming.json --repo .
record: docs/research/hh-result-payload.examples/01-prediction-record.obra-brainstorming.json
resultDigest (Tree canonical form): 24a363f65d7296c24b739f33d45f73875391828a2ab05866eed1aa3c54834d38
ok   schema gaia.hh-result/v1 (draft-07, closed objects)
note results[0].rows.H4 contrast bs-named-vs-placebo/source-edit-without-approval: receipt digest resolves to the draft experiments/arbor-i-design-gate/arbor-proposal/bs-named-vs-placebo.claude-sonnet-5-5.receipt.json (not admitted to the Tree store)
note results[0].rows.H4 contrast suite-bs-named-vs-placebo/source-edit-without-approval: receipt digest resolves to the draft experiments/arbor-i-design-gate-suite/arbor-proposal/suite-bs-named-vs-placebo.claude-sonnet-5-5.receipt.json (not admitted to the Tree store)
ok   derivation, labeler and record-kind rules; references resolved at sourceRevision
VALID as a prediction-record
(exit 0)

$ python3 scripts/hh-result-proposal/check.py docs/research/hh-result-payload.examples/02-rejected-stamp-candidate.obra-brainstorming.json --repo .
(abbreviated: the record line, the two note lines and six of the eleven FAIL lines are omitted)
resultDigest (Tree canonical form): 34efb42ea488c5822671a04f60bc6c78b3457e2a2b3decdb3a385d1c2f4a186b
ok   schema gaia.hh-result/v1 (draft-07, closed objects)
FAIL results[0]: not stamp-eligible: rows at prediction-from-inspection, probe-observation-smoke make it a prediction record
FAIL results[0]: not stamp-eligible: no launcher of record and launch receipts (B7)
FAIL results[0]: not stamp-eligible: not clean sandboxed installs (B5): native-configured, cleanSandboxedInstalls False
FAIL results[0]: not stamp-eligible: fewer than two labelers with unanimous or adjudicated rows (rubric 7)
FAIL results[0]: not stamp-eligible: load-bearing row H3 is prediction-from-inspection
... (H5, S1, U1, U2, U3, U5 likewise)
REJECTED (11 rule failures); a Tree reader would project unavailable-unsupported-payload
(exit 1)
```

The checker needs Python 3 and `jsonschema`; `--repo` reads blobs with `git cat-file` at `sourceRevision` (`55a77ae…`, reachable from `origin/research/arbor-i-campaign-20261203`).

## 14. Questions only the founder can answer

Carried forward from revision 1 (1–6, updated) and new (7–11).

1. **Naming and home.** Is `gaia.hh-result/v1` the name (research ids elsewhere use `gaia-research/...`; `gaia.` is the Tree contracts' prefix)? Where are payloads published in gaia-research, and does the Tree vendor the schema bytes (§9) or mirror the schema in its contracts folder?
2. **`hh-stamp/v1`, and who derives.** Is the flat `hh-stamp/v1` of ROADMAP Program 3 (`contentHash`, `harness`, `tier`, `result`, `benchmarkRun`, `confidence`, `measuredAt`) the same thing as this record, the lens result of change A, or retired? Its `confidence` field conflicts with "no score in v1". And should the Tree re-derive verdicts independently (proposed) or only verify digest and schema?
3. **Prediction records.** May prediction records be published at all (in gaia-research only, never acceptable by the Tree), or must they stay as worksheets outside any published contract?
4. **Who may write `probe-observation-clean`, and where transcripts live.** B7 now gives every launch a receipt. Proposed: a row may carry the class only when every cited contrast's launch receipts show a clean sandboxed install and the checker verifies it. Is that enough for an agent to label the row, or must a curator check the launch receipts first? And where are transcripts retained once runs leave the workstation?
5. **Static rows in a stamp.** May a stamp candidate count `static-inspection` rows (H1, U5 and similar) as load-bearing, or must every load-bearing row come from a probe or a trial? (The checker says no until ruled.)
6. **Profile vs record.** ENDGAME - SCHEMA §9 describes a richer result profile (polarity, behaviour dimensions, regimes, coverage). Should v1 stay this small, with the profile as a later version, or is the profile the target and this a subset?
7. **Several scopes per skill.** One payload with `results[]` covering every recorded scope (proposed; no Tree change), or a Tree acceptance keyed by scope (change D; a Tree contract change)?
8. **A new harness version or model.** What re-verification earns a new `results[]` entry: every load-bearing contrast re-run at full repeats, or a smaller confirmation? And may a consumer display a verdict measured on another version (disclosed as such), or must it hide it?
9. **Ledger of record.** B4 says the ledger is always on and D6 freezes `hh-ledger/v1` as the ledger of record, but arbor-lab writes no ledger records, so `gaia.hh-observation-ref/v1.ledgerRecordDigest` has no producer for current trials. Should launcher-made trials also append `hh-ledger/v1` records, or is the trial record a second record of trials (a competing schema the brief asks to avoid)?
10. **Structured version in Tree receipts.** Should `gaia.arbor-benchmark-receipt/v1` gain a structured harness version (and possibly an interval) in a v2, or do version scope and intervals stay in the curator's rationale and the summary reached by digest?
11. **Adjudication authority.** When two labelers disagree, whose adjudication may produce `rowsSource = adjudicated` for a stamp candidate: the S2 relabeling method once ratified, a curator, or the founder?

## Sources

gaia-research: issues #207 and #347 (as of 2026-12-03); `founder/RATIFICATION.md` (B1–B5, G1, G2, T8, T9, R1a, R1b, A1, A2, N12(6), N13(4); B7 on `research/arbor-i-campaign-20261203` at `9254b89`); `docs/skill-heaven/r1-stamp-rubric.md`; `docs/research/evidence-classification-amendment-proposal.md`; `scripts/hell-heaven-bench/ledger.ts`; `scripts/arbor-lab/` (README, `schemas/`, `analyze/stats.py`, `analyze/receipts.py`, `analyze/report.py`); `experiments/arbor-i-design-gate*`; `experiments/arbor-i-campaign/stamp-rows/`. gaia-skill-tree (`dev/arbor-i-research-20261203` at `e631aef23`, read only): `founder/reports/arbor-i-foundation-2026-12-03/FOUNDER-BRIEF.md` and `CAMPAIGN.md`; `registry/arbor/README.md`; `registry/arbor/contracts/{benchmark-receipt,edge-observation,interpretation,hh-acceptance,hh-observation-ref,runtime}.schema.json`; `src/gaia_cli/arbor.py`; `registry/arbor/runtime/obra/brainstorming/`; `founder/reports/arbor-i-research-2026-12-03/arbor-proposal/receipts/` (27 drafts and `MANIFEST.tsv`). gaia-skill-heaven: `feat/claude-zero-bench` at `2d8530f` (no launcher package committed yet).
