# Skill Tree data gaps for the research site (2026-12-25)

Gap report for [gaia-research#11](https://github.com/gaia-research/gaia-research/issues/11). It answers the
issue's five questions from what this site reads from the Gaia Skill Tree today, not from plans. Every claim
names the file or published path it was read from. Tree facts were read from `gaia-skill-tree` `main` on
2026-12-25.

## What the site reads from the Tree today

| Consumer | Reads | How | State |
|---|---|---|---|
| Infinite Skill Craft (`/labs/infinite-skill-craft`) | generic nodes `registry/nodes/{basic,fusion}/*.json`, named records `registry/named/<owner>/<slug>.md` frontmatter | `scripts/craft/sync-skill-tree.ts`, daily `craft-registry-resync` workflow on a checkout of Tree `main`, into `data/craft/*.json` | Works. Fail-loud shape gate (`assertRegistryShape()`); daily runs green through 2026-12-24. |
| Craft contributor and recipe links | `https://gaiaskilltree.com/named/...` URLs built in `lib/craft/contributors.ts`, `lib/craft/recipes.ts` | string templates | Contributor link was wrong; fixed in this PR (below). Recipe links use the legacy `#explorer/<id>` hash, which the Tree still forwards to the dossier for any skill it shows. |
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

**2. Which fields need stable names?** The craft sync reads Tree *source* files and their frontmatter keys
(`id`, `title`, `genericSkillRef`, `description`, `level`, `prerequisites`), which the Tree treats as
internal. The published per-skill JSON carries the same facts under the OpenAPI contract
(`id`, `name`, `contributor`, `level`, `status`, `title`, `genericSkillRef`, `description`, `links`,
`trustMagnitude`, `overallTrustGrade`). The stable names exist; the site reads the less stable copy.
The only id rule the site needs is the one this PR encodes: a Tree id is `<owner>/<slug>` and is not the
repository name (`gaia-research/ci-churn`, not `gaia-research/skill-ci-churn`).

**3. A consolidated summary endpoint?** Not needed now. `health.json` already carries
`registryGeneratedAt` and `namedSkillsCount`, and `docs/graph/named/index.json` carries every named
skill with its bucket. No page on this site shows Tree totals today. Revisit only if a page starts to.

**4. Are dates, handles, grades and status labels normalized?** Mostly:
- Handles and ids are normalized (`<owner>/<slug>`), and renamed ids resolve through the `aliases` map in
  `docs/graph/named/index.json`.
- Levels are strings with a star (`"2★"`), so a consumer parses them; `status` is one of the schema's enum.
- The per-skill JSON has no `createdAt` or `updatedAt` at top level (read from
  `docs/api/v1/skills/gaia-research/ci-churn.json`); dates live inside `timeline` events and evidence rows.
  A "last updated" label would have to derive it from the timeline.
- 1★ skills are hidden on the public site (no dossier page, no badge). A consumer that links to the Tree
  must link only to 2★+ records or the visitor lands on an empty dossier.

**5. Which records need source URLs?** Named records already carry `links.github` (a `blob/` URL the
installer reads) and evidence rows carry `source`. The research ledger cards in `data/research.ts` link to
this site's own pages or to repositories, not to Tree records, so they need nothing new from the Tree.

## Gaps, and where each fix belongs

| # | Gap | Fix belongs in | Status |
|---|---|---|---|
| G1 | "In the Skill Tree" links built `gaia-research/skill-<name>` ids that do not exist (`/api/v1/skills/gaia-research/skill-ci-churn.json` → 404; `.../ci-churn.json` → 200). `skill-scout-fleet` was marked as in the Tree with no Tree record; the cost page linked to a 1★ record the Tree does not show. | this repo (adapter) | **Fixed here**: each skill states its `treeId`; links use the canonical dossier `https://gaiaskilltree.com/named/report.html?id=<id>` and render only when `treeId` is set. Test: `lib/research-tree-links.test.ts`. |
| G2 | Craft contributor links pointed at `/named/#explorer/<handle>`. The Tree matches that hash against skill ids only, so a bare handle fell through to the unfiltered Skills page. `/u/<handle>/` is not a fix: 18 of 75 craft contributors have no profile page. | this repo (adapter) | **Fixed here**: `/named/?q=<handle>`; the Skills page searches contributor handles. |
| G3 | `treeId` and Tree visibility (2★+) are hand-copied. When `gaia-research/cost` reaches 2★ the link will not appear until someone edits `data/research.ts`. | this repo (adapter) | Open, no decision needed. A build-time read of `docs/graph/named/index.json` (already done for craft) could set it; not built because it is six rows. |
| G4 | The craft sync reads Tree source frontmatter, not the published JSON contract. A Tree-internal key rename would break it (the shape gate stops it before it writes bad data). | this repo (adapter) | Open, no decision needed. Low risk while the gate holds; moving to `docs/api/v1/skills/` would decouple it. |
| G5 | `scripts/generate-templates.ts` reads the benchmark schema from Tree branch `dev/sprint-d-benchmark-leaderboard`, which no longer exists (GitHub: branch not found). Both its `git show` and its raw-URL fetch therefore fail and it writes its built-in fallback. The Tree file at that path on `main`, `registry/schema/evidence/benchmark-result.schema.json`, is now a different contract ("Benchmark result evidence row": `evidenceId`, `benchmarkId`, `benchmarkInputHash`, ...), not the submission shape (`benchmark`, `version`, `model`, `metrics`, `reproducibleManifest`) that `content/schemas/benchmark-result.schema.json` and `scripts/validate-submissions.ts` use. `CLAUDE.md` still calls `content/schemas/` a derived cache of the Tree. | decision first | **Decision needed** (below). Pointing the script at `main` would silently replace the submission schema with the evidence-row schema. |

## Decision needed

**G5 — who owns the benchmark submission schema?** Either (a) this repo owns the submission shape: drop
the Tree fetch from `generate-templates.ts`, make the committed schema the source, and correct the
`CLAUDE.md` note; or (b) the Tree publishes a submission schema of its own and this repo syncs it.
Recommendation: (a). The Tree's evidence-row schema describes a *verified* row after curation; a contributor
submission is an earlier, different document, and the site has validated against the local shape
since the Tree file changed. Unblocks: a template generator that no longer depends on a deleted branch.

## Not done here, on purpose

- No Tree-side issue is filed: no gap above needs a Tree change.
- The recipe links (`lib/craft/recipes.ts`) keep the legacy hash; it still forwards for every skill the
  Tree shows, and switching it means changing the parser in `components/labs/craft/CraftCanvas.tsx` too.
