# Craft Registry Resync Durability & Test Repair Handoff

Date: 2026-11-25
Branch: `fix/craft-registry-resync-durability` (base `origin/main` @ `1063f873c4afc097cc696b7f30424ae5a1b23b0e`)
Upstream snapshot: `gaia-research/gaia-skill-tree` @ `5eafdeb71ae1b706afd5e83035eb6ac5f5c626df` (`GAIA_CRAFT_SOURCE_DATE=2026-11-24`)

## Root Causes Fixed

1. **Workflow PR authentication fallback (`.github/workflows/craft-registry-resync.yml`)**
   - `_skilltree` read-only checkout previously kept default credentials (`persist-credentials` unset) and PR creation fell back from `CRAFT_RESYNC_PR_TOKEN` to `GAIA_SKILL_TREE_RO_TOKEN` (a cross-repo read-only token incapable of opening PRs on `gaia-research`).
   - Added `persist-credentials: false` on `_skilltree`, removed `GAIA_SKILL_TREE_RO_TOKEN` entirely, added a `pr-auth` preflight step before `peter-evans/create-pull-request@v6` (precedence: `CRAFT_RESYNC_PR_TOKEN` validated via `gh api user` and repo `permissions.push`, else `github.token` fallback), added `workflow_dispatch: {}` to `.github/workflows/craft-ci.yml` so reviewers can manually dispatch CI on `github.token`-opened PRs, preserved `⚠️ HUMAN GATE` and `always() && steps.regenerate.outcome == 'success'`, added `if: failure()` diagnostics, and added `lib/craft/resync-workflow.test.ts`.

2. **Similarity shim token-repetition inflation (`lib/craft/similarity-shim.ts`)**
   - `targetTokens` was an un-deduplicated array (`tokenize(targetText)`), allowing a repeated query word in a title/description to inflate `tokenScore` past `1.0` and beat exact multi-token matches such as `unittest-generator`.
   - Deduplicated `targetTokens` with `new Set(...)` so `tokenScore` stays bounded in `[0, 1]`, added deterministic lexicographic tie-breaking (`x.slug.localeCompare(y.slug)`), and added an optional `catalog` parameter (`SimilarityCatalog`) so unit tests are decoupled from mutable upstream registry snapshots.

3. **Topology & R3 reachability test brittleness (`lib/craft/coverage-gate.test.ts`, `lib/craft/reachability.test.ts`)**
   - Upstream promoted three former generic intermediates (`ghostwrite`, `knowledge-harvest`, `research`) to named-backed fusions (`garrytan/draft-in-voice`, `garrytan/*`, `mattpocock/research`), legitimately moving them out of `genericIntermediateFusions` while keeping them in `gameSeedReachable`.
   - Upstream also named-backed `architecture-diagram` via `cathrynlavery/diagram-design`, breaking the hardcoded R3 fixture proof in `reachability.test.ts`.
   - Replaced brittle `genericIntermediateFusions` membership assertions with semantic invariants: all 5 baseline topology anchors remain in `gameSeedReachable`, and every entry in `genericIntermediateFusions` is purely generic (neither directly named nor referenced via `genericSkillRef`) and strictly a prerequisite ancestor of at least one named-backed fusion (no leaked unbacked fusions).
   - Retained all ratified floors (`>= 65%`, `>= 60%`, `>= 150`, `>= 82`, `>= 87`, `internalConnectivityPct === 100`, `seedBridges >= 71`, and composite accounting identities).
   - Added a deterministic graduation fixture test in `coverage-gate.test.ts` and decoupled `reachability.test.ts` §9 into an isolated synthetic R3 fixture test plus a dynamic live-registry test selecting an actually-unbridged generic fusion.

4. **Starter recipes audit & migration (`lib/craft/starter-recipes.ts`, `lib/craft/starter-recipes.test.ts`)**
   Audited all 36 `withSlug` entries in `STARTER_RECIPES` against `gaia-skill-tree @ 5eafdeb71a` `named-index.json` (30 matched as-is; 7 entries updated below, maintaining `distinctRealSlugs.size === 36 >= 36`):

   | Recipe | Previous `{ contributor, slug }` | Updated `{ contributor, slug }` | Rationale |
   |---|---|---|---|
   | `/rag` | `yonatangross/orchestkit-rag` | `yonatangross/rag-retrieval` | Canonical rename in `gaia-skill-tree` `6677fdee` (`catalogRef: yonatangross-orchestkit-rag`) |
   | `/research-agent` | `karpathy/autoresearch-universal` | `balukosuri/autoresearch-universal` | Upstream reattribution in `d27f6c1b47` (`catalogRef: karpathy-autoresearch`) |
   | `/prd` | `mattpocock/to-prd` | `mattpocock/to-spec` | Canonical rename (`catalogRef: mattpocock-to-prd`) |
   | `/prompt-optimizer` | `stanfordnlp/dspy` | `garrytan/skill-optimizer` | `stanfordnlp/dspy` purged in `d27f6c1b47`; mapped to canonical `prompt-optimization` (`2★`) |
   | `/autonomous-dev` | `devin-ai/autonomous-swe` | `t3dotgg/full-send` | `devin-ai/autonomous-swe` purged in `d27f6c1b47`; mapped to canonical `autonomous-pr-delivery` (`4★`) |
   | `/semantic-cache` | `huggingface/semantic-cache` | *(omitted — chainable)* | `huggingface/semantic-cache` purged in `d27f6c1b47` with no named replacement |
   | `/monitor` | *(unlinked)* | `nousresearch/feed-monitoring` | Attached canonical `origin: true`, `2★` (`genericSkillRef: feed-monitoring`) to keep real-skill floor at `36` |

   - Strengthened `starter-recipes.test.ts` to collect and report all stale or contributor-mismatched `{ slug, contributor }` entries in one assertion.

## Snapshot Refresh & Reproducibility

Generated `data/craft/{bridges,contributors,named-index,recipes,registry-snapshot,skills}.json` via `scripts/craft/sync-skill-tree.ts` against `5eafdeb71ae1b706afd5e83035eb6ac5f5c626df` (`data/craft/emoji-map.json` untouched):

- Skill nodes: `318` (`159` basic + `159` fusion), internal connectivity `318/318` (`100%`)
- Named-skill `.md` files: `483` (`478` enriched slugs in `named-index.json`, `78` contributors)
- Game-seed reachability: `233/318` (`73.3%`) — `100` seed bridges + `127` named-backed fusions + `6` generic intermediate fusions (`133` deterministic fusions, `276` reachable named skills)
- Verified deterministic 2x isolated `GAIA_CRAFT_OUT_DIR` runs produced identical `sha256sum` digests across both isolated runs and committed `data/craft/*.json`.

## Human Review Checklist Before Merge

- Confirm `CRAFT_RESYNC_PR_TOKEN` secret status in repository settings (fine-grained PAT with `Contents: Read & write` and `Pull requests: Read & write` on `gaia-research/gaia-research`), or confirm manual CI re-run expectation when falling back to `github.token`.
- Eyeball the `STARTER_RECIPES` migration table above and the `data/craft/*.json` diff (`⚠️ HUMAN GATE`).

---

## Cloud takeover — hosted CI repair (2026-11-25, Claude Code cloud session)

Took over from the Antigravity handoff above. Antigravity is decommissioned; nothing here depends on its local session or environment.

- **Hosted CI on the inherited head `c2bbfcf7`:** `craft-ci / Type-check + Vitest (craft lib)` **failed**. That makes the earlier "READY FOR REVIEW" status in the consolidated report (#341) wrong for that head. Four tests failed: 2 in `lib/craft/sync-ygg2.test.ts` and 2 in `lib/arbor-evidence-loop.test.ts`.
- **Root cause:** both suites spawn `npx tsx`, but `tsx` was not a dependency. Parallel vitest workers each cold-downloaded `tsx@4.23.15` into the same `~/.npm/_npx/<hash>` directory at once, and npm failed (`TAR_ENTRY_ERROR`, `spawn sh ENOENT`, exit 254). The assertions then saw npm's stderr instead of the script output. This is a CI-environment race, unrelated to the Craft logic changes in this PR.
- **Fix (`ea691432`):** added `tsx@^4.23.15` to `devDependencies` and regenerated `package-lock.json` with npm 10. `npm ci` now installs tsx, and `npx tsx` resolves to `node_modules/.bin` with no download. tsx depends on `esbuild ~0.28`, which fits the pinned top-level `esbuild ^0.28.1` (CLAUDE.md Node/npm contract).
- **Local verification (Node 22.23 / npm 10.9, npx cache cleared):** `npm ci` OK. `tsc --noEmit` exit 0. `vitest run`: 33 files / 314 tests passed. The npx cache stayed empty. `check-lexicon.ts`: clean.
- **Hosted CI on `ea691432`:** `Type-check + Vitest (craft lib)` ✅, `Build, Edge & Browser Check` ✅, `Vocabulary gate + self-tests` ✅, `Workers Builds` ✅.
- **Independent review: BLOCKED.** The Terra `clean` receipt is bound to `c2bbfcf7` and does not cover the new commits. Terra is quota-blocked. Following founder directive 3, no substitute reviewer was used. **Next step:** re-run Terra against the current PR head, or the founder authorizes a named alternate reviewer.
- **Gates kept:** no merge, no auto-merge, no production writes, no bypass.

## Independent review (2026-11-26): `/code-review medium` in the Claude cloud session

On 2026-11-26 the founder authorized `/code-review medium` as the independent reviewer in place of Terra, which is quota-blocked and not available in the cloud. The reviews ran as forked reviewer contexts, each reviewing the diff only.

| Pass | Scope | Findings | Resolution |
|---|---|---|---|
| 1 | full PR @ `4bd057fd` | 2 important: PAT preflight trusted `permissions.push`, which reports the owner's role, not the token's scope; the ancestor invariant ignored `recipes.json` edges | `a1e448b2` |
| 2 | `4bd057fd..a1e448b2` | 1 important: the `github.token` setting check could never fire (it needs Administration: read). Nits: probe error classification; PAT in argv | `750b0b42` |
| 3 | `a1e448b2..750b0b42` | 1 important: `deriveReachability` was still not pinned to the same snapshot | `2d0b8d24` |
| 4 | `750b0b42..2d0b8d24` | nits only: rate-limit ordering, stderr dump, temp-dir hygiene | `1c1c0b41` |

What the preflight now checks:
- Identity and role.
- A dry-run push to the receive-pack endpoint, which needs Contents: write on the token itself. The credential is passed as a masked auth header through `GIT_CONFIG_*`, never in argv or the URL.
- Pull requests: write cannot be checked without side effects. The step says so.
- On the `github.token` fallback, an honest advisory notice.

**Residual (not fixed, recorded):**
- **The dry-run push probe has not been exercised against GitHub with a real read-only and a real writable PAT.** The cloud proxy blocks it. First scheduled run: confirm that a valid PAT passes the probe.
- Some `localeCompare` sorts in generated output predate this PR.
- Three-part `pairKey` parsing in `loadRecipeEdges` predates this PR.
- Fixture-suite I/O predates this PR.
- **Founder decision needed on commit authorship.** This repo's CLAUDE.md says only `mbtiongson1` commits. This cloud session's commits are authored `Claude <noreply@anthropic.com>`, the environment's configured identity. The session did not rewrite authorship to the founder's identity: that would mean setting a person's identity on commits they did not make, and force-rewriting a shared PR branch. Choose: accept as-is, or have the founder re-author before merge.

**Local verification at `1c1c0b41`:**
- `tsc --noEmit`: clean.
- vitest: 33 files / 316 tests pass. They also pass with `GAIA_CRAFT_OUT_DIR` pointing at a nonexistent directory, which proves the snapshot pinning.
- Lexicon: clean.

**Status:** hosted CI result on the final head is recorded in #341. Do not merge without founder approval.


## December 6 PR Reconciliation Addendum

- **Rebased onto current `main` (`83b6d56b`):** All branch commits re-authored cleanly as `mbtiongson1 <marco.tngsn@gmail.com>` per `CLAUDE.md` (zero AI trailers).
- **Snapshot refreshed against current `gaia-skill-tree` `main` (`0e3320886ffd415de3abbc5340a34ca96dbc2d10`, `2026-12-03`):** `scripts/craft/sync-skill-tree.ts` regenerated `data/craft/*` cleanly (`318` nodes, `468` named skills, `100%` internal connectivity, `73%` game-seed reachability, `assertRegistryShape()` passed).
- **`CRAFT_RESYNC_PR_TOKEN` status:** Currently unset in `gaia-research` repository secrets (`gh secret list` shows only `GAIA_SKILL_TREE_RO_TOKEN`). `.github/workflows/craft-registry-resync.yml` falls back cleanly to `github.token` (`workflow_dispatch` on `craft-ci.yml` allows manual CI runs if `CRAFT_RESYNC_PR_TOKEN` is left unset).
