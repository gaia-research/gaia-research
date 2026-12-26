# Heaven consumer pathway for Arbor knowledge: test and findings (Lane D)

Worktree: /Users/marcotiongson/arbor-wt/heaven, branch feat/arbor-i-consumer-lane-steering.
Tree checkout read: /Users/marcotiongson/arbor-wt/tree (HEAD c0a55d47b42f80f84cd13d6d1970f831121ccf49 when I read it; the digest named 5e5aad73e, so the Tree has moved since the scout).
Everything measured here is workstation smoke evidence (B5), not a benchmark result. No stamp is issued or proposed as issued. No network call was made (no gh, no curl); nothing about the live site at gaiaskilltree.com was fetched, so statements about what the live site serves are inferred from the Tree worktree.

## What was changed

- New file: `packages/skill-summon/test/arbor-lane-steering.test.ts` (19 tests; 4 of them are the real-data block and skip when `SKILL_TREE_LOCAL_PATH` is not set to a Tree checkout).
- `node_modules` copied from the main checkout with `cp -R` (199 MB; 5.2 GiB was free before the copy). `git check-ignore -v node_modules` reports `.gitignore:2:node_modules`. Workspace links are relative and resolve inside the worktree.
- `git status --short` shows exactly one untracked file: the test. No change under any `src/`, the plugin bundle, or docs. No git command that writes was run.

## Commands run, literally

1. `npx vitest run packages/skill-summon/test/arbor-lane-steering.test.ts` -> 1 file passed, 15 tests passed, 4 skipped (real-data block, env unset).
2. `SKILL_TREE_LOCAL_PATH=/Users/marcotiongson/arbor-wt/tree npx vitest run packages/skill-summon/test/arbor-lane-steering.test.ts --reporter=verbose` -> 19 passed, 0 skipped.
3. Surgical set: `npx vitest run packages/core/test/arbor-consume.test.ts packages/skill-summon/test/summon-arbor.test.ts packages/skill-summon/test/ultra-campaign.test.ts packages/skill-summon/test/gate-yaml-true.test.ts` -> 4 files, 123 tests passed. (The digest's longer list also names `arbor-composition`, `arbor-band`; the lane asked only for the four above, so those two were not run.)
4. `npm run typecheck` (`tsc --noEmit -p tsconfig.json`) -> exit 0, no output. The tsconfig `include` covers `packages/*/test`, so the new file is type-checked.

Not run: the full `npm test`, `build:mcp` and the other CI steps (no src changed, so the committed bundle cannot drift).

## Part 1: test matrix, observed behaviour

All Part 1 cases use synthetic publications built with the existing `core/test/fixtures/arbor/protocol.ts` helpers, loaded through the real `readArborPublication` (each fixture is asserted `loaded` with zero problems), joined by the real `consumeArbor`, then classified by the real `classifyCardLane` / `resolveGateCard` and decided by the real `evaluateUltraGate` on `requestPath: "automatic"`.

| Case | Setup | Observed |
|---|---|---|
| (a) | applicable human-led claim | join content-pinned, claims lens consulted, lane `human-led`, automatic gate refuses with code `human-led`. Allowed on `person-requested`, and allowed when the id is in `humanLedAllowed`. |
| (b) | applicable model-led claim only | lane `model-led`; decision `{allowed:true, planned:false}`, identical to a skill Arbor says nothing about (lane `unclassified`). The model lane grants nothing. |
| (c) | human-led and model-led on one skill | lane `human-led`, gate refuses. Same result in either claim order. |
| (d) | expert-declared claim, `benchmarkSources` non-empty, profile lists the receipt, `interpretationSource: null`; run for both facets | lane, gate decision and lens availability are identical to the same claim without receipts. Receipts are carried verbatim and `support` stays `expert-declared`. As expected: receipts alone change nothing. |
| (e) | governed claim, `benchmark-qualified` and separately `inconclusive`, `interpretationSource` set | human-led stays `human-led` with the same refusal; model-led stays `model-led` and the decision equals the no-claim decision. The facet decides. Support grants nothing. |
| (f) | `applicable: false` (`canonical: behavior-changed`), governed conclusive human-led claim | join is still content-pinned, but claims lens availability is `unknown` (upstream status `present`, reason mentions "inapplicable"), `claims` is `[]`, lane `unclassified`, gate allows. If the skill's own `disable-model-invocation` is set, it stays `human-led`. |
| (g) | missing subject / `contentSha256: null` / different content bytes / non-canonical source / unreadable publication | joins `no-published-subject`, `identity-unproven`, `subject-version-unmatched`, `source-not-canonical`, `publication-unavailable`. In every case claims are `[]`, lane `unclassified`, gate allows. The one automatic-path refusal in this family is `external-source`, which is a source-origin rule and not an Arbor outcome. |
| (h) | applicable model-led claim with governed `benchmark-confirmed` support, plus each restriction: frontmatter `true`, `'true'`, `yes # comment`; index `invocation: human`; skill `invocation: human` | lane `human-led` and gate refuses in all five, while the claims lens is still `consulted` and the claim is still `model-led`. `disable-model-invocation: "false"` does not restrict. `doc.invocation: "model"` plus an applicable human-led claim is still `human-led`. |
| (i) | edge between two session skills, ungoverned and with `benchmark-qualified` support, `interpretationSource` and an observation | `inspectArborComposition` surfaces one interaction: `applicability: conditions-unverified`, `endpointIdentity: both-pinned`, `mode: relevance-only`, `selectionChanged: false`, `conditionsEvaluated: false`, `deliveryVerified: false`, `band.direction: null`. Edge carried verbatim including support. Neither skill's lane changes (both `unclassified`). If the second endpoint is not in the session, the edge is not surfaced. |

### Where the code differs from a sentence in the brief

Nothing in (a) to (i) contradicted the code. Three things are worth stating because they are easy to read the wrong way:

1. FINDING (asserted in the test): the gate does not distinguish governed from expert-declared human-led claims. "Support grants nothing" is true for permission, but an expert-declared (proposed, ungoverned) human-led claim already restricts exactly like a governed one, because `classifyCardLane` (`packages/skill-summon/src/ultra/gate.ts` L104-146) reads only `facet` and the lens availability. The Tree has 38 expert-declared human-led claims (scout digest count; I did not recount), so these are live restrictions today when a join succeeds.
2. FINDING (asserted in the test): a stale or inapplicable human-led claim drops its restriction silently (case f). Lane falls to `unclassified`, which the gate allows. Only the skill's own flag keeps it human-led. This is the documented "absence is summonable" posture (D-045), but it means a record can lose its effect without any disclosure at the gate. Whether to keep a human-led claim restricting while `applicable: false` is a design call (INV-4, D-045), not something to fix silently.
3. A model-led claim, governed or not, never changes any permission: the model lane and the unclassified lane receive the same gate decision.

## Real-data block (against /Users/marcotiongson/arbor-wt/tree)

Run via `loadLocalTreeArbor` (the same function the local-tree read path uses; identity derived from `registry/named/<id>.md` bytes and the Tree's own `skill-index.json`), then `resolveArborIdentity` and `consumeArbor`, exactly as `summon.ts` `arborFor` does. Observed:

- `obra/executing-plans`: content-pinned; claims are one human-led and one model-led (both expert-declared); lane `human-led`.
- `obra/verification-before-completion`: content-pinned; one model-led claim; lane `model-led`.
- `obra/receiving-code-review`: content-pinned; `applicability.applicable === false`; claims lens `unknown`; `claims: []`; lane `unclassified`. Its governed model-led `inconclusive` claim (interpretation `c8d6b2cb...`) is therefore not consulted at all. This record is the real-data instance of case (f).

## Part 2: the suspected live-path identity gap (verified, with one residual inference)

### What is fetched (read in code, and exercised by a test)

`resolveArborForIndex` (`packages/skill-summon/src/data/arbor-source.ts` L501) for the default canonical source runs the steps `[readLive, readLocal, readCached]` (L621-627) when the index itself came live, then the bundled snapshot (L635-638). `fetchLiveArborPublication` (L642) GETs `/graph/arbor/edges.json`, `/graph/arbor/runtime/index.json`, each `/graph/arbor/runtime/<id>/<sha>.json` (batches of 8) and, last, `/graph/arbor/identity.json` (L700). The new test records the URLs requested and asserts all four kinds are fetched.

### What happens when identity.json is absent (exercised by test "with identity.json absent (404)")

- L700-706: a non-200 or missing response leaves `identity = { context: null, problem: null, sha256: null }`. There is no fallback to another identity source: the doc comment at L499 states "Live HTTP / persisted cache reads NEVER borrow the bundled `arbor-identity.json`", and the code follows it.
- The publication is still returned as `loaded` (L722-727). `readPath` is `live-http`. So the state is: runtime and edges present, identity context null.
- `summon.ts` L475-484: `canonicalIdentity` is null when `identity.context === null`. Every `resolveArborIdentity(null, ...)` returns `miss: "no-identity-context"`. `consumeArbor` then gets `contentSha256: null`.
- Observed in the test, with a published human-led claim for exactly this id and hash: `outcome.arbor.identity.commit === null`, join `identity-unproven`, claims lens `unknown`, `claims: []`, note "no canonical identity context", `classifyCardLane` returns `unclassified`. What reaches the gate is nothing; a live summon is not restricted by a claim the Tree published for that skill.
- The persisted cache does not repair it: `writeArborPublication(documents, baseUrl, identity.context)` at L726 stores a null identity, and an offline re-summon (`readPath: persisted-cache`) reports the same `identity-unproven`. Tested.
- The existing `tree-read-order.test.ts` L104-106 stubs the live `identity.json` as 404 and asserts `arbor.identity.commit` is null, so the 404 case is a known and accepted state in the suite; no existing test covers a published subject joining (or failing to) on that path. The new tests do.

### Positive control (tested)

With the same live fixtures but `identity.json` served in the `skill-heaven.arbor-identity-context/v1` shape (`commit` equal to the corpus index `sourceRevision`, `corpusSource` equal to the index source, `upstream` the Tree repo URL, `skills[id] = {contentSha256, sourceUrl equal to the index doc's links.github, canonicalPath}`), the same record is content-pinned, the claims lens is consulted, and the lane is `human-led`. An identity at a different `commit` than the corpus is refused (`identity-unproven`, note "different Tree revision"). So the identity file is the only missing input on that path.

### Does the Tree publish anything that could serve as that identity?

Verified by `ls`/`find` and grep over `/Users/marcotiongson/arbor-wt/tree`: `docs/graph/arbor/` holds `edges.json`, `runtime/` and `skill-index.json` only. There is no `identity.json` anywhere under `docs/`, and no Tree script or source emits one. The only repository mentions of `arbor-identity` are two founder documents (`founder/STEWARD-EVOLUTION.md` L1031 notes 129 of 354 hashes differing in Heaven's own file; the 2026-10-27 steward handover L190 lists it as an ecosystem-cohort item).

Published files that carry the same facts (verified by running, in the real-data test and a one-off Python check):

- `docs/graph/arbor/runtime/index.json`: `subjects[] {id, contentSha256, applicable, behavioralSha256}` (46 subjects). I confirmed by computation that for all 46, `contentSha256` equals the sha256 of `registry/named/<id>.md`. That is exactly the hash Heaven's local-Tree path derives. Built at `src/gaia_cli/arbor.py::buildArborProjection` L1925-1960.
- `docs/graph/arbor/skill-index.json`: `sourceRevision` (`sha256:9effb99e...`) and per-doc `links.github`, which supply the identity `commit` and `sourceUrl`. (Index step: `scripts/build_docs.py` `build_arbor_skill_index`, run after the projection step at L2331-2332.)
- The real-data test builds an identity context from those two published files alone, validates it with `assertArborIdentityContext`, and checks that for every published subject its `contentSha256` and `sourceUrl` equal what `loadLocalTreeArbor` derives from the named-file bytes.

A comment in the Tree (`arbor.py` L1933) says "Consumers join on skill id and read `applicable`; they never need to recompute the exact pinned hash". That is the Tree's intent, and it differs from Heaven's stricter content-pin requirement. This is the root of the gap.

### Smallest correct fix on each side

Tree side (recommended: it keeps pins authored by the publisher, and the consumer's revision check stays meaningful):
- Emit `docs/graph/arbor/identity.json` in the shape above from the step that already builds `skill-index.json` (so `commit` equals that file's `sourceRevision` by construction), with `skills` covering the published subjects only (46 entries), `contentSha256` from the projection's subject pins, `sourceUrl` from the index doc, `canonicalPath` `registry/named/<id>.md`. It is Class S (browsers/Heaven fetch it), so `build_docs.py --check` must cover it. Cost: the Tree would publish a file whose schema id is Heaven's (`skill-heaven.arbor-identity-context/v1`, defined in `packages/core/src/arbor/identity.ts`), which cuts against Heaven's "consumer, never an author" rule; a Tree-owned schema would be cleaner and then Heaven's reader would change too. Inferred, not tested: that `build_docs.py --check` and the Tree's drift guards accept a new Class S file without further wiring.

Heaven side (smaller diff, weaker guarantee):
- In `fetchLiveArborPublication` (L642), when `identity.json` is not 200, derive the context from the already-fetched `runtime/index.json` subjects plus the resolved index docs (`links.github`, `sourceRevision`), mirroring `loadLocalTreeArbor` L440-480 but taking each hash from the runtime index instead of hashing a local file. `resolveArborForIndex` already has `resolved.index`, so the index would be passed in. About 30 lines in one source file, plus `npm run build:mcp` to regenerate the committed bundle (CI diff-checks it). Cost: the identity `commit` would be copied from the same index the check compares against, so the revision-mismatch guard becomes tautological on this path, and the pin would be the Tree's own assertion with no independent hash. The same is true of a Tree-served `identity.json`, so the trust level is equal; the loss is only that the Tree no longer vouches for the pairing explicitly. Skew between separately fetched files across a deploy is handled in part: runtime subject files are keyed by `contentSha256`, so a stale pair fails to fetch or fails to match rather than mis-pinning (inferred from `fetchLiveArborPublication`, not tested).

Neither change was made; this lane forbids any src change.

### Verified versus inferred

- Verified by reading code and by running tests: what is fetched; the null-identity result on 404; the offline cache result; the content-pinned result when a well-formed identity is served; the revision-mismatch refusal; the Tree worktree publishes no identity file; the published runtime index hashes equal the named-file hashes (all 46); an identity buildable from published files validates and matches the local derivation.
- Inferred, not verified: that the live site `https://gaiaskilltree.com/graph/arbor/identity.json` returns 404 today (I made no network call; the Tree worktree and the existing test's 404 stub both point that way); that real live summons therefore all read `unknown` on the claims lens (follows from the tested code path, but I did not run a live summon); that the Tree's drift checks would accept a new published file.

## How each kind of new Arbor knowledge reaches runtime today

Four read paths exist and they differ. Only the local-Tree path (`SKILL_TREE_LOCAL_PATH`) and the bundled snapshot can join a claim to a skill today. The default live path cannot (Part 2). The persisted cache inherits the live path's null identity.

1. A newly admitted benchmark receipt: it enters the Tree as a claim's `benchmarkSources` entry, support unchanged (`expert-declared`, no interpretation). Through the local-Tree path Heaven carries it verbatim in `report.claims`; through the default live path it is never consulted (identity gap); through the bundled snapshot it appears only after a manual cache refresh (the bundled cache is commit 9b4d9b98, 2026-11-16, 22 subjects, 3 edges; the Tree now has 46 and 5, per the scout digest) and only for subjects the bundled identity (corpus dc07528) covers. Effect on steering: none, by test (d). Receipts alone change neither lane nor gate.
2. A later governed interpretation: the claim's `support` becomes `benchmark-qualified` (or `-confirmed`, `-revised`, `inconclusive`) with `interpretationSource` set. It reaches runtime by the same paths as above and is carried verbatim. Effect on lane and gate: none, by test (e). The band judgment is the only code that treats a governed claim differently; by the digest it can never emit a direction today (no direction supplier, and the MCP tool does not expose task signals). I confirmed only that the composition band direction is null in the edge case (i); I did not re-run the band tests. A governed interpretation on a subject that is not applicable is not consulted at all (real `obra/receiving-code-review`, case f).
3. A future stamp: nothing reads one. Grep over `packages/*/src` and `plugins/skill-heaven/mcp` finds no Heaven/Hell stamp reader or schema (the strings `hh-stamp` and `heaven-native` appear only in `packages/site/src/product.ts` copy); `docs/SPEC.md` L438: "Heaven/Hell stamps are not built. No surface may present stamp-gated routing as running." `skill-ultra-stamp/v1` is a transcript observation reader that, per the digest, feeds no Arbor claim and no runtime steering. A stamp would have to arrive as a new Arbor claim or lens payload (`hellHeaven` is `absent-no-accepted-record` for all 46 published subjects) and a consumer that reads it; neither exists. Until then the honest statement is that a stamp reaches runtime by no path.

## Safe fallback in each missing-data case

All of these fail open to "summonable" except where the skill's own restriction applies (verified in cases f, g, h):

- No identity context (default live path, persisted cache of a live read): join `identity-unproven`, claims lens `unknown`, lane from frontmatter or index else `unclassified`; allowed. The skill's own `disable-model-invocation` or `invocation: human` still holds.
- Subject unpublished: `no-published-subject`, `unclassified`, allowed.
- Subject content changed (named file bytes differ from the published pin): `subject-version-unmatched`, no claim effect.
- Subject published but `applicable: false`: claims lens `unknown`, claims ignored, `unclassified`; the human-led restriction a claim carried is dropped (finding 2).
- Publication unreadable or absent: `publication-unavailable`; the plan note says Arbor lenses were unavailable and the lane comes from the index alone.
- Candidate outside the canonical corpus: `source-not-canonical`; additionally refused on the automatic path as `external-source`.
- Explicit invocation restriction (frontmatter flag, `invocation: human` in index or skill): always wins over any Arbor claim (case h). This is the only restriction that survives every missing-data case.

## Notes for the lead

- No `src/` change is needed to land the test. Two product decisions are exposed rather than made: whether ungoverned human-led claims should keep restricting (finding 1), and whether an `applicable: false` human-led claim should keep restricting (finding 2). Changing either weakens or strengthens live behaviour and needs a founder or lead ruling, a src change, `npm run build:mcp`, and the doc/ledger deltas the Heaven CLAUDE.md requires.
- The test imports the shared fixtures with a relative path into `packages/core/test/fixtures/arbor/protocol.js`. Heaven's squash-merge and branch rules apply to the eventual PR; I did not commit.
- File: /Users/marcotiongson/arbor-wt/heaven/packages/skill-summon/test/arbor-lane-steering.test.ts
