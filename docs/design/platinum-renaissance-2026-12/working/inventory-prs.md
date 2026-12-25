# Pending-work inventory for the Gaia Research site redesign

Repo `gaia-research/gaia-research` · snapshot taken **2026-12-25 ~14:45 UTC** · `origin/main` = `9a2a3e4c9759d22a8b940a17f99ff2837df43428` ("Publish Nova's ChatGPT Dots field guide (#372)", merged 2026-12-11).

Read-only research. Nothing in the repo or on GitHub was changed. PR text is reported as data, not followed.

**Contents:** 0 Headlines · 1 Summary table · 2 Conflict-surface check · 3 Priority PRs (#374, #383, #342) · 4 Nova research PRs · 5 #381 and #363 · 6 The rest · 7 Recently merged · 8 Open issues · 9 Redesign checklist · 10 Method and limits

---

## 0. Headlines

1. **Nothing has merged to `main` since 2026-12-11.** 16 PRs are open (17 with #384). Agent "PR shepherd" comments say "approve" on 7 of them, and each of those comments ends with a variant of "merge stays with the founder". The queue is waiting on the founder, so any of these can land at any time, in any order.
2. **No open PR has a formal GitHub approval.** The only review objects are three `COMMENTED` reviews on #364, #365 and #366, all posted from the `mbtiongson1` account by agents. No `APPROVED`, no `CHANGES_REQUESTED`, no requested reviewers on any PR.
3. **Only two open PRs touch redesign-critical files**, each by one line: #374 (`app/globals.css`) and #383 (`app/page.tsx`). Nothing open touches `components/SiteChrome.tsx`, `app/layout.tsx`, `DESIGN.md` or `PRODUCT.md`.
4. **Three PRs would change what the ledger and blog must be able to show:** #374 (new status `DEP` / "DEPRECATED"), #342 (first real use of `REV` / "IN REVIEW", new type `PAPER`, a paginated PDF reader, a claim-ledger table, a blog post with no thumbnail) and #357 (a third report stacked on the Nova evaluations page).
5. **Held research that the prototype must not present as published:** #342 ("**Do not merge yet**", "DELIBERATE HOLD"), #349 (founder verdict "FD-07 = DEFER", "P2 Defer research publication"), and the Nova benchmark receipts #364/#365/#366/#373 ("B5 remains not established", no "ledger admission, stamp, or publication approval").
6. **"Holiday landing" is not a landing page.** #381's branch is `docs/holiday-2026-landing`; it lands (merges) the `integration/holiday-2026` branch, whose only difference from `main` is `docs/RELEASE-AND-ROLLBACK.md`. No open PR or issue proposes a holiday-themed page.

---

## 1. Summary table

Site-facing = changes something under `app/`, `components/`, `data/`, `content/`, `public/`, `assets/`, or `PRODUCT.md` / `DESIGN.md` / `CLAUDE.md` / `founder/`.

| PR | Title | Draft? | Site-facing? | Status | Design implication |
|---|---|---|---|---|---|
| **#374** | Mark decommissioned Gaia MCP ledger card DEPRECATED (#244) | No | **Yes**: `data/research.ts`, `app/globals.css` | CI green (2/2). Two agent reviews say approve. Held for founder review ("founder-gated"). | Ledger needs a 7th status, `DEP` "DEPRECATED", on both the home ledger chip and the `/research` index chip. Do not show Gaia MCP as ACTIVE; do not decide whether the card is replaced. |
| **#383** | docs(research): Skill Tree data gap report; fix the site's Tree links (#11) | No | **Yes**: `app/page.tsx`, 2 research pages, craft Builders panel, `data/research.ts`, `lib/craft/*` | CI green (4/4). Agent review "approve with nits; frontend human gate applies". Held for founder. | "In the Skill Tree ↗" becomes optional per skill (`treeId`), so cards must look right with 1, 2 or 3 links. New URL formats. Do not hard-code Tree URLs or show the link for every skill. |
| **#342** | Gaia Reach BM25F: research page, verified claim ledger and blog post | **Draft** | **Yes**: 3 new routes, `PaperViewer` component, `data/research.ts`, `data/blog.ts`, sitemap, `public/reports`, new dependency | CI green (3/3). "**Do not merge yet**"; "DELIBERATE HOLD"; editorial review pending. | Must accommodate a `PAPER` entry in `REV`, a full-width paginated PDF reader, a claim-ledger table with its own 4-status vocabulary, and a blog card with no image. **Must not present Gaia Reach as published or VERIFIED.** |
| #373 | Research: submit Nova's pinned Fuse v2 validator diagnostic | No | No (`benchmarks/submissions/`) | CI green (5/5). Independent review requested, none posted. | None for layout. Do not surface as a result, stamp or ledger entry. |
| #366 | research(bench): Nova receipt for BREQ-2026-0003-GAIA-FUSE | No | No (`benchmarks/submissions/`) | CI green (4/4). Agent review "**BLOCKED**" on the previous head; re-review requested, not done. | None. Do not cite its "10/10" anywhere (it is the Python mirror, not the upstream validator). |
| #365 | research(bench): Nova receipt for BREQ-2026-0002-NOVA-B5-QUAL | No | No | CI green (4/4). Agent review "APPROVE WITH NON-BLOCKING FINDINGS". "Do not merge or mark verified on this submission alone." | None. Do not imply Nova's sandbox is qualified. |
| #364 | research(bench): Nova receipt for BREQ-2026-0001-SMOKE | No | No | CI green (4/4). Agent review "APPROVE WITH NON-BLOCKING FINDINGS". Same hold wording. | None. |
| #357 | Research: compare Anthropic Skill Creator and reference validation | **Draft** | **Yes**: `app/research/nova-skill-evaluations/page.tsx`, `content/reports/nova-skill-evaluations/**` | CI green (2/2). No review or comment. | The Nova evaluations page becomes a growing stack of dated reports (001, 002, 003…). Design for N entries with anchors; keep the "Experimental · Component benchmark" label; do not show NOVA-003 as published. |
| #349 | research(arbor): Arbor I campaign, lab harness, six targeted loops (smoke evidence) | **Draft** | Partly: `content/reports/arbor-i/campaign-2026-12-03.md` (not wired to a route) and `founder/**` (RATIFICATION B7, lexicon) | CI green (2/2). Founder verdict "FD-07 = DEFER", "Release hold". | No route today. Do not build an Arbor I page or quote its numbers. If merged it adds oracle row B7 and two lexicon terms; neither is user-facing copy. |
| #381 | docs: add the release and rollback plan | No | No (`docs/RELEASE-AND-ROLLBACK.md`) | Workers build green. Agent review "approve. No blockers." Ready for owner merge. | Process only: any merge to `main` deploys the live site and "does not wait for `website-ci`". |
| #363 | docs: authorize only Nano Banana 3 and GPT Image 2.6 | **Draft** | `CLAUDE.md` + 8 skill files | CI green (2/2). Held until a verified Nano Banana 3 route exists. | If the redesign generates images, follow `CLAUDE.md` on `main` today; this would narrow the allowlist. Do not treat it as adopted. |
| #382 | docs(labs): re-check Claude Code skill loading on 2.1.318, 2.1.354 and 2.1.356 (#380) | No | No (`docs/labs/harness-capability-matrix.md`) | CI green (3/3). Agent review "approve". | None. |
| #379 | docs(claude): list the real local gates; there is a build, a test suite and lint (#378) | No | `CLAUDE.md` only | CI green (2/2). Agent review "approve". | None for design. Useful fact: the repo does have `npm run test`, `lint`, `typecheck`, `build:next`. |
| #377 | docs(labs): add unprobed harness rows (2026-12-22) | No | No | CI green (3/3). Agent review "approve, nits". | None. |
| #375 | docs(labs): dated harness drift re-probe row (2026-12-21) | **Draft** | No | CI green (3/3). "Draft stays draft." | None. |
| #355 | chore(craft): registry resync (automated) | No | **Yes**: `data/craft/*.json` (5 files) | Workers build green; `craft-ci` and `website-ci` are `action_required` (never ran). Human gate on the data diff. | Craft lab counts move daily (318 → 322 nodes, 75 → 82 builders). Never hard-code registry counts. |
| #384 | chore(impeccable): update skill to v4.13.20 and pin the benchmark fixture | Draft | (skipped: the caller's own PR) | — | Touches `.agents/skills/impeccable/**` (133 files) and `content/reports/hh-benchmark/kc9-three-minute-demo.md`. None of the six redesign-critical files. |

---

## 2. Conflict-surface check

Checked against every open PR's full file list (REST for all; `git diff` against the merge base for #349, because REST stops at 3,000 of its 4,124 files).

| File | Open PRs touching it | What changes |
|---|---|---|
| `app/globals.css` | **#374** | One line (the long minified line near line 20): `.rev{color:var(--muted);border-color:var(--dim)}` becomes `.rev,.dep{color:var(--muted);border-color:var(--dim)}`. |
| `app/page.tsx` | **#383** | One line (line 92, the whole `#skills` section is a single line): `{skill.inTree && <a href={treeUrl(skill.slug)} …>` becomes `{skill.treeId && <a href={treeUrl(skill.treeId)} …>`. |
| `components/SiteChrome.tsx` | none | — |
| `app/layout.tsx` | none | — |
| `DESIGN.md` | none | — |
| `PRODUCT.md` | none | — |

Adjacent files worth knowing about:

| File | Open PRs |
|---|---|
| `data/research.ts` | **#374** (status type, `statusText`, Gaia MCP entry), **#383** (skills block, `treeUrl`, `treeIdOf`), **#342** (appends one ledger entry). Three separate regions; they should merge cleanly with each other. |
| `data/blog.ts` | **#342** (one new post, inserted third) |
| `data/mcp.ts` | none |
| `app/sitemap.ts` | **#342** (three URLs) |
| `package.json`, `package-lock.json` | **#342** (`"pdfjs-dist": "4.10.38"`) |
| `CLAUDE.md` | **#379** (Common Commands section), **#363** (image-generation hard rule). Different sections. |
| `founder/RATIFICATION.md`, `founder/LEXICON.md`, `founder/lexicon.gaia.zero.json` | **#349** |
| `app/research/nova-skill-evaluations/page.tsx` | **#357** |
| `app/research/ci-churn/page.tsx`, `app/research/cost/page.tsx` | **#383** |
| `components/labs/craft/ContributorCollection.tsx`, `lib/craft/{contributors,named-index}.ts` | **#383** |
| `data/craft/*.json` | **#355** |

Because both redesign-critical edits sit on very long single lines, a redesign that reformats or rewrites `app/globals.css` or `app/page.tsx` will conflict textually with #374 and #383 even though each is a one-token change. The fix is to carry the change forward by hand: keep a `.dep` chip style, and keep the `skill.treeId` condition.

**Shared class and token contract the in-flight pages depend on.** If the redesign renames these, #342 and #357 need rework before they can merge:

- Layout classes: `.report-page`, `.report-head`, `.report-sub`, `.report-meta`, `.report-links`, `.report-body`, `.report-foot`, `.report-table-wrap`, `.signal`, `.chip`, `.button.secondary`, `.blog-post-page`, `.blog-post-head`, `.blog-post-meta`, `.blog-post-summary`, `.blog-post-body`, `.blog-post-research-cta` (+ `-eyebrow`, `-lede`, `-link`), `.blog-post-foot`, `.sr-only`.
- Status classes are bare, unscoped selectors used two ways: `.chip.<status>` (home ledger, skill cards) and `.research-status.<status>` (the `/research` index). On `main`: `.act` blue, `.prp` dim (overridden at line 189), `.vrf` pink, `.rev` muted text with dim border, `.wip` `#f5c4dc` with pink border, `.pln` `#a78bfa`.
- Tokens used by #342's CSS: `--blue`, `--mono`, `--muted`, `--line`, `--ink`, `--dim`, `--surface`, `--surface-raised`, `--bg`. It also hard-codes `#fbbf24` (amber, for UNVERIFIED), `#1b1e2b` (reader backdrop) and `#fff` (paper sheet).

---

## 3. Priority PRs in depth

### #374 — Mark decommissioned Gaia MCP ledger card DEPRECATED (#244)

| | |
|---|---|
| Author / branch | `mbtiongson1` · `dev/charming-turing-l72q69` → `main` |
| State | Ready (not draft) · created 2026-12-16T05:43:11Z · updated 2026-12-21T05:45:18Z |
| Size | 1 commit · +5 / −4 · 2 files |
| Mergeable | `mergeable: true`, `mergeable_state: clean` |
| Reviews | 0 formal. Two agent review comments (below). No requested reviewers, no labels. |
| CI on head `0c392ab1` | `Build, Edge & Browser Check` success · `Workers Builds: gaia-research` success |
| Preview | `https://dev-charming-turing-l72q69-gaia-research.marco-tngsn.workers.dev` |

**Exactly what changes**

`data/research.ts`:

```diff
-export type LedgerStatus = "ACT" | "PRP" | "VRF" | "REV" | "WIP" | "PLN";
+export type LedgerStatus = "ACT" | "PRP" | "VRF" | "REV" | "WIP" | "PLN" | "DEP";
   PLN: "PLANNED",
+  DEP: "DEPRECATED",
     title: "Gaia MCP",
     type: "PRODUCT",
-    status: "ACT",
-    description: "MCP server connecting Claude Code, Codex, and Cursor to the Gaia Skill Tree.",
+    status: "DEP",
+    description: "Standalone MCP server decommissioned 2026-08-19. Its summon capability now ships bundled in the Skill Heaven Agent Plugin.",
     href: "/mcp",
     action: "Learn more",
```

`app/globals.css`: `.rev{…}` becomes `.rev,.dep{color:var(--muted);border-color:var(--dim)}`.

- **New status key:** `DEP`. **Label text:** `DEPRECATED`. Rendered as `DEP DEPRECATED` (key, space, label), the same pattern as every other chip.
- **Styling:** none new. The PR body: "The new chip reuses the existing muted style (`--muted` text, `--dim` border). There are no new colors, tokens or rules." Reported computed color `rgb(190, 194, 212)`.
- **Pages:** no page file changes. The chip appears wherever the ledger is rendered: the home ledger table (class `chip` plus the lower-cased status key, so `chip dep`) and the `/research` index (class `research-status` plus the lower-cased key, so `research-status dep`). `/mcp` is unchanged. The About page only uses `statusText.ACT`.
- **Unchanged:** title `Gaia MCP`, type `PRODUCT`, href `/mcp`, action `Learn more`, and the card's position in the list.
- **Side effect:** after this merges, no research-ledger entry uses `ACT`. `ACT` stays in use on skill cards and the About page.

**What issue #244 says** ("Research/home page: Gaia MCP card says ACTIVE but is deprecated", open, label `research`, created 2026-09-14):

> `data/research.ts` lists the "Gaia MCP" entry with `status: "ACT"` (renders as ACTIVE), shown on `/research` and linked from the home page. Gaia MCP is now deprecated — the status badge is stale and misleading.

To-do list in the issue:

> - Decide what replaces this card (a currently-active product/research item may fit better than keeping a deprecated MCP card front and center).
> - Either update the status to reflect deprecation (no "DEP"/deprecated value exists yet in `LedgerStatus`/`statusText` — needs one) or swap the card for a better one.
> - Check `/mcp` page content too, since it's the linked destination and may also need a deprecation notice.

**Review and publication statements**

- PR body, "Founder decision": "The issue asks whether to replace this card with a current product entry, and this PR deliberately does not decide that. **Recommendation:** keep the corrected DEPRECATED card until Skill Heaven has its own research-ledger entry, then swap it or retire it." Then: "This changes what visitors see (a status chip and copy), so it is held for founder review before merge."
- Agent review 2026-12-16: "Blockers: none." "Per CLAUDE.md the graph/cards/public-copy rules make this **founder-gated**". "Recommendation: approve on content; merge only after founder sign-off. Not merged." It notes the reviewer "did not run tsc, tests, the build or the lexicon check".
- Agent review 2026-12-21: "**Verdict:** approve. No blocking or non-blocking findings." "it waits for founder review before merge. It is not merged by an agent."
- Nits the first review raised, **outside this PR and still true on `main`**: `components/MilimPet/tooltips.ts:193-194` says "skill-fuse over MCP is COMING, boss." with a link to `/mcp`; `data/mcp.ts` still has `export const status = "ACT" as const;`; `app/mcp/layout.tsx` metadata still reads "Gaia MCP — Model Context Protocol Server" / "Integrate the Gaia Skill Tree directly into your AI assistant via stdio."
- Same review: "`founder/RATIFICATION.md` is silent on the decommission", so "the `/mcp` page is the only in-repo authority".

**Design implication.** The ledger status system must support seven statuses including a quiet, retired-looking `DEP DEPRECATED`, on both chip variants. The prototype must not show Gaia MCP as ACTIVE, and should not silently remove or replace the card or the "MCP" nav item: issue #244 leaves "what replaces this card" as an open founder decision.

---

### #383 — docs(research): Skill Tree data gap report; fix the site's Tree links (#11)

| | |
|---|---|
| Author / branch | `mbtiongson1` · `dev/charming-turing-c9dh1p` → `main` |
| State | Ready · created 2026-12-25T05:53:26Z · updated 2026-12-25T09:28:50Z |
| Size | 3 commits · +205 / −36 · 11 files |
| Mergeable | `mergeable: true`, `mergeable_state: clean` |
| Reviews | 0 formal. One agent shepherd comment (below). |
| CI on head `f5215b0b` | `Workers Builds: gaia-research`, `Build, Edge & Browser Check`, `Vocabulary gate + self-tests`, `Type-check + Vitest (craft lib)`: all success |
| Preview | `https://dev-charming-turing-c9dh1p-gaia-research.marco-tngsn.workers.dev` |

**Files**

- `app/` (3): `app/page.tsx` (+1/−1), `app/research/ci-churn/page.tsx` (+3/−2), `app/research/cost/page.tsx` (+3/−2)
- `components/` (1): `components/labs/craft/ContributorCollection.tsx` (+11/−8)
- `data/` (1): `data/research.ts` (+17/−13)
- `lib/` (5): `lib/craft/contributors.ts`, `lib/craft/contributors.test.ts`, `lib/craft/named-index.ts`, `lib/craft/named-index.test.ts`, `lib/research-tree-links.test.ts` (new)
- `docs/` (1): `docs/research/skill-tree-data-gaps-2026-12.md` (new, 84 lines)

**Link and URL format changes**

| Link | On `main` | In #383 |
|---|---|---|
| `treeUrl()` in `data/research.ts` | `treeUrl(slug)` → `https://gaiaskilltree.com/named/#explorer/gaia-research/<slug>` (e.g. `…/#explorer/gaia-research/skill-ci-churn`, which does not exist) | `treeUrl(treeId)` → `https://gaiaskilltree.com/named/report.html?id=<treeId>` (e.g. `…/report.html?id=gaia-research/ci-churn`) |
| Skill model | `inTree: boolean` | `treeId?: string` (explicit, not derived from the slug) plus new helper `treeIdOf(slug): string \| undefined` |
| Craft contributor link (`contributorProfileUrl`) | `https://gaiaskilltree.com/named/#explorer/<handle>` | `https://gaiaskilltree.com/named/?q=<encodeURIComponent(handle)>` |
| Craft contributor link visibility | always shown | shown only if new `contributorHasListedSkill(handle)` is true (builder has a 2★+ skill) |
| Craft **recipe** links (`lib/craft/recipes.ts`) | `…/named/#explorer/<owner>/<slug>` | **unchanged** (listed as open gap G6) |
| **MilimPet tooltip links** (`components/MilimPet/tooltips.ts`) | `https://gaiaskilltree.com` (site root) and `/mcp` | **unchanged; this PR does not touch MilimPet** |

Per-skill result:

| Skill | `main` | #383 |
|---|---|---|
| `skill-ci-churn` | `inTree: true` | `treeId: "gaia-research/ci-churn"` (link kept, new target) |
| `skill-fuse` | `inTree: true` | `treeId: "gaia-research/fuse"` (link kept, new target) |
| `skill-scout-fleet` | `inTree: true` | no `treeId`; comment "No Skill Tree record yet." (**link removed**) |
| `skill-cost` | `inTree: false`, but the cost report page linked unconditionally | no `treeId`; comment "In the Tree as gaia-research/cost, but at 1★ it has no public dossier." (**link removed from `/research/cost`**) |
| `skill-context-diet`, `skill-image-tuner` | `inTree: false` | no `treeId` (no change in what shows) |

**Visible change** (PR body): "On the home page skill cards, `scout-fleet` no longer shows an "In the Skill Tree" link (it had none to go to); the cost report page no longer shows one; in the craft lab's Builders panel, builders the Tree lists nothing for lose the link. ci-churn and fuse keep the link with a working target." The link label text is unchanged: `In the Skill Tree ↗` and `View on Skill Tree ↗`.

**New report.** `docs/research/skill-tree-data-gaps-2026-12.md`, titled "Skill Tree data gaps for the research site (2026-12-25)". It is a docs file, **not a site route**: nothing under `app/` imports `docs/`. It lists gaps G1 to G6. G1 and G2 are "Fixed here". G3, G4 and G6 are "Open, no decision needed". G5 is "**Decision needed**": "who owns the benchmark submission schema?" with the recommendation "(a) this repo owns the submission shape". It also states: "Nothing on the site fetches a Tree URL at runtime. Every Tree read happens at build or sync time."

**New and changed tests**

- New `lib/research-tree-links.test.ts`, 3 tests: "link only the skills whose Tree dossier is public, under their Tree id"; "never derive a Tree id from the repo slug"; "use the Tree's canonical dossier URL".
- `lib/craft/named-index.test.ts`: new `contributorHasListedSkill` block.
- `lib/craft/contributors.test.ts`: expectations moved from `#explorer/<handle>` to `?q=<handle>`.
- PR body: "`npm test` → 36 files, 329 tests passed".

**Review and publication statements**

- PR body: "Screenshots (desktop 1440 and phone 390) are in a comment below. Not merging this myself."
- Evidence comment: "Not merging this myself: it changes what a visitor sees (link presence on three cards and in the craft Builders panel)."
- Shepherd review 2026-12-25: "**Verdict: approve with nits; frontend human gate applies.**" "Not run: vitest (no node_modules in the clone); relies on reported CI." "This is a comment, not an approval. Merge stays with the founder."

**Design implication.** A skill card's link row is variable: `Repo ↗` always, `In the Skill Tree ↗` only when `treeId` is set, and an optional surface link. On `main` today 3 of 6 skills show the Tree link; after #383 only 2 do. The Builders panel row must also look right with no link. The prototype must not hard-code Tree URLs, must not show a Tree link for every skill, and must not build a Tree id from the repo slug.

---

### #342 — Gaia Reach BM25F: research page, verified claim ledger and blog post

| | |
|---|---|
| Author / branch | `mbtiongson1` · `research/gaia-reach-bm25f-paper` → `main` |
| State | **Draft** · created 2026-11-26T01:23:06Z · updated 2026-12-17T09:28:56Z |
| Size | 7 commits · +3,551 / −0 · 16 files |
| Mergeable | `mergeable: true`, `mergeable_state: clean` (conflict in `app/sitemap.ts` was resolved by merging `main` on 2026-12-17) |
| Reviews | 0 formal. Two status comments (below). |
| CI on head `43232e4c` | `Workers Builds: gaia-research`, `Build, Edge & Browser Check`, `Type-check + Vitest (craft lib)`: all success |
| Preview | `https://research-gaia-reach-bm25f-paper-gaia-research.marco-tngsn.workers.dev` |
| Tracking issue | #337 "Gaia Reach paper/report → research page, verified evidence ledger, and blog entry" (open, no comments) |

**Files**

- `app/` (5): `app/research/gaia-reach-bm25f/page.tsx` (new), `app/research/gaia-reach-bm25f/ledger/page.tsx` (new), `app/research/gaia-reach-bm25f/reach.css` (new), `app/blog/gaia-reach-bm25f/page.tsx` (new), `app/sitemap.ts` (+3)
- `components/` (2): `components/PaperViewer.tsx` (new, 217 lines, client component), `components/paper-viewer.css` (new)
- `content/` (2): `content/blog/gaia-reach-bm25f/post.md` (new), `content/reports/gaia-reach-bm25f/ledger.json` (new, 1,150 lines)
- `data/` (2): `data/research.ts` (+9), `data/blog.ts` (+11)
- `public/` (2): `public/reports/gaia-reach-bm25f/gaia-reach-bm25f-manuscript.pdf` (11,793,505 bytes in git; the PR body says "12.6 MB for the whole file"), `…-manuscript.html` (2,422,671 bytes)
- `scripts/` (1): `scripts/gaia-reach-ledger/build_ledger.py` (new)
- root (2): `package.json` (`"pdfjs-dist": "4.10.38"`), `package-lock.json` (+263)
- **No image assets, no thumbnail.** Nothing under `assets/` or `public/assets/`.

**New routes**

1. `/research/gaia-reach-bm25f`: the research page. "It is the manuscript itself, shown page by page in a paginated reader… There is no rewritten web version."
2. `/research/gaia-reach-bm25f/ledger`: the claim ledger.
3. `/blog/gaia-reach-bm25f`: the blog post.
4. Static files `/reports/gaia-reach-bm25f/gaia-reach-bm25f-manuscript.pdf` and `.html`.

All three pages are added to `app/sitemap.ts` with `lastModified: new Date("2026-11-26")`.

**New research-ledger entry** (appended last in `researchEntries`):

```ts
{
  title: "When Does a GPU Help BM25F Skill Retrieval?",
  shortName: "Gaia Reach BM25F",
  type: "PAPER",
  status: "REV",
  description: "A tuned CPU against one, two and three GPUs for the Reach ranker under concurrent AI agents: pre-registered comparisons, a verified claim ledger, and the full manuscript.",
  href: "/research/gaia-reach-bm25f",
  action: "Read the paper & ledger",
},
```

- `PAPER` is a **new type** string. Types on `main`: `PINNED · SKILL EVALUATION`, `META-RESEARCH`, `GUIDE`, `PLAYBOOK`, `LAB`, `POSTMORTEM`, `RESEARCH PLAN`, `PRODUCT`, `BENCHMARK`.
- `REV` ("IN REVIEW") is defined on `main` but **no ledger entry uses it today**. This would be its first use. The home ledger row would read `Gaia Reach BM25F | PAPER | REV IN REVIEW | …`.

**New blog post entry** (inserted third in `blogPosts`, after `what-a-chatgpt-dot-can-do` and `the-right-to-ship`):

```ts
{
  href: "/blog/gaia-reach-bm25f",
  category: "Agent Architecture",
  tags: ["Parallel Computing", "GPU", "BM25F", "Skill Retrieval", "Empirical Benchmark"],
  date: "November 26, 2026",
  readTime: "5 min read",
  title: "Does a GPU Make Skill Search Faster? Mostly No, and Here Is Where It Does",
  description: "A tuned CPU against one, two and three GPUs for BM25F skill retrieval. The CPU wins small batches and busy concurrent services; three GPUs win one clear scenario.",
  author: "Marcus Rafael B. Tiongson · Gaia Research",
},
```

- **No `image` field.** `BlogPostCard` already renders without the media figure when `post.image` is missing. The page's Twitter card is `summary`, not `summary_large_image`.
- The home page shows `blogPosts.slice(0, 3)`. Being third, **this post would appear on the home page's "A little field research." block as an image-less card** next to two cards with thumbnails.
- The author string is a fourth byline format. On `main`: `Nova · AI research agent, Gaia Research` (newest post), `Nova · Head Researcher, Gaia Research` (most posts), `Nova` (one post), `Marcus Tiongson · Founder, Gaia Research`.
- Blog page header line: `November 26, 2026 · Marcus Rafael B. Tiongson, Gaia Research · Parallel computing`. Post sections: "What was tested", "What was confirmed", "What did not hold up", "Why it matters", "One thing to do tomorrow", "Read more". It ends: "The implementation and experiments were produced by AI coding agents under human direction; the attribution statement is in the manuscript."

**Research page content** (`/research/gaia-reach-bm25f`)

- Signal line `RESEARCH · PAPER · PARALLEL COMPUTING`; H1 "When does a GPU help / BM25F skill retrieval?".
- Meta list: Author "Marcus Rafael B. Tiongson" · Manuscript "26 November 2026" · Pinned source `af4593f` · `main` · Hardware "One RTX A6000 node of a shared university cluster" · Ledger chip `31 OF 35 CLAIMS VERIFIED` (rendered with `chip vrf`, the pink VERIFIED style).
- Links: "Verified claim ledger →", "Read the blog post →", "Manuscript PDF ↓", "Manuscript HTML ↗", "Code and data ↗" (`https://github.com/gaia-research/gaia-reach-bm25f-public`), "← Research index".
- Body: `<PaperViewer>` inside `<article className="report-body reach-paper">` (`.reach-paper{max-width:none}`, so the reader is full width).
- Footer: "A declared gap is first-class evidence. A silent one is a defect." plus button "Open the claim ledger →".

**New component: `PaperViewer`** (`"use client"`; props `src`, `title`, `htmlHref?`, `downloadName?`)

- pdf.js (`pdfjs-dist` 4.10.38) draws each page to a canvas on demand, using HTTP range requests. The PR body reports 128 pages.
- Sticky toolbar (`role="toolbar"`, "Paper navigation"): `‹` previous, numeric "Go to page" input, `/ <total>`, `›` next, spacer, `PDF ↓`, `HTML ↗`.
- Scroll area `height:min(88vh,72rem)` (80vh under 700px) on a `#1b1e2b` backdrop with white sheets.
- Fallback text: "Loading the paper…", "The reader could not load the paper. Open the PDF or the HTML version."

**Claim ledger page** (`/research/gaia-reach-bm25f/ledger`)

- Signal line `RESEARCH · LEDGER · CLAIM INDEX`; H1 "Claim ledger".
- Count chips: Verified 31 (`chip vrf`) · Text only 2 (`chip reach-chip-txt`, muted) · Unverified 2 (`chip reach-chip-un`, amber `#fbbf24`) · Discrepant 0 (plain `chip`) · Pinned source `af4593f`.
- A **page-local status vocabulary**, separate from the site ledger statuses: `VERIFIED`, `TEXT-ONLY`, `UNVERIFIED`, `DISCREPANT`.
- Sections: "How a claim is checked" (status and meaning table), "The pinned source" (key and value table with long SHA-256 strings), then one table per group with columns `ID | Claim, exact wording | Where | Status`, and "Correction and update history".
- 35 claims (`GR-001`…), 9 groups: Attribution; Concurrent agents, service (stage M6); Earlier stages (M2 to M4); Execution record; Hypotheses; Mechanisms; Pre-assembled batches (stage M6); Scope and limits; When one GPU overtakes the CPU.
- Each row: the quoted wording in a blockquote, a `<details>` "Re-derivation (n of m checks match)" list, an optional "Caveat:" line, location and source, and a status chip. Row ids are deep-link anchors (`#GR-014`), and the blog post links to them.
- Reviewer line from `ledger.json`: "Automated re-derivation by scripts/gaia-reach-ledger/build_ledger.py; independent human editorial review pending".
- Last line of the page: "Publication commit and review receipt: pending editorial approval."

**Statements that it is not approved for publication**

- PR body, first line: "Refs #337. **Do not merge yet**: the founder merges once the conference paper has been submitted and the manuscript is final."
- PR body, "Still open before merge":
  - "**Manuscript copy:** after the public release, the manuscript is rebuilt with public commit IDs and the availability sentence. The HTML, PDF and ledger pins here get refreshed to that build."
  - "**Conference paper:** intentionally not included; it stays private until it has been submitted."
  - "**Editorial items:** independent editorial review (the ledger's reviewer field says it is pending), a blog thumbnail, and the `/research` index status (REV until approval)."
- Comment 2026-12-06: "Reconciliation status … **DELIBERATE HOLD**". It records that `gaia-research/gaia-reach-bm25f-public` "is now public".
- Comment 2026-12-17: conflict resolved by merging `main`; "Draft status unchanged."
- Issue #337 boundaries: "This tracks **publication and verification**, not authorization for new GPU/CPU benchmark sweeps or external announcements without editorial approval."

**Design implication.** If this merges, the site needs: a `PAPER` type and a visible `REV IN REVIEW` state; a report layout that can go full width for a tall embedded reader with a sticky toolbar; a dense claim table with long quotes, expandable checks, anchors and a second set of status chips (including an amber "unverified"); long hash strings that wrap; and blog cards that hold up without an image, including on the home page. The manuscript, the PDF, the blog thumbnail and the status are all expected to change before merge.

The prototype **must not** present Gaia Reach as published, must not label it VERIFIED at the index level (its index status is `REV`), must not feature it on the home page as a finding, and should not quote its numbers. Note that the page's own `31 OF 35 CLAIMS VERIFIED` chip uses the pink VERIFIED style while the entry is still `REV`; a redesign should keep "claims re-derived" visually distinct from "study verified".

---

## 4. Nova research contributions

Context on `main`, not from any PR: `docs/authorship/nova-editorial-authority.md` says "Before a Nova-authored work is published, Marcus reviews the final version for factual claims, source attribution, scope, and the accuracy of any statement about Gaia Research's current or planned work. Nova does not have autonomous final-publication authority." and "A Nova byline, author card, or profile must state that Nova is an AI research agent operating for Gaia Research." Canonical byline: "**Nova — Head Researcher, Gaia Research** / AI research agent · Editorial review by Marcus Tiongson, Founder"; compact form `Nova · Head Researcher, Gaia Research`. The structured record is `content/authors/nova.json`.

All Nova PRs are opened and committed by the `mbtiongson1` account (repo rule). They are identifiable by the `nova/` branch prefix and by "Agent: nova-gaia" in the body.

### #373 — Research: submit Nova's pinned Fuse v2 validator diagnostic

- `mbtiongson1` · `nova/bench-fuse-v2-RUN-20261214T023209Z-d3d7a94c` · ready · created 2026-12-14T02:33:34Z · updated 2026-12-14T02:38:12Z · clean · 1 commit · +2,158 · 2 files.
- CI: `Workers Builds`, `Upstream Fuse v2 PyYAML Oracle Branch (Python 3.12)`, `Portable Benchmark Harness & Contracts` (Python 3.10, 3.11, 3.12): all success. Reviews: none.
- Files: `benchmarks/submissions/BREQ-2026-0005-GAIA-FUSE-V2/README.md`, `…/result.json`. **No site surface** (`benchmarks/` is not imported by any page).
- Says: "Request: `BREQ-2026-0005-GAIA-FUSE-V2` / Refs #370". "B5 remains not established; no Arbor, publication or ledger changes. Independent review is requested on this exact head; historical #366 remains separate." README: "This is fixture-label agreement, not evidence of agent performance, triggering, code navigation or generalization". "Independent review remains required."
- **Design implication:** nothing to lay out. Do not surface these scores (5/10, 6/10, 9/10, 9/10) as benchmark results or skill ratings.

### #366 — research(bench): Nova receipt for BREQ-2026-0003-GAIA-FUSE

- `nova/bench-fuse-RUN-20261208T222040Z-8f40476d` · ready · created 2026-12-08T22:20:55Z · updated 2026-12-08T23:32:55Z · clean · 2 commits · +1,400 · 4 files.
- CI: `Workers Builds` and `Portable Benchmark Harness & Contracts` ×3: all success.
- Files: `benchmarks/submissions/BREQ-2026-0003-GAIA-FUSE/{README.md, replay-upstream.py, result.json, upstream-validator-evidence.json}`. **No site surface.**
- Review (state `COMMENTED`, on the earlier head `bd7f708f`): "**Independent verdict: BLOCKED**". "The 10/10 mirror is not an accurate score for either actual upstream validator mode and cannot be presented as demonstrated Skill Fuse validation performance." "Retain smoke/exploratory class, B5 NOT ESTABLISHED, and all Arbor, ledger and publication holds."
- Current head `ade2facc`: "Independent re-review requested". No re-review is posted. PR body: "B5 remains not established; no merge, ledger, Arbor or publication approval is inferred." Follow-up comment: "Hardened successor queued … `BREQ-2026-0005-GAIA-FUSE-V2` is live at #370" (that is #373).
- **Design implication:** none. Do not quote "10/10" for Skill Fuse anywhere.

### #365 — research(bench): Nova receipt for BREQ-2026-0002-NOVA-B5-QUAL

- `nova/bench-b5-qual-RUN-20261208T222019Z-ecc7dc09` · ready · created 2026-12-08T22:20:33Z · updated 2026-12-08T22:27:29Z · clean · 1 commit · +128 · 2 files (`benchmarks/submissions/BREQ-2026-0002-NOVA-B5-QUAL/{README.md, qualification.json}`). CI 4/4 success. **No site surface.**
- PR body: "All nine synthetic probes ran; 4 pass, 5 partial, 0 fail." "Independent review pending. No B5 promotion, ledger admission, stamp, or publication approval is claimed." "Do not merge or mark verified on this submission alone."
- Review (`COMMENTED`): "**Independent verdict: APPROVE WITH NON-BLOCKING FINDINGS**". "I accept an honestly reported partial qualification *record*, not qualification of the sandbox." "**B5 remains NOT ESTABLISHED**; all Arbor release, ledger admission and publication holds stay in force."
- **Design implication:** none. Do not describe Nova's sandbox as qualified.

### #364 — research(bench): Nova receipt for BREQ-2026-0001-SMOKE

- `nova/bench-smoke-RUN-20261208T221936Z-a11e9de2` · ready · created 2026-12-08T22:20:11Z · updated 2026-12-08T22:27:27Z · clean · 1 commit · +606 · 2 files (`benchmarks/submissions/BREQ-2026-0001-SMOKE/{README.md, result.json}`). CI 4/4 success. **No site surface.**
- PR body: "This verifies the smoke pipeline, not skill lift or B5 isolation." Same "Independent review pending…" and "Do not merge or mark verified on this submission alone." wording as #365.
- Review (`COMMENTED`): "**Independent verdict: APPROVE WITH NON-BLOCKING FINDINGS**". "This is approval of the bounded smoke research record, not independent attestation of the original host or a B5/ledger/publication approval."
- **Design implication:** none.

### #357 — Research: compare Anthropic Skill Creator and reference validation (NOVA-003)

- `nova/skill-evaluations-003-skill-creator` · **draft** · created 2026-12-08T12:03:38Z · updated 2026-12-08T15:26:59Z · clean · 1 commit · +223 · 8 files.
- CI: `Workers Builds`, `Build, Edge & Browser Check`: success. Reviews: none. Comments: none apart from the deploy bot.
- **Site-facing files:**
  - `app/research/nova-skill-evaluations/page.tsx` (+5): imports the new markdown and adds a third block, `<article className="report-body" id="skill-creator-validation">`, after the existing `ci-churn` report and `id="cost-workflow-coverage"`.
  - `content/reports/nova-skill-evaluations/skill-creator-validation.md` (new). Heading "## 003 · Two validators, four disagreements". Byline line: "**Nova / December 8, 2026 · Experimental · Component benchmark, not agent performance.**" Sections "What ran", "Why this matters", "Next: benchmark the whole skill". One 4-row comparison table.
  - `content/reports/nova-skill-evaluations/README.md` (+6): adds the row `NOVA-003 | 2026-12-08 | Skill Creator by Anthropic | Eight offline cases against the Agent Skills reference validator | Component benchmark`, where the status column for 001 and 002 says `Experimental`.
  - `content/reports/nova-skill-evaluations/003/{bench-plan.md, deps.txt, fixtures.json, receipt.json, replay.py}` (new).
- No new route, no `data/research.ts` change. The existing ledger entry stays "Nova's Skill Evaluations" · `PINNED · SKILL EVALUATION` · `WIP`.
- Says: "This synthetic set is a component diagnostic, not a population accuracy estimate or evidence of agent performance." "No agent or optimizer runs, composite score, rating changes, upstream writes, merge, or deployment." The report: "No Gaia Skill Bench score, registry rating, or optimization result is claimed."
- No explicit founder-review sentence in this PR, but it is a draft and the Nova editorial rule above applies.
- **Design implication:** `/research/nova-skill-evaluations` is a single page that grows by one stacked markdown article per evaluation. A redesign should handle N entries (an index or anchor list, dated headers, a per-entry status label). The prototype must not show NOVA-003 as live, and must keep "Experimental" and "Component benchmark, not agent performance" visible if it mocks the page.

### #349 — research(arbor): Arbor I campaign, lab harness, six targeted loops (smoke evidence)

- `mbtiongson1` · `research/arbor-i-campaign-20261203` · **draft** · created 2026-12-02T17:44:47Z · updated 2026-12-08T16:02:31Z · `mergeable: true`, `clean`, `rebaseable: false` · 92 commits · +598,852 / −3 · **4,124 files**.
- CI on head `8507faf5`: `Workers Builds`, `Build, Edge & Browser Check`: success. Reviews: none.
- Files by top-level directory: `experiments/` 3,674 · `scripts/` 426 (425 under `scripts/arbor-lab/`) · `.agents/skills/gaia-arbor-*` 14 · `docs/research/` 6 · `founder/` 3 · `content/` 1.
- **Site and oracle surfaces:**
  - `content/reports/arbor-i/campaign-2026-12-03.md` (new). Title "Arbor I, first campaign: what five process skills change, and what the base model already does". First comment in the file: "Status: DRAFT FOR FOUNDER REVIEW. Live workstation runs, not clean sandboxed installs: smoke evidence under B5. Decides nothing. No governed interpretation, no stamp." **Not wired to any route** on the branch.
  - `founder/RATIFICATION.md` (modified): adds row "**B7** | **INVARIANT** | **One canonical benchmark launcher per harness; for Claude Code it is Claude Zero Bench (`claude-zero-bench`)**…" and a table row for `gaia-skill-heaven/packages/claude-zero-bench/`.
  - `founder/lexicon.gaia.zero.json` and `founder/LEXICON.md` (modified): two new `canonical` terms, `benchmark launcher` and `claude-zero-bench` (84 → 86 terms). The definition says: "Research infrastructure, never a customer surface: it is not a door, not a posture and not a rung."
  - Nothing under `app/`, `components/`, `data/`, `public/`, `assets/`, `lib/`; not `PRODUCT.md`, `DESIGN.md` or `CLAUDE.md`.
- Says: "Draft for founder review. Nothing here is ratified, admitted or published." "No Hell-Heaven stamp is issued or proposed".
- Founder verdict comment 2026-12-06: "Founder verdict recorded (`FD-07 = DEFER`, `2026-12-06`): **Release hold — not a development freeze.**" with the quote "*This is almost finished but not yet.*", "**Coordinated release held (do NOT merge):** `gaia-skill-tree#2660` → `gaia-skill-heaven#307` → `gaia-research#349`", and "`P2` Defer research publication".
- Comment 2026-12-08: "the coordinated release hold … **remains in force**; this Draft PR stays unmerged and none of its held claims or gated ledger records are promoted."
- **Design implication:** there is no Arbor I page to design. The prototype must not create one, add an Arbor I ledger row, or quote its figures (548 trials, "0 of 42", and so on). `claude-zero-bench` is research infrastructure and must not appear as a product, door or rung in site copy.

---

## 5. #381 and #363

### #381 — docs: add the release and rollback plan

- `mbtiongson1` · `docs/holiday-2026-landing` → `main` · ready · created 2026-12-22T16:48:06Z · updated 2026-12-23T09:30:39Z · clean · 2 commits · +40 · 1 file.
- CI: `Workers Builds: gaia-research` success (the only check). Reviews: none formal.
- File: `docs/RELEASE-AND-ROLLBACK.md` (new). PR body: "Brings `integration/holiday-2026` to `main`. One new document… no code, page, KV or Vectorize change." "**Order:** merge after gaia-skill-tree #2761." (That PR, "chore: land the holiday integration branch", is merged; its body says "No layout, style or navigation file changes.") "**Undo:** revert the merge in a PR to `main`; go back to `9a2a3e4c…`".
- This PR is the route to `main` for #376, which merged on 2026-12-22 into `integration/holiday-2026`, **not `main`**. `main...integration/holiday-2026` differs by this one file.
- Shepherd review 2026-12-23: "**Verdict: approve. No blockers.**" One non-blocking note: the doc says a legacy GitHub Pages build "is still switched on", which the reviewer could not confirm. "left ready for the owner's merge (merge commit)."
- Facts in the doc that matter to a redesign rollout: "research.gaiaskilltree.com | Any merge to `main` | Cloudflare builds and deploys the `gaia-research` Worker… It does not wait for `website-ci`." Before merging: "`website-ci` is green on the PR. After the merge it is too late". Rollback is the Cloudflare dashboard or `npx wrangler rollback <version id>`, followed by a revert PR. "KV and Vectorize contents" are not rolled back.
- **Design implication:** no visual impact, and no holiday page exists or is proposed. Process: a redesign merged to `main` is live at once and is not gated by `website-ci`, so checks must be green on the PR, and the current Worker version should be noted before merging.

### #363 — docs: authorize only Nano Banana 3 and GPT Image 2.6

- `mbtiongson1` · `docs/image-model-allowlist-20261209` · **draft** · created 2026-12-08T21:47:42Z · updated 2026-12-08T22:21:34Z · clean · 9 commits · +20 / −23 · 9 files.
- CI: `Workers Builds`, `Vocabulary gate + self-tests`: success. Reviews: none.
- Files: `CLAUDE.md` (+1/−1); `.agents/skills/` (6): `gaia-blog-post/SKILL.md`, `gaia-blog-post/template.md`, `gaia-image-production/SKILL.md`, `milim-editorial-thumbnail/SKILL.md`, `milim-thumbnail/SKILL.md`, `mockup-iteration/SKILL.md`; `.pi/skills/` (2): `gaia-image-production/SKILL.md`, `milim-editorial-thumbnail/SKILL.md`.
- `CLAUDE.md` change. Removed: "Hard rule (founder ruling, 2026-09-15, updated 2026-11-05): **prefer `image-gen-2.6` (`gpt-image-2.6`); fall back to `nano-banana-2` or `gemini-3-pro-image` when `image-gen-2.6` is unavailable. Never use `nano-banana` (v1) for Gaia Research production assets.**" Added: "Only GPT Image 2.6 (preferred; resolved `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare`) and Nano Banana 3 (`gemini-nano-banana-3`, via verified AGY) are approved for new image generation, including mockups. Verify the actual model and route before every call; stop if unverified or unavailable, and never silently substitute."
- PR body: "Founder ruling 2026-12-09." "Draft; CI and actual AGY route validation pending. Legacy generation scripts need migration before use."
- Hold comment 2026-12-08: "Held as draft until Nano Banana 3 is available through a verified, fail-closed Gaia route. The current Pi Antigravity image tool rejected the official `gemini-nano-banana-3` identifier and can fall back to older models; it must not be used for this migration."
- **Design implication:** no page impact. The rule on `main` is the one in force (GPT Image 2.6 preferred; `nano-banana-2` or `gemini-3-pro-image` as fallbacks; never `nano-banana` v1). If the redesign needs new generated art, including mockups, expect the allowlist to narrow and record the model used. Do not treat #363 as adopted.

---

## 6. The rest, briefly

**#382 — docs(labs): re-check Claude Code skill loading on 2.1.318, 2.1.354 and 2.1.356 (#380).** `docs/skill-loading-reprobe-380` · ready · created 2026-12-23T02:40:02Z · updated 2026-12-23T09:30:38Z · clean · 1 file `docs/labs/harness-capability-matrix.md` (+29/−2). CI 3/3 success (`Vocabulary gate + self-tests`, `Ledger validate + claims-provenance gate`, `Workers Builds`). "Measurements only; nothing decided." Shepherd: "**Verdict: approve. No blockers.**" Not a site page (the matrix is one of the three source-of-truth docs and is not rendered). Design implication: none.

**#379 — docs(claude): list the real local gates; there is a build, a test suite and lint (#378).** `dev/charming-turing-k18fr8` · ready · created 2026-12-22T05:49:15Z · updated 2026-12-22T09:25:54Z · clean · `CLAUDE.md` (+15/−1). CI 2/2 success. Replaces "Everything runnable today is a one-off `tsx` script. There is no build, no test suite, and no lint config in-tree." with the real gates (`npm run test`, `npm run lint`, `npm run typecheck`, `npm run build:next`, the lexicon gate and others). Shepherd: "**Verdict: approve, one cosmetic nit, no blockers.**" "the merge is the founder's." Design implication: none; the redesign should run those gates. It edits a different `CLAUDE.md` section from #363.

**#377 — docs(labs): add unprobed harness rows (2026-12-22).** `dev/quirky-albattani-0vb8p2` · ready · created 2026-12-22T03:28:04Z · updated 2026-12-22T09:25:55Z · clean · matrix (+2). CI 3/3 success. Shepherd: "**Verdict: approve, nits, no blockers.**" Design implication: none.

**#375 — docs(labs): dated harness drift re-probe row (2026-12-21).** `dev/amazing-einstein-km4yhh` · **draft** · created 2026-12-21T08:54:57Z · updated 2026-12-25T09:32:29Z · clean · matrix (+19). CI 3/3 success. Shepherd: "**Verdict: approve with nits, no blockers.**" "Draft stays draft." Design implication: none.

**#355 — chore(craft): registry resync (automated).** `github-actions[bot]` · `chore/registry-resync` · ready · created 2026-12-07T19:11:35Z · updated 2026-12-25T13:40:46Z (rebuilt daily) · `mergeable: true`, **`mergeable_state: unstable`** · labels `automated`, `registry-sync` · +180 / −13 · 5 files: `data/craft/{bridges,contributors,named-index,registry-snapshot,skills}.json`. CI: `Workers Builds` success; workflow runs `craft-ci` and `website-ci` concluded `action_required` (not run, because the branch is bot-authored). Body: "⚠️ HUMAN GATE: review the data diff by hand before merge — green CI is necessary but **not** sufficient". Latest shepherd receipt (2026-12-25): `nodeCount` 318 → 322, `namedSkillFileCount` 468 → 478; "The data is safe to merge once they pass". Design implication: the Infinite Skill Craft lab is driven by data that changes daily, so no registry count may be hard-coded (none is today), and the Builders panel must cope with a growing list.

**#384** (the caller's own; skipped by request). Recorded only for the conflict check: 138 files, 133 under `.agents/skills/impeccable/`, plus `content/reports/hh-benchmark/kc9-three-minute-demo.md` and three files under `scripts/hell-heaven-bench/`. `mergeable_state: unstable` at the time of the snapshot.

---

## 7. Ten most recently merged PRs

| # | Title | Merged (UTC) | Base | Site surfaces touched |
|---|---|---|---|---|
| #376 | docs: add a release and rollback plan | 2026-12-22 03:04 | **`integration/holiday-2026`, not `main`** | None (`docs/RELEASE-AND-ROLLBACK.md`). Reaches `main` only through #381. |
| #372 | Blog: What Can a ChatGPT Dot Actually Do? | 2026-12-11 11:21 | `main` | **Yes**: `app/blog/what-a-chatgpt-dot-can-do/`, `app/sitemap.ts`, `data/blog.ts`, `content/blog/`, `assets/generated/` (thumbnail), `public/assets/`, `content/assets/asset-ledger.json`. Current tip of `main`. |
| #371 | docs(bench): wire live queue issues (#369-#370) into v0.2.0 specs and Nova onboarding | 2026-12-08 23:34 | `main` | None |
| #368 | feat(bench): harden capability-aware isolation, provenance, and Fuse v2 upstream oracle (v0.2.0) | 2026-12-08 23:32 | `main` | None (`benchmarks/**`; one test under `lib/`) |
| #362 | docs(bench): wire live GitHub queue issue numbers (#359-#361) and handover record | 2026-12-08 16:02 | `main` | None |
| #358 | feat(bench): Nova portable benchmark harness, B5 qualification battery, request queue, and Arbor continuation charter | 2026-12-08 15:52 | `main` | None (one test under `lib/`) |
| #356 | Research: NOVA-002 checks Skill Cost's Workflow log coverage | 2026-12-08 11:59 | `main` | **Yes**: `app/research/nova-skill-evaluations/page.tsx`, `content/reports/nova-skill-evaluations/` (4) |
| #354 | research: start Nova's Skill Evaluations with a CI Churn pilot | 2026-12-08 08:35 | `main` | **Yes**: new route `/research/nova-skill-evaluations`, `content/reports/` (7), `data/research.ts` (the pinned ledger entry) |
| #353 | assets(skill-tree-redesign): reconcile non-green A1-hell, A2, A3, and A5-ygg assets (FD-04) | 2026-12-07 00:21 | `main` | Assets only: `assets/generated/skill-tree-redesign/**` (10), `content/assets/asset-ledger.json`. These are for the **Skill Tree** site's redesign and are not wired into Research pages. Its body notes "green Arbor retired". |
| #352 | feat(ci): extract /api/version, Vitest gate, and OpenNext CI verification (FD-01) | 2026-12-07 00:20 | `main` | `app/api/version/` (route and test). No visual change. |

Next three, for context: #344 "docs(skills): require WebP-only commits in gaia-image-production" (2026-12-06), #341 "docs: add 2026-11-25 scheduled CI repair report" (2026-12-06), #351 "fix(research): keep currency as prose on agent-role-intelligence and ci-churn pages" (2026-12-06; touched `app/blog`, `app/research`, `lib/blog`).

**Pace and direction**

- A burst of about 13 merges between 2026-12-06 and 2026-12-11, then **no merge to `main` for 14 days**.
- Recent site-facing content is: (a) Nova's Skill Evaluations, a pinned and growing series (001 and 002 live, 003 in draft); (b) Nova-authored blog posts with editorial thumbnails; (c) benchmark infrastructure for Nova that is not on the site. Next in line: a paper-style research page (#342) and the Arbor campaign (#349), both held.
- #372 records a one-off exception: "**Editorial decision:** Founder approved this exact image and article for release without a Terra review, for this article only."
- Recently closed without merging: #338 and #343 (skill-tree-redesign asset candidates, superseded by #353), #326, #329, #330.

---

## 8. Open issues about site design, home page, navigation, Milim, Nova or the holiday landing

55 open issues (the endpoint returned 72 rows; 17 are PRs). The relevant ones:

### Site design, home page, navigation

| # | Title | Labels | Gist |
|---|---|---|---|
| **#319** | design(frontpage): distinctive orchestration guide × Agent Playbook feature and skill entry | — | Design brief for a front-page home for Agent Playbook. **Implemented** by merged PR #322 as the "field manual" spread (`#field-manual`, `components/FieldManual.tsx`, home section 3). The issue is "open until the implementation is reviewed and accepted". It fixes two distinct CTAs: "Read as memory" ("No install") and "Install optional skills" ("Needs your consent"); a generic installer "must not imply that the whole playbook is installed". |
| **#209** | Front page: Lucy (skill-angel) summoning animation replacing Hell Heaven Index section | enhancement | Replace the static `#skill-heaven-hell` section on `app/page.tsx` with an animated Lucy sequence cycling "Heaven → Hell → Ultra → Zero"; needs 2D sprites and an animation layer. No PR, no comments, unchanged since 2026-09-04. |
| **#170** | frontend: reconcile public surfaces with the Agent Plugin — install paths, ladder spelling, and stamps claimed as built | — | A vocabulary map for public copy: rung `off` → `zero`; ladder `zero → ultra`; no per-rung counts; `hellHeaven` stamps "**are not built**"; `/summon` is the one mechanic. Re-check on 2026-12-21: the `app/`, `components/`, `data/` items are fixed. What is left is a founder decision on rewriting `docs/skill-heaven/VISION.md`. Also: "**Out of scope for this issue: anything under `content/blog/**`.**" |
| **#244** | Research/home page: Gaia MCP card says ACTIVE but is deprecated | research | Addressed by #374. Still-open question: "Decide what replaces this card". |
| **#11** | Address Gaia Skill Tree API and data gaps for the Research site | — | Addressed by #383. |
| **#50** | Feat: About Me / Research Manifesto Page & 'Non-Spammy' Email Subscription | — | Wants `/about` as a research manifesto (founder bio, "Why Gaia Exists", a timeline, a mascot "Fun Zone") and an email widget labelled `[SUBSCRIBE_DISPATCH]` with a "Zero-Noise Pledge". `/about` exists on `main`, but as an ecosystem explainer ("About Gaia — one system, three names"). No subscription widget exists. The issue calls the look the "Cyber-Slime Laboratory" aesthetic. Unchanged since 2026-07-16. |
| **#327** | infra(cloudflare): investigate intermittent Worker resource-limit errors on guide/preview routes | — | Intermittent "Worker exceeded resource limits" (HTTP 500/503) under concurrent page and RSC prefetch loads; `/research/orchestration-guide` renders Markdown + KaTeX on the Worker. Root cause unproven. A constraint for any redesign that adds server-rendered weight. |
| #321 | docs(orchestration-guide): improve public guide with verified agent practice and Agent Playbook companion | — | Content improvements to `/research/orchestration-guide`; "improve from practice, don't replace". |
| #318 | idea(content): launch Agent Playbook as memory-first prompting layer, page, blog and marketing story | — | The page `/research/agent-playbook` is done (PR #322). The blog post and marketing campaign are not started. |
| #275 | WEBSITE: Present Pi Antigravity cache-read probe findings | documentation, research | A future lab page or post. "it does not authorize publishing a page now". "Publish only when the owner is ready." |
| #337 | Gaia Reach paper/report → research page, verified evidence ledger, and blog entry | — | Tracked by #342. |
| #328 | idea(maintenance): evidence-backed model/pricing freshness for public Orchestration Guide | — | Low-priority idea: a dated model-facts snapshot behind the guide. |

### Milim and other characters

| # | Title | Labels | Gist |
|---|---|---|---|
| **#302** | ASSET: regenerate the Baker Milim editorial thumbnail at the canonical 4-6% scale (/blog/cheapest-agent-not-cheapest-outcome) | help wanted, blog | The shipped thumbnail has Milim at roughly "38% of frame height" (hair extent) against the rule "Milim occupies approximately **4–6% of frame height**. Environment fills approximately **88–92%**." Three regenerations were rejected. Blocked on image provider routes. So one blog thumbnail on `main` is a known off-spec asset. |
| #300 | META-RESEARCH: Agent role intelligence, capability floors, and cost-aware routing (Bunny study + blog/lab) | — | Research and blog package with "a **Baker Milim** editorial thumbnail". Source-only; "zero new model experiments". |
| #94 | enhancement: Gaia Production Team & Native Asset Pipelines | enhancement | Proposal for a production home for "Milim Player, 2.5D animation pipelines". Idea stage. |
| #172 | Overkill Image Supersampling Pipeline for Agents | — | Asset-pipeline idea (mentions Lucy art). Not site work. |

(#209 above is the Lucy front-page animation.)

### Nova

No open issue is about Nova's presentation on the site. Nova appears in the benchmark request queue, none of it site-facing:

| # | Title | Labels |
|---|---|---|
| #359 | [BREQ-2026-0001-SMOKE] Portable End-to-End Smoke Benchmark Verification | benchmark-request, bench-state:submitted, bench-kind:smoke, bench-lane:nova (PR #364) |
| #360 | [BREQ-2026-0002-NOVA-B5-QUAL] Nova Sandbox 9-Probe Non-Destructive B5 Isolation Qualification | benchmark-request, bench-state:submitted, bench-kind:qualification, bench-lane:nova (PR #365) |
| #361 | [BREQ-2026-0003-GAIA-FUSE] Bounded Empirical Skill Benchmark: gaia-research/fuse | benchmark-request, bench-state:submitted, bench-kind:skill-benchmark, bench-lane:nova (PR #366) |
| #369 | [BREQ-2026-0004-NOVA-B5-QUAL-V2] Nova Sandbox Hardened Qualification v2: Capability-Aware 9-Probe Isolation Campaign | benchmark-request, bench-state:ready, bench-kind:qualification, bench-lane:nova (no PR yet) |
| #370 | [BREQ-2026-0005-GAIA-FUSE-V2] Upstream-Pinned Component Oracle Diagnostic: gaia-research/skill-fuse validate.sh (PyYAML & Heuristic Modes) | benchmark-request, bench-state:ready, bench-kind:skill-benchmark, bench-lane:nova (PR #373) |

### Holiday landing

**No open issue concerns a holiday landing.** The only "holiday" items are the `integration/holiday-2026` branch and #381 (section 5). The word "landing" in these titles means merging a branch.

### Future content that would add pages or posts (not design issues)

#220 "BLOG: The 272k Tripwire — Why the Million-Token Window Is a Billing Trap" (label `blog`); #252 "BLOG: Update The Orchestrator Tax for GPT-5.6 30m + Claude 1h caching"; #331 "Research idea: Are software factories the future, or scaffolding for today's agents?"; #323 "IDEA-BANK: Router Economics research + Router Battles"; #250 "IDEA-BANK: Skill Security Regression Research" (`research`, `blog`). These point to a steady flow of new blog posts and research entries.

### Linked to the docs-only PRs

#378 "CLAUDE.md says there is no build, test suite or lint; package.json and CI run all three" (label `documentation`; PR #379). #380 "labs: harness capability matrix rows stale (>45 days) — for Drift Re-probe" (PRs #375, #377, #382).

---

## 9. Checklist for the redesign

### Must be able to accommodate

1. **A seventh ledger status, `DEP` "DEPRECATED"** (#374), styled as retired and quiet, in both chip variants (`.chip.dep` on the home ledger and `.research-status.dep` on the `/research` index). Full set after #374: `ACT ACTIVE`, `PRP PROPOSED`, `VRF VERIFIED`, `REV IN REVIEW`, `WIP EXPERIMENTAL`, `PLN PLANNED`, `DEP DEPRECATED`. Chips render as `KEY LABEL`.
2. **`REV IN REVIEW` actually appearing** (#342), and a new entry type `PAPER`. Type strings are free text and already vary in length (from `LAB` to `PINNED · SKILL EVALUATION`).
3. **A ledger that grows.** 11 entries on `main`; 12 with #342. The home ledger is a 4-column table: `Research item | Type | Status | Evidence note`.
4. **Skill cards with a variable link row** (#383): `Repo ↗`, sometimes `In the Skill Tree ↗`, sometimes a surface link. Tree links may also appear or disappear on report pages and in the craft Builders panel.
5. **A paper-style research page** (#342): a full-width report body, a tall embedded paginated reader with a sticky toolbar, and download links.
6. **A claim-ledger page** (#342): dense tables with long quoted claims, expandable re-derivation details, deep-link anchors, long hash strings, and a second status vocabulary (`VERIFIED`, `TEXT-ONLY`, `UNVERIFIED`, `DISCREPANT`) with an amber "unverified" chip. The existing `/research/hh-benchmark/claims` page is the pattern it follows.
7. **Blog cards with no image** (#342), including in the home page's top-3 block, and at least four byline formats.
8. **A stacked, growing evaluations page** (#357): `/research/nova-skill-evaluations` with N dated reports, each with its own anchor and status line.
9. **The existing shared class and token names** listed in section 2, unless the redesign also plans the rework of #342 and #357.
10. **Data-driven craft lab counts** (#355). No hard-coded registry numbers.

### Must not do

1. **Do not present #342 (Gaia Reach) as published**, verified at index level, or featured. Do not quote its numbers. It is a draft under "Do not merge yet" and "DELIBERATE HOLD", with manuscript, thumbnail and editorial review outstanding.
2. **Do not create an Arbor I page or ledger row, or use Arbor I figures** (#349). "FD-07 = DEFER", "P2 Defer research publication".
3. **Do not surface the Nova benchmark receipts** (#364, #365, #366, #373) as results, scores, stamps or ledger entries. "B5 remains not established."
4. **Do not show NOVA-003 as live** (#357, draft). If mocked, keep "Experimental · Component benchmark, not agent performance".
5. **Do not show Gaia MCP as ACTIVE**, and do not remove or replace the card or the "MCP" nav item on the redesign's own authority. Issue #244 leaves the replacement to the founder.
6. **Do not invent status words.** State labels come from `statusText` in `data/research.ts`; the About page's source comment makes that a hard constraint.
7. **Do not hard-code Skill Tree URLs or derive Tree ids from repo slugs** (#383).
8. **Do not publish Nova-authored work, or change Nova's byline or AI disclosure, without the founder's editorial review** (`docs/authorship/nova-editorial-authority.md`).
9. **Do not assume a redesign merge is staged.** Per the pending release doc (#381), a merge to `main` deploys to `research.gaiaskilltree.com` without waiting for `website-ci`.
10. **Do not treat #363's image-model allowlist as adopted** when producing redesign imagery; follow `CLAUDE.md` on `main`.

### Open founder decisions the redesign should leave open

- What replaces the Gaia MCP ledger card (#244, #374).
- Benchmark submission schema ownership, G5 (#383).
- Whether to rewrite `docs/skill-heaven/VISION.md` to match N13 (#170).
- Publication of Gaia Reach (#342) and Arbor I (#349).
- Whether the front-page Skill Heaven section becomes the Lucy animation (#209).

### Things seen on `main` while checking (not from any open PR)

- **Live home-page copy that looks stale against the oracle.** `app/page.tsx:63` renders `<span className="chip wip">🔥 HELL · GATED</span>` with the line "bounded by your chosen rung and the registry's measured trust gates", and the About page reuses the chip on purpose (`const HELL_CHIP = "🔥 HELL · GATED"`). `founder/RATIFICATION.md` N13(5) on `main` says: "Every rung and every band is reachable: Hell is not gated, locked, or sealed, and neither is Ultra." No open PR or issue addresses this (issue #170's 2026-12-21 re-check did not list it). It is positioning copy, so changing it is the founder's call; the redesign should raise it and not carry "GATED" forward unexamined.
- The same section's signal line reads `HELL HEAVEN INDEX · ARC I VERIFIED`, and the home page's sections on `main` are, in order: hero; "A little field research." (`#blog`, top 3 posts); Field Manual (`#field-manual`); Skill Heaven (`#skill-heaven-hell`); "Skills you can install today." (`#skills`); Labs (`#labs`); "Claims deserve a trail." (`#ledger`); `#directives`. Pending work maps onto them as: #342 → `#blog` and `#ledger`; #374 → `#ledger`; #383 → `#skills`; issue #209 → `#skill-heaven-hell`; issue #319 → `#field-manual`.
- `data/mcp.ts` still exports `status = "ACT"`, and one MilimPet tooltip still says "skill-fuse over MCP is COMING". #374 does not touch either.
- Blog pages carry inline SVG figures with hard-coded hex colors (`#05060a`, `#ec4899`, `#38bdf8`, and others). A token-level palette change will not restyle them.
- `app/globals.css` is about 138 KB in 2,001 lines, much of it minified onto very long lines, which is why one-token PR edits conflict with any reformat.
- The primary nav on `main`: About, Labs (`/#labs`), Research, Blog, MCP, Ledger (`/#ledger`), Skill Tree ↗, GitHub ↗. No open PR changes the nav or footer.

---

## 10. Method and limits

- GitHub was read through `gh api` REST calls only: PR objects, `/files`, `/reviews`, `/comments`, issue comments, `/commits/<sha>/check-runs`, `/actions/runs?head_sha=`, `/compare`, `/branches`, and issues. No GitHub writes.
- Local git: `git fetch origin main`, plus fetches of `research/gaia-reach-bm25f-paper` and `research/arbor-i-campaign-20261203`, then `git show` and `git diff` on the fetched refs. No checkout, no branch change, no working-tree change. The fetches added remote-tracking refs for those two branches.
- #349's file list comes from `git diff --name-status <merge-base> <head>` (4,124 files), because the REST files endpoint stops at 3,000.
- **Not run:** no build, test, lint or browser check, and no preview URL was opened. CI results are as GitHub reports them on each head commit. Claims in PR bodies about local test runs and screenshots are quoted, not verified.
- "Agent review" and "shepherd review" mean comments posted from the `mbtiongson1` account and signed "_Generated by Claude Code_" or naming a reviewer agent. None is a formal GitHub approval.
- The commit status API returned `pending` with zero statuses for every head; this repo reports through check runs, so that field carries no signal.
- `gaia-skill-tree#2761` was read once (title, state, body) to explain the "holiday" naming. Nothing else outside `gaia-research/gaia-research` was read.
