# Skill Tree data gaps for the research site (2026-12-25)

Gap report for [gaia-research#11](https://github.com/gaia-research/gaia-research/issues/11). It answers the
issue's five questions from what this site reads from the Gaia Skill Tree today, not from plans. Every claim
names the file or published path it was read from. Tree facts were read from `gaia-skill-tree` `main` on
2026-12-25.

## What the site reads from the Tree today

| Consumer | Reads | How | State |
|---|---|---|---|
| Infinite Skill Craft (`/labs/infinite-skill-craft`) | generic nodes `registry/nodes/{basic,fusion}/*.json`, the recipe table `registry/combinations.md`, named records `registry/named/<owner>/<slug>.md` frontmatter | `scripts/craft/sync-skill-tree.ts`, daily `craft-registry-resync` workflow on a checkout of Tree `main`, into `data/craft/*.json` | Works. Fail-loud shape gate (`assertRegistryShape()`); the workflow's daily runs on `main` succeeded every day from 2026-12-15 to 2026-12-24 (GitHub Actions run list). |
| Craft contributor and recipe links | `https://gaiaskilltree.com/named/...` URLs built in `lib/craft/contributors.ts`, `lib/craft/recipes.ts` | string templates | Contributor link was wrong; fixed in this PR (G2). Recipe links use the legacy `#explorer/<id>` hash, which the Tree forwards to the dossier only for skills it shows (G6). |
| Home page and research pages, "In the Skill Tree" links | `data/research.ts` | hand-maintained list | Links were wrong; fixed in this PR (below). |
| Benchmark submission schemas and templates | `content/schemas/*.json`, `content/templates/*.json` | `scripts/generate-templates.ts`, run by hand | Not synced from the Tree any more (decision below). |
| Research ledger cards | `data/research.ts` `ledger` | hand-maintained | No Tree data. |

Nothing on the site fetches a Tree URL at runtime. Every Tree read happens at build or sync time.

## Answers to the five questions

**1. Static JSON or API routes?** Static JSON. The Tree's "API" is itself static JSON that GitHub Pages
serves from `docs/api/v1/` (documented in `docs/api/v1/openapi.json`: `health.json`, `skills/index.json`,
`skills/page-{n}.json`, `skills/{contributor}/{skill}.json`, `contributors/...`, `leaderboard.json`,
`evidence-types.json`, `search-index.json`). There are no server routes to call, and none are needed: the
site renders statically and Cloudflare Workers should not add a runtime dependency on another origin.

**2. Which fields need stable names?** The craft sync reads Tree *source* files: frontmatter keys of named
records (`id`, `name`, `contributor`, `title`, `genericSkillRef`, `description`, `level`) and the inline
`prerequisites` of generic nodes. The published per-skill JSON (`docs/api/v1/skills/<owner>/<slug>.json`,
OpenAPI contract) carries the named-record fields, but it is **not** a drop-in replacement: it has no
generic nodes or prerequisites, and it omits 1★ records (360 per-skill files against 478 entries in
`docs/graph/named/index.json`; `gaia-research/cost.json` is absent), while 116 of the 464 slugs in
`data/craft/named-index.json` are 1★. `docs/graph/named/index.json` is the published file that lists
every named record, with its published level.
The only id rule the site needs is the one this PR encodes: a Tree id is `<owner>/<slug>` and is not the
repository name (`gaia-research/ci-churn`, not `gaia-research/skill-ci-churn`).

**3. A consolidated summary endpoint?** Not needed now. `health.json` already carries
`registryGeneratedAt` and `namedSkillsCount`, and `docs/graph/named/index.json` carries every named
skill with its bucket. No page on this site shows Tree totals today. Revisit only if a page starts to.

**4. Are dates, handles, grades and status labels normalized?** Mostly:
- Handles and ids are normalized (`<owner>/<slug>`), and renamed ids resolve through the `aliases` map in
  `docs/graph/named/index.json`.
- Levels are strings with a star (`"2★"`), so a consumer parses them; `status` is one of the schema's enum.
- Dates: every entry in `docs/graph/named/index.json` has `createdAt` and `updatedAt` (478 of 478). The
  per-skill API JSON does not carry them at top level (read from
  `docs/api/v1/skills/gaia-research/ci-churn.json`), so a "last updated" label should read the index.
- Levels: the published level can be lower than the stored frontmatter `level` when the Trust Grade clamps
  it (`jpoutrin/create-plugin` is stored 2★ and published 1★). The craft sync copies the stored level.
- 1★ skills are hidden on the public site (no dossier page, no badge). A consumer that links to the Tree
  must link only to 2★+ records or the visitor lands on an empty dossier.

**5. Which records need source URLs?** Most named records carry `links.github` (a `blob/` URL the
installer reads; 28 of 478 index entries have none, e.g. suite capstones and registry-only records) and
evidence rows carry `source`. The research ledger cards in `data/research.ts` link to
this site's own pages or to repositories, not to Tree records, so they need nothing new from the Tree.

## Gaps, and where each fix belongs

| # | Gap | Fix belongs in | Status |
|---|---|---|---|
| G1 | "In the Skill Tree" links built `gaia-research/skill-<name>` ids that do not exist (`/api/v1/skills/gaia-research/skill-ci-churn.json` → 404; `.../ci-churn.json` → 200). `skill-scout-fleet` was marked as in the Tree with no Tree record; the cost page linked to a 1★ record the Tree does not show. | this repo (adapter) | **Fixed here**: each skill states its `treeId`; links use the canonical dossier `https://gaiaskilltree.com/named/report.html?id=<id>` and render only when `treeId` is set. Test: `lib/research-tree-links.test.ts`. |
| G2 | Craft contributor links pointed at `/named/#explorer/<handle>`. The Tree matches that hash against skill ids only, so a bare handle fell through to the unfiltered Skills page. `/u/<handle>/` is not a fix: 18 of 75 craft contributors have no profile page, because the Tree lists none of their skills (all published at 1★). | this repo (adapter) | **Fixed here**: `/named/?q=<handle>` (the Skills page searches contributor handles), and the link is hidden for a builder with no 2★+ skill in `data/craft/named-index.json` (17 of the 18). One remains: `jpoutrin` is stored 2★ but published 1★ (grade clamp), so its link still lands on an empty search until the sync copies published levels (G4). |
| G3 | `treeId` and Tree visibility (2★+) are hand-copied. When `gaia-research/cost` reaches 2★ the link will not appear until someone edits `data/research.ts`. | this repo (adapter) | Open, no decision needed. A build-time read of `docs/graph/named/index.json` (already done for craft) could set it; not built because it is six rows. |
| G4 | The craft sync reads Tree source frontmatter, not a published file, so it copies the stored level rather than the published one, and a Tree-internal key rename would break it (the shape gate stops it before it writes bad data). | this repo (adapter) | Open, no decision needed. Reading levels from `docs/graph/named/index.json` (which lists 1★ records too) would fix both; `docs/api/v1/skills/` would not, because it omits 1★ records and generic nodes. |
| G5 | `scripts/generate-templates.ts` reads the benchmark schema from Tree branch `dev/sprint-d-benchmark-leaderboard`, which no longer exists (GitHub: branch not found). Both its `git show` and its raw-URL fetch therefore fail and it writes its built-in fallback. The Tree file at that path on `main`, `registry/schema/evidence/benchmark-result.schema.json`, is now a different contract ("Benchmark result evidence row": `evidenceId`, `benchmarkId`, `benchmarkInputHash`, ...), not the submission shape (`benchmark`, `version`, `model`, `metrics`, `reproducibleManifest`) that `content/schemas/benchmark-result.schema.json` and `scripts/validate-submissions.ts` use. `CLAUDE.md` still calls `content/schemas/` a derived cache of the Tree. | decision first | **Decision needed** (below). Pointing the script at `main` would silently replace the submission schema with the evidence-row schema. |
| G6 | Craft recipe links (`lib/craft/recipes.ts`) point at `#explorer/<owner>/<slug>`. For a skill the Tree hides (1★), that lands on the unfiltered Skills page instead of a dossier. | this repo (adapter) | Open, no decision needed. Needs the published level (G4) to decide which skills get a link; switching the URL format also means changing the parser in `components/labs/craft/CraftCanvas.tsx`. |

## Decision needed

**G5 — who owns the benchmark submission schema?** Either (a) this repo owns the submission shape: drop
the Tree fetch from `generate-templates.ts`, make the committed schema the source, and correct the
`CLAUDE.md` note; or (b) the Tree publishes a submission schema of its own and this repo syncs it.
Recommendation: (a). The Tree's evidence-row schema describes a *verified* row after curation; a contributor
submission is an earlier, different document, and the site has validated against the local shape
since the Tree file changed. Unblocks: a template generator that no longer depends on a deleted branch.

## Not done here, on purpose

- No Tree-side issue is filed: no gap above needs a Tree change.
- G3, G4 and G6 are listed, not built: they change the craft sync's output (`data/craft/*.json` may only
  come from the sync script) and are the report's deliverable rather than a defect this PR introduced.
