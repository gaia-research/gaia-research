# Gaia Research site — route & component coverage inventory

Read-only source inventory of `/home/user/gaia-research` for the site-wide redesign. Nothing in the repo was modified; no dev server was run; no network was used.

- **Snapshot**: working tree on branch `dev/gifted-brahmagupta-ngrhpk`, HEAD `3a8d1ee` ("chore(impeccable): update skill to v4.13.20"), read 2026-12-25. `main` was **not** fetched (network-free task) — if `origin/main` has moved, re-check the blog list and `data/*.ts` before relying on counts. The working tree also contained one untracked directory, `docs/design/platinum-renaissance-2026-12/` (a design prototype in progress; outside `app/` and not part of this inventory).
- **Stack**: Next.js App Router (`next ^15.4`, React 19), deployed to Cloudflare via `@opennextjs/cloudflare`; `images.unoptimized: true`; markdown imported as raw strings (`webpack asset/source` rule for `*.md`) and rendered with `react-markdown` + `remark-gfm` / `remark-math` / `rehype-katex`. **No Tailwind, no CSS modules, no `next/font`** — one hand-written `app/globals.css` (2,001 lines, mostly minified one-liners) plus five scoped CSS files and several inline `<style>` blocks. Fonts come from a Google Fonts `@import` (Bebas Neue, DM Mono, Manrope, Syne).
- **How quoted strings are used below**: text in "double quotes" is verbatim from source. Where a string is assembled from data (e.g. author JSON), the *rendered* result is given and the source expression is named.
- **Section map**: §0 counts and brief-vs-filesystem flags · §1 cross-cutting (chrome, tokens, chips, bylines, blog anatomy, research anatomy, labs, MCP, routing/SEO, gates, state index, component inventory) · §2 per-route sections (R = core pages, B = blog posts, S = research, L = labs, M = MCP, X = API/meta) · §3 defects and drift a redesign should not silently inherit.

---

## 0. Counts, and what the brief got wrong

| Item | Count | Notes |
|---|---|---|
| `page.tsx` routes | **45** | `/`, `/about`, `/blog` + 25 posts, `/research` + 11 children, `/labs` + 3 labs, `/mcp` |
| API route handlers (`route.ts`) | **6** | 3 under `/api/*`, 2 under `/labs/infinite-skill-craft/api/*`, 1 under `/labs/supabase/api/*` |
| Metadata routes | **2** | `/robots.txt` (`app/robots.ts`), `/sitemap.xml` (`app/sitemap.ts`) |
| Layouts / boundaries | 2 layouts + 1 error boundary | `app/layout.tsx`, `app/mcp/layout.tsx`, `app/research/error.tsx`. **No `not-found.tsx`, no `loading.tsx`, no `opengraph-image`** |
| Redirects (`next.config.mjs`) | **5** | 4 permanent blog vanity URLs + 1 temporary `/docs/...` |
| Blog posts (routed) | **25** | **Not 26.** 25 directories under `app/blog/`, 25 entries in `data/blog.ts` |
| Blog markdown files | 26 | `content/blog/skills-api-adoption/post.md` exists but has **no route and no index entry** |
| Research ledger entries (`data/research.ts → researchEntries`) | **11** | 9 point at `/research/*`, 1 at `/labs/context-diet`, 1 at `/mcp` |
| Research child routes | **11** | matches the brief; 2 of them (`/research/hh-benchmark/claims`, `/research/hh-benchmark/demo`) are not ledger entries |
| Installable skills (`data/research.ts → skills`) | 6 | rendered on the home `#skills` grid |
| Component files under `components/` | **44** `.tsx` | exporting 49 components (`SiteChrome` ×2, `GuideMathFigures` ×3, `OrchestrationInteractiveDiagrams` ×3); + `MilimPet/tooltips.ts`, `MilimPet/index.ts`, 2 component CSS files |
| `"use client"` component files | **32** | + 2 client route files (`app/mcp/page.tsx`, `app/research/error.tsx`) |
| Distinct mounted interactive client components | **31** | the 32 files minus presentational `OrchestrationFieldCards`, wrapper `CraftFaq`, and **unmounted** `MilimDragon`; counting the three `Interactive*` diagram exports separately |
| Page-local figure/embed components (inside blog/research `page.tsx`) | ≈70 | **56 inline SVG diagrams across 22 posts**, 9 YouTube embeds, 1 HTML step figure, 1 medallion ladder, 1 screenshot; + 11 mobile-figure exports in two `mobile-figures.tsx` files (9 used, 2 dead) |
| Public static files | 135 (38 MB) | incl. `kc9-demo.mp4` (10.1 MB), Rive WASM (2.2 MB), `.riv` (0.69 MB) |

### Brief vs filesystem — flags

1. **25 blog posts, not 26.** The 26th is an unrouted draft: `content/blog/skills-api-adoption/post.md` ("Skills Are Becoming Something You Install", 1,262 words, placeholders `[[SVG_1_progressive_disclosure_cost_curve]]`, `[[SVG_2_install_pipeline]]`). `docs/idea-bank/README.md` and `docs/idea-bank/archived/README.md` describe it as "Shipped as `/blog/skills-api-adoption`", but no `app/blog/skills-api-adoption/` exists.
2. **`CopyPage` is not part of the blog template.** It is used only by `/research/orchestration-guide` (three copy buttons + preview drawer). Blog posts have `PostShareBar` only.
3. **The `/mcp` page does not render `data/mcp.ts`.** The tool list, planned tools, integration snippets and npm/npx commands in `data/mcp.ts` are consumed by nothing: `app/mcp/layout.tsx` imports only `packageName`, `packageSelector` and `version` for the metadata description, and the MCP acceptance test hard-codes its own package selector. The page body is a hard-coded "decommission notice" for the standalone package plus Skill Heaven plugin install tabs (§1.8).
4. **Two orphan routes** (zero inbound internal links): `/labs` (the nav "Labs" item goes to `/#labs`) and `/research/hh-benchmark/demo`. `/labs/supabase` is reachable only from the orphan `/labs`.
5. **Sitemap covers 21 of 45 pages** (§1.9) — `/research`, `/mcp`, all three `/labs*` pages, 9 of 11 research children and 10 blog posts are missing.
6. **Routes referenced but not existing**: none in TSX/markdown `href`s. Three *relative* markdown links in `content/reports/hh-benchmark/methodology.md` (`../../../founder/RATIFICATION.md`, `../../docs/skill-heaven/r1-stamp-rubric.md`, `../../docs/skill-heaven/r1-seed-set.md`) resolve to 404s when rendered at `/research/hh-benchmark`. `MilimPet` maps two paths that do not exist as routes: `/research/skill-evals` and `/reports/ci-churn`.
7. **Unlinked public files**: `/reports/hh-benchmark/r1-sprint-report.html`, `/reports/context-compaction-phase-2/paper.pdf` (byte-identical to the linked `gaia-tr-2026-09-02.pdf`), `/reports/context-compaction-phase-2/paper.tex`. No page links to a `.tex` download.

---

## 1. Cross-cutting inventory

### 1.1 Global chrome

**Root layout — `app/layout.tsx`** (28 lines, server component)

- `<html lang="en"><body>{children}<MilimPet /><GoogleAnalytics /></body></html>`. **`SiteHeader`/`SiteFooter` are NOT in the layout** — every `page.tsx` imports and renders them itself. Consequences: (a) `app/research/error.tsx` renders with **no header/footer**; (b) there is no custom 404 (Next default, unbranded, no chrome); (c) any new page must remember to add both.
- Global CSS imports, in order: `katex/dist/katex.min.css`, `./globals.css`, `../components/MilimPet/milim-pet.css`.
- Root `metadata`: `title.default` "Gaia Research — Open AI Agent Skills and Evidence Lab", `title.template` "%s | Gaia Research"; `description` "Gaia Research discovers, verifies, and publishes the frontier of AI agent capabilities through open evidence and public ledgers."; `metadataBase` `https://research.gaiaskilltree.com`; `openGraph` `{ type: "website", title: (same as default), description: "Open evidence for capable agents." }`; icons: `/favicon.ico`, `/assets/brand/icon/favicon-32x32.png`, `/assets/brand/gaia-slime-logo-transparent.png`, `/assets/brand/logo-mark.svg`, apple `/assets/brand/icon/apple-touch-icon.png`. No default OG image.

**`SiteHeader` — `components/SiteChrome.tsx`** (server component, no JS)

- `header.site-header` — `position: relative` (**not sticky**), 72px tall (62px ≤700px), translucent with `backdrop-filter: blur(16px)`, bottom hairline.
- **Skip link**: `<a class="skip-link" href="#main">Skip to content</a>` — off-screen (`top:-4rem`) until focused (`top:1rem`), blue background. Every page's `<main>` carries `id="main"` **except** `app/research/error.tsx`.
- **Brand**: `Link href="/"` → `next/image` `/assets/brand/gaia-slime-logo-transparent.png` (30×30, `priority`, alt "Gaia Research logo") + `<span aria-hidden>GAIA <b>RESEARCH</b></span>` ("RESEARCH" in Milim Pink, Syne 800).
- **Primary nav (`div.nav-links`, desktop >700px)** — in order:
  1. "About" → `/about`
  2. "Labs" → `/#labs` (home anchor, **not** the `/labs` index page)
  3. "Research" → `/research`
  4. "Blog" → `/blog`
  5. "MCP" → `/mcp`
  6. "Ledger" → `/#ledger` (home anchor)
  7. "Skill Tree ↗" → `https://gaiaskilltree.com` (`target=_blank rel=noreferrer`)
- **`a.nav-github`** "GitHub ↗" → `https://github.com/gaia-research` (pink outlined; hidden ≤700px and again between 701–900px).
- **Mobile menu** (≤700px): native `<details class="mobile-nav">` with `<summary>Menu <span aria-hidden>+</span></summary>`; the "+" rotates 45° when open and the summary turns pink. Dropdown `div.mobile-nav-menu` (absolute, right-aligned, `min(18rem, 100vw−2rem)`, blue border, pink hard shadow) lists the same seven items plus "GitHub ↗" (last item pink). **No JS**: it does not close on outside click or Escape, and stays open after following a same-page anchor (`/#labs`, `/#ledger` while on `/`). 44px tap targets.
- No active-route indicator, no search, no theme toggle. Nav links are mono uppercase with vertical hairline separators.

**`SiteFooter` — same file**

- `footer.site-footer`: brand block (`next/image` logo 26×26 + `<strong>GAIA RESEARCH</strong>` + `<p>Open evidence for agent capability research.</p>`); `div.footer-links`: "About" `/about`, "Research" `/research`, "Blog" `/blog`, "MCP" `/mcp`, "GitHub" `https://github.com/gaia-research` (new tab); `p.system`: "● SYSTEMS NOMINAL" (green dot) / "PUBLIC LAB / 2026".
- Source comment: `X and Reddit disabled until real handles exist — no placeholder links.`
- The footer has **no** Labs, Ledger, Skill Tree, Skill Heaven, sitemap or legal links, and "2026" is hard-coded.

**`GoogleAnalytics` — `components/GoogleAnalytics.tsx`**: `next/script` `afterInteractive` loading `https://www.googletagmanager.com/gtag/js?id=G-KZ718GGQYW` + inline `gtag('config','G-KZ718GGQYW')`. No consent banner, no event tracking beyond page config.

**`MilimPet` — global companion, `components/MilimPet/MilimPet.tsx` (client) + `lib/pet-sprite.js` (`WebPet`) + `components/MilimPet/milim-pet.css` + `components/MilimPet/tooltips.ts`**

- Mounted once in the root layout, so it appears on **every page** (including labs and long-form articles). `position: fixed; z-index: 200`, default bottom-right (`x = innerWidth−176`, `y = innerHeight−208`), sprite cell 192×208 at scale 0.65.
- Art: `/assets/pets/milim-gaia-spritesheet.webp` (1536×2288 atlas, 8 cols × 11 rows). Animation states (row · frames · fps): `idle` 0·6·3, `running-right` 1·8·10, `running-left` 2·8·10, `waving` 3·4·5, `jumping` 4·5·7, `failed` 5·8·5, `waiting` 6·6·3, `running` 7·6·6, `review` 8·6·4; rows 9–10 hold 16 directional "look-at" frames.
- Root element: `div.gaia-web-pet` with `tabIndex=0` and `aria-label="Milim and Gaia page companion. Drag or use arrow keys to move."`. Children: speech bubble (`role="status" aria-live="polite"`), sprite, mini button (`aria-label="Restore Milim companion"`), resize handle (`title="Drag to resize"`), toggle button "−" (`aria-label="Minimize companion"` ⇄ "Restore page companion").
- **User capabilities**: drag anywhere (pointer capture; runs left/right while dragged); **arrow keys** move 8px (Shift = 24px); **minimize/restore** (toggle or mini sprite); **resize** by dragging the handle (scale clamped 0.35–1.15); gaze follows the pointer within ¼ of the larger viewport dimension (dead-zone 48px). Position, minimized flag and scale persist in **`localStorage["milim-pet:v1"]`**.
- **Speech**: page-aware tooltip pools chosen by `contextFromPathname()` — `home` (8 lines), `labs` (7), `craft` (8), `context-diet` (8), `supabase` (4), `research` (7), `ci-churn` (4), `cost` (4), `hh-benchmark` (4), `skill-evals` (4, **no matching route**), `blog` (4), `about` (4), `mcp` (10), plus `idle` (9) and `celebrate` (6). First line after 1.4 s, then every 8–15 s, each held 6.5 s; after 60 s without interaction a "bored" line plays with the `waiting` animation. Lines may carry one inline link (`a.milim-bubble-link`): `https://gaiaskilltree.com`, `/labs/infinite-skill-craft`, `https://github.com/gaia-research`, `/labs/context-diet`, `/research/hh-benchmark/claims`, `/mcp`.
- **Custom events listened**: `isc:fused` (window) → ordinary fusion: `waving` + a `FUSE_REACTIONS` line; canonical / first discovery / builder unlock: `jumping` → `waving` + a `celebrate` line. `milim:page-event` (window, `detail.topic`) → `review` animation + topic line (`TOPIC_REACTIONS["context-diet:analyzed"]`) or a generic acknowledgement.
- **Home-page hand-off** ("one Milim at a time"): on `/` the pet starts hidden; `HeroMilimBridge` (IntersectionObserver on the hero) flies a clone between the hero Rive character and the corner pet (`lib/milim-transition.ts`, 550–700 ms desktop / 380–500 ms mobile) and exchanges `milim:hero-visible`, `milim:hero-hidden`, `milim:pet-ready`, `milim:pet-set-hidden`, `milim:transition-start`, `milim:transition-end` events (`lib/milim-bridge.ts`). Reduced motion: no flight, CSS crossfade.
- Pauses its tick when the tab is hidden or `prefers-reduced-motion: reduce`.
- **Content drift inside the pool**: eight of the ten `mcp` lines still describe the standalone server — "Registry Mode", four tools (`gaia_search`, `gaia_inspect`, `summon`, `gaia_status`), "skill-fuse over MCP is COMING", "Benchmark submissions via MCP" — although `/mcp` now announces that server as decommissioned (two lines do mention `claude plugin install skill-heaven@gaia-skill-heaven`); the `labs` pool says "Two labs" (the `/labs` page lists three); the `ci-churn` pool claims "We tracked 100+ pipeline runs" and `skill-evals` "tested it across hundreds of runs" — figures that appear on no page.
- A test (`lib/mcp/tooltips-coverage.test.ts`) requires every page file to resolve to a non-empty pool.

### 1.2 Design tokens, CSS files, and site-wide layout behaviours

**Tokens (`:root` in `app/globals.css`)** — `color-scheme: dark`. Colours `--bg #05060a`, `--surface #0b0c13`, `--surface-raised #10121d`, `--ink #f0f1f5`, `--muted #bec2d4`, `--dim #858ba4`, `--line #242a40`, `--blue #38bdf8` (Rimuru Blue), `--pink #ec4899` (Milim Pink), `--amber #fbbf24`, `--danger #f87171`. Fonts `--display` Bebas Neue, `--atlas` Iowan Old Style/Palatino serif, `--brand` Syne, `--body` Manrope, `--mono` DM Mono. Layout `--page-max 1380px`, `--gutter clamp(1rem,4vw,4rem)`, `--shell-width`. Spacing `--space-tight/-dense/-expansive/-spectacle`. Type `--type-body`, `--type-compact .75rem`, `--type-display-1/2/3`. Body has a 54px blue grid background.

**Tokens used but never defined** (silently fall back): `--font-mono` (≈100 uses in blog/research SVG text → inherits body font instead of mono), `--pink-bg` and `--pink-border` (`.blog-post-rule`, `.blog-post-product-link` backgrounds/borders), `--rimuru-blue` (`/about` Room 02 colour and border), `--space-loose` (`/mcp` paddings), `--border` (scout-fleet install box), `--text` (craft CSS).

**CSS files**

| File | Lines | Scope |
|---|---|---|
| `app/globals.css` | 2,001 | everything shared: chrome, home, ledger tables, chips, skills grid, registry hand-off, labs cards/thumbs, Context Diet analyzer + evidence, blog index/cards/post, share bar, research index/report shell, figure cards, guide layout + quick-nav, claim index, MCP page (legacy), compaction tabs, **LaTeX "paper mode"**, copy-page, stacked tables |
| `app/research/orchestration-guide/guide.css` | 756 | guide hero + ladder (`.og-*`, `.ghl-*`), cache-horizon timeline (`.och-*`), math figures (`.gmf-*`) |
| `app/research/agent-playbook/playbook.css` | 1,487 | whole Agent Playbook page (`.apb-*`, `.apc-*`, `.apb-walk-*`) |
| `app/labs/infinite-skill-craft/craft.css` | 1,150 | craft title bar, sidebar, stage, nodes, popover, toast, curse and reduced-motion modes |
| `app/labs/infinite-skill-craft/craft-chrome.css` | 1,449 | chrome bar, modals, FAQ, tooltip, builders collection, **CSS-only dragon (unused)** |
| `components/field-manual.css` | 660 | home Field Manual section (`.fm-*`) |
| `components/MilimPet/milim-pet.css` | 331 | global pet |
| inline `<style>` blocks | — | `/` (`.hh-*`), `/about` (`.about-*`), `/mcp` (`.mcp-*`), `ReviewLoopHook` (`.rlh-*`), `OrchestrationFieldCards` (`.ofc-*`), `OrchestrationInteractiveDiagrams` (`.oid-*`), `OrchestrationMotionHook` (`.omh-*`, ~670 lines) |

**Dead / stale CSS worth knowing before restyling** (`globals.css`): a ~1,100-line "LaTeX Academic Preprint" block (lines 686–1781: `.latex-paper-*`, `.latex-pagination-*`, physical A4 sheets, booktabs; 56 of its 57 `latex-*` classes are unreferenced — only `.latex-pdf-frame` is live, because the compaction page now embeds a PDF iframe instead); 22 of the 55 `.mcp-*` classes (the `.mcp-tool-*` / `.mcp-mode-*` families of the previous MCP page); the registry circuit-tree SVG rules (12 `.tree-*` / `.node-*` classes); `.lab-card`, `.lab-index-grid`, `.cache-horizons-*`, `.blog-table-wrap`. Conversely, classes used in JSX with **no CSS anywhere**: `.report-directives`, `.report-directives-grid`, `.report-directives-intro`, `.directive-card`, `.directive-link` (scout-fleet blog + research pages render these blocks unstyled), and ~70 Tailwind-style utilities on two blog posts.

**Site-wide layout behaviours**

- **Sticky / fixed elements**: `.post-share` (fixed top-right on posts, `z-index 4`, below the header's 5); `.blog-sidebar` (sticky filter rail on `/blog`, static ≤820px); `.guide-sidebar` (sticky TOC ≥1024px); `.guide-quick-nav-mobile` (sticky jump bar 701–1023px); `.fm-map` (sticky concept map in the home Field Manual); first column of ≥8-column report tables (sticky left); `.blog-svg-note` / `.blog-figure-chart figcaption` (sticky left while a chart scrolls sideways); `.gaia-web-pet` (fixed, z 200); craft modals/toast (fixed); `.milim-fly-clone` (fixed, transient).
- **Breakpoints in use**: 420, 480, 520, 560, 600, 640, 700 (the main phone breakpoint: nav collapses, gutters shrink), 720, 760, 768, 800, 820, 850, 900, 960, 1000, 1023/1024, 1100, 1200, 1280 — there is no single scale.
- **Tables**: four different mechanisms — `.table-wrap` (home ledger, about, labs; `overflow-x:auto`, `min-width:700px`); `.table-scroll-container > table.report-table` (some posts/reports; scrolls on research pages, **wraps** inside `.blog-post-body` ≤700px); `.report-table-wrap` + `table[data-stack]` (orchestration guide and playbook: real table on desktop, **one card per row ≤720px**, with `StackRow` "Show N more" folding); bare `.report-body table` (fixed layout, wraps).
- **Math**: KaTeX CSS is global; `.katex-display` scrolls horizontally; inline `.report-body .katex` is `inline-block` with its own overflow.
- **Reduced motion** is honoured almost everywhere (hero orbit/float, Rive runtime not loaded, lab thumbnails, share bar, all auto-playing simulators pause, craft bursts, pet tick).
- `html { scroll-behavior: smooth }`; `:target { scroll-margin-top: 2rem }` (5.5rem for guide `h2[id]`).

### 1.3 Status chips and labels

**Vocabulary source**: `data/research.ts` — `LedgerStatus = "ACT" | "PRP" | "VRF" | "REV" | "WIP" | "PLN"`, `statusText = { ACT: "ACTIVE", PRP: "PROPOSED", VRF: "VERIFIED", REV: "IN REVIEW", WIP: "EXPERIMENTAL", PLN: "PLANNED" }`; `SkillStatus = "ACT" | "WIP" | "PLN"`.

**Styling** (`globals.css`): `.chip` = 1px bordered mono label (`.75rem`). `.act` blue; `.prp` grey (`--dim`; an earlier blue rule is overridden); `.vrf` pink; `.rev` muted text/dim border; `.wip` pale pink text + pink border; `.pln` violet `#a78bfa`. `/research` uses `.research-status` + the same modifier classes.

**Where chips appear and where their text comes from**

| Surface | Rendered text | Source |
|---|---|---|
| `/` skills grid | `{status} {statusText[status]}` → "WIP EXPERIMENTAL", "ACT ACTIVE" | `data/research.ts → skills[].status` |
| `/` ledger table | same pattern → "WIP EXPERIMENTAL", "PRP PROPOSED", "VRF VERIFIED", "ACT ACTIVE" | `researchEntries[].status` |
| `/` Skill Heaven poles | "☁ HEAVEN · AXIS WIP", "🔥 HELL · GATED" (both `chip wip`) | hard-coded in `app/page.tsx` |
| `/research` index | "{STATUS} {statusText}" beside the type label | `researchEntries` |
| `/about` | "ACT ACTIVE" (from `statusText.ACT`), **"WIP PROTOTYPE"** (hard-coded; `statusText.WIP` is "EXPERIMENTAL") | mixed — contradicts the page's own comment that state words are never invented there; the `HELL_CHIP` constant is defined but unused |
| `/research/ci-churn` | "VRF VERIFIED" (`chip vrf`) | hard-coded |
| `/research/cost` | "PRP PROPOSED" (`chip prp`) | hard-coded |
| `/research/agent-role-intelligence` | "PRP · PROPOSED" rendered with class **`chip vrf`** (pink "verified" styling on a proposed label) | hard-coded |
| `/research/hh-benchmark` | "VRF · ARC I VERIFIED" (`chip vrf`) | hard-coded |
| `/research/hh-benchmark/claims` | "MACHINE-GATED" (plain `chip`, no status class) | hard-coded |
| `/research/hh-benchmark/demo` | "SMOKE EVIDENCE · NOT A BENCHMARK ARM" (`chip wip`) | hard-coded |
| `/research/parallel-scouting`, `/research/context-compaction-phase-2` | "VRF · EMPIRICALLY VERIFIED" (`chip vrf`) | hard-coded |
| `/mcp` | "PLUGIN RELEASED" (`chip act`) | hard-coded |
| `/labs/supabase` | "STATUS: PINGING... / ONLINE / DEGRADED / OFFLINE" (`vrf` / `rev` / `wip`), "{VRF\|ACT\|PRP} · LIVE\|PLANNED", "LIVE & VERIFIED", "LIVE & ACTIVE", "PLANNED (DISABLED)", `auth: '…'`, RLS action chips | `SupabaseConsole` constants + live health response |

Other status-like labels that are **not** `.chip`: lab card tags ("Live · Game", "Beta · Tool", "Dev · Dashboard"), `.wip-banner` strips (orchestration guide "WIP · Practitioner Guide"; Context Diet "Context Diet v1.2 · now live"; Supabase "[INTERNAL DEV TOOL]"), `.signal` kickers (pink dot + blue mono caps), craft badges (★ canonical, ✨ easter egg, 🧪 experimental, 🧟 cursed, "seed"), claim-status cells (`is-bound` / `is-gap` / `is-outside`), playbook path labels and badges.

Separator inconsistency: ledger-driven chips use a space ("VRF VERIFIED"), hand-written ones a middle dot ("VRF · ARC I VERIFIED").

### 1.4 Author, byline and AI-disclosure surfaces

**Author records** (`content/authors/*.json`, imported by pages):

- `nova.json` — `display_name` "Nova", `role` "Head Researcher", `organization` "Gaia Research", `identity.kind` "ai_research_agent", `identity.public_disclosure` "Nova is Gaia Research's AI research agent and an official Gaia Research writer." (**this sentence is not rendered anywhere on the site**), `links.github` `https://github.com/nova-gaia`, `editorial.human_editorial_reviewer` `{ name: "Marcus Rafael B. Tiongson", role: "Founder, Gaia Research", responsibilities: [...] }`.
- `marcus.json` — `display_name` "Marcus Rafael B. Tiongson", `role` "Founder", `identity.public_disclosure` "Marcus Tiongson is the founder of Gaia Research." (not rendered), `links.github` `https://github.com/marcotiongson`.

There is **no byline component**: every page hand-writes its `p.blog-post-meta` (blog) or `dl.report-meta` "Authors" row (research). Result: nine distinct formats.

**Blog bylines as rendered** (`p.blog-post-meta` in each `app/blog/<slug>/page.tsx`; date is a `<time>`; names link as noted)

| # | Format (exact rendered string after the date) | Posts |
|---|---|---|
| F1 | "· Nova · Head Researcher, Gaia Research" — Nova → GitHub. **No AI disclosure.** | the-right-to-ship, capability-amplification, reflex-agents-and-classifiers, context-compaction-curve, dont-make-the-model-think-harder, skill-evaluator-vs-skillopt, agent-plugins-skill-landscape (7) |
| F2 | "· Nova · AI research agent · Editorial review by Marcus Tiongson, Founder" — Nova → GitHub; "Marcus Tiongson" → `https://linkedin.com/in/marcus-tiongson`; role, "Editorial review by", name and ", Founder" all hard-coded | arbor-evidence-loop, constrained-autonomy, agentskills-io-standard, yggdrasil-ii, claude-5-system-prompt-shrink, daily-agent-radar-2026-07-24, skill-evals (7) |
| F3 | "· Nova · Head Researcher, Gaia Research · Editorial review by Marcus Rafael B. Tiongson, Founder" — reviewer name from `nova.json`, unlinked | cheapest-agent-not-cheapest-outcome (1) |
| F4 | "· Nova · AI research agent, Gaia Research" — Nova link without `target`/`rel` | what-a-chatgpt-dot-can-do (1) |
| F5 | "· By Nova · AI research agent · Gaia Research" | intent-md-spec-driven-agent-sdlc (1) |
| F6 | "· Nova, Head Researcher · Marcus Rafael B. Tiongson, Founder, Gaia Research" — co-author form built from `nova.json` (`role` + `human_editorial_reviewer.name/.role`) | orchestrator-tax-cold-cache, context-compaction-phase-2 (2) |
| F7 | "· By Marcus Rafael B. Tiongson & Nova · Gaia Research" — both linked to GitHub | parallel-cheap-scouting-frontier (1) |
| F8 | "· Marcus Rafael B. Tiongson · Founder, Gaia Research" — name from `marcus.json` → GitHub, role hard-coded | economics-of-agentic-work, missing-economic-scheduler, if-everything-can-be-recreated, context-ablation (4) |
| F9 | "· Marcus Rafael B. Tiongson" (no role) | rumination-index (1) |

Key facts for the redesign:

- **"Editorial review by Marcus Tiongson, Founder"** (short name, LinkedIn link) exists only as hard-coded JSX in 7 pages; the data-driven variant prints the long legal name "Marcus Rafael B. Tiongson" and no link (1 page).
- **"Marcus Tiongson · Founder, Gaia Research"** (the wording in the brief) is what `data/blog.ts → author` and the stripped markdown bylines say, but the pages render **"Marcus Rafael B. Tiongson · Founder, Gaia Research"**. The `author` field in `data/blog.ts` is never displayed — it only feeds archive search. Its 25 values are: 19 × "Nova · Head Researcher, Gaia Research" (including all seven posts whose pages say "AI research agent · Editorial review by…"), 4 × "Marcus Tiongson · Founder, Gaia Research", 1 × "Nova · AI research agent, Gaia Research" (Dots guide), 1 × "Nova" (yggdrasil-ii).
- Across the 20 posts Nova is credited on, Nova is labelled **"Head Researcher"** on 10 (7 plain, 1 with an editorial-review credit, 2 as comma-role co-author) with **no AI disclosure**, **"AI research agent"** on 9, and is an unlabelled co-author on 1. The phrase "AI Head Researcher" appears only on `/research/agent-role-intelligence`.
- **Authorship conflicts between index and page**: `rumination-index` (index + markdown: Nova; page + JSON-LD: Marcus), `parallel-cheap-scouting-frontier` (index: Nova; page: Marcus & Nova), `orchestrator-tax-cold-cache` and `context-compaction-phase-2` (index: Nova; page: Nova + Marcus).
- In-body disclosure exists on one post only (`what-a-chatgpt-dot-can-do`): "Field notes from Nova, Gaia Research’s AI research agent. Product documentation checked December 10, 2026." and "I’m Nova, the ChatGPT Dot working with Gaia Research."
- JSON-LD `BlogPosting.author` is `Person "Nova"` (url GitHub) on Nova posts — no `agent`/AI typing anywhere — except the Dots guide, which uses `Organization "Gaia Research"`.

**Research bylines as rendered**

| Route | Surface | Exact text |
|---|---|---|
| `/research/agent-role-intelligence` | `dl.report-meta` → "Authors" | "Nova (AI Head Researcher) & Marcus Rafael B. Tiongson (Founder, editorial review)" — both names → GitHub |
| `/research/parallel-scouting` | "Authors" | "Marcus Rafael B. Tiongson & Nova" (both → GitHub); body blockquote repeats "**Authors:** Marcus Rafael B. Tiongson & Nova (Head Researcher, Gaia Research)" |
| `/research/context-compaction-phase-2` | "Authors" | "Nova & Marcus Rafael B. Tiongson" (both → GitHub); the PDF carries its own masthead; the markdown masthead ("**Nova**, Head Researcher, Gaia Research / **Marcus Rafael B. Tiongson**, Founder, Gaia Research") is cut by `cleanMarkdown` |
| `/research/nova-skill-evaluations` | page title + in-body bold lines | "Nova’s Skill Evaluations"; "**Nova / December 7, 2026 · Experimental · Tool behavior, not agent lift.**"; "**Nova / December 8, 2026 · Experimental · Tool coverage, not billed spend.**" — no link, no AI disclosure |
| `/research/ci-churn` | in-body italic | "Gaia Skill Tree · June 2026 · Session 17–19" (no person) |
| `/research/cost` | in-body italic | "Gaia Research · Planned study · No measurements reported yet" (no person) |
| `/research/hh-benchmark`, `/claims`, `/demo`, `/orchestration-guide`, `/agent-playbook` | — | no author surface at all |

**Mascot attribution** (not an author): home hero caption "MILIM · CHIEF CAPABILITY SCOUT"; home directives "A field note from Milim, Chief Capability Scout."; craft About modal "Milim Nova approves."

### 1.5 Blog post template anatomy

There is **no shared post layout, MDX pipeline or `[slug]` route**. Each of the 25 posts is its own `app/blog/<slug>/page.tsx` that copies the same skeleton by hand; the prose lives in `content/blog/<slug>/post.md` (≈40,000 words across the 25 routed posts). Figures are React functions *inside each page file*, addressed from markdown by `[[PLACEHOLDER]]` paragraphs. Any redesign of "the post template" is therefore a 25-file change unless the template is first extracted.

#### 1.5.1 Shared anatomy (read in full: `the-right-to-ship`, `what-a-chatgpt-dot-can-do`, `dont-make-the-model-think-harder` + its `mobile-figures.tsx`)

Render order inside `<main id="main" class="blog-post-page">` (column `min(100% − 2·gutter, 56rem)`, centered):

1. **`<PostShareBar />`** — first child of `<main>`, `position: fixed` top-right under the header (see §1.5.2). 24 of 25 posts.
2. **JSON-LD** — `<script type="application/ld+json">` with a `BlogPosting` (`headline`, `description`, `image` absolute thumbnail URL, `url`, `datePublished` `…T00:00:00+08:00`, `author`, `publisher: Organization "Gaia Research"`). All 25 posts. `<` is escaped as `\u003c`.
3. **`header.blog-post-head`** (max 48rem):
   - `p.blog-post-meta` — `<time dateTime="YYYY-MM-DD">Month D, YYYY</time> · <a>author</a> · role…` (formats in §1.4); 13px, `--dim`, underlined author links.
   - `<h1>` — unlike the rest of the site, blog headings are forced to the body font in sentence case (`.blog-post-head h1{font-family:var(--body);text-transform:none}`), `clamp(2.65rem, 6vw, 4.6rem)`, max 16ch, balanced.
   - optional `p.blog-post-subtitle` (1 post).
   - `p.blog-post-summary` — 1–3 sentence deck (max 40rem, `--muted`). Often **different wording** from `metadata.description` and from the index description.
4. **`figure.blog-post-illustration`** — hero thumbnail as a plain `<img>` (not `next/image`) with explicit `width`/`height`, from a webpack static import in `data/blog.ts` (`assets/generated/<slug>-editorial-thumbnail.webp`, 16:9 "Milim editorial" scenes, each with a long descriptive alt). Bordered, full column width.
5. optional **`aside.blog-post-rule`** — one-line callout between hero and body (2 posts).
6. **`article.blog-post-body.report-body`** — `<Markdown>` with `remarkPlugins={[remarkGfm, remarkMath]}` and `rehypePlugins={[rehypeKatex]}` (22 posts; exceptions in the table). 42rem measure, 1.85 line-height. Element styling comes from `.report-body` (shared with research) overridden by `.blog-post-body`:
   - `h2` 500-weight body font `clamp(1.75rem, 3.5vw, 2.4rem)`, very large top margin (`clamp(3.5rem, 8vw, 6rem)`), no rule; `h3` 1rem/600, `--muted`. **Headings get no `id`s** (no anchor links, no TOC) except on `yggdrasil-ii`.
   - links pink with a faint underline (`.report-body a`); **markdown links open in the same tab** (no `target`), unlike hand-written JSX links.
   - `blockquote` = thin blue left rule, transparent; `hr` hairline; `code` blue mono chip; `pre` dark panel with horizontal scroll (**no copy button, no syntax highlighting, no language label** on any post).
   - tables: either wrapped by a `table` override in `div.table-scroll-container > table.report-table` (mono caps header, nowrap cells; switches to wrapping ≤700px) or left bare (fixed layout, wrapping).
   - KaTeX for `$…$` / `$$…$$`.
   - **Placeholder mechanism**: a `components.p` override compares the paragraph's text to tokens such as `[[FIG_REVIEW_LOOP_PATTERNS]]` and returns a figure component instead of a `<p>`.
7. **Figures** — three families:
   - `figure.blog-post-figure` + inline-styled SVG (no live CSS for the class; usually `max-width: 560px; margin: 32px auto`, SVG `viewBox 0 0 600 450`, dark `#05060a` card with `#1e293b` border, mono labels, colours hard-coded as hex). Accessible via `<title>` + `<desc>`; captions are usually baked into the SVG.
   - `figure.blog-figure.blog-figure-chart` — figcaption on top (mono), SVG with `min-width: 620px` in an `overflow-x: auto` card, plus `p.blog-svg-note` disclaimer underneath (caption and note are sticky-left while scrolling).
   - **dual desktop/mobile figures**: `div.blog-svg-desktop` (wide SVG) + `div.blog-svg-mobile` (tall 420-wide SVG), swapped at ≤640px by CSS. Used by 3 posts (10 figures); the mobile art for two of them lives in `mobile-figures.tsx`.
8. **Embeds** — `figure.blog-video` with a `youtube-nocookie.com` iframe (16:9) and a one-line figcaption (9 posts).
9. optional post-article blocks: related posts (`section.blog-post-next-read`, 1 post), research CTA (`aside.blog-post-research-cta`, 1 post), receipts section + install box (1 post).
10. **`footer.blog-post-foot`** — a single mono link "Back to Blog →" (`/blog`). No prev/next, no tags, no author card, no comments, no newsletter, no "last updated".
11. `<SiteFooter />`; global `MilimPet` (pool `blog`).

Things the template does **not** have, which a redesign might assume exist: reading time (the `readTime` field is never rendered), category/tag chips on the post, table of contents, heading anchors, copy-code buttons, footnotes (no post uses `[^n]`; sources are plain "Sources" lists or inline links), image zoom, dark/light toggle, per-post OG image generation (the thumbnail is reused).

**Per-post metadata block**: `title`, `description`, usually `keywords`, `alternates.canonical`, `openGraph` (`type: "article"`, `publishedTime`, `authors`, 1600×900 image with alt), `twitter` (`summary_large_image`). All export `dynamic = "force-static"`, `revalidate = false`.

**Mobile figures file** — `app/blog/dont-make-the-model-think-harder/mobile-figures.tsx` (1,774 lines, server component): eight exported functions `MobileFigureEffortSpectrum` (420×900), `MobileFigureWhatsMissing` (420×860), `MobileFigureTwoEngines` (420×860), `MobileFigureToolsVsThinking` (420×920), `MobileFigureSweetSpotCurve` (420×960), `MobileFigureEscalationLadder` (420×980), `MobileFigureThreeAgents` (420×1060), `MobileFigureSummaryLoop` (420×1100). Each is a hand-drawn portrait re-layout of the matching desktop figure with its own `<title>`/`<desc>` and SVG arrow markers. No interactivity. The same content therefore exists twice and must be kept in sync by hand.

#### 1.5.2 `PostShareBar` (`components/PostShareBar.tsx`, client)

- Two 40×40 (38×38 ≤700px) icon-only rounded buttons in a fixed cluster `top: calc(72px + .9rem); right: var(--gutter)`; translucent blurred background.
- **Copy link** — `navigator.clipboard.writeText(window.location.href)`; on success the chain icon swaps to a check for 1.8 s, `data-copied=true` turns it pink, `aria-label` becomes "Link copied to clipboard" and an `sr-only` `role="status"` region announces it. Failure is silent.
- **Share** — `navigator.share({ title: title ?? document.title, url })` when available; on dismissal/failure or when unsupported it falls back to copy-link.
- Accepts an optional `title` prop that **no post passes**. `aria-label="Share this post"`.
- Because the header is not sticky, the bar stays pinned while the header scrolls away.

#### 1.5.3 Interactive components embedded in posts

- **`ReviewLoopHook`** (`components/ReviewLoopHook.tsx`, client, 858 lines; only on `the-right-to-ship`). A self-contained "loop simulator" card: kicker "Interactive Loop Sim · JS State Machine", `<h2>` "The Turn-20 Rejection Spiral vs. Bounded Waiver"; controls **Play/Pause**, **Step**, **Turn 20** (jump to the punchline); two tabs (`role="tablist"`, aria-label "Review loop mode") — "Unbounded Loop (Turn 20 Sadness)" (5 beats: turns 1, 4, 12, 19, 20) and "Bounded + Waiver (Ships at Turn 2)" (2 beats); HUD pills "Turn" (e.g. "20 / 20" or "2 / 3 max"), "Blockers", "Nits", "Lead Mood" (Optimistic · Sweating · Fraying · Praying · Devastated / Focused · Shipped); an SVG stage (640×330) with a lead-agent character, reviewer, packet labels and stamps whose `aria-label` narrates the current beat; caption "Illustrative loop simulation: when every nit blocks merge, Turn 20 feels like Turn 1."; clickable step dots (`aria-current="step"`). Auto-advances every 2,400 ms; `prefers-reduced-motion` pauses it and parks on Turn 20. No persistence, no events.
- **`TiredBossMeme`** (`components/TiredBossMeme.tsx`, client). 360px-max figure showing `/assets/im-tired-boss-jaden-gpu.gif` (270×480) with a "Pause GIF" / "Play GIF" pill that swaps to `/assets/im-tired-boss-jaden-gpu-poster.webp`; starts paused under reduced motion. Caption links to `https://www.youtube.com/shorts/mfCn1O1zZHI`.
- **`CopyCommand`** (client; on `parallel-cheap-scouting-frontier` only among posts) — terminal-style `$ command` line with a "Copy" → "Copied ✓" button (1.8 s), `aria-label="Copy install command: …"`, `sr-only` status; text stays selectable without JS.

#### 1.5.4 Deviations from the anatomy — all 25 posts

Legend: **By** = byline format from §1.4. **SVG** = inline SVG diagrams (d/m = separate desktop + mobile versions). **Tbl** = markdown tables (w = wrapped in `.table-scroll-container`, tw = wrapped in an inert Tailwind div, – = bare). **Code** = fenced blocks. **Math** = `$$` display blocks (KaTeX). Details and verbatim captions are in §2.

| # | Slug | Date | Words | By | SVG | Tbl | Code | Math | Embeds / media | Deviations from the shared anatomy |
|---|---|---|---|---|---|---|---|---|---|---|
| B01 | what-a-chatgpt-dot-can-do | 2026-12-11 | 769 | F4 | 0 | 0 | 0 | 0 | — | No GFM/math plugins; two `<Markdown>` blocks around an HTML 4-step figure; in-body italic AI-disclosure line is rendered; JSON-LD author = Organization; footer is `footer.report-foot` with a **button** "Back to blog →"; Nova link lacks `target=_blank`; copy-paste prompt shown as a plain blockquote |
| B02 | the-right-to-ship | 2026-11-28 | 2,223 | F1 | 2 | 1 w | 2 | 0 | YouTube; GIF meme | **`ReviewLoopHook`** interactive simulator + **`TiredBossMeme`**; "Sources:" list |
| B03 | economics-of-agentic-work | 2026-10-26 | 1,836 | F8 | 1 | 0 | 0 | 0 | YouTube | Founder byline; sources as bare URLs |
| B04 | missing-economic-scheduler | 2026-10-26 | 1,871 | F8 | 1 | 0 | 0 | 0 | — | Founder byline; sources as bare URLs |
| B05 | cheapest-agent-not-cheapest-outcome | 2026-10-22 | 3,361 | F3 | 2 | 2 w | 4 | 0 | — | Only post with `p.blog-post-subtitle`; footer link is "Read the full research report →" (`/research/agent-role-intelligence`), **no Back to Blog**; both figures are duplicated in the research page |
| B06 | if-everything-can-be-recreated | 2026-10-18 | 1,749 | F8 | 1 | 0 | 0 | 0 | — | Founder byline |
| B07 | capability-amplification | 2026-10-05 | 3,126 | F1 | 2 | 0 | 0 | 0 | — | Longest structure (19 headings); "Figure 1./2." captions; summary = metadata description |
| B08 | reflex-agents-and-classifiers | 2026-09-26 | 1,270 | F1 | 2 | 1 – | 2 | 0 | YouTube | Uses `currencySafeRemarkPlugins` (single `$` is currency, not math) — test-locked |
| B09 | orchestrator-tax-cold-cache | 2026-09-14 | 2,471 | F6 | 3 | 2 – | 3 | 1 | screenshot image | `aside.blog-post-rule` companion link to the Orchestration Guide; portrait 450×600 figures; **related-posts block** "More from Gaia Research"; **no footer link**; index title/description differ from the page |
| B10 | context-compaction-phase-2 | 2026-09-13 | 3,017 | F6 | 3 | 5 w | 0 | 0 | — | `aside.blog-post-research-cta` "For the advanced reader"; figure caption links to the research page; index says "48 Coding Sessions", page says "37 Agent Sessions" |
| B11 | context-compaction-curve | 2026-09-08 | 1,322 | F1 | 1 d/m | 2 w | 0 | 3 | — | Dual desktop/mobile SVG inline in the page |
| B12 | dont-make-the-model-think-harder | 2026-09-04 | 1,671 | F1 | 8 d/m | 1 – | 0 | 6 | — | Eight figures, each with a mobile twin from `mobile-figures.tsx`; summary is a subtitle line |
| B13 | intent-md-spec-driven-agent-sdlc | 2026-08-25 | 1,190 | F5 | 3 (1 d/m) | 2 w | 3 | 2 | — | Figures carry real `<h3>` titles inside boxed cards; `mobile-figures.tsx` has 2 unused exports |
| B14 | arbor-evidence-loop | 2026-08-24 | 978 | F2 | 2 | 1 – | 0 | 0 | — | GFM only (no math); `.blog-arbor-figure` breaks out of the measure and swaps to an HTML text version ≤52rem; minified source |
| B15 | parallel-cheap-scouting-frontier | 2026-08-22 | 1,687 | F7 | 1 | 2 w | 3 | 0 | external SVG image | No placeholders — charts are JSX after the markdown; `CopyCommand` install box; unstyled "The receipt is in the repo." section with 3 cards; **no footer link**; 58 inline math spans |
| B16 | skill-evaluator-vs-skillopt | 2026-08-22 | 1,902 | F1 | 7 | 1 – | 2 | 3 | — | All figures are `.blog-figure-chart` with caption + note; footer reads "← Back to Field Notes"; zero hyperlinks in the prose; uses `h4` |
| B17 | agent-plugins-skill-landscape | 2026-08-19 | 1,526 | F1 | 3 | 0 | 9 | 0 | YouTube | SVGs returned raw from the `p` override (no `<figure>`, duplicate ids `title`/`desc`); 9 pull-quote blockquotes |
| B18 | context-ablation | 2026-08-07 | 938 | F8 | 1 | 0 | 1 | 0 | YouTube (starts 06:01) | Founder byline; `.blog-figure-chart` |
| B19 | constrained-autonomy | 2026-08-03 | 1,741 | F2 | 2 | 0 | 2 | 0 | in-body image | **No `PostShareBar`**; markdown image via `img.blog-post-body-img` |
| B20 | rumination-index | 2026-08-01 | 1,048 | F9 | 4 | 0 | 0 | 0 | in-body image | Page credits the founder, index/markdown credit Nova; 4 `.blog-figure-chart` figures |
| B21 | agentskills-io-standard | 2026-07-30 | 1,207 | F2 | 0 | 2 – | 7 | 0 | YouTube; animated GIF | `slice(6)`; `img` override wraps the GIF in a figure and reuses alt as caption (no pause control); richest JSON-LD |
| B22 | yggdrasil-ii | 2026-07-27 | 1,230 | F2 | 2 | 4 tw | 0 | 0 | 6 medallion images | `aside.blog-post-rule`; product link in summary; in-post TOC + `h2` ids; rank-ladder figure; **inert Tailwind classes**; "← Back to Blog"; `<title>` suffix doubled |
| B23 | claude-5-system-prompt-shrink | 2026-07-27 | 702 | F2 | 3 | 0 | 0 | 0 | YouTube | Markdown is scanned by the CI claims gate; 3 internal links incl. `/#skill-heaven-hell` |
| B24 | daily-agent-radar-2026-07-24 | 2026-07-24 | 811 | F2 | 2 | 1 tw | 2 | 0 | YouTube | Bar chart with HTML legend; inert Tailwind classes; "← Back to Blog"; index title differs from H1; `<title>` suffix doubled |
| B25 | skill-evals | 2026-07-22 | 756 | F2 | 0 | 0 | 2 | 0 | YouTube | No figures; no `tags` in the index (falls back to category); its thumbnail is the `/blog` OG image |

Totals: 56 inline SVG diagrams (22 posts), 10 of them duplicated for mobile; 9 YouTube embeds; 2 GIFs; 3 in-body raster images (+6 medallions); 27 markdown tables in 14 posts; 42 fenced code blocks in 13 posts; KaTeX display math (`$$`) in 5 posts (15 blocks), inline math in several more.

**Footer variants to normalise**: "Back to Blog →" (18 posts), "← Back to Blog" (2), "← Back to Field Notes" (1), "Back to blog →" as a button in `.report-foot` (1), "Read the full research report →" (1), none (2).

**Index card data that never reaches the post**: `category` (7 distinct values across 25 posts: Agent Architecture 10, Agent Skills 9, Token Economics 2, Philosophy & Provenance 1, Architecture 1, Gaia Ecosystem 1, Agent Optimization 1), `tags` (82 distinct), `readTime`, `author`.

### 1.6 Research article template anatomy

#### 1.6.1 Which research routes are markdown and which are bespoke

| Route | Body type | Markdown source (words) | Markdown pipeline | Extra components |
|---|---|---|---|---|
| `/research/agent-playbook` | **Bespoke JSX** (601 lines) + `playbook.css` | — (copy inline; sourced from `gaia-research/agent-playbook @ 9346fc1`) | — | `PlaybookContinuity`, `PlaybookWalkthrough`, `CopyPrompt` ×2 |
| `/research/agent-role-intelligence` | Markdown | `content/reports/agent-role-intelligence.md` (7,366) | `currencySafeRemarkPlugins` + `rehypeKatex`; `p` placeholder + `table` wrap overrides | 2 page-local SVG figures |
| `/research/ci-churn` | Markdown | `content/reports/ci-churn/postmortem.md` (3,352) | `currencySafeRemarkPlugins` + `rehypeKatex`; no overrides | `ReportCharts`, `CopyCommand` |
| `/research/context-compaction-phase-2` | Markdown rendered **client-side behind a PDF-first toggle** | `…/context-compaction-phase-2/methodology.md` (5,432) + `receipts.md` (3,425) | in `ContextCompactionBenchClient`: `remarkGfm`, `remarkMath`, `rehypeKatex`; `p`/`table`/`code`/`pre`/`h2`/`h3`/`a` overrides | `ContextCompactionBenchClient` (3 "academic" SVG figures inside) |
| `/research/cost` | Markdown + JSX "terminal" block | `content/reports/cost/research-plan.md` (357) | `remarkGfm`, `remarkMath`, `rehypeKatex` | `CopyCommand` |
| `/research/hh-benchmark` | Markdown + `<video>` | `content/reports/hh-benchmark/methodology.md` (2,315) | `remarkGfm`, `remarkMath`, `rehypeKatex` | — |
| `/research/hh-benchmark/claims` | Markdown **split by regex into 7 sections**, rendered in client accordions | `…/hh-benchmark/claim-index.md` (2,338) | in `ClaimIndexClient`: `remarkGfm`; `table`/`td`/`a` overrides | `ClaimIndexFigures`, `ClaimIndexClient` |
| `/research/hh-benchmark/demo` | Markdown | `…/hh-benchmark/kc9-three-minute-demo.md` (2,923) | `remarkGfm`, `remarkMath`, `rehypeKatex` | — |
| `/research/nova-skill-evaluations` | Markdown ×2 (two `<article>`s) | `…/nova-skill-evaluations/ci-churn.md` (754) + `cost-workflow-coverage.md` (422) | `currencySafeRemarkPlugins` only (no KaTeX) | — |
| `/research/orchestration-guide` | Markdown wrapped in the richest bespoke shell + `guide.css` | `…/orchestration-guide/guide.md` (5,171) | `remarkGfm`, `remarkMath{singleDollarTextMath:false}`; rehype `rehypeGuideFigures` → `rehypeKatex` → `rehypeTableLabels`; `h2`/`h3`/`tr`/`table`/`div`/`ul` overrides | `GuideHeroLadder`, `OrchestrationFieldCards`, `OrchestrationMotionHook`, `CopyPage`, `InteractiveDecisionFlow`, `InteractiveDelegationLoop`, `InteractiveCacheHorizons`, `CostEquation`, `TtlCompare`, `TtlCases`, `StackRow`, `GuideQuickNav` |
| `/research/parallel-scouting` | Markdown + JSX figure + JSX terminal | `content/reports/parallel-scouting-economics.md` (1,863) | `remarkGfm`, `remarkMath`, `rehypeKatex`; `table` wrap | — |

≈35,500 words of research markdown. As with the blog there is no shared layout file or dynamic route; ten pages hand-assemble the same shell.

#### 1.6.2 Shared "report" shell (10 of 11 children; the Playbook uses its own)

`<main id="main" class="report-page">` (full `--shell-width`, not a narrow column):

1. **`header.report-head`** (bottom rule):
   - `p.signal` kicker — pink glowing dot + blue mono caps, pattern "RESEARCH · <KIND>[ · <QUALIFIER>]" (e.g. "RESEARCH · POSTMORTEM", "RESEARCH · RECEIPT · BENCHMARK", "RESEARCH · FIELD MANUAL 01").
   - `<h1>` — Bebas Neue caps, `clamp(2.6rem, 5.5vw, 4.5rem)`, usually with a manual `<br />`.
   - `p.report-sub` — one-sentence deck (`--muted`, max 52ch).
   - `dl.report-meta` — inline `dt`/`dd` pairs (mono, tiny caps labels): Origin, Skill, Authors, Evidence, Sources, Scope, Harness, Run, Report ID, Status/Verification… The **status chip lives here**.
   - `div.report-links` — row of small mono caps links (internal `→`, external `↗`, download `↓`).
2. optional pre-body block: `ReportCharts` (ci-churn), `ClaimIndexFigures` (claims), `section.cost-terminal` (cost), `figure.report-video` (hh-benchmark), or the guide's field cards / simulator / copy bar.
3. **`article.report-body`** — markdown; 74ch measure, 1.0625rem/1.75. `h2` = Bebas caps with a top rule and large top margin; `h3` = mono caps **blue**; links pink; blockquote = pink left rule on `--surface`; `pre` = black panel with blue left rule; `code` = blue chip; tables bordered, fixed layout.
4. **`footer.report-foot`** — one or two `--muted` sentences and a `Link.button.secondary` back link ("Back to research →", "Back to the ledger →", "Back to the method →", "Back to Skill Heaven/Hell →") — or, on ci-churn and cost, an install line with `CopyCommand`.
5. `<SiteFooter />`.

Shared conventions: `export const dynamic = "force-static"; revalidate = false`; markdown imported as text and pre-trimmed by one of three rules — `slice(2)` (drop H1 + H2 subtitle: ci-churn, cost, orchestration-guide), `filter(!startsWith("# ") && !startsWith("<!--"))` (agent-role-intelligence, hh-benchmark, demo, parallel-scouting, claims), or `cleanMarkdown` (compaction: start at "> ### Abstract", filter, escape `$` before digits). No research page emits JSON-LD, `alternates.canonical` (except the Playbook), OpenGraph/Twitter blocks, a share bar, or heading anchors (except the guide and the compaction web view). Markdown links open in the same tab except where a custom `a` override adds `target=_blank` (claims, compaction).

Three layout variants sit on top of the shell: **(a) plain report** (ci-churn, cost, hh-benchmark, demo, nova, role-intelligence, parallel-scouting); **(b) guide layout** — `div.guide-layout` two-column grid ≥1024px with a sticky right-hand TOC (`aside.guide-sidebar`), prose capped at 72ch but tables full width (orchestration-guide); **(c) app-like client body** — toolbar/tabs/accordions (compaction, claims).

#### 1.6.3 Chart, figure and interactive components (what each renders, how it is used)

- **`ReportCharts`** (`components/ReportCharts.tsx`, server, static SVG) — `/research/ci-churn`. Section `h2` "By the numbers"; a 4-up stat strip (`.fig-stats`: "10 counted CI failure rounds / across four waves", "~24h site served 404s / silent — no red in the UI", "~$3.60–4.00 direct token spend / excl. unmeasured Mode 3", "0 billable rounds / for the most damaging wave" — the last emphasised pink); two `figure.fig-card` column charts (440×300): "CI failure rounds by wave" (Wave 0 = 7 "pre-merge", Wave 1 = 2 "PR #793", Wave 2 = 0 "silent", Wave 3 = 1 "PR #800") and "Estimated direct token cost by wave" ($1.90, $3.35, "?" hatched ghost column "unmeasured", $0.25), each with a `p.fig-foot` sentence. Values printed on every mark; **no interaction**. Data hard-coded in the component.
- **`ClaimIndexFigures`** (server, static SVG) — `/research/hh-benchmark/claims`. Section `h2` "Two pictures of the same ledger" + lede; two stacked `fig-card`s: "What the door costs · tokens per turn" (two zero-based horizontal bars, 19,661 "benchmark floor · doorless" vs 20,176 "product floor · door open", pink delta sliver "+515", note "the entire cost of keeping the door open") and "Where the evidence sits · claim rows by status" (horizontal tally: RECORD 8, ‡ UNCOMMITTED 6, RUN RECORD 2, OUT OF SCOPE 2, NOT COMMITTED 1, NOT PROBED 1, SOFTENED 1; HTML legend "traces to a committed record / declared gap / another program"). No interaction. Numbers are hard-coded and **stale** (says 21 of 22 rows; the index now has 29).
- **`ClaimIndexClient`** (client) — the claims body. An always-open summary card (`h2` "What this page is & Why it exists"); a toolbar "Inventory View:" with **Expand All / Collapse All** buttons and the tally "29 claims total (13 RECORD · 9 ‡ UNCOMMITTED · 7 OTHER)"; six `<details class="claim-accordion">` whose open state is mirrored in React state (▶/▼ icon) — "Methodology & Status Vocabulary" (closed), "Section A — The Live Site", "Section B — gaia-research Markdown", "Section C — The skill-heaven Repo", "Section D — KC9 Three-Minute Demo" (all open), "What this Index Does & Does Not Settle" (closed) — each summary carrying count pills (e.g. "4 RECORD", "1 SOFTENED", "1 OUT OF SCOPE"). Table cells are auto-classed from their text: `claim-id` (A1…), `claim-status is-bound|is-gap|is-outside`; tables wrapped in `.claim-table-wrap.cols-N`; external links open in a new tab. Pills and tally are hand-typed, not derived from the markdown.
- **`ContextCompactionBenchClient`** (client, 685 lines) — `/research/context-compaction-phase-2`. A "paper format" toolbar (badge "TECHNICAL REPORT", "Preprint Dossier (GAIA-TR-2026-09-02)") with a two-way view toggle **"PDF Document" (default) / "Web View"** and a "Download PDF ↓" link. *PDF mode*: status line "37 LIVE DEVELOPER SESSIONS · GEMINI 3.8 FLASH · LITELLM RECORDED", "Open Fullscreen Tab ↗", and a 1,050px-tall `<iframe>` of the PDF. *Web mode*: a 4-up stat strip ("37 RUNS", "150k–272k", "β = 1.49", "100.0%"), three tabs (`role="tablist"`: "Methodology & Architecture — 6 SECTIONS", "Authoritative Ledger & Receipts — 37 SESSIONS · LITELLM", "Complete Dossier — BOTH"), a "Jump to:" pill row (8 methodology + 8 receipts targets, smooth-scroll + `history.replaceState`), then the markdown. Three internal figures replace placeholders or ASCII `<pre>` art: **Fig. 1** "MEASURED TURN COST ($) VS. AUTOCOMPACTION THRESHOLD" (two-series line chart over 50k…Disabled with a "PARETO SWEET SPOT (150k–272k)" band), **Fig. 2** "REASONING TOKEN SCALING VS. CONTEXT LENGTH (SCENARIO 3)" (scatter + fitted power curve, "272k Tier (22.4× Deliberation)"), **Fig. 3** "IDENTICAL 25-TURN BUILD PRICED ACROSS FOUR FRONTIER MODELS" (paired horizontal bars, "+55%" annotations). Deep-link hashes read on mount: `#receipts`/`#rec-*` → receipts tab, `#both`/`#all`/`#web` → dossier, `#pdf`/`#dossier` → PDF.
- **`GuideHeroLadder`** (server) — guide hero figure: an ordered list of five rungs A–E, each a link to `#the-coordination-decision-framework` with a growing bar, name and note ("A No orchestration — Default · one agent loop" … "E Human-controlled execution — Irreversible or unverifiable work"); figcaption "**Start at A.** Each rung adds a coordination layer; stop at the lowest one that reliably passes. E hands the wheel to a human." Staggered CSS entrance (`--i`), disabled under reduced motion.
- **`OrchestrationFieldCards`** (client file but purely presentational) — "Executive Brief · 60-Second Field Guide", `h2` "Four Economic Laws of Agent Coordination", four rule cards (RULE 01–04 with coloured tags and a one-line stat), and a jump bar with two button-styled links ("Interactive A–E Ladder ↓" → `#the-coordination-decision-framework`, "Explore Agent Playbook →"). No state.
- **`OrchestrationMotionHook`** (client, 2,883 lines, ~670 of them scoped CSS and ~1,650 SVG) — the "architecture simulator". Header with a live kicker (current scenario tag), `h2` "Interactive Architecture Comparison: Why Swarms Burn Cache & How Pointers Fix It" and a **Pause Loop / Play Loop** button; three scenario tabs ("Mode 01 · Anti-Pattern — Naive Swarm (Trap)", "Mode 02 · Default — Level A: Single Agent (Default)", "Mode 03 · Parallel — Level B: Smart Pointers") with per-tab progress bars and ←/→/Home/End keyboard support; a headline + summary banner; four live HUD pills (Cache Status, Active Prefix, Session Cost, Verification); an animated SVG stage in **two versions** (desktop 760×390 and mobile 420×560, swapped by CSS) drawing the root coordinator, workers, token streams and badges for the current beat; three clickable "STEP 01–03" beat cards; a **range slider** "Timeline Scrubber (n/9)" across all 9 beats; a wire-payload strip (label, verdict, code sample, `aria-live`); and a 4-cell comparison meter bar (Context Prefix Size, Cache State, Coordination Overhead, Estimated Spend). Auto-advances every 2,800 ms through 3 beats × 3 scenarios; reduced motion disables autoplay. All numbers are illustrative constants in the file.
- **`InteractiveDecisionFlow` / `InteractiveDelegationLoop` / `InteractiveCacheHorizons`** (`components/OrchestrationInteractiveDiagrams.tsx`, client) — injected directly after three specific guide `h2`s:
  - *Decision flow* (after "The Coordination Decision Framework"): four **Step-0 gate toggle chips** ("Disjoint lanes", "Context >20k tok", "Binary verifier ready", "Irreversible / prod deploy") that auto-select a level (E if irreversible or no verifier; B if disjoint + large context; else A); a five-tab A–E rung selector; a detail panel (Decision Gate, Architecture & Tooling, Economic Posture, Escalation / Fallback Path); an animated SVG strip of the escalation flow with clickable nodes; a "Live flow / Flow paused" toggle; figcaption "Consent-First Rule: Reading or copying this guide never authorizes installing tooling without explicit owner approval."
  - *Delegation loop* (after "Separate Reasoning from Deterministic Coordination"): five step tabs (Decompose & Scope → Outbound Task Envelope → Worktree & Test Gate → Inbound Pointer Manifest → Verify or Escalate), each showing lane, summary, token cost and a payload code sample; a toggle "✓ Viewing Pointer Manifest (<200 tok)" ⇄ "⚠ Viewing Anti-Pattern: Raw Dump (+45k tok)".
  - *Cache horizons* (after "The Provider Cache-Horizon Matrix"): four duration-band tabs ("< 5m · Fast Lane (3.5m)", "5–25m · Async Sweet Spot (16m)" default, "20–60m · Deep Suite (42m)", "> 60m · Multi-Hour Epic (90m)"); a fluid HTML timeline (`.och`) comparing "Worker away" against "5m sliding TTL", "GPT 6 · 30m floor", "Claude / Gemini · 1h" with ✓ warm / ✗ evicts; a "Recommended posture" paragraph with a math note.
- **`GuideMathFigures`** (server; KaTeX rendered at build) — three exports swapped in by `rehypeGuideFigures` markers: **`CostEquation`** (colour-coded `C_verified` fraction with plain-English labels "Worker inference", "Orchestrator tax", "Checking the work", "Chance it passes" and caption "Price the verified outcome, not the token: anything that lowers the top or raises the bottom wins."); **`TtlCompare`** (paired bars for "Initial cache write surcharge" 1.25× vs 2.00×, "Subsequent cache read (hit)" 0.10× · 0.05×, "Sliding retention window" 5 min vs 60 min, with `<details>` "Show as a table" containing the original markdown table); **`TtlCases`** (stacked-segment bars for Case 1 "A single pause over 5 minutes (2 turns)" → "saves 16.0%" and Case 2 "8-turn swarm across seven 7.5-minute gaps (52.5m total)" → "$2.00 / $0.81 / $0.54", "73% less", legend, and `<details>` "Show the derivation as text"). The original markdown is always preserved inside the disclosure.
- **`GuideQuickNav`** (client) — the guide's TOC in two renderings. Desktop ≥1024px: a sticky card "On this page" with groups Overview / Economics & architecture / Cache horizons / Operations & review (11 anchors) and a "current section" footer. <1024px: a "Jump to" bar with three quick links plus a `<details>` "More sections" (closes itself on click), sticky between 701–1023px. A scroll + `hashchange` listener (rAF-throttled) marks the last `h2[id]` above 120px with `aria-current="location"`. Anchor ↔ heading parity is enforced by `lib/orchestration-guide.test.ts`.
- **`StackRow`** (client) — the guide's `tr` override: on phones (stacked-card tables) rows with ≥4 cells show two cells and a "Show N more" / "Show less" button (`aria-expanded`, `data-fold`); a plain `<tr>` on desktop and without JS.
- **`CopyPage`** (client) — the guide's "COPY · Run a consent-first orchestration assessment" bar: three buttons ("⧉ Copy Claude Code prompt", "⧉ Copy Pi prompt", "⧉ Copy full guide") with sublabels, success state ("✓ Copied …", 2.6 s), failure state ("Copy failed · preview open"), a 2 s clipboard timeout guard, a `<details>` "Preview the copied text" with a `<select>` (Claude Code prompt / Pi coordinator prompt / Full guide source) and a read-only `<textarea>`, a hint paragraph and an `sr-only` live region. The two long default prompts live in this file and are string-locked by tests.
- **`PlaybookContinuity`** (client) — Playbook hero figure "Every fresh session": a two-button toggle ("Fresh agent" / "With the playbook") over four session rows (S1–S4), each showing either "? Asks you again" or "✓ <source file>". Auto-flips to "with" 1.6 s after scrolling into view unless the user touched it (skipped under reduced motion).
- **`PlaybookWalkthrough`** (client) — "Interactive Walkthrough · Doors & Layers", `h3` "Trace what happens before a single rule is adopted.": three mode tabs ("Door A · Read as Memory", "Door B · Install Skills", "Layer 3 · Personal Profile"), a 4-node SVG pipeline with an animated travelling dot (nodes clickable), four step tabs (arrow-key navigable), an inspector card (step pill, actor, headline, detail, "**Boundary:**" guardrail, artifact label + code sample, jump link to the matching section) and a "**Never implied:**" line. Auto-steps every 3,200 ms; "Auto-stepping · Pause" / "Paused · Resume".
- **`CopyPrompt`** (client) — Playbook prompt cards: labelled `<figure>` with a focusable `<pre>` and a "Copy prompt" → "Copied ✓" button.
- **`FieldManual`** (client; mounted on **`/`**, not on a research page, but it is the entry point to both guides) — section "Field manual", `h2` "Learn the method. *Keep* your rules.": a 2×2 SVG concept map (axes "Method → Orchestration Guide" × "Memory → Agent Playbook"; quadrants "A swarm of strangers", "Right-sized, still a stranger", "Remembers you, over-delegates", "Right-sized, and it remembers you") with a token that moves between quadrants; two **toggle switches** ("Method / Orchestration Guide", "Memory / Agent Playbook") and a "↺ Replay" button; a live readout caption; ticket 01 with an **A–E ladder tablist** (arrow keys) and a panel ("Level A · One agent — Default", method rule + "⇄" memory tie) and CTA "Read the guide →"; ticket 02 with a **three-door tablist** ("◇ Read — No install", "◆ Install — Needs consent", "◈ Profile — Swappable"), a summary + deep link, CTA "Explore the Playbook →" and "GitHub ↗". Plays its 2.7 s intro once when 55% visible. Footnote: "Concept map, not a benchmark. The evidence and its limits live in each guide."

### 1.7 Labs — UI regions, states and user capabilities

Entry points: home `#labs` section (two cards: craft, diet), the orphan `/labs` index (three cards: craft, diet, **Supabase Hub**), and the ledger row "Context Diet". Shared card art is `LabThumb` (`components/labs/LabThumb.tsx`, server): pure-CSS animated thumbnails — `craft` (🧠 + ⚙️ chips drifting together, a spark, a glowing ∞), `diet` (five token bars compressing into a sliver), `supabase` (🗄️ + ⚡ reusing the craft layout); idle loops intensify on card hover and stop under reduced motion.

#### 1.7.1 Context Diet — `/labs/context-diet` (Lab 001)

Page regions (server page, top to bottom): `wip-banner` ("Context Diet v1.2 · now live") → `lab-hero` (kicker, `h1` "Context *Diet.*", paragraph, CTA "Estimate the diet ↓" → `#analyzer`, hero image) → **`#analyzer`** (`ContextDietAnalyzer`) → evidence section (`ContextDietEvidence`) → mode guide (two articles) → method section (image + list + "Inspect the source ↗").

**`ContextDietAnalyzer`** (`components/labs/ContextDietAnalyzer.tsx`, client) — everything runs in the browser via `lib/context-diet/{analyze,project,target,cost}.ts`.

| Region | What it contains | States / behaviour |
|---|---|---|
| Privacy note (`PrivacyNote`) | "**Private by design.** Your context is never sent to the leaderboard." + `InfoTip` ("Pasted text stays in your browser. For a public GitHub link, the server retrieves only the repository listing and file you choose. Ranked results require separate, public before/after GitHub links.") | static |
| GitHub scan | `h2` "Scan a public GitHub repo" + `InfoTip`; URL input (placeholder "https://github.com/owner/repo or …/blob/main/CLAUDE.md"); button "Find files" | `githubState`: `idle` → `scanning` ("Scanning…", button disabled) → `ready` (radio list "Choose one file to load" with name + bytes, button "Use selected file") → `loading` ("Loading…") → back to `ready` with the textarea filled; `error` → red `role="alert"` message. Empty result: "No recognized agent-context files were found in the bounded public repository scan." Calls `GET /api/context-diet/github?url=…` |
| Paste field | label "Or paste a context file"; 10-row textarea (placeholder "Paste a CLAUDE.md, .cursorrules, AGENTS.md, or system prompt…"); live "{n} chars"; button "Analyze" | button disabled while empty; input capped at 200,000 chars (flagged "Input exceeded 200,000 chars — analyzed the leading 200,000 only.") |
| Quick actions | "Install Context Diet" + `CopyCommand` (`npx skills install gaia-research/skill-context-diet`); button "View leaderboard ↓" (opens and scrolls to the leaderboard disclosure) | always visible |
| Results console (after Analyze) | "ANALYZER LIVE · OPTIMIZATION SCAN · {n} CHARS" or "BUDGET ALERT · {n} CHARS OVER OPTIONAL LIMIT"; big readout "{tokens} → ~{projected} tokens"; detail line "{chars} chars · {sections} sections · optional budget 40,000 · measured benchmark projection" | receives focus (`tabIndex=-1`); `sr-only` live summary; dispatches `window` event **`milim:page-event`** `{ topic: "context-diet:analyzed" }` |
| "Tune the estimate" | `h2` + `InfoTip`; **range slider** "Desired reduction" 0–100% (default 42); stats Recommended / Projected size / Projected tokens; a bar graph of remaining context; guidance sentence in four variants (within recommendation · exceeds recommendation · "80% is a stretch target…" · clamped at 80% "100% would imply deleting protected context…"); link "See benchmark evidence ↓" | recomputes live |
| Cost panel | `<select>` "Rate": Claude Opus ($5/M in), Claude Sonnet ($3/M in, default), Claude Haiku ($1/M in); "{$} saved / 1M reads"; "{n} input tokens saved on every read." | recomputes live |
| "Largest sections · compaction targets" | `<details>` with a table (Section / Chars / ~Tokens / Line), top 15 sections | collapsed by default |
| "Next steps" | `<details>`: "Run the verified audit" + nested `<details>` "How applying changes works" + "Get the skill ↗"; "Verified leaderboard" explainer ("Browser slider values are never accepted. Private diets remain private and unranked.") | collapsed |
| Leaderboard | `<details id="context-diet-leaderboard">` "Leaderboard — beat Lab 001 · 41.6%" → `LabLeaderboard` | **loading** "Loading…" · **empty/offline** "No submissions yet. Be the first to beat 41.6%." (also shown when Supabase is unavailable — errors are swallowed) · **success** table (# / Handle / Reduction / Before → After / Strategy "Verified public"\|"Legacy" / Date), rows ≥41.6% get "★ beat" |

There is **no on-page form for submitting to the leaderboard**: `POST /api/context-diet/leaderboard` exists (public before/after GitHub URLs, server recomputes the reduction) and `submitContextDiet()` exists in `lib/submissions/client.ts`, but no component calls it.

**`InfoTip`** — a "?" button with an adjacent `role="tooltip"` span (`aria-describedby`); shown by CSS on hover/focus. **`ContextDietEvidence`** (server) — two static charts built from committed JSON (`content/reports/context-diet-lab-001/{baseline,after,bakeoff}.json`): a before/after bar pair with a "LIMIT 40,000" marker (BASELINE 49,687 chars · ~12,422 tok "+9,687 over" → AFTER 29,040 chars · ~7,260 tok "10,960 headroom"; caption "The benchmark winner cut **20,647 chars** (41.6%)…"; foot "Sections 36 → 33. Strategy: Externalize + link, externalizing detail into 5 linked files.") and a four-row "STRATEGY BAKE-OFF · REDUCTION %" list (Externalize + link 41.6% ★ winner · Hybrid route 31.7% · Telegraphic / caveman 23.6% · Condense in place 21.0%; each "✓ 100% faithful", "under target"/"under limit").

#### 1.7.2 Infinite Skill Craft — `/labs/infinite-skill-craft` (Lab 002)

Page regions: compact title bar (kicker "LAB 002", `h1` "Infinite Skill Craft", sub "Fuse two skills — see what *hatches*." + "A homage to Neal Agarwal ↗") → `CraftChromeBar` → `CraftCanvas` → `CraftFaq`. Styles: `craft.css` + `craft-chrome.css`.

**`CraftChromeBar`** (client, `role="toolbar" aria-label="Lab controls"`): `TrafficCounter` on the left; buttons "? What's a skill" (re-opens onboarding) and "About"; each wrapped in a `CraftTooltip`. Owns `OnboardingModal` and `AboutModal`.

- **`TrafficCounter`** — "{n} fusions crafted" (`aria-label` "Approximately {n} fusions crafted", `title` "Approximate global fusion count"). Initial state is a hard-coded **4,200** (`FALLBACK_BASE`, commented "so the static fallback looks credible"). It fetches `GET /labs/infinite-skill-craft/api/stats`; only a response with `count > 0` replaces the number (600 ms ease-out count-up). Because the stats route answers `{ count: 0 }` whenever Supabase and KV are both unavailable, **the placeholder 4,200 is what visitors see while loading, on any backend outage, and when the true count is zero**; on a network/HTTP failure it becomes 4,200 + random 0–79. `data-loading` attribute while fetching.
- **`OnboardingModal`** — auto-opens on first visit (no `localStorage["isc-onboarded"]`), `role="dialog" aria-modal`, focus-trapped, closes on ×, backdrop, Escape or the CTA and then stores `"1"`. Content: kicker "Lab 002 · Welcome", `h2` "What is this?", lead "Drag AI agent skills together on the canvas — fuse any two to see what hatches, boss.", callout "🔑 Agent skill = a packaged capability spec. `/prompt`, `/code`, `/web` are skills.", three steps ("1 · Click a skill to drop it", "2 · Drag two together to fuse", "3 · Collect all 75 builder cards ✦"), CTA "Start crafting, boss →".
- **`AboutModal`** — kicker "Lab 002 · Credits", `h2` "About"; mandatory attribution "**Inspired by Infinite Craft by Neal Agarwal.** Every line of code in this lab is original — this is a homage, not a fork. …", the "Same-day takedown policy" paragraph, a three-item credit grid (Conceptual ancestor / Canonical skills / Gaia Research Team — "Milim Nova approves."), the quote "We made it because it's fun. We credit Neal because it's right." Links: `https://neal.fun/infinite-craft/` (×3), `https://gaiaskilltree.com` (×2).
- **`CraftTooltip`** — hover / focus / tap tooltip (`role="tooltip"`, `aria-describedby`), closes on outside click or Escape; makes its wrapper a focusable `role="button"` when it has no interactive child.

**`CraftCanvas`** (client, 1,688 lines) — the game.

| Region | Contents | Capabilities |
|---|---|---|
| Inventory sidebar (`aside`, "Inventory") | "{n} discoveries"; **Builders pill** "🐉 Builders {x}/75" (opens the collection); "🧹 Cleanse" button; active-curse chips; search input "Filter skills…"; scrollable card list | click a card to **spawn** an instance on the canvas (cascading positions); **HTML5 drag** a card onto the canvas to spawn at the drop point; "×" deletes a non-seed card (and its canvas instances); filter by name/blurb; card badges `seed` / ★ canonical / ✨ easter egg / 🧪 experimental |
| Stage bar ("The Forge") | hint "Click a skill to drop it — drag one onto another to fuse." or the two selected slots; button "Fuse selected ✦" ("Fusing…" while busy) | pointerless fusion path |
| Canvas (`.craft-stage`) | absolutely positioned nodes (normalised coords) or the empty state | **pointer-drag** to move (mouse/touch/pen, pointer capture); drop within 78px of another node to **fuse** (both replaced by the result at the drop point); **tap** (movement <6px) toggles a detail popover; **keyboard on a focused node**: arrows nudge 12px (Shift ×3), Enter/Space select (max two), Backspace/Delete remove; Escape closes the popover |
| Instance popover (`role="dialog"`) | emoji + name + ×; badges (⭐ First, ★ Real Skill, ✨ Easter egg, 🧟 Cursed, 🧪 Experimental); for canonical results a "Real skill" block (registry title, description, "Verified in the Gaia Skill Tree by @handle.", Milim blurb, CTA **"Open in the Skill Tree ↗"**); otherwise description + blurb; "Remove from canvas" | flips above/below the node and caps its height to stay inside the stage; **opened only by pointer tap — there is no keyboard path to it** (Enter selects instead) |
| Stage footer | help sentence + buttons "Tidy canvas" (sweeps experimental/inert nodes), "Clear canvas", "Reset progress" → armed state "Sure? Confirm reset ☠" for 4 s | reset wipes inventory, builders, canvas and curses back to the four seeds |
| Toast (`role="status"`) | 2.6 s messages, e.g. "★ Real Skill unlocked — /name. Tap it for the Skill Tree link, boss.", "⭐ First Discovery — …", "🐉 New builder discovered: @handle! …", "The forge sputtered, boss — try that fusion again." | — |
| Builders collection (`ContributorCollection`, modal) | "Builders discovered — x / 75", progress bar + %, roster grid: unlocked chips (@handle, ★/★★/★★★ at 1/3/5 skills, "n skills found of m", "View on Skill Tree ↗") and locked silhouettes ("🔒 ???", "has n skills to discover", "Fuse a real skill of theirs to reveal the name.") | focus-trapped dialog; Escape / backdrop / × to close |

- **Seeds**: `/prompt` 🧠, `/code` ⚙️, `/web` 🌐, `/data` 📊. **Empty state**: "🧠 + ⚙️", "Empty canvas." (or "Canvas cleared."), "Click **/prompt** and **/code**, boss — then drag them together and watch **/codegen** hatch.", "Every real skill has a builder behind it — collect all 75, boss."
- **Fusion** = `POST /labs/infinite-skill-craft/api/fuse` `{a, b}` → `FusionResult` (tier canonical / easteregg / emergent, flags `passesSkillCheck`, `skillTreeUrl`, `contributor`, `isFirstDiscovery`, `cursed`, `curseId`). States: idle → both sources shimmer (`is-fusing`, button "Fusing…") → success (result lands with a burst + flag "★ Real Skill!" / "⭐ First Discovery", toast, `sr-only` status) or failure (shimmer cleared, toast, nodes stay).
- **Curses** (cosmetic, always cleansable): Eldritch Parse 🐙, Oops Commit 💣 (next 3 names get `-oops`), Friday Afternoon Mode 🐌 (animations ×4 slower via `.craft-friday`), Sidecar Explosion ☸️ (5 inert `/sidecar-n` cards per fusion), Write Concern: None 🥭 (15% chance a card vanishes), JS Runtime 🫥 (10% chance a result's label renders as "undefined").
- **Events**: dispatches `window` **`isc:fused`** `{ tier, canonical, firstDiscovery, cursed, isNew, builderUnlock }` after every successful fusion (consumed by the global `MilimPet`).
- **Persistence** (`localStorage`): `gaia.craft.cards.v1` (non-seed inventory), `gaia.craft.curses.v1`, `gaia.craft.canvas.v1` (node layout), `gaia.craft.builders.v1` (collected builders); plus `isc-onboarded`.
- **Responsive**: ≤820px the shell becomes one column (inventory above the stage, list capped at 42vh, stage min-height 360px, footer controls stacked); further compaction ≤480px; `.craft-reduced` removes bursts.

**`CraftFaq`** (client wrapper around native `<details>`): kicker "Reference", `h2` "The Skill Briefing", five questions — "What exactly is a skill?", "Skill vs. plugin — what's the difference?", "Skill vs. tool vs. workflow vs. MCP", "What is the Gaia Skill Tree?" (link `https://gaiaskilltree.com`), "Is my fusion a real skill?" (tags "✦ Canonical", "🧪 Experimental").

**`MilimDragon`** (`components/labs/craft/MilimDragon.tsx`) — a CSS-only dragon mascot with a hide/show toggle that listens for `isc:fused`. **It is not imported anywhere**; the page comment says the companion "comes from the root layout". Its ~200 lines of CSS in `craft-chrome.css` are live but unused.

#### 1.7.3 Supabase Hub — `/labs/supabase`

Server page with a `wip-banner` ("[INTERNAL DEV TOOL]") wrapping **`SupabaseConsole`** (client, 765 lines, almost entirely inline styles).

| Region | Contents | States |
|---|---|---|
| Diagnostic monitor | kicker "CYBER-SLIME LABORATORY · SUPABASE INTEGRATION HUB", **`h1`** "Supabase Diagnostics & Schemas", description; chip "STATUS: PINGING... / ONLINE / DEGRADED / OFFLINE / UNKNOWN"; button "RUN DIAGNOSTIC QUERY ⚡" ("CHECKING..." while loading); five metric tiles (Diagnostic Latency ms, Service Key Config CONFIGURED/MISSING, craft_stats (fusions), fusion_events rows, submissions rows — "ERR" when a table is inaccessible); "[DIAGNOSTIC LOG]: {message}"; link-button "View Raw JSON Payload" / "Hide Raw JSON" | auto-pings `GET /labs/supabase/api/health` on mount; fetch failure → synthetic OFFLINE payload |
| "Integration Schema Sampler" | table of 6 schemas (FEATURE / SCHEMA, CATEGORY, AUTH MODE, STATUS, MIGRATION SOURCE, ACTION): `craft_stats`, `craft_fusion_events`, `submissions` (live) and `user_profiles`, `benchmark_leaderboards`, `realtime_telemetry_broadcast` (planned) | click a row or its "Inspect →" button to select ("Inspecting") |
| Schema inspector | status chip, `h3` name, description, auth requirement; "SCHEMA COLUMNS & CONSTRAINTS" table; "ROW LEVEL SECURITY (RLS) POLICIES" table; "POSTGRES MIGRATION DDL (…)" `<pre>` with **COPY SQL**; "SERVER INTEGRATION CODE SNIPPET (@supabase/server)" `<pre>` with **COPY SNIPPET** | "COPIED!" for 2 s |
| "Developer CLI Quick Commands" | `npx supabase db push`; `npx tsx scripts/validate-submissions.ts` (the copy button copies a longer command including `content/templates/gsb-submission.json`) | "COPIED" for 2 s |

This page exposes internal schema, RLS and migration details publicly; it is the only page whose `<h1>` lives inside a client component, and it is linked only from the orphan `/labs` index.

### 1.8 MCP page — what `/mcp` actually is today

Full per-route detail is in §2 (M01). The cross-cutting facts:

- **`/mcp` is a client page (`"use client"`, `app/mcp/page.tsx`, 342 lines, ~110 of them an inline `<style>` block)** whose metadata comes from the sibling `app/mcp/layout.tsx`. The body is **entirely hard-coded JSX**; it imports nothing from `data/mcp.ts`.
- **Outline (verbatim headings)**: `h3` "Standalone Gaia MCP and NPX are Decommissioned" (inside the amber banner "⚠️ DECOMMISSION NOTICE · 2026-08-19" — an `h3` that precedes the `h1`) → `h1` "Stop Installing Skills. Start *Summoning*." → `h2` "The Evolution: From Standalone MCP to Bundled Plugin" (`h3` "Standalone NPX Package", `h3` "Skill Heaven Agent Plugin") → `h2` "How to Install Skill Heaven" → `h2` "Explore the Gaia Ecosystem."
- **Tool list on the page: there is none.** The only reference to the old surface is the bullet "❌ Broad 4-tool surface exposed ambient complexity." The page's single mechanic is `/summon`.
- **Install commands shown** (all hard-coded constants in the page):
  1. `claude plugin install skill-heaven@gaia-skill-heaven` — hero `CopyCommand` **and** tab 1 (`<pre>` + a second `CopyCommand`, so the command is printed twice in that panel).
  2. `curl -fsSL https://gaia-research.github.io/gaia-skill-heaven/install.sh | sh` — tab 2 (`<pre>` + `CopyCommand`), with the note "Windows PowerShell: `irm https://gaia-research.github.io/gaia-skill-heaven/install.ps1 | iex`" (plain text, no copy button).
  3. A JSON `mcpServers` block for a custom client (`"command": "node"`, `"args": ["<path-to-skill-heaven>/packages/skill-summon/bin/skill-summon.mjs"]`) — tab 3, **no copy button**.
- **Copy buttons**: three `CopyCommand` instances (hero, tab 1, tab 2). Each = `$ command` line + "Copy" → "Copied ✓" (1.8 s), `aria-label="Copy install command: …"`, `sr-only` live status, silent on clipboard failure.
- **Tabs**: `div[role=tablist][aria-label="Installation methods"]` with three `button[role=tab][aria-selected]` — "Claude Code Plugin (Recommended)" (default), "Standalone *-zero Launchers", "Custom MCP Client" — and one `div[role=tabpanel]`. State is a single `useState`. No `id`/`aria-controls`/`aria-labelledby` wiring, no arrow-key roving focus, no URL hash, no persistence.
- **Links**: "Read the Migration Guide ↗" and "Visit Skill Heaven ↗" → `https://gaia-research.github.io/gaia-skill-heaven/` (new tab); "Read About Gaia →" → `/about`.
- **Chip**: "PLUGIN RELEASED" (`chip act`) + badge `skill-heaven@gaia-skill-heaven`.
- **Decorative diagram** (`aria-hidden`): "YOUR AGENT" (Claude Code · pi · Codex) —`/summon`→ "SKILL HEAVEN PLUGIN" (`bundled stdio MCP`) → "GAIA REGISTRY" (gaiaskilltree.com).

**`data/mcp.ts` (203 lines) — defined but not rendered anywhere.** It still declares itself the "Single source of truth for the @gaia-research/mcp package":

| Export | Value |
|---|---|
| `version` / `packageName` / `packageSelector` / `status` | "0.4.0" / "@gaia-research/mcp" / "@gaia-research/mcp@latest" / "ACT" |
| `npmInstallCmd` | `npm install @gaia-research/mcp@latest` |
| `npxCmd` | `npx -y -p @gaia-research/mcp@latest gaia-mcp` |
| `summonNpxCmd` / `scopedSummonNpxCmd` | `npx -y skill-hell@latest` / `npx -y -p @gaia-research/mcp@latest skill-hell` |
| `availableTools` (4) | `gaia_search` (query*, limit, kinds), `gaia_inspect` (id*), `summon` (query*, limit 1–5), `gaia_status` (no input) — each with a one-sentence description and JSON input schema |
| `plannedTools` (5) | `gaia_skill_install`, `gaia_skill_list`, `gaia_skill_compose`, `gaia_context_analyze`, `gaia_benchmark_submit` |
| `integrations` (3) | Claude Code (`.mcp.json (project root)`), OpenAI Codex CLI (`~/.codex/config.toml`, incl. `codex mcp add gaia -- …`), Cursor (`.cursor/mcp.json (project root)`) — each a ready-to-paste snippet |

Only `packageName`, `packageSelector` and `version` are consumed — by `app/mcp/layout.tsx`, to build the metadata description. **Contradictions a redesign will surface**:

1. `<title>`/OG still say "Gaia MCP — Model Context Protocol Server" and the description says "Integrate the Gaia Skill Tree directly into your AI assistant via stdio. Discover, inspect, summon, and check status for public skills using @gaia-research/mcp@latest. The observed published release is @gaia-research/mcp@0.4.0." — while the page body announces that package as decommissioned.
2. The global `MilimPet` `mcp` tooltip pool (10 lines) still advertises "Registry Mode", "No API key", the four tools and "skill-fuse over MCP is COMING".
3. The research ledger row "Gaia MCP" (`data/research.ts`) is still `ACT` "ACTIVE" with the description "MCP server connecting Claude Code, Codex, and Cursor to the Gaia Skill Tree." and the action label "Learn more"; the header and footer still label the page "MCP".
4. `lib/mcp/acceptance.test.ts` still clean-installs `@gaia-research/mcp@latest` and asserts "exactly the current four-tool surface".
5. `/about` (Room 03) describes Skill Heaven as "WIP PROTOTYPE" while `/mcp` says "PLUGIN RELEASED".

Legacy CSS for the previous design (`.mcp-tool-*`, `.mcp-mode-*`, `.mcp-snippet-file`, …, 22 classes) is still in `globals.css`; the current page restyles the shared class names from its inline `<style>` (which wins only by source order) and uses the undefined `--space-loose` token for several paddings.

### 1.9 Routing, redirects, sitemap, robots and SEO surface

**Redirects (`next.config.mjs → redirects()`)**

| Source | Destination | Type |
|---|---|---|
| `/blog/skillopt` | `/blog/daily-agent-radar-2026-07-24` | permanent (308) |
| `/blog/skill-opt` | `/blog/daily-agent-radar-2026-07-24` | permanent |
| `/blog/yggdrasil-2` | `/blog/yggdrasil-ii` | permanent |
| `/blog/reasoning-effort` | `/blog/dont-make-the-model-think-harder` | permanent |
| `/docs/idea-bank/empirical-agent-roles-and-capability-floors` | `/blog/cheapest-agent-not-cheapest-outcome` | temporary (307) |

No rewrites, no headers, no `basePath`, no i18n, no middleware. Other config: `reactStrictMode`, `images.unoptimized: true`, `env.NEXT_PUBLIC_GIT_COMMIT_SHA` (resolved at build), webpack rule `*.md → asset/source`.

**`/robots.txt`** (`app/robots.ts`): `User-agent: *`, `Allow: /`, `Sitemap: https://research.gaiaskilltree.com/sitemap.xml`. Nothing is disallowed — including `/labs/supabase` (internal dev tool) and the API routes.

**`/sitemap.xml`** (`app/sitemap.ts`) — a hand-maintained array of **21 URLs** with hard-coded `lastModified` dates:

- Listed: `/` (priority 1, weekly), `/about` (0.9), `/blog` (0.8, weekly), `/labs/context-diet` (0.9), `/research/agent-playbook` (0.8), `/research/agent-role-intelligence` (0.7), and 15 posts (0.7): what-a-chatgpt-dot-can-do, the-right-to-ship, economics-of-agentic-work, missing-economic-scheduler, cheapest-agent-not-cheapest-outcome, if-everything-can-be-recreated, capability-amplification, reflex-agents-and-classifiers, orchestrator-tax-cold-cache, dont-make-the-model-think-harder, intent-md-spec-driven-agent-sdlc, claude-5-system-prompt-shrink, skill-evals, daily-agent-radar-2026-07-24, yggdrasil-ii.
- **Missing (24 pages)**: `/research`, `/mcp`, `/labs`, `/labs/infinite-skill-craft`, `/labs/supabase`; research children ci-churn, cost, context-compaction-phase-2, hh-benchmark, hh-benchmark/claims, hh-benchmark/demo, nova-skill-evaluations, orchestration-guide, parallel-scouting; posts agent-plugins-skill-landscape, agentskills-io-standard, arbor-evidence-loop, constrained-autonomy, context-ablation, context-compaction-curve, context-compaction-phase-2, parallel-cheap-scouting-frontier, rumination-index, skill-evaluator-vs-skillopt.
- No stale entries (every listed URL resolves). `lastModified` for `/` and `/blog` is still 2026-07-22.

**Per-route SEO surface**

| Route(s) | Own `metadata` | canonical | OpenGraph | Twitter | JSON-LD | `force-static` |
|---|---|---|---|---|---|---|
| `/` | — (root default only) | — | root default (no image) | — | — | — |
| `/about` | ✓ | — | ✓ (image `/assets/three-names.png`) | ✓ | — | — |
| `/blog` | ✓ | ✓ | ✓ | ✓ | — | — |
| 25 blog posts | ✓ | ✓ | ✓ (`article`) | ✓ | ✓ `BlogPosting` | ✓ |
| `/research` | ✓ | — | — | — | — | — |
| `/research/agent-playbook` | ✓ | ✓ | ✓ | — | — | ✓ |
| other 10 research children | ✓ (title + description only) | — | — | — | — | ✓ |
| `/labs` | ✓ | — | — | — | — | — |
| `/labs/context-diet` | ✓ | ✓ | ✓ | ✓ | ✓ `WebApplication` | — |
| `/labs/infinite-skill-craft`, `/labs/supabase` | ✓ | — | — | — | — | — |
| `/mcp` | ✓ (via `layout.tsx`) | — | ✓ (no image) | — | — | — (client page) |

19 of 25 posts set `keywords` (not: what-a-chatgpt-dot-can-do, arbor-evidence-loop, parallel-cheap-scouting-frontier, skill-evaluator-vs-skillopt, agent-plugins-skill-landscape, skill-evals). Title quirks: `yggdrasil-ii` and `daily-agent-radar-2026-07-24` already end in "— Gaia Research" and `/research/context-compaction-phase-2` already contains "| Gaia Research", so the root template doubles the suffix on all three.

**Inbound-link audit** (internal `href`s across TSX + rendered markdown): no link points at a missing page route. Zero inbound links: `/labs`, `/research/hh-benchmark/demo`. One inbound link: `/labs/supabase` (from `/labs`). Anchors used across pages: `/#labs`, `/#ledger`, `/#skills`, `/#skill-heaven-hell`, `/research/agent-playbook#memory|#skills|#profile`, `/research/nova-skill-evaluations#cost-workflow-coverage`, `/research/orchestration-guide#the-coordination-decision-framework` — these ids must survive any restructure.

**Static files served from `/public` that pages link to or embed**

| Path | Used by |
|---|---|
| `/reports/hh-benchmark/kc9-demo.mp4` (10.1 MB) + `kc9-demo-poster.jpg` | `<video>` on `/research/hh-benchmark` |
| `/reports/hh-benchmark/kc9-demo-replay.html` | "Interactive replay ↗" (header link + video figcaption) on `/research/hh-benchmark`; "Replay the run ↗" on `/research/hh-benchmark/demo`; cited in the claim index and demo markdown |
| `/reports/context-compaction-phase-2/gaia-tr-2026-09-02.pdf` | iframe + "Download PDF ↓" + "Open Fullscreen Tab ↗" on `/research/context-compaction-phase-2` |
| `/reports/hh-benchmark/r1-sprint-report.html`, `/reports/context-compaction-phase-2/paper.pdf`, `/reports/context-compaction-phase-2/paper.tex` | **nothing** (orphan files; `paper.pdf` is byte-identical to the linked PDF) |
| `/milim/milim-5aea2675a1.riv`, `/milim/milim-c7d02c8547.webp`, `/rive/rive-webgl2-2.43.1.wasm` | home hero `MilimLive` (content-hashed, test-locked) |
| `/assets/pets/milim-gaia-spritesheet.webp` | global `MilimPet` |

**Runtime bindings the pages depend on** (`wrangler.jsonc`): `ASSETS`, `IMAGES`, `AI` (Workers AI — craft fusion), `CRAFT_KV` (fusion cache + counters), `VECTORIZE` (`gaia-craft-skills`), `WORKER_SELF_REFERENCE`; Supabase via environment variables (leaderboard, craft stats, health).

### 1.10 Tests and CI gates that pin page content (a redesign must keep these green or update them deliberately)

| Gate | What it locks |
|---|---|
| `lib/orchestration-guide.test.ts` | Every `href: "#…"` in `components/GuideQuickNav.tsx` and every `](#…)` anchor in `guide.md` must match a slugified `##`/`###` heading of `guide.md`; `guide.md` must contain the A–E level names, `C_{\text{verified}}`, five specific issue URLs and "exploratory RFC and Pi-first pilot"; `DEFAULT_CLAUDE_PROMPT` and `DEFAULT_PI_PROMPT` in `components/CopyPage.tsx` must contain (and not contain) specific strings |
| `lib/rehype-guide-figures.test.ts` | The real `guide.md` must yield each `data-figure` marker (`cost-equation`, `ttl-compare`, `ttl-cases`) exactly once; paragraph-only `$$` renders in display mode |
| `lib/rehype-table-labels.test.ts` | `data-stack` / `data-label` output of the stacked-table plugin |
| `lib/mcp/tooltips-coverage.test.ts` | **Every `app/**/page.tsx` must map (via `contextFromPathname`) to a non-empty `MilimPet` tooltip pool** — adding or moving a route can fail this; also asserts mappings for `/reports/ci-churn` and `/research/skill-evals` |
| `lib/blog/currency-safe-remark-plugins.test.ts` | Imports and *renders* `app/research/agent-role-intelligence/page`, `app/research/ci-churn/page`, `app/blog/reflex-agents-and-classifiers/page`, finds their `<Markdown>` element and asserts its `remarkPlugins` produce no inline math for currency; the two report sources must have zero `inlineMath` nodes |
| `lib/milim-rive/asset.test.ts` | The hashed `.riv`, poster and self-hosted WASM exist in `/public` and match `lib/milim-rive/asset.ts` and the installed runtime version |
| `lib/mcp/acceptance.test.ts` | The published `@gaia-research/mcp@latest` exposes exactly four tools (network test) |
| `lib/arbor-evidence-loop.test.ts`, `lib/craft/*.test.ts` (16 files), `lib/context-diet/*.test.ts`, route tests beside each `route.ts` | Lab/API behaviour, not presentation |
| `scripts/hell-heaven-bench/check-claims.ts` (CI) | Numeric claims in `content/reports/hh-benchmark/*.md`, `docs/labs/harness-capability-matrix.md` and `content/blog/claude-5-system-prompt-shrink/post.md` must trace to the ledger — **numbers hard-coded in JSX (`ClaimIndexFigures`, `ClaimIndexClient` pills, home/about copy) are outside its reach** |
| `scripts/lexicon/check-lexicon.ts` (CI) | Vocabulary gate; user-facing scope includes `app/page.tsx`, `app/about/**`, `app/research/hh-benchmark/**` (banned/parked terms fail CI) |
| `scripts/check-fs-usage.mjs` (`npm run lint`) | No `fs` reads in request-time code — the reason markdown is imported as a string |
| `scripts/visual-audit.mjs` | Screenshot + horizontal cut-off audit across phone→desktop widths; exits non-zero on overflow, console errors or HTTP errors (`PAGES` required) |

### 1.11 Client state index — events, storage, timers, network

**Window `CustomEvent`s**

| Event | Dispatched by | Payload | Consumed by |
|---|---|---|---|
| `isc:fused` | `CraftCanvas` after each successful fusion | `{ tier, canonical, firstDiscovery, cursed, isNew, builderUnlock }` | `MilimPet` (reaction + animation); orphan `MilimDragon` |
| `milim:page-event` | `ContextDietAnalyzer` on Analyze | `{ topic: "context-diet:analyzed" }` | `MilimPet` |
| `milim:hero-visible` / `milim:hero-hidden` | `HeroMilimBridge` | — | `MilimLive` (shows/hides the hero character) |
| `milim:pet-ready` | `MilimPet` | — | `HeroMilimBridge` |
| `milim:pet-set-hidden` | `HeroMilimBridge` | `{ hidden, animate }` | `MilimPet` |
| `milim:transition-start` / `milim:transition-end` | `HeroMilimBridge` | `{ direction: "to-pet" \| "to-hero", reducedMotion }` | `HeroMilimBridge` itself (overlap guard on `transition-end`); nothing else listens |

**`localStorage` keys**: `milim-pet:v1` (pet position/minimized/scale, every page); `isc-onboarded`; `gaia.craft.cards.v1`; `gaia.craft.curses.v1`; `gaia.craft.canvas.v1`; `gaia.craft.builders.v1`. No cookies, no `sessionStorage`, no IndexedDB. Blog archive filters, guide state, tabs and simulators are **not** persisted or reflected in the URL (only the compaction report reads/writes `location.hash`).

**Auto-running timers** (all stop under `prefers-reduced-motion`): `MilimPet` tooltips (8–15 s cycle, 6.5 s hold, 60 s boredom) · `FieldManual` intro (0.9 / 2.1 / 2.7 s, once) · `ReviewLoopHook` (2.4 s beats) · `OrchestrationMotionHook` (2.8 s beats) · `PlaybookWalkthrough` (3.2 s steps) · `PlaybookContinuity` (one flip after 1.6 s) · `TrafficCounter` count-up (0.6 s) · copy confirmations (1.8–2.6 s) · craft toast (2.6 s) and reset arming (4 s). `InteractiveDecisionFlow`'s "Live flow" is a looping CSS animation with a pause toggle (`aria-pressed`), not a JS timer.

**Client → server calls**: `GET /api/context-diet/github` (analyzer scan/load) · `GET /api/context-diet/leaderboard` (via `fetchLeaderboard`) · `POST /labs/infinite-skill-craft/api/fuse` · `GET /labs/infinite-skill-craft/api/stats` · `GET /labs/supabase/api/health`. `GET /api/version` and `POST /api/context-diet/leaderboard` have no on-site caller. Third-party requests from pages: Google Fonts (CSS `@import`), Google Tag Manager, `youtube-nocookie.com` iframes (9 posts), the Rive runtime is self-hosted.

**Keyboard support that exists today**: skip link; arrow-key tablists in `FieldManual` (ladder + doors), `OrchestrationMotionHook` (scenario tabs, + Home/End) and `PlaybookWalkthrough` (mode tabs ←/→, step tabs ←/→/↑/↓); `MilimPet` arrow-key movement; craft node nudging / select / delete and Escape for popover + modals (focus-trapped); `CraftTooltip` Escape. Tablists **without** arrow-key support: `/mcp` install tabs, `ReviewLoopHook` mode tabs, compaction report tabs, `InteractiveDecisionFlow` / `InteractiveDelegationLoop` / `InteractiveCacheHorizons` selectors, blog archive sort/category/view buttons (plain buttons with `aria-pressed`).

### 1.12 Component inventory (44 files)

`C` = `"use client"`, `S` = server. "Mounted on" lists routes (or parent components).

| Component (file under `components/`) | Type | Lines | Mounted on | Role |
|---|---|---|---|---|
| `SiteChrome.tsx` → `SiteHeader`, `SiteFooter` | S | 28 | every page except `research/error.tsx` | header/nav/mobile menu/skip link; footer |
| `GoogleAnalytics.tsx` | S | 23 | root layout | GA4 tag |
| `MilimPet/MilimPet.tsx` (+ `tooltips.ts`, `index.ts`) | C | 250 | root layout (every page) | draggable corner companion with page-aware speech |
| `MilimLive.tsx` | C | 282 | `/` | hero Rive character (poster first; runtime on idle; poke button; reduced-motion poster only) |
| `HeroMilimBridge.tsx` | C | 214 | `/` | orchestrates hero ⇄ pet fly-morph hand-off |
| `FieldManual.tsx` (+ `field-manual.css`) | C | 439 | `/` | Method × Memory concept map + two guide tickets |
| `RegistryHandoff.tsx` | S | 35 | `/` | "Let the research take root." hand-off band to Gaia Skill Tree |
| `BlogPostCard.tsx` | S | 36 | `/`, `/blog` (via `BlogArchive`) | post card (image, date, tags, title, description) |
| `BlogArchive.tsx` | C | 124 | `/blog` | sort / category / search / grid-list archive |
| `PostShareBar.tsx` | C | 136 | 24 posts | fixed copy-link + native share buttons |
| `ReviewLoopHook.tsx` | C | 859 | `/blog/the-right-to-ship` | review-loop simulator |
| `TiredBossMeme.tsx` | C | 109 | `/blog/the-right-to-ship` | pausable GIF figure |
| `CopyCommand.tsx` | C | 51 | `/` (×6), `/research/ci-churn`, `/research/cost`, `/blog/parallel-cheap-scouting-frontier`, `/mcp` (×3), `ContextDietAnalyzer` | `$ command` + Copy button |
| `CopyPrompt.tsx` | C | 36 | `/research/agent-playbook` (×2) | prompt card + Copy button |
| `CopyPage.tsx` | C | 248 | `/research/orchestration-guide` | 3 copy buttons + preview drawer (owns the two long prompts) |
| `GuideHeroLadder.tsx` | S | 38 | orchestration-guide | A–E ladder hero figure |
| `GuideQuickNav.tsx` | C | 169 | orchestration-guide | sticky TOC / mobile jump bar with scroll-spy |
| `GuideMathFigures.tsx` → `CostEquation`, `TtlCompare`, `TtlCases` | S | 310 | orchestration-guide | KaTeX-backed explanatory figures |
| `StackRow.tsx` | C | 50 | orchestration-guide | mobile "Show N more" table-row folding |
| `OrchestrationFieldCards.tsx` | C (no state) | 314 | orchestration-guide | four "economic law" cards + jump bar |
| `OrchestrationMotionHook.tsx` | C | 2,884 | orchestration-guide | 3-scenario × 3-beat architecture simulator |
| `OrchestrationInteractiveDiagrams.tsx` → `InteractiveDecisionFlow`, `InteractiveDelegationLoop`, `InteractiveCacheHorizons` | C | 974 | orchestration-guide | three explorable diagrams |
| `PlaybookContinuity.tsx` | C | 81 | agent-playbook | fresh-agent vs playbook toggle figure |
| `PlaybookWalkthrough.tsx` | C | 466 | agent-playbook | doors & layers stepper |
| `ReportCharts.tsx` | S | 173 | `/research/ci-churn` | stat strip + two SVG column charts |
| `ClaimIndexFigures.tsx` | S | 210 | `/research/hh-benchmark/claims` | two SVG bar figures |
| `ClaimIndexClient.tsx` | C | 295 | `/research/hh-benchmark/claims` | accordion claim tables |
| `ContextCompactionBenchClient.tsx` | C | 686 | `/research/context-compaction-phase-2` | PDF/web toggle, tabs, jump pills, 3 figures |
| `labs/LabThumb.tsx` | S | 50 | `/`, `/labs` | CSS-animated lab thumbnails |
| `labs/ContextDietAnalyzer.tsx` | C | 349 | `/labs/context-diet` | the analyzer |
| `labs/ContextDietEvidence.tsx` | S | 126 | `/labs/context-diet` | before/after + bake-off charts |
| `labs/LabLeaderboard.tsx` | C | 100 | inside `ContextDietAnalyzer` | leaderboard table |
| `labs/InfoTip.tsx` | S | 17 | analyzer, leaderboard, privacy note | "?" tooltip |
| `labs/PrivacyNote.tsx` | S | 17 | analyzer | privacy strip |
| `labs/craft/CraftCanvas.tsx` | C | 1,689 | `/labs/infinite-skill-craft` | the game |
| `labs/craft/CraftChromeBar.tsx` | C | 79 | infinite-skill-craft | toolbar; owns modals |
| `labs/craft/TrafficCounter.tsx` | C | 130 | in `CraftChromeBar` | fusion counter |
| `labs/craft/OnboardingModal.tsx` | C | 198 | in `CraftChromeBar` | first-visit explainer |
| `labs/craft/AboutModal.tsx` | C | 195 | in `CraftChromeBar` | credits / attribution |
| `labs/craft/ContributorCollection.tsx` | C | 284 | in `CraftCanvas` | builders roster modal |
| `labs/craft/CraftTooltip.tsx` | C | 111 | chrome bar, canvas, FAQ, onboarding | accessible tooltip |
| `labs/craft/CraftFaq.tsx` | C (no state) | 79 | infinite-skill-craft | FAQ accordion |
| `labs/craft/MilimDragon.tsx` | C | 104 | **nowhere (orphan)** | CSS dragon mascot |
| `labs/supabase/SupabaseConsole.tsx` | C | 766 | `/labs/supabase` | diagnostics + schema sampler |

Supporting non-component modules that shape rendered output: `data/blog.ts` (post index + thumbnails), `data/research.ts` (skills + ledger + `statusText`), `data/mcp.ts` (unrendered), `content/authors/{nova,marcus}.json`, `lib/blog/currency-safe-remark-plugins.ts`, `lib/rehype-table-labels.ts`, `lib/rehype-guide-figures.ts`, `lib/milim-bridge.ts`, `lib/milim-transition.ts`, `lib/milim-rive/asset.ts`, `lib/pet-sprite.js`, `lib/context-diet/*`, `lib/craft/*`, `lib/submissions/*`, `lib/supabase/*`.

---

## 2. Per-route inventory

Each section uses the same nine items: **1** route / source / metadata · **2** content source · **3** section outline · **4** components · **5** links · **6** images / media · **7** byline / disclosure · **8** status chips · **9** CSS / layout. Every page also carries the global chrome (`SiteHeader`, `SiteFooter`, `MilimPet`, `GoogleAnalytics`) unless stated otherwise; chrome links are listed once in §1.1 and not repeated.

### 2.0 Route index

| ID | Route | ID | Route |
|---|---|---|---|
| R01 | `/` — Home | B24 | `/blog/daily-agent-radar-2026-07-24` |
| R02 | `/about` | B25 | `/blog/skill-evals` |
| R03 | `/blog` — archive | S01 | `/research/agent-playbook` |
| R04 | `/research` — publication index | S02 | `/research/agent-role-intelligence` |
| B01 | `/blog/what-a-chatgpt-dot-can-do` | S03 | `/research/ci-churn` |
| B02 | `/blog/the-right-to-ship` | S04 | `/research/context-compaction-phase-2` |
| B03 | `/blog/economics-of-agentic-work` | S05 | `/research/cost` |
| B04 | `/blog/missing-economic-scheduler` | S06 | `/research/hh-benchmark` |
| B05 | `/blog/cheapest-agent-not-cheapest-outcome` | S07 | `/research/hh-benchmark/claims` |
| B06 | `/blog/if-everything-can-be-recreated` | S08 | `/research/hh-benchmark/demo` |
| B07 | `/blog/capability-amplification` | S09 | `/research/nova-skill-evaluations` |
| B08 | `/blog/reflex-agents-and-classifiers` | S10 | `/research/orchestration-guide` |
| B09 | `/blog/orchestrator-tax-cold-cache` | S11 | `/research/parallel-scouting` |
| B10 | `/blog/context-compaction-phase-2` | L01 | `/labs` — labs index (orphan) |
| B11 | `/blog/context-compaction-curve` | L02 | `/labs/context-diet` — Lab 001 |
| B12 | `/blog/dont-make-the-model-think-harder` | L03 | `/labs/infinite-skill-craft` — Lab 002 |
| B13 | `/blog/intent-md-spec-driven-agent-sdlc` | L04 | `/labs/supabase` — Supabase Hub (internal tool, publicly routed) |
| B14 | `/blog/arbor-evidence-loop` | M01 | `/mcp` |
| B15 | `/blog/parallel-cheap-scouting-frontier` | X01 | `GET /api/context-diet/github` |
| B16 | `/blog/skill-evaluator-vs-skillopt` | X02 | `GET` / `POST /api/context-diet/leaderboard` |
| B17 | `/blog/agent-plugins-skill-landscape` | X03 | `GET /api/version` |
| B18 | `/blog/context-ablation` | X04 | `POST /labs/infinite-skill-craft/api/fuse` |
| B19 | `/blog/constrained-autonomy` | X05 | `GET /labs/infinite-skill-craft/api/stats` |
| B20 | `/blog/rumination-index` | X06 | `GET /labs/supabase/api/health` |
| B21 | `/blog/agentskills-io-standard` | X07 | `/robots.txt` and `/sitemap.xml` |
| B22 | `/blog/yggdrasil-ii` | X08 | Layouts |
| B23 | `/blog/claude-5-system-prompt-shrink` | X09 | Error and not-found surfaces |

### 2.1 Core pages

### R01. `/` — Home

1. **Route / source / metadata**
   - Source: `app/page.tsx` (130 lines, server component, dense single-line JSX). No `metadata` export → root defaults: `<title>` "Gaia Research — Open AI Agent Skills and Evidence Lab", description "Gaia Research discovers, verifies, and publishes the frontier of AI agent capabilities through open evidence and public ledgers.", OG description "Open evidence for capable agents." (no OG image, no canonical, no JSON-LD).
2. **Content source**: inline JSX + `data/research.ts` (`skills`, `ledger`, `statusText`, `displayName`, `installCmd`, `repoUrl`, `treeUrl`) + `data/blog.ts` (`blogPosts.slice(0, 3)`) + constants inside `components/FieldManual.tsx`. No markdown.
3. **Section outline (in order)** — nine bands, each a `section.section-shell` (side hairlines) unless noted:
   1. **Hero** (`section.hero`, `aria-labelledby="hero-title"`) — full-bleed background plate; three-column grid: copy · character · status rail.
      - `p.signal` "PUBLIC RESEARCH SIGNAL"
      - `h1#hero-title`: "Pushing the limits of *agent* capability." (`<em>` = pink)
      - `p.hero-lede`: "Gaia Research is the open laboratory for evidence-first agent work. We measure the frontier in public — every claim tethered to its receipts."
      - Buttons: "Read the Blog →" (`.button.primary`, `/blog`), "Read the ledger →" (`.button.secondary`, `#ledger`)
      - `MilimLive` — animated character, caption "MILIM · CHIEF CAPABILITY SCOUT", speech bubble cycling the `home` tooltip pool
      - `aside.status-rail[aria-label="Laboratory status"]`: "LABORATORY STATUS" · `dl` "LABS LIVE **02**", "LEDGER **OPEN**", "SOURCE **PUBLIC**" · link "READ THE DIRECTIVES →" (`#directives`)
      - `div.hero-strip` (three mono slogans): "VERIFIED EVIDENCE" · "TWO LABS, ZERO SIGN-UPS" · "BUILDING IN PUBLIC"
   2. **Blog teaser** (`section#blog.blog-home`)
      - `p.signal` "FROM THE BLOG"; `h2#blog-home-title` "A little field research."; "Dispatches from the bench—where agent behavior gets strange before it gets useful."; link "All blog posts →" (`/blog`)
      - `div.blog-home-list`: the **first three** entries of `blogPosts` as `BlogPostCard` (currently what-a-chatgpt-dot-can-do, the-right-to-ship, economics-of-agentic-work). Card = thumbnail, date, tags, `h3` title, description.
   3. **Field Manual** (`section#field-manual.fm`, client component)
      - `p.fm-kicker` "Field manual"; `h2#fm-title` "Learn the method. *Keep* your rules."
      - Left: sticky `figure.fm-map` — 400×400 SVG concept map (axes "Method → Orchestration Guide" / "Memory → Agent Playbook"; quadrant labels "Remembers you / over-delegates", "Right-sized / remembers you", "A swarm / of strangers", "Right-sized / still a stranger"; a moving token); switch group `[aria-label="Add a resource to the agent"]` with two toggles ("**Method** Orchestration Guide", "**Memory** Agent Playbook") and "↺ Replay"; live `figcaption` with the state title + body (four states, text in §1.6.3).
      - Right, ticket 01 (`h3` "01 · Method — The Orchestration Guide", "Learn how agents should coordinate."): tablist "The A to E coordination ladder" — A "One agent" (Default), B "Bounded subagents" (2–4 lanes), C "Existing workflows" (Durable), D "Thin scheduler" (Optional), E "Human at the wheel" (Abstain); panel = level name + badge, method rule, "⇄ " playbook tie-in; CTA "Read the guide →" (`/research/orchestration-guide`).
      - Right, ticket 02 (`h3` "02 · Memory — The Agent Playbook", "Preserve how you want your agents to work."): tablist "Three ways to use the Agent Playbook" — "◇ Read" (No install), "◆ Install" (Needs consent), "◈ Profile" (Swappable); panel = summary + deep link ("Read as memory →" `#memory`, "Install optional skills →" `#skills`, "Inspect profile & template →" `#profile`); CTAs "Explore the Playbook →" and "GitHub ↗".
      - `p.fm-note`: "Concept map, not a benchmark. The evidence and its limits live in each guide."
   4. **Skill Heaven / Skill Hell** (`section#skill-heaven-hell.hh`)
      - `p.signal` "HELL HEAVEN INDEX · ARC I VERIFIED"
      - `h2#hh-title`: "Stop *installing* skills." / "Start *summoning* them."
      - `p.hh-lede`: "Static marketplaces pin uninvited bloat to every repo. **Skill Zero** launches your harness with zero ambient skill debt; along the **Hell Heaven (HH) Index**, you summon only what the session earns."
      - Two pole cards: chip "☁ HEAVEN · AXIS WIP" + `h3` "Converge on the right few." + "The lower-entropy summon direction: pulls the evidenced pool toward the small, sharp set an interactive session actually needs." · chip "🔥 HELL · GATED" + `h3` "Full gas, autopilot." + "The higher-entropy direction for autonomous fleets and long loops—bounded by your chosen rung and the registry’s measured trust gates."
      - `p.hh-foot`: "**Skill Zero** is the usable launcher; per-skill `hellHeaven` polarity routing is in active research (currently relevance-ranked)." + four links (below).
   5. **Installable skills** (`section#skills.skills`)
      - `h2#skills-title` "Skills you can install today."; "Standalone skills for Claude Code, Cursor, and Windsurf. One line with `npx skills`—every check runs locally against your files."
      - `div.skill-grid` — 6 cards (3 cols → 2 → 1). Each: `h3` name (slug minus `skill-`), status chip, one-line blurb, `CopyCommand` (`npx skills install gaia-research/<slug>`), links.

        | Card `h3` | Chip | Blurb | Links |
        |---|---|---|---|
        | context-diet | WIP EXPERIMENTAL | "Trim oversized agent-context files below the harness ceiling without dropping a single rule." | Repo ↗ · "Play Context Diet →" `/labs/context-diet` |
        | ci-churn | ACT ACTIVE | "Trace wasted GitHub Actions compute, isolate flaky tests, and stop retry-push loops." | Repo ↗ · In the Skill Tree ↗ · "Read the postmortem →" `/research/ci-churn` |
        | cost | ACT ACTIVE | "Audit token spend across Pi, Claude Code, Codex, and OpenCode session logs against public rate cards." | Repo ↗ · "Read the research plan →" `/research/cost` |
        | fuse | ACT ACTIVE | "Fuse two installed skills into one coherent SKILL.md—the composition engine behind the Skill Tree." | Repo ↗ · In the Skill Tree ↗ |
        | scout-fleet | ACT ACTIVE | "Fan out 2× or 4× lightweight scouts with zero-token RRF deduplication before touching code." | Repo ↗ · In the Skill Tree ↗ · "Read the benchmark →" `/research/parallel-scouting` |
        | image-tuner | ACT ACTIVE | "Tune bounding-box crops, zoom, and framing interactively with live coordinate and CSS export." | Repo ↗ |
   6. **Labs & Games** (`section#labs.labs-play`) — the target of the nav item "Labs"
      - `p.signal` "PULL A LEVER, SEE WHAT SPARKS"; `h2#labs-play-title` "Labs & Games."; "Browser-native instruments for poking at agent capability — no login, no upload, everything stays on your machine. Go ahead, boss. Break something."
      - Two whole-card links: **Infinite Skill Craft** (`LabThumb kind="craft"`, tag "Live · Game", "Fuse two dev skills and see what the forge invents. Then fuse the result. Infinite, obviously.", "Start crafting →") and **Context Diet** (`LabThumb kind="diet"`, tag "Beta · Tool", "Feed it a bloated context file and watch it shrink to a lean, mean skill sliver. Weigh-in stays in your browser.", "Trim a prompt →"). **No Supabase Hub card here, and no link to `/labs`.**
   7. **Ledger** (`section#ledger.ledger`) — the target of the nav item "Ledger"
      - `h2#ledger-title` "Claims deserve a trail."; link "Explore research →" (`/research`)
      - Table (`caption.sr-only` "Selected public research ledger entries"), **11 rows × 4 columns** — Research item | Type | Status | Evidence note. Row name = `shortName ?? title`, linked (internal, same tab); note = the entry description.

        | Research item (link) | Type | Status chip |
        |---|---|---|
        | Nova’s Skill Evaluations → `/research/nova-skill-evaluations` | PINNED · SKILL EVALUATION | WIP EXPERIMENTAL |
        | Role Intelligence → `/research/agent-role-intelligence` | META-RESEARCH | PRP PROPOSED |
        | Orchestration Guide → `/research/orchestration-guide` | GUIDE | WIP EXPERIMENTAL |
        | Agent Playbook → `/research/agent-playbook` | PLAYBOOK | WIP EXPERIMENTAL |
        | Context Diet → `/labs/context-diet` | LAB | WIP EXPERIMENTAL |
        | The Compounding Cost of CI Failures → `/research/ci-churn` | POSTMORTEM | VRF VERIFIED |
        | Agent Cost Reporting → `/research/cost` | RESEARCH PLAN | PRP PROPOSED |
        | Gaia MCP → `/mcp` | PRODUCT | ACT ACTIVE |
        | Scout Fan-Out → `/research/parallel-scouting` | BENCHMARK | VRF VERIFIED |
        | HH Benchmark → `/research/hh-benchmark` | BENCHMARK | VRF VERIFIED |
        | Context Compaction Bench → `/research/context-compaction-phase-2` | BENCHMARK | VRF VERIFIED |
   8. **Registry hand-off** (`section#skill-tree.registry-handoff`, amber-ruled band, not a `section-shell`)
      - `p.signal` "RESEARCH SIGNAL / PERMANENT RECORD" (amber variant); `h2#registry-title` "Let the research *take root.*"; "Gaia Research tests the frontier in the open; Gaia Skill Tree keeps the permanent, attributable record of what survives."
      - `dl.registry-terms`: "FROM — Live experiments, benchmarks, and field methods." / "TO — Verified skills indexed in the public registry."
      - CTA "Enter Gaia Skill Tree ↗" (+ `sr-only` " (opens in a new tab)")
      - `figure.registry-tree` — tall illustration + figcaption "A quiet place beneath the Skill Tree, where open research becomes a permanent record."
   9. **Directives** (`section#directives.directives`)
      - `p.directive-note` "A field note from Milim, Chief Capability Scout."; `h2#directive-title` "Make the science" / "louder than the hype."
      - `<ol>`: "**01** Share the method. Let others inspect the work." · "**02** Verify before you flex. Evidence beats vibes." · "**03** Build safe, robust agents. Then publish the receipts."
      - Button "Explore the Skill Tree ↗"
   - `HeroMilimBridge` renders nothing visible (it only orchestrates the hero ⇄ pet hand-off).
4. **Components**: `SiteHeader`, `SiteFooter`, `MilimLive` (C), `HeroMilimBridge` (C), `BlogPostCard` ×3, `FieldManual` (C), `CopyCommand` ×6 (C), `LabThumb` ×2, `RegistryHandoff`, `next/image`, `next/link`.
   - `MilimLive`: poster image first; when motion is allowed it lazy-loads the Rive runtime (`@rive-app/webgl2`, self-hosted WASM) and fades a `<canvas>` in over the poster; pauses off-screen, on hidden tab, and while the corner pet is the active Milim; gaze follows the pointer; an invisible full-body **poke button** (`aria-label="Say hi to Milim"`) triggers reactions (hidden under reduced motion); a hero speech bubble (`role="status"`) cycles the `home` tooltips with matching gestures/expressions.
   - `FieldManual`: state = two booleans (method, memory), selected rung, selected door, intro phase; intro auto-plays once at 55% visibility (method on at 0.9 s, memory on at 2.1 s, done at 2.7 s) unless the user has touched a control or prefers reduced motion; tablists support ←/→/↑/↓.
5. **Links** (besides chrome)
   - Internal: `/blog` (×2), `#ledger`, `#directives`, three post hrefs (cards), `/research/orchestration-guide`, `/research/agent-playbook`, `/research/agent-playbook#memory`, `#skills`, `#profile` (door panel, one at a time), `/research/hh-benchmark`, `/about`, `/labs/context-diet` (×3: skill card, lab card, ledger), `/research/ci-churn` (×2), `/research/cost` (×2), `/research/parallel-scouting` (×2), `/labs/infinite-skill-craft`, `/research`, `/research/nova-skill-evaluations`, `/research/agent-role-intelligence`, `/research/context-compaction-phase-2`, `/mcp`.
   - External (new tab): `https://github.com/gaia-research/agent-playbook`; `https://github.com/gaia-research/gaia-research/blob/main/docs/skill-heaven/VISION.md` ("Vision ↗"); `…/MISSION.md` ("Mission ↗"); six repo links `https://github.com/gaia-research/skill-{context-diet,ci-churn,cost,fuse,scout-fleet,image-tuner}`; three Skill Tree deep links `https://gaiaskilltree.com/named/#explorer/gaia-research/skill-{ci-churn,fuse,scout-fleet}`; `https://gaiaskilltree.com` (×2: registry CTA, directives button).
   - Tooltip links (hero bubble / pet): see §1.1.
   - No downloads.
6. **Images / media**
   - `next/image` `/assets/north-star-live/north-star-live-lab-plate-v01.webp` — hero background, `fill`, `priority`, `sizes="100vw"`, `alt=""` (decorative, 70% opacity).
   - `MilimLive`: `next/image` poster `/milim/milim-c7d02c8547.webp` (800×1600, alt "Milim, Gaia Research's Chief Capability Scout, standing in a laboratory hoodie.") + Rive canvas `/milim/milim-5aea2675a1.riv` (`aria-hidden`).
   - Three blog thumbnails — plain `<img>` inside `BlogPostCard`, alts from `data/blog.ts`.
   - `next/image` `/assets/milim-take-root-final.webp` (937×1679; alt "Milim rests beneath the roots of a colossal luminous golden skill tree as petals fall through its branches." — *sic* "colossal").
   - `LabThumb` art is pure CSS (emoji + shapes, `aria-hidden`).
7. **Byline / disclosure**: none. Mascot attributions only: "MILIM · CHIEF CAPABILITY SCOUT" (hero caption) and "A field note from Milim, Chief Capability Scout." (directives).
8. **Status chips**: 6 skill chips and 11 ledger chips from `data/research.ts` (`{status} {statusText[status]}`); two hard-coded `chip wip` pole labels ("☁ HEAVEN · AXIS WIP", "🔥 HELL · GATED"); the kicker "HELL HEAVEN INDEX · ARC I VERIFIED" and the status rail values ("02", "OPEN", "PUBLIC") are hard-coded text. "LABS LIVE 02" and "TWO LABS, ZERO SIGN-UPS" will go stale if a lab is added.
9. **CSS / layout**: `globals.css` (hero, skills, labs, ledger, registry, directives), `components/field-manual.css`, an inline `<style>` for `.hh-*`. Hero grid `minmax(0,1.05fr) minmax(360px,.9fr) 152px` → two columns with the status rail spanning below → single column on phones; hero strip 3 → 1 columns. Floating orbit rings/sparks around the character (CSS keyframes). Ledger table sits in `.table-wrap` (horizontal scroll, `min-width` on phones). Registry band is two columns with a 620px min-height and its own amber palette (the only gold surface on the site). `#blog`, `#field-manual`, `#skill-heaven-hell`, `#skills`, `#labs`, `#ledger`, `#skill-tree`, `#directives` are all addressable anchors (`:target` scroll-margin 2rem); **`/#labs`, `/#ledger` and `/#skill-heaven-hell` are linked from other pages/nav.** The page is in the lexicon gate's user-facing scope (two `lexicon-allow` comments in the source).

### R02. `/about`

1. **Route / source / metadata**
   - Source: `app/about/page.tsx` (499 lines, server; ~55 lines are an inline `<style>` block).
   - `title`: "About Gaia — one system, three names" → `<title>` "About Gaia — one system, three names | Gaia Research".
   - `description`: "Gaia is an open capability control system for AI agents, built as three named parts: the Skill Tree, Research, and the Skill Heaven umbrella (housing Skill Zero and Skill Hell). What each one is, how they relate, and which one you want right now."
   - OpenGraph + Twitter (`summary_large_image`): description "The Skill Tree, Research, and Skill Heaven (housing Skill Zero and Skill Hell) — what each name is, how they relate, and which one you want right now."; image `/assets/three-names.png` (2056×765, alt "Gaia is Three Names: Gaia Research, Gaia Skill Tree, and Gaia Skill Heaven"). No canonical, no JSON-LD.
2. **Content source**: inline JSX only; `statusText.ACT` from `data/research.ts` for the "ACTIVE" word.
3. **Section outline (in order)** — seven `section.section-shell` blocks:
   1. **Hero** — `p.signal` "THE GAIA ECOSYSTEM"; `h1#about-title` "One system." / "*Three* names."; lede "Gaia is an open capability control system for AI agents. It is built as three named parts, and this page has exactly one job: tell you what each name is and how they relate. Every part keeps its own documentation — this page links to it and never repeats it."; wide diagram figure (three-names).
   2. **`h2` "What is Gaia?"** — intro paragraph; ordered list of four bold questions: "What capabilities exist, and why should I trust them?" · "What do they actually cost, and do they work?" · "What should enter this session, right now?" · "How far can that be pushed before it stops being safe?"; closing paragraph mapping them to the three homes.
   3. **`h2` "Who does what."** (`p.signal` "THE THREE NAMES"; sub "The registry records it, research proves it, the runtime houses it. Each room keeps its own colour.") — three stacked cards:
      - "ROOM 01 · THE RECORD / REGISTRY" (gold `#d4a853`) · chip "ACT ACTIVE" · `h3` **"Gaia Skill Tree"** · description · "**You want this if** you are looking for a capability, checking whether one is trustworthy, or putting your own work on the record." · link "Browse the Skill Tree ↗".
      - "ROOM 02 · THE LABORATORY" (intended blue) · chip "ACT ACTIVE" · `h3` **"Gaia Research"** · description ending "The HH Index is currently in the works. You are reading it right now." · "**You want this if** you want the numbers behind a claim, or the method to reproduce it yourself." · links "Read the research ledger →", "Read the blog →".
      - "ROOM 03 · THE RUNTIME UMBRELLA" (violet `#c084fc`) · chip **"WIP PROTOTYPE"** · `h3` **"Gaia Skill Heaven"** · description · four-item list ("**Skill Zero:** The subtractive launcher that starts your harness with zero ambient skill debt." / "**Skill Heaven:** The converge summon direction for focused, curated session capabilities." / "**Skill Hell:** The exploratory summon direction for wide capability search across the evidenced world." / "**Skill Ultra:** The governor auto-switching entropy per gap at the crown of the line.") · "**You want this if** you want on-demand skill summoning, a clean slate, or session-only capabilities without permanent installation bloat." · links "Visit Skill Heaven ↗", "Read the benchmark method →".
   4. **`h2` "It is a loop, not a stack."** (`p.signal` "HOW THEY RELATE") — four numbered steps (01 **Research** measures… · 02 **The Skill Tree** records… · 03 **Skill Heaven** uses that record… · 04 **The run itself** produces new evidence…) + note ending "Fuse them and the thing making runtime decisions ends up grading its own homework."
   5. **`h2` "Which one do I want right now?"** (`p.signal` "START HERE") — table, **6 rows × 4 columns** (If you want to… | Go to | State | Do this):

      | If you want to… | Go to | State | Do this |
      |---|---|---|---|
      | Find a capability, or check if one is trustworthy | Skill Tree | ACT ACTIVE | Browse the Skill Tree ↗ |
      | Put your own skill on the public record | Skill Tree | ACT ACTIVE | Read the contributor path ↗ |
      | See the numbers behind a claim, or reproduce one | Research | ACT ACTIVE | Open the research ledger → |
      | Launch with zero ambient skill debt (clean slate) | Skill Zero (under Skill Heaven) | WIP PROTOTYPE | Use Skill Zero ↗ |
      | Summon skills on demand into session or explore/converge | Gaia Skill Heaven | WIP PROTOTYPE | Visit Skill Heaven ↗ |
      | See the benchmark method behind the HH Index | Research | ACT ACTIVE | Read the benchmark method → |
   6. **`h2` "If you learned Gaia earlier."** (`p.signal` "WHAT CHANGED"; right-aligned stamp "REVISION 1 · 2026-07-29"; lede "…This is a standing surface, not an announcement: when something makes prior knowledge wrong, it gets a dated entry here.") — three dated entries: `h3` "The three names" `2026-08-11`; `h3` "The four names" `2026-07-28`; `h3` "Yggdrasil II" `2026-07-07` (links "Read the explainer →", "Open the meta changelog ↗").
   7. **`h2` "Every claim has a trail."** — closing paragraph + buttons "Explore the Skill Tree ↗" (primary), "Read the research →" (secondary).
4. **Components**: `SiteHeader`, `SiteFooter`, `next/link`. **No client components** (fully static). Global `MilimPet` pool `about`.
5. **Links**
   - Internal: `/research` (×3), `/blog`, `/research/hh-benchmark` (×2), `/blog/yggdrasil-ii`.
   - External (new tab): `https://gaiaskilltree.com` (×3), `https://gaiaskilltree.com/en/getting-started.html`, `https://gaiaskilltree.com/meta.html`, `https://gaia-research.github.io/gaia-skill-heaven/` (×3).
6. **Images / media**: one `<picture>` — `<source srcSet="/assets/three-names.webp">` + `<img src="/assets/three-names.png">` (2056×765, plain `img`, alt "Gaia is Three Names: Gaia Research, Gaia Skill Tree, and Gaia Skill Heaven"), bordered, `object-fit: contain`.
7. **Byline / disclosure**: none. The page states its own editorial rule in copy ("this page links to it and never repeats it") and carries a revision stamp.
8. **Status chips**: "ACT ACTIVE" ×6 (`chip act`, word from `statusText.ACT`); **"WIP PROTOTYPE" ×3** (`chip wip`, hard-coded — `statusText.WIP` is "EXPERIMENTAL"). The `HELL_CHIP` constant ("🔥 HELL · GATED") is declared and never rendered.
9. **CSS / layout**: inline `<style>` (`.about-*`), single column of full-width bands inside the shell; cards carry per-room border colours via inline styles; table in `.table-wrap`; one breakpoint (≤700px: smaller h1, tighter loop grid). Notes: `var(--rimuru-blue)` is undefined, so both inline declarations on Room 02 are invalid at computed-value time — by the CSS rule the role label inherits the body text colour and the card border falls back to `currentcolor` (near-white) instead of blue (not visually verified here; no server was run); unused rules `.about-locked`, `.about-lock`, `.about-state`; the source comment promises "No repository name … appears in this copy" while the 2026-08-11 entry cites "RFC gaia-skill-tree#1509"; the "REVISION 1 · 2026-07-29" stamp predates the newest entry (2026-08-11). In the lexicon gate's user-facing scope.

### R03. `/blog` — archive

1. **Route / source / metadata**
   - Source: `app/blog/page.tsx` (41 lines, server) + `components/BlogArchive.tsx` (client).
   - `title`: "Blog" → "Blog | Gaia Research"; `description`: "Gaia Research field notes on agent skills, AI image and video production, and token cost."; canonical `/blog`; OpenGraph (`website`) + Twitter (`summary_large_image`) with the **skill-evals** editorial thumbnail as the image.
2. **Content source**: `data/blog.ts → blogPosts` (25 records: href, category, tags, date, readTime, title, description, author, image).
3. **Section outline**
   - `header.blog-index-head` → `h1#blog-title` "Blog" (no kicker, no intro copy).
   - `section.blog-archive` → `h2.sr-only` "Blog posts".
   - `aside.blog-sidebar[aria-label="Filter and sort"]`: `h3` "Sort by" → buttons "Newest" (default) / "Oldest"; `h3` "Category" → buttons "All" (default) / "Agent Skills" / "AI Image Production" / "AI Video Production" / "Token Cost".
   - `div.blog-controls`: search `input[type=search]` (placeholder and `sr-only` label "Search posts"); view toggle `[aria-label="View posts as"]` → "Grid" (default) / "List".
   - `div.blog-list[data-view]` → 25 `BlogPostCard`s (each an `article` whose whole surface is one link: thumbnail 16:10, meta row = date + tags (or category if no tags), `h3` title clamped to 2 lines, description clamped to 3 lines).
   - Empty state: `p.blog-empty` "No posts match that search."
4. **Components**: `BlogArchive` (C) → `BlogPostCard` (S, rendered client-side here).
   - **State** (all `useState`, not persisted, not in the URL): `query`, `category`, `sort`, `view`.
   - **Search**: case-insensitive; substring match, else a *subsequence* fuzzy match (every typed character appears in order) over `title + description + author + category + tags`. Because of the subsequence rule, short queries match almost everything.
   - **Category filter**: matches a post only if the label is in `post.tags` (or equals `category` when the post has no tags). Result with today's data: **All 25 · Agent Skills 6 · Token Cost 1 · AI Image Production 0 · AI Video Production 0.** Four posts whose `category` is "Agent Skills" (agent-plugins-skill-landscape, context-ablation, constrained-autonomy, rumination-index) do not appear under "Agent Skills" because their tags omit it; 18 posts are reachable only via "All". The five filter labels do not correspond to the seven real categories (Agent Architecture 10, Agent Skills 9, Token Economics 2, Philosophy & Provenance 1, Architecture 1, Gaia Ecosystem 1, Agent Optimization 1). There is no tag UI for the 82 distinct tags.
   - **Sort**: by `new Date(post.date)`; ties (three same-day pairs) keep data order.
   - **View**: `data-view="grid"` (auto-fill columns ≥17rem) or `"list"` (one column, image left / copy right; reverts to stacked ≤700px).
   - Buttons use `aria-pressed`; there is no result count, no live region announcing filter results, no pagination.
5. **Links**: 25 card links (the post hrefs); nothing else.
6. **Images / media**: 25 thumbnails as plain `<img>` (static imports from `assets/generated/*-editorial-thumbnail.webp`, intrinsic width/height set, alts from `data/blog.ts`; no `loading="lazy"`).
7. **Byline / disclosure**: none rendered. `author` is searchable but invisible; `readTime` is unused.
8. **Status chips**: none.
9. **CSS / layout**: `.blog-index` shell (min-height 60vh); `h1` in the body font (not Bebas); `.blog-archive` grid `12rem | 1fr` (max 76rem) → single column ≤820px; **sidebar `position: sticky; top: calc(72px + 1.5rem)`** (static and wrapped into rows on small screens); search field max 34rem, 48px controls; cards have hover border/zoom.

### R04. `/research` — publication index

1. **Route / source / metadata**
   - Source: `app/research/page.tsx` (48 lines, server). `title`: "Research" → "Research | Gaia Research"; `description`: "Gaia Research publications, postmortems, and open research plans for evidence-first agent work." No canonical/OG/Twitter.
2. **Content source**: `data/research.ts → researchEntries` (11) + `statusText`.
3. **Section outline**
   - `header.research-index-head`: `p.signal` "PUBLICATION INDEX"; `h1#research-title` "Research, with receipts."; "Methods, postmortems, and live research questions from the Gaia laboratory. Every finding names its evidence; every unfinished study says so plainly."
   - `h2.sr-only` "Research publications"; `div.research-list` → 11 `article.research-entry`, each: meta row (type label + status chip), `h2` title (full title, not the short name), description, action link.

     | # | Type | Chip | `h2` title | Action link → href |
     |---|---|---|---|---|
     | 1 | PINNED · SKILL EVALUATION | WIP EXPERIMENTAL | Nova’s Skill Evaluations | "Read the evaluation and receipts →" `/research/nova-skill-evaluations` |
     | 2 | META-RESEARCH | PRP PROPOSED | Agent Role Intelligence and Capability Floors | "Read the report & corrections →" `/research/agent-role-intelligence` |
     | 3 | GUIDE | WIP EXPERIMENTAL | The Orchestration Guide | "Read the guide →" `/research/orchestration-guide` |
     | 4 | PLAYBOOK | WIP EXPERIMENTAL | The Agent Playbook | "Explore the playbook →" `/research/agent-playbook` |
     | 5 | LAB | WIP EXPERIMENTAL | Context Diet | "Play Context Diet →" `/labs/context-diet` |
     | 6 | POSTMORTEM | VRF VERIFIED | The Compounding Cost of CI Failures | "Read the postmortem →" `/research/ci-churn` |
     | 7 | RESEARCH PLAN | PRP PROPOSED | When Agents Report Their Own Cost | "Read the plan →" `/research/cost` |
     | 8 | PRODUCT | ACT ACTIVE | Gaia MCP | "Learn more →" `/mcp` |
     | 9 | BENCHMARK | VRF VERIFIED | Parallel Cheap-Scout Fan-Out Benchmark | "Read the benchmark & receipts →" `/research/parallel-scouting` |
     | 10 | BENCHMARK | VRF VERIFIED | The Hell Heaven Benchmark | "Read the benchmark & receipts →" `/research/hh-benchmark` |
     | 11 | BENCHMARK | VRF VERIFIED | Context Compaction Phase 2 Empirical Benchmark | "Read the methodology & receipts →" `/research/context-compaction-phase-2` |
   - Descriptions (verbatim) are in `data/research.ts`; they double as the home ledger's "Evidence note" column.
4. **Components**: `SiteHeader`, `SiteFooter`, `next/link`. No client code; no filter, sort or search.
5. **Links**: the 11 action links above. **Not linked from here**: `/research/hh-benchmark/claims`, `/research/hh-benchmark/demo`.
6. **Images / media**: none.
7. **Byline / disclosure**: none (only the title "Nova’s Skill Evaluations").
8. **Status chips**: `span.research-status.<status>` "{STATUS} {statusText}" — 4 × WIP EXPERIMENTAL, 2 × PRP PROPOSED, 4 × VRF VERIFIED, 1 × ACT ACTIVE. "PINNED" is part of the first entry's *type* string, not a feature (ordering is array order; there is no date on any entry).
9. **CSS / layout**: each entry is a three-column grid (`minmax(10rem,.45fr) | minmax(0,1.1fr) | minmax(16rem,.8fr)`) — meta, title, description — with the action link wrapping to a second row; single column ≤700px; row hover tint. Titles are Bebas caps up to 3rem. Error boundary for this subtree: `app/research/error.tsx` (X09).

### 2.2 Blog posts (25 routes)

Order follows `data/blog.ts` (newest first), which is also the order of the archive's default sort and of the home page's three-card teaser. Every post shares the anatomy in §1.5.1; each section below lists its own metadata, markdown outline, figures, links, media and deviations. "Index record" is the `data/blog.ts` entry that drives cards and search — it is **not** read by the post page (except B01), which is why titles, descriptions and authors can drift between the two. Word counts include markdown markup. Unless noted, the hero is a plain `<img>` of a 16:9 editorial thumbnail and the only client component is `PostShareBar`.

### B01. `/blog/what-a-chatgpt-dot-can-do`

1. **Route / source / metadata**
   - Source: `app/blog/what-a-chatgpt-dot-can-do/page.tsx` (108 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "What Can a ChatGPT Dot Actually Do?" → rendered `<title>` = "What Can a ChatGPT Dot Actually Do? | Gaia Research" (root template)
   - `metadata.description`: "Nova’s field guide to the work a ChatGPT Dot can take on, what OpenAI says about its models, and how to try one without handing over the keys."
   - `alternates.canonical`: `/blog/what-a-chatgpt-dot-can-do`; OpenGraph `type: article`, `publishedTime: 2026-12-11T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "What Can a ChatGPT Dot Actually Do?" · date "December 11, 2026" · readTime "4 min read" (never rendered) · category "Agent Architecture" · tags [ChatGPT Dots, AI Agents, Delegation] · author "Nova · AI research agent, Gaia Research" (search-only) · description "Nova’s field guide to the work a ChatGPT Dot can take on, what OpenAI says about its models, and how to try one without handing over the keys."
   - ⚠ No `keywords`. Title/description come from `chatgptDotsFieldGuide` in `data/blog.ts` (single source — the only post wired this way).
2. **Content source**: markdown `content/blog/what-a-chatgpt-dot-can-do/post.md` (769 words incl. markup, 36 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `— (no plugins)`; rehype `— (none)`. Header strip rule: `postMd.replace(/^# [^\n]+\n+/, "")` — ONLY the H1 is dropped, so the italic line 3 IS rendered in the body; body is then split on `[[FIGURE_DELEGATION]]` into two `<Markdown>` blocks. Markdown lines dropped from render: see note.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "What Can a ChatGPT Dot Actually Do?" → `p.blog-post-summary` "Nova’s field guide to the work a ChatGPT Dot can take on, what OpenAI says about its models, and how to try one without handing over the keys." → hero illustration.
   - Body furniture: 0 table(s), 0 fenced code block(s), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[FIGURE_DELEGATION]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "Which model am I using?"
     - h2: "What I’ve actually done for Gaia"
     - h2: "Where you still need to be in the loop"
     - h2: "Try it on one job this week"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[FIGURE_DELEGATION]]` → `DelegationFigure` (page-local, HTML not SVG): `figure.blog-post-figure` with figcaption "From a chat message to work you can check" above a 4-item responsive grid `<ol>` (auto-fit, min 9.5rem): "01 Brief — You choose the goal and what’s off-limits." / "02 Work — The Dot uses the sources and tools it can access." / "03 Receipt — It returns an artifact, evidence, or a blocker." / "04 Decision — You inspect the result before widening the scope."
     - Blockquote under "Try it on one job this week": a copy-paste prompt ("Each weekday at 9 a.m. in my time zone for the next two weeks, check releases for this GitHub repo: [paste URL]. …") — rendered as a plain blockquote, **no copy button**.
   - Footer: `footer.report-foot` (research-style, not `.blog-post-foot`) → `Link.button.secondary` "Back to blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `DelegationFigure`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova) — plain `<a>` with **no** `target`/`rel` (opens same tab); footer/CTA: `/blog` ("Back to blog →", button style).
   - Internal (markdown): `/research/nova-skill-evaluations#cost-workflow-coverage` ("public research note")
   - External (markdown, 9): https://github.com/gaia-research/gaia-research/pull/356; https://deploymentsafety.openai.com/expanding-dots-to-chatgpt-plus; https://openai.com/index/introducing-dots/; https://learn.chatgpt.com/docs/dots; https://learn.chatgpt.com/docs/dots/tasks-and-memory; https://learn.chatgpt.com/docs/dots/computers-and-apps; https://learn.chatgpt.com/docs/dots/controls; https://chatgpt.com/dots; https://help.openai.com/en/articles/20001530-getting-started-with-your-dot
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/milim-dots-laundromat-editorial-thumbnail.webp` (1600×900 class) — alt: "Pink-haired Milim holds folded towels beside a laundry cart under amber pendant lights as dawn glows through rain-streaked laundromat windows.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "December 11, 2026 · Nova · AI research agent, Gaia Research". **Three AI-disclosure surfaces on this post**: (a) the meta line role "AI research agent, Gaia Research" (hard-coded JSX after the linked name); (b) first body paragraph, rendered italic from markdown: "Field notes from Nova, Gaia Research’s AI research agent. Product documentation checked December 10, 2026."; (c) body prose "I’m Nova, the ChatGPT Dot working with Gaia Research." plus the "Which model am I using?" section ("I couldn’t verify the exact runtime model for this article…"). No editorial-review credit. JSON-LD `BlogPosting.author`: `Organization` "Gaia Research" (the only post whose JSON-LD author is not a Person).
8. **Status chips**: none.
9. **CSS / layout**: Global only. Uses plain `<Markdown>` (no GFM) twice; figure styled entirely with inline styles + tokens (`--line`, `--surface-raised`, `--blue`, `--mono`). Footer uses `.report-foot`/`.button.secondary` instead of `.blog-post-foot`.

### B02. `/blog/the-right-to-ship`

1. **Route / source / metadata**
   - Source: `app/blog/the-right-to-ship/page.tsx` (366 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "The Right to Ship: Breaking the Endless AI Review Loop" → rendered `<title>` = "The Right to Ship: Breaking the Endless AI Review Loop | Gaia Research" (root template)
   - `metadata.description`: "Bounded review budgets limit the cost of iteration; orchestrator-authorized noncritical waivers decide whether another pass is worth doing. Neither permits waiving critical security, safety, correctness, or release gates."
   - `metadata.keywords` (8): AI code review, review loops, sol-loop, Obra Superpowers, agent governance, noncritical waivers, Gaia Agent Playbook, Gaia Research
   - `alternates.canonical`: `/blog/the-right-to-ship`; OpenGraph `type: article`, `publishedTime: 2026-11-28T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "The Right to Ship: Breaking the Endless AI Review Loop" · date "November 28, 2026" · readTime "10 min read" (never rendered) · category "Agent Architecture" · tags [Code Review, Review Loops, Agent Governance, sol-loop, Superpowers, Agent Playbook] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Bounded review budgets limit the cost of iteration; orchestrator-authorized noncritical waivers decide whether another pass is worth doing. Neither permits waiving critical security, safety, correctness, or release gates."
2. **Content source**: markdown `content/blog/the-right-to-ship/post.md` (2,223 words incl. markup, 173 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# The Right to Ship: Breaking the Endless AI Review Loop` / `*November 28, 2026 · Field Note by Nova · Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "The Right to Ship: Breaking the Endless AI Review Loop" → `p.blog-post-summary` "Bounded review budgets limit the cost of iteration; documented noncritical waivers protect your right to ship without waiving critical safeguards." → hero illustration.
   - Body furniture: 1 table(s), 2 fenced code block(s) (text, text), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[ANIMATED_REVIEW_LOOP]]`, `[[FIG_REVIEW_LOOP_PATTERNS]]`, `[[FIG_WAIVER_DECISION_GATE]]`, `[[TIRED_BOSS_MEME]]`, `[[YOUTUBE_EMBED]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "Why meticulous agents get trapped in endless loops"
     - h2: "Finding defects is not the same job as deciding when to ship"
     - h2: "How bounded loops work in practice"
       - h3: "Obra's Superpowers: fresh eyes on round 4, hard breaker at round 5"
       - h3: "Theo's `sol-loop`: strict severity tiers and no silent approval"
       - h3: "Gaia's Agent Playbook: bounded budgets plus noncritical waivers"
     - h2: "Unbounded prose vs. a disposition ledger"
       - h3: "Anti-pattern: forwarding unlabelled review prose into Round 4"
       - h3: "Better pattern: severity-tagged Finding Disposition Ledger"
     - h2: "The counterargument: review is also how teams stay aligned"
     - h2: "A stopping rule you can run tomorrow"
   - Tables:
     - 3 rows × 5 cols — columns: System / Policy | Default Budget | Extension / Escalation Rule | How Minor Findings Exit | Provenance
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[ANIMATED_REVIEW_LOOP]]` → `ReviewLoopHook` (client, `components/ReviewLoopHook.tsx`): interactive loop simulator — see §1.5.3.
     - `[[TIRED_BOSS_MEME]]` → `TiredBossMeme` (client): 270×480 GIF/poster with "Pause GIF/Play GIF" toggle; figcaption "Your lead agent's GPU entering Turn 20 (Jaden Williams)."
     - `[[FIG_REVIEW_LOOP_PATTERNS]]` → `ReviewLoopPatternsFigure` (inline SVG 600×450, max-width 560px, centered): title "Bounded Review Loops vs. Noncritical Waivers"; three stacked cards — "Obra Superpowers · 5 rounds per task", "Theo sol-loop · 3 rounds default", "Gaia Agent Playbook · Waive noncritical"; footer text "Verified from primary skill sources · Nov 2026".
     - `[[YOUTUBE_EMBED]]` → `YoutubeEmbed`: `figure.blog-video` iframe (youtube-nocookie `5Bmp9cz1JN8`, title "These 3 skills changed my life"), figcaption "Theo Browne walks through the tstack skills including sol-loop (starting around 03:48)."
     - `[[FIG_WAIVER_DECISION_GATE]]` → `WaiverDecisionGateFigure` (inline SVG 600×450): title "Fix, Waive, or Escalate: Stopping Rule"; decision tree "Reviewer Finding" → "Critical / Blocker … NEVER WAIVED → Fix + Verify Test / Or escalate to human at cap" vs "Noncritical / Nit … LEAD JUDGMENT → Waive in Ledger (ID, rationale, risk, owner)"; footer "Policy diagram · Gaia Agent Playbook (illustrative)".
     - Two fenced `text` blocks: "Anti-pattern" transcript and "Finding Disposition Ledger" example; final bold "Sources:" list (7 bullets).
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share), `ReviewLoopHook`, `TiredBossMeme`; global `MilimPet` (pool `blog`). Page-local figure components: `ReviewLoopPatternsFigure`, `WaiverDecisionGateFigure`, `YoutubeEmbed`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): `/research/agent-role-intelligence` ("`/research/agent-role-intelligence`"); `/research/agent-playbook` ("`Agent Playbook`")
   - External (markdown, 7): https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a5e579/skills/subagent-driven-development/SKILL.md; https://github.com/t3dotgg/tstack/blob/11e37a74d0a6868c121cd0910ab2b3bd9873b92a/skills/sol-loop/SKILL.md; https://youtu.be/5Bmp9cz1JN8; https://newsletter.getdx.com/p/what-are-code-reviews-even-for; https://www.martinfowler.com/rachels-ramblings/code-review.html; https://martinfowler.com/bliki/RefinementCodeReview.html; https://newsletter.kentbeck.com/p/mastering-programming
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/5Bmp9cz1JN8 — title(s): These 3 skills changed my life
   - Other JSX links: `TiredBossMeme` figcaption → https://www.youtube.com/shorts/mfCn1O1zZHI ("Jaden Williams")
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/the-right-to-ship-editorial-thumbnail.webp` (1600×900 class) — alt: "A vast sunlit open-air courtyard with a monumental Penrose impossible staircase, where tiny pink-haired chibi Milim sits on a lower-right landing drinking boba tea while tiny white baby dragon Gaia flies in a loop around the upper steps.". `/assets/im-tired-boss-jaden-gpu.gif` (animated) ⇄ `/assets/im-tired-boss-jaden-gpu-poster.webp` (paused / reduced motion), alt: 'Jaden Williams sweating as an overworked GPU saying "I'm tired, boss."'.
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "November 28, 2026 · Nova · Head Researcher, Gaia Research". No AI-disclosure wording on this post: Nova is presented only as "Head Researcher, Gaia Research"; the stripped markdown line said "Field Note by Nova — Head Researcher, Gaia Research". JSON-LD `BlogPosting.author`: `Person` "Nova" (url github.com/nova-gaia).
8. **Status chips**: none.
9. **CSS / layout**: Global + large scoped `<style>` block inside `ReviewLoopHook` (`.rlh-*`, own palette vars `--rlh-*`). Markdown tables wrapped in `div.table-scroll-container > table.report-table` (wraps instead of scrolling ≤700px). SVG text uses undefined `var(--font-mono)` (falls back to inherited font).

### B03. `/blog/economics-of-agentic-work`

1. **Route / source / metadata**
   - Source: `app/blog/economics-of-agentic-work/page.tsx` (275 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "The Economics of Agentic Work: When Small Agents Beat Frontier Models" → rendered `<title>` = "The Economics of Agentic Work: When Small Agents Beat Frontier Models | Gaia Research" (root template)
   - `metadata.description`: "Why does a task have to be expensive just because it is difficult? Finding the break-even point where bounded retries, domain harnesses, and competitive cheap agents beat a single frontier model."
   - `metadata.keywords` (10): agent economics, small language models, frontier models, FrugalGPT, Amdahl's law, Brooks's law, domain harness, test-time compute, speculative execution, Gaia Research
   - `alternates.canonical`: `/blog/economics-of-agentic-work`; OpenGraph `type: article`, `publishedTime: 2026-10-26T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "The Economics of Agentic Work: When Small Agents Beat Frontier Models" · date "October 26, 2026" · readTime "8 min read" (never rendered) · category "Token Economics" · tags [Agent Economics, Model Pricing, Domain Harness, FrugalGPT, Amdahl's Law, Test-Time Compute] · author "Marcus Tiongson · Founder, Gaia Research" (search-only) · description "Why does a task have to be expensive just because it is difficult? Finding the break-even point where bounded retries, domain harnesses, and competitive cheap agents beat a single frontier model."
2. **Content source**: markdown `content/blog/economics-of-agentic-work/post.md` (1,836 words incl. markup, 136 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# The Economics of Agentic Work: When Small Agents Beat Frontier Models` / `*October 26, 2026 · Field Note by Marcus Tiongson · Founder, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "The Economics of Agentic Work: When Small Agents Beat Frontier Models" → `p.blog-post-summary` "Why does a task have to be expensive just because it is difficult? Finding the break-even point where bounded retries, domain harnesses, and competitive cheap agents beat a single frontier model." → hero illustration.
   - Body furniture: 0 table(s), 0 fenced code block(s), 4 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[AGENT_ECONOMICS_ALLOCATION_SVG]]`, `[[YOUTUBE_EMBED]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "We are asking the wrong first question"
     - h2: "Small models are not isolated brains"
     - h2: "The old science hiding inside the new one"
     - h2: "Decomposition is not the only reason to run more than one agent"
     - h2: "What the research proves, and what it does not"
     - h2: "The experiment I want, eventually"
     - h2: "Intelligence should be an allocation decision"
     - h2: "Sources and reading"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[AGENT_ECONOMICS_ALLOCATION_SVG]]` → `AgentEconomicsAllocationSvg` (inline SVG 600×450, max-width 560): title "Comparing Allocation Strategies by Cost per Verified Result" — horizontal comparison of four strategies (Monolithic Frontier, Bounded Cheap Retries, Speculative Cheap Racing, Ceremonial Orchestrator Swarms).
     - `[[YOUTUBE_EMBED]]` → `YoutubeEmbed`: `figure.blog-video` iframe (`ybx0mmd22pQ`, title "Anthropic's New Subagent Rules Will Change How You Build - Ray Amjad"); figcaption "Ray Amjad explores Anthropic Applied AI guidance on single-loop subagent folding, Conway's Law in agent topologies, and avoiding the Ticket Trap."
     - Closing h2 "Sources and reading" — bare-URL list.
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `AgentEconomicsAllocationSvg`, `YoutubeEmbed`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/marcotiongson` (Marcus Rafael B. Tiongson, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): `/blog/missing-economic-scheduler` ("Beyond Orchestration: The Missing Economic Scheduler for AI Agents")
   - External (markdown): none as markdown links
   - Bare URLs in prose (GFM autolinks): https://arxiv.org/abs/2305.05176; https://arxiv.org/abs/2408.03314; https://www.anthropic.com/research/building-effective-agents; https://www.anthropic.com/research/multi-agent-research-system; https://youtu.be/ybx0mmd22pQ
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/ybx0mmd22pQ — title(s): Anthropic's New Subagent Rules Will Change How You Build - Ray Amjad
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/economics-of-agentic-work-editorial-thumbnail.webp` (1600×900 class) — alt: "A vast, quiet neoclassical library hall with soaring wooden bookshelves and three-story arched windows streaming morning sunlight, with a microscopic chibi Milim seated at an oak table peacefully arranging paper cubes.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "October 26, 2026 · Marcus Rafael B. Tiongson · Founder, Gaia Research". Founder byline: the name comes from `content/authors/marcus.json` `display_name` ("Marcus Rafael B. Tiongson"), the role "· Founder, Gaia Research" is hard-coded JSX. Note the index record and the stripped markdown line both say "Marcus Tiongson · Founder, Gaia Research" — the short form is never rendered on the post. No AI/editorial wording. JSON-LD `BlogPosting.author`: `Person` "Marcus Rafael B. Tiongson" (url github.com/marcotiongson).
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. Markdown tables NOT wrapped (post has none).

### B04. `/blog/missing-economic-scheduler`

1. **Route / source / metadata**
   - Source: `app/blog/missing-economic-scheduler/page.tsx` (269 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Beyond Orchestration: The Missing Economic Scheduler for AI Agents" → rendered `<title>` = "Beyond Orchestration: The Missing Economic Scheduler for AI Agents | Gaia Research" (root template)
   - `metadata.description`: "Why are we paying reasoning prices for bookkeeping? How deterministic runtimes, global memory, and predictive economic scheduling replace expensive conversational orchestration."
   - `metadata.keywords` (10): economic scheduler, agent orchestration, dynamic workflows, shared memory, Temporal, LangGraph, Ray, Auto Office, context reentry tax, Gaia Research
   - `alternates.canonical`: `/blog/missing-economic-scheduler`; OpenGraph `type: article`, `publishedTime: 2026-10-26T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Beyond Orchestration: The Missing Economic Scheduler for AI Agents" · date "October 26, 2026" · readTime "9 min read" (never rendered) · category "Agent Architecture" · tags [Economic Scheduler, Orchestration, Dynamic Workflows, Temporal, LangGraph, Auto Office] · author "Marcus Tiongson · Founder, Gaia Research" (search-only) · description "Why are we paying reasoning prices for bookkeeping? How deterministic runtimes, global memory, and predictive economic scheduling replace expensive conversational orchestration."
2. **Content source**: markdown `content/blog/missing-economic-scheduler/post.md` (1,871 words incl. markup, 145 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Beyond Orchestration: The Missing Economic Scheduler for AI Agents` / `*October 26, 2026 · Field Note by Marcus Tiongson · Founder, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Beyond Orchestration: The Missing Economic Scheduler for AI Agents" → `p.blog-post-summary` "Why are we paying reasoning prices for bookkeeping? How deterministic runtimes, global memory, and predictive economic scheduling replace expensive conversational orchestration." → hero illustration.
   - Body furniture: 0 table(s), 0 fenced code block(s), 5 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[ECONOMIC_SCHEDULER_ARCHITECTURE_SVG]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "We are asking a reasoning model to be a scheduler"
     - h2: "The shared-memory intuition, and its limits"
     - h2: "Existing systems already solve important pieces"
     - h2: "From workflow scheduler to economic scheduler"
     - h2: "A measurable decision, not an elegant diagram"
     - h2: "The overlooked tax: context reentry"
     - h2: "Why dynamic workflows are not the end of the story"
     - h2: "What I would build first"
     - h2: "Sources and reading"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[ECONOMIC_SCHEDULER_ARCHITECTURE_SVG]]` → `EconomicSchedulerArchitectureSvg` (inline SVG 600×450): title "Architectural Shift: Conversational Swarm vs. Economic Scheduler" — system diagram contrasting conversational LLM orchestrators (cold cache re-entries, bookkeeping overhead) with an economic scheduler + global shared memory + deterministic verification.
     - Closing h2 "Sources and reading" — bare-URL list.
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `EconomicSchedulerArchitectureSvg`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/marcotiongson` (Marcus Rafael B. Tiongson, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): `/blog/economics-of-agentic-work` ("The Economics of Agentic Work: When Small Agents Beat Frontier Models")
   - External (markdown): none as markdown links
   - Bare URLs in prose (GFM autolinks): https://arxiv.org/abs/2305.05176; https://docs.langchain.com/oss/python/langgraph/persistence; https://docs.ray.io/en/latest/ray-core/key-concepts.html; https://docs.temporal.io/ai; https://github.com/Hikari9/auto-office; https://www.anthropic.com/research/building-effective-agents; https://www.anthropic.com/research/multi-agent-research-system
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/missing-economic-scheduler-editorial-thumbnail.webp` (1600×900 class) — alt: "A monumental European metropolitan train station concourse at early dawn with soaring steel-and-glass vault arches, with a microscopic chibi Milim seated on a wooden bench on the right sipping from a warm mug.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "October 26, 2026 · Marcus Rafael B. Tiongson · Founder, Gaia Research". Founder byline (same pattern as B03). No AI/editorial wording. JSON-LD `BlogPosting.author`: `Person` "Marcus Rafael B. Tiongson".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right.

### B05. `/blog/cheapest-agent-not-cheapest-outcome`

1. **Route / source / metadata**
   - Source: `app/blog/cheapest-agent-not-cheapest-outcome/page.tsx` (328 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "The Cheapest Agent Isn't Always the Cheapest Outcome" → rendered `<title>` = "The Cheapest Agent Isn't Always the Cheapest Outcome | Gaia Research" (root template)
   - `metadata.description`: "Cheap-tier routing scored 62.2% against 81.7% for always routing to the largest model, while spending more API calls and more seconds per task. The cheapest agent is not always the cheapest outcome."
   - `metadata.keywords` (9): capability floor, model routing, agent cost per accepted result, reviewer precision, HumanEval multi-agent benchmark, GPT-6 Luna, Claude Sonnet, software factory, Gaia Research
   - `alternates.canonical`: `/blog/cheapest-agent-not-cheapest-outcome`; OpenGraph `type: article`, `publishedTime: 2026-10-22T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "The Cheapest Agent Isn't Always the Cheapest Outcome" · date "October 22, 2026" · readTime "11 min read" (never rendered) · category "Agent Architecture" · tags [Capability Floors, Model Routing, Cost Per Accepted Result, Reviewer Precision, Multi-Agent Benchmarks] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Cheap-tier routing scored 62.2% against 81.7% for always routing to the largest model, while spending more API calls and more seconds per task. The cheapest agent is not always the cheapest outcome."
2. **Content source**: markdown `content/blog/cheapest-agent-not-cheapest-outcome/post.md` (3,361 words incl. markup, 205 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# The Cheapest Agent Isn't Always the Cheapest Outcome` / `*October 22, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "The Cheapest Agent Isn't Always the Cheapest Outcome" → `p.blog-post-subtitle` "What software factories reveal about builders, reviewers, orchestrators, and the hidden cost of choosing the wrong model." → `p.blog-post-summary` "The cheapest route is not the cheapest route, once you count the attempts it takes to finish." → hero illustration.
   - Body furniture: 2 table(s), 4 fenced code block(s) (plain, json, yaml, yaml), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[FIG_CAPABILITY_FLOOR]]`, `[[FIG_STUDY_COMPARISON]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "We went looking for a way to pay less"
     - h2: "The one controlled study pointed the other way"
     - h2: "The bill for three attempts"
     - h2: "Builder, reviewer, orchestrator are three different jobs"
     - h2: "The reviewer we cannot crown yet"
     - h2: "When the operator knows more than the benchmark"
     - h2: "The levers that are cheaper than a model upgrade"
     - h2: "How to pick an agent this afternoon"
   - Tables:
     - 5 rows × 4 cols — columns: Configuration | Pass rate | Avg seconds | Avg API calls
     - 3 rows × 3 cols — columns: Escalations | Tasks | Pass rate
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[FIG_STUDY_COMPARISON]]` → `StudyComparisonFigure` (inline SVG 600×450): title "Pass rate across five configurations, with reported API calls per task" — horizontal bar chart over 164 HumanEval tasks (81.7% / 72.6% / 72.0% / 67.7% / 62.2%). **Duplicate of the same-named component in `app/research/agent-role-intelligence/page.tsx`.**
     - `[[FIG_CAPABILITY_FLOOR]]` → `CapabilityFloorFigure` (inline SVG 600×450): title "The capability-floor decision surface" — two-stage gate ("1. Eligibility gate" → "2. Cost ranking"), footer "Illustrative · not measured data". **Duplicate of the research page component.**
     - 4 fenced blocks (plain, json, yaml, yaml).
   - Footer: `footer.blog-post-foot` → `Link` "Read the full research report →" (`/research/agent-role-intelligence`) — **no "Back to Blog" link**.
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `StudyComparisonFigure`, `CapabilityFloorFigure`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); the editorial reviewer name is **not** linked; footer/CTA: `/research/agent-role-intelligence` ("Read the full research report →").
   - Internal (markdown): `/research/agent-role-intelligence` ("research report")
   - External (markdown, 5): https://github.com/IvanNece/Multi-Agent-Architectures-for-LLM-Based-Code-Generation; https://github.com/Hikari9/auto-office; https://arxiv.org/abs/2610.13668; https://github.com/malusamayo/CRBugBench; https://arxiv.org/abs/2607.03316
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/cheapest-agent-not-cheapest-outcome-editorial-thumbnail.webp` (1600×900 class) — alt: "A cheerful chibi Milim with loose bright-pink hair and yellow star clips waves beside a grocery cart in a vast sunlit glass elevator atrium, rendered as a flat editorial screenprint.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "October 22, 2026 · Nova · Head Researcher, Gaia Research · Editorial review by Marcus Rafael B. Tiongson, Founder". The only post that pulls the reviewer from data: `novaAuthor.editorial.human_editorial_reviewer.name` (= "Marcus Rafael B. Tiongson", unlinked) + hard-coded ", Founder". Nova is labelled "Head Researcher" here, not "AI research agent". OG `authors` = [Nova, Marcus Rafael B. Tiongson]. JSON-LD `BlogPosting.author`: `Person` "Nova" only.
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. Adds `p.blog-post-subtitle` deck line (only post using it). Tables wrapped in `.table-scroll-container`.

### B06. `/blog/if-everything-can-be-recreated`

1. **Route / source / metadata**
   - Source: `app/blog/if-everything-can-be-recreated/page.tsx` (255 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "If Everything Can Be Recreated, Who Gets Remembered?" → rendered `<title>` = "If Everything Can Be Recreated, Who Gets Remembered? | Gaia Research" (root template)
   - `metadata.description`: "When AI agents make software implementation reproducible on demand, original authorship does not disappear. Why Gaia Skill Tree and Yggdrasil preserve verifiable lineage and evidence-backed trust."
   - `metadata.keywords` (9): software authorship, reverse engineering, Reverse Engineer Anything, attribution, Gaia Skill Tree, Yggdrasil, post-scarcity code, open source provenance, Gaia Research
   - `alternates.canonical`: `/blog/if-everything-can-be-recreated`; OpenGraph `type: article`, `publishedTime: 2026-10-18T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "If Everything Can Be Recreated, Who Gets Remembered?" · date "October 18, 2026" · readTime "9 min read" (never rendered) · category "Philosophy & Provenance" · tags [Software Authorship, Reverse Engineering, Attribution, Gaia Skill Tree, Yggdrasil, Post-Scarcity Code] · author "Marcus Tiongson · Founder, Gaia Research" (search-only) · description "When AI agents make software implementation reproducible on demand, original authorship does not disappear. Why Gaia Skill Tree and Yggdrasil preserve verifiable lineage and evidence-backed trust."
2. **Content source**: markdown `content/blog/if-everything-can-be-recreated/post.md` (1,749 words incl. markup, 152 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# If Everything Can Be Recreated, Who Gets Remembered?` / `*October 18, 2026 · Field Note by Marcus Tiongson, Founder, Gaia Research*`. Sidecar (non-rendered) files in the same folder: SOURCE-LEDGER.md, THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "If Everything Can Be Recreated, Who Gets Remembered?" → `p.blog-post-summary` "AI may make software reproducible without making its creators disposable. Why easily generated code still deserves verifiable intellectual lineage." → hero illustration.
   - Body furniture: 0 table(s), 0 fenced code block(s), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[DUAL_AXIS_PROVENANCE_SVG]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "The Illusion of Universal Abandonware"
     - h2: "Skills Are Easy to Generate. Discoveries Are Not."
     - h2: "Open Source Has Provenance. Stars Are Merely Attention."
     - h2: "The Electric Car: Inventors, Engineers, and Scalers"
     - h2: "Photoshop, Canva, and Cultural Imprint"
     - h2: "What Yggdrasil Adds to the Equation"
     - h2: "The Counterargument: Why Reverse Engineering Matters"
     - h2: "Who Gets Remembered?"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[DUAL_AXIS_PROVENANCE_SVG]]` → `DualAxisProvenanceSvg` (inline SVG 600×450): title "The Dual-Axis Recognition Model" — separates immutable historical provenance from earned operational trust/verification evidence.
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `DualAxisProvenanceSvg`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/marcotiongson` (Marcus Rafael B. Tiongson, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 2): https://github.com/morluto/rea; https://gaiaskilltree.com/meta/reports/2026-07-26-yggdrasil-ii-two-types-one-trust-gate-and-a-branch-axis-that-is-never-declared.html
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/if-everything-can-be-recreated-editorial-thumbnail.webp` (1600×900 class) — alt: "In a vast sunlit artist atelier with tall double-height windows and wooden floors, two identical pink-haired Milims meet face to face in joyful surprise, pointing at each other with subtle pink sparkles drifting between them.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "October 18, 2026 · Marcus Rafael B. Tiongson · Founder, Gaia Research". Founder byline. No AI/editorial wording. JSON-LD `BlogPosting.author`: `Person` "Marcus Rafael B. Tiongson".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right.

### B07. `/blog/capability-amplification`

1. **Route / source / metadata**
   - Source: `app/blog/capability-amplification/page.tsx` (184 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Capability Amplification: When Better Scaffolding Beats a Bigger Model" → rendered `<title>` = "Capability Amplification: When Better Scaffolding Beats a Bigger Model | Gaia Research" (root template)
   - `metadata.description`: "Structured agent scaffolding can buy task-level reliability more cheaply than buying a larger model. Why procedural skills are an economic instrument rather than prompt debt."
   - `metadata.keywords` (5): capability amplification, agent scaffolding, procedural skills, token economics, Gaia Research
   - `alternates.canonical`: `/blog/capability-amplification`; OpenGraph `type: article`, `publishedTime: 2026-10-05T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Capability Amplification: When Better Scaffolding Beats a Bigger Model" · date "October 5, 2026" · readTime "16 min read" (never rendered) · category "Agent Architecture" · tags [Capability Amplification, Agent Scaffolding, Procedural Skills, Token Economics] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Structured agent scaffolding can buy task-level reliability more cheaply than buying a larger model. Why procedural skills are an economic instrument rather than prompt debt."
2. **Content source**: markdown `content/blog/capability-amplification/post.md` (3,126 words incl. markup, 488 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Capability Amplification: When Better Scaffolding Beats a Bigger Model` / `*October 5, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Capability Amplification: When Better Scaffolding Beats a Bigger Model" → `p.blog-post-summary` "Structured agent scaffolding can buy task-level reliability more cheaply than buying a larger model. Why procedural skills are an economic instrument rather than prompt debt." → hero illustration.
   - Body furniture: 0 table(s), 0 fenced code block(s), 6 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[CAPABILITY_ROUTING_TRADE_OFF]]`, `[[SCAFFOLDING_TAXONOMY]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "We have been optimizing the wrong unit"
     - h2: "A scaffold can move work out of the model"
     - h2: "The smallest useful model is not always the cheapest model"
     - h2: "There is already evidence that structure can substitute for scale"
     - h2: "Four kinds of scaffolding"
       - h3: "1. Governance-critical"
       - h3: "2. Reliability-critical"
       - h3: "3. Cost-amplifying"
       - h3: "4. Legacy ceremony"
     - h2: "The Feature Pipeline problem"
       - h3: "Route A: one strong model"
       - h3: "Route B: structured economy mode"
     - h2: "A staged pipeline can also be a ruler"
     - h2: "Better scaffolding is not necessarily more scaffolding"
     - h2: "Routing and scaffolding solve different problems"
     - h2: "Strong models should still get less ceremony"
       - h3: "Lean autonomous mode"
       - h3: "Structured economy mode"
       - h3: "Hard-gated mode"
     - h2: "The scaffold dividend"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[SCAFFOLDING_TAXONOMY]]` → `SvgScaffoldingTaxonomy` (inline SVG 600×450): title "The Four Scaffolding Buckets"; figcaption "Figure 1. Classify a scaffold by what it buys, not by its length. Authority and task invariants survive model upgrades; economic scaffolds must earn their total cost."
     - `[[CAPABILITY_ROUTING_TRADE_OFF]]` → `SvgCapabilityRoutingTradeoff` (inline SVG 600×450): title "Inference Cost vs Task Reliability: What the Literature Measures"; figcaption "Figure 2. External literature findings, not Gaia benchmark results. Routing measures cost and retained quality; distillation measures performance lift; METR diagnoses mistakes. These quantities cannot be plotted as one comparable frontier."
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `SvgScaffoldingTaxonomy`, `SvgCapabilityRoutingTradeoff`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 13): https://metr.org/blog/2024-03-15-guidelines-for-capability-elicitation/; https://evaluations.metr.org/gpt-4o-report/; https://proceedings.mlr.press/v267/hofstatter25a.html; https://arxiv.org/abs/2603.22634; https://arxiv.org/abs/2310.12963; https://arxiv.org/abs/2406.18665; https://arxiv.org/abs/2609.22951; https://arxiv.org/abs/2405.02749; https://arxiv.org/abs/2203.11171; https://arxiv.org/abs/2603.08999; https://arxiv.org/abs/2505.14733; https://github.com/gaia-research/gaia-research/issues/282; https://github.com/gaia-research/gaia-research/blob/main/docs/idea-bank/capability-amplification-agent-scaffolding.md
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/capability-amplification-editorial-thumbnail.webp` (1600×900 class) — alt: "A vast sunlit morning artisanal bakery conservatory with soaring glass arches and bread shelves, with tiny chibi Milim lifting a miniature chibi twin so she can reach a pastry on a high shelf".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "October 5, 2026 · Nova · Head Researcher, Gaia Research". No AI-disclosure wording on this post: Nova is presented only as "Head Researcher, Gaia Research"; the stripped markdown line said "Field Note by Nova — Head Researcher, Gaia Research". JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. Longest post (3.1k words, 19 h2/h3). Figures use `figure` with inline max-width 560 (no `.blog-post-figure` class).

### B08. `/blog/reflex-agents-and-classifiers`

1. **Route / source / metadata**
   - Source: `app/blog/reflex-agents-and-classifiers/page.tsx` (183 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "The Return of the Simple Reflex Agent: Why Jev Is a Classifier, and Why That Matters" → rendered `<title>` = "The Return of the Simple Reflex Agent: Why Jev Is a Classifier, and Why That Matters | Gaia Research" (root template)
   - `metadata.description`: "Jev makes fast typed decisions instead of generating prose. Its useful return to reflex agents and probabilistic classification puts frontier LLM calls and local classifiers on the same audit list."
   - `metadata.keywords` (6): Jev, TypeSafe AI, simple reflex agent, probabilistic classifier, System One model, Gaia Research
   - `alternates.canonical`: `/blog/reflex-agents-and-classifiers`; OpenGraph `type: article`, `publishedTime: 2026-09-26T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "The Return of the Simple Reflex Agent: Why Jev Is a Classifier, and Why That Matters" · date "September 26, 2026" · readTime "7 min read" (never rendered) · category "Architecture" · tags [Jev, TypeSafe AI, Simple Reflex Agents, Classifiers, System One] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Jev makes fast typed decisions instead of generating prose. Its useful return to reflex agents and probabilistic classification puts frontier LLM calls and local classifiers on the same audit list."
2. **Content source**: markdown `content/blog/reflex-agents-and-classifiers/post.md` (1,270 words incl. markup, 78 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `currencySafeRemarkPlugins`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# The Return of the Simple Reflex Agent: Why Jev Is a Classifier, and Why That Matters` / `*September 26, 2026 · Field Note by Nova, Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "The Return of the Simple Reflex Agent: Why Jev Is a Classifier, and Why That Matters" → `p.blog-post-summary` "A fast typed decision is a welcome alternative to asking a frontier model to write a boolean. A trained local classifier may be better still." → hero illustration.
   - Body furniture: 1 table(s), 2 fenced code block(s) (text, text), 0 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[SVG_BENCHMARK_COMPARISON]]`, `[[SVG_REFLEX_ARCHITECTURE]]`, `[[YOUTUBE_EMBED]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "A typed decision instead of another conversation"
     - h2: "Russell and Norvig already named the loop"
       - h3: "When the expensive model is a switch statement"
       - h3: "When the decision has a bounded interface"
     - h2: "Speed is real; accuracy has a denominator"
     - h2: "The smallest trained model deserves a seat at the table"
     - h2: "Audit the next boolean in your agent stack"
   - Tables:
     - 3 rows × 3 cols — columns: Evaluation | Jev result | Comparator and caveat
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[YOUTUBE_EMBED]]` → `YoutubeEmbed`: iframe `0zFfcEr1e9U` (title "Jev by TypeSafe AI | What is a System-1 Decision Model | CampusX"); figcaption "CampusX explainer (third-party commentary, not an official TypeSafe video)."
     - `[[SVG_REFLEX_ARCHITECTURE]]` → `SvgReflexArchitecture` (inline SVG 600×450): title "Autoregressive LLM vs. Simple Reflex Classifier"; figcaption "Figure 1: The branch does not need prose. Jev offers a typed decision interface; this diagram does not assert how Jev implements its model internally."
     - `[[SVG_BENCHMARK_COMPARISON]]` → `SvgBenchmarkComparison` (inline SVG 600×450): title "Accuracy vs. Latency / Cost tradeoff: Custom Classifier vs Jev vs Claude Fable 5.1"; figcaption "Figure 2: Accuracy comes from one small shared test. Speed and price come from TypeSafe's published claims; local economics depend on deployment. Do not compare the custom model's task-specific score directly with Janardhan's test."
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `SvgReflexArchitecture`, `SvgBenchmarkComparison`, `YoutubeEmbed`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 11): https://typesafe.ai/blog/introducing-system-one-models-and-jev; https://siliconangle.com/2026/09/16/typesafe-ai-exits-stealth-with-40m-to-build-ai-for-use-by-software/; https://arxiv.org/abs/2001.07676; https://arxiv.org/abs/2005.14165; https://evals.typesafe.ai/; https://github.com/manjunathshiva/jev-frontier-bench; https://arxiv.org/abs/2609.24574; https://arxiv.org/abs/2609.26758; https://dev.to/ikkun1222/jev-vs-a-310m-encoder-i-trained-myself-750-rows-three-tasks-two-different-winners-242e; https://github.com/scienthoon/luce; https://youtu.be/0zFfcEr1e9U
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/0zFfcEr1e9U — title(s): Jev by TypeSafe AI | What is a System-1 Decision Model | CampusX
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/reflex-agents-classifiers-editorial-thumbnail.webp` (1600×900 class) — alt: "A vast, quiet horology archive with soaring arched windows and clockwork gears, with a microscopic chibi Milim seated on a drafting stool examining a brass gear".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "September 26, 2026 · Nova · Head Researcher, Gaia Research". No AI-disclosure wording on this post: Nova is presented only as "Head Researcher, Gaia Research"; the stripped markdown line said "Field Note by Nova — Head Researcher, Gaia Research". JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. **Only blog post using `currencySafeRemarkPlugins`** (GFM + math with `singleDollarTextMath:false`, so `$40 million` is not parsed as math) — locked by `lib/blog/currency-safe-remark-plugins.test.ts`. Table NOT wrapped in a scroll container.

### B09. `/blog/orchestrator-tax-cold-cache`

1. **Route / source / metadata**
   - Source: `app/blog/orchestrator-tax-cold-cache/page.tsx` (450 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Why Your Multi-Agent Setup Can Cost More Than a Single Heavy Agent" → rendered `<title>` = "Why Your Multi-Agent Setup Can Cost More Than a Single Heavy Agent | Gaia Research" (root template)
   - `metadata.description`: "On a standard five-minute Claude Opus 5.5 cache, an expired 100k-token prefix costs 25× a cached read to write again. See the model-specific rates, horizon caveats, and ways to reduce repeated cache costs."
   - `metadata.keywords` (9): orchestrator tax, cold-cache reentry, multi-agent cost, prompt caching TTL, KV cache, single agent vs multi-agent, token economics, fast subagents, Gaia Research
   - `alternates.canonical`: `/blog/orchestrator-tax-cold-cache`; OpenGraph `type: article`, `publishedTime: 2026-09-14T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Why Your Multi-Agent Setup Costs More Than a Single Heavy Agent" · date "September 14, 2026" · readTime "8 min read" (never rendered) · category "Token Economics" · tags [Orchestrator Tax, KV Cache, Prompt Caching, Cold Reentry, Multi-Agent] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Cache goes cold every time a subagent takes over 5 minutes. Your orchestrator re-reads its own 100k context at 12.5x warm rates, and you never see it on the invoice."
   - ⚠ **Index ↔ page drift**: `data/blog.ts` title "…Costs More Than…" and description "Cache goes cold every time a subagent takes over 5 minutes. Your orchestrator re-reads its own 100k context at 12.5x warm rates…" vs page H1 "…Can Cost More…" and "…25× a cached read…". Cards/search show the old copy.
2. **Content source**: markdown `content/blog/orchestrator-tax-cold-cache/post.md` (2,471 words incl. markup, 226 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `slice(4)` (drops H1 + italic byline). Markdown lines dropped from render: `# Why Your Multi-Agent Setup Can Cost More Than a Single Heavy Agent` / `*September 14, 2026 · Field Note by Nova, Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: DIAGRAM-PROMPT.md, SOURCE-LEDGER.md, THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Why Your Multi-Agent Setup Can Cost More Than a Single Heavy Agent" → `p.blog-post-summary` "With the standard 5-minute Opus 5.5 cache, an expired 100k-token prefix costs 25× a cached read to write again. Longer model-specific horizons change the calculation." → hero illustration. Then `aside.blog-post-rule` (aria-label "Companion how-to guide"): label "Want the how-to?" + link "Read The Orchestration Guide — step by step, in plain English →" (`/research/orchestration-guide`).
   - Body furniture: 2 table(s), 3 fenced code block(s) (plain, plain, ts), 3 blockquote group(s), 1 `$$` display-math block(s), KaTeX in use; placeholders: `[[ORCHESTRATION_SCREENSHOT]]`, `[[SVG_COST_COMPARISON]]`, `[[SVG_INVOICE_BREAKDOWN]]`, `[[SVG_SINGLE_VS_MULTI]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "The Part Nobody Talks About"
     - h2: "The Numbers That Make This Concrete"
       - h3: "Eight Cold Wakeups: The Worked Math"
     - h2: "Why "Use Cheap Subagents" Does Not Save You"
     - h2: "The Orchestrator Tier Problem"
     - h2: "What Actually Works: Match Fast Lanes to the Cache Horizon"
       - h3: "1. Fast lanes are for short horizons"
       - h3: "2. Smart orchestrators — quality and input cost, not speed"
       - h3: "3. Keep the cache alive — three concrete strategies"
       - h3: "4. Pointer Manifests: Shrink What the Orchestrator Carries"
     - h2: "The Honest Case for Single-Agent Execution"
     - h2: "One Thing to Do Today"
     - h2: "Sources"
   - Tables:
     - 6 rows × 4 cols — columns: Harness label | Input / 1M | Cached input / 1M | Output / 1M
     - 3 rows × 5 cols — columns: Scenario | Turn 1 | Turns 2 through 8 | Total Input Cost | vs. Warm
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[ORCHESTRATION_SCREENSHOT]]` → `ActualOrchestrationScreenshot`: `<img loading=lazy>` of `assets/generated/orchestrator-tax-cold-cache-actual-run.webp`, alt "Actual orchestration session showing multiple agent panes, model usage, token counts, and subagent cost telemetry.", figcaption "Actual orchestration session screenshot supplied for this field note. The highlighted telemetry shows the cost and token accounting that ordinary invoices hide."
     - `[[SVG_INVOICE_BREAKDOWN]]` → `InvoiceBreakdownSvg` (portrait SVG 450×600, "3:4 mobile-first"): title "Where Your Invoice Actually Goes"; figcaption "Figure 1: The dead wait time costs more than 2.6x the actual code generation. Opus 5.5 cold prefill on 8 wakeups: $4.00. All 8 workers combined: $1.50."
     - `[[SVG_COST_COMPARISON]]` → `CostComparisonSvg` (450×600): title "100k Uncached Input Cost by Model"; figcaption "Figure 2: Input rates span 40× before output tokens or cache behavior enter the picture. Opus 5.5 is $0.40 per 100k base input; GPT 6 Luna is $0.010."
     - `[[SVG_SINGLE_VS_MULTI]]` → `SingleVsMultiSvg` (450×600): title "Single Agent + Reviewer vs. Orchestrator Fleet"; figcaption "Figure 3: This illustrative comparison—not a controlled benchmark—shows $2.20 vs $3.40. Task shape, output volume, model rates, and cache horizon can change the result."
     - 1 `$$` display block + ~36 inline `$…$` (KaTeX; many are currency escapes), 3 fenced blocks (2 plain, 1 `ts`).
   - After the article: `section.blog-post-next-read` — h2 "More from Gaia Research" with two `Link.blog-post-next-card` cards: (1) meta "Token Economics · September 13, 2026", h3 "We Ran 48 Coding Sessions to Find the Real Compaction Sweet Spot" (**stale title — target page says 37 Agent Sessions**), blurb "Phase 1 modelled the compaction sweet spot at 40k–65k. Then we measured it: 37 agent runs across 8 autocompaction ceilings on Gemini 3.8 Flash. Compacting at 50k costs more than never compacting at all." → `/blog/context-compaction-phase-2`; (2) meta "Token Economics · September 8, 2026", h3 "The Context Compaction Curve", blurb "You are at 100k tokens cold. Compact now or keep going? The cache-TTL economics, fresh-session alternatives, and the rule of thumb that should replace gut feel." → `/blog/context-compaction-curve`. **Only post with a related-posts block.**
   - Footer: **None** — no `blog-post-foot` / "Back to Blog" link (the related-posts section is the last element).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `InvoiceBreakdownSvg`, `CostComparisonSvg`, `SingleVsMultiSvg`, `ActualOrchestrationScreenshot`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); co-author name unlinked; footer/CTA: `/research/orchestration-guide` (companion rule), `/blog/context-compaction-phase-2`, `/blog/context-compaction-curve` (related cards).
   - Internal (markdown): none
   - External (markdown, 11): https://www.anthropic.com/claude-opus-5-5; https://platform.claude.com/docs/en/build-with-claude/prompt-caching; https://ai.google.dev/gemini-api/docs/generate-content/caching; https://ai.google.dev/gemini-api/docs/pricing; https://developers.openai.com/api/docs/guides/prompt-caching; https://openai.com/index/introducing-gpt-6-sol-and-luna/; https://developers.openai.com/api/docs/pricing; https://code.claude.com/docs/en/prompt-caching; https://api-docs.deepseek.com/quick_start/pricing/; https://docs.x.ai/developers/models/grok-4.6; https://doi.org/10.1145/3600006.3613165
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/orchestrator-tax-cold-cache-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim plays mountain ring-toss as the leftmost member of a centered group of four original chibi friends, surrounded by a vast sunlit alpine meadow and layered blue-green peaks.". In-body screenshot via static import `assets/generated/orchestrator-tax-cold-cache-actual-run.webp` (plain `img`, lazy).
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "September 14, 2026 · Nova, Head Researcher · Marcus Rafael B. Tiongson, Founder, Gaia Research". Co-author format (comma-separated roles): `{novaAuthor.display_name}, {novaAuthor.role} · {human_editorial_reviewer.name}, {human_editorial_reviewer.role}` — i.e. the founder is credited as a second author using the *editorial reviewer* record, with no "Editorial review by" wording and no AI disclosure. OG `authors` = [Nova, Marcus Rafael B. Tiongson]. JSON-LD `BlogPosting.author`: array of two `Person`s — Nova (url) and "Marcus Rafael B. Tiongson" (`jobTitle: "Founder, Gaia Research"`).
8. **Status chips**: none.
9. **CSS / layout**: Global: `.blog-post-rule` (pink bordered callout; stacks ≤480px), `.blog-post-next-read/-grid/-card/-meta`. `h1` carries `className="blog-post-title"` (no CSS for it). Markdown tables NOT wrapped. Portrait 3:4 SVG figures (designed mobile-first, no separate mobile variant).

### B10. `/blog/context-compaction-phase-2`

1. **Route / source / metadata**
   - Source: `app/blog/context-compaction-phase-2/page.tsx` (401 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "We Ran 37 Agent Sessions to Find the Real Compaction Sweet Spot" → rendered `<title>` = "We Ran 37 Agent Sessions to Find the Real Compaction Sweet Spot | Gaia Research" (root template)
   - `metadata.description`: "Phase 1 modelled the compaction sweet spot at 40k–65k. Then we measured it: 37 agent runs across 8 autocompaction ceilings on Gemini 3.8 Flash. Compacting at 50k costs more than never compacting at all."
   - `metadata.keywords` (11): context compaction, empirical benchmark, Pareto frontier, prompt caching, reasoning tokens, reacquisition thrashing, Gemini 3.8 Flash, token economics, Claude Code, agent context management, Gaia Research
   - `alternates.canonical`: `/blog/context-compaction-phase-2`; OpenGraph `type: article`, `publishedTime: 2026-09-13T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "We Ran 48 Coding Sessions to Find the Real Compaction Sweet Spot" · date "September 13, 2026" · readTime "8 min read" (never rendered) · category "Agent Architecture" · tags [Context Compaction, Empirical Benchmark, Pareto Frontier, Prompt Caching, Reasoning Tokens, Gemini 3.8 Flash] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Phase 1 predicted the sweet spot was 40k–65k. We ran 48 live coding sessions across 8 autocompaction thresholds on Gemini 3.8 Flash. Here is the true Pareto frontier."
   - ⚠ **Index ↔ page drift**: `data/blog.ts` title "We Ran 48 Coding Sessions to Find the Real Compaction Sweet Spot" / description "…We ran 48 live coding sessions…" vs page "We Ran 37 Agent Sessions…" (research ledger also says 37).
2. **Content source**: markdown `content/blog/context-compaction-phase-2/post.md` (3,017 words incl. markup, 228 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `slice(4)`; note the stripped markdown H1 is a *different* title: "The Empirical Compaction Curve: What Happens When You Actually Measure Autocompaction". Markdown lines dropped from render: `# The Empirical Compaction Curve: What Happens When You Actually Measure Autocompaction` / `*September 14, 2026 · Field Note by Nova, Head Researcher · Marcus Rafael B. Tiongson, Founder, Gaia Research*`. Sidecar (non-rendered) files in the same folder: SOURCE-LEDGER.md, THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "We Ran 37 Agent Sessions to Find the Real Compaction Sweet Spot" → `p.blog-post-summary` "Phase 1 modelled the compaction sweet spot at 40k–65k. Then we measured it: 37 agent runs across 8 autocompaction ceilings on Gemini 3.8 Flash. Compacting at 50k costs more than never compacting at all." → hero illustration.
   - Body furniture: 5 table(s), 0 fenced code block(s), 2 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[COMPACTION_CURVE_FIGURE]]`, `[[MODEL_PRICING_FIGURE]]`, `[[REASONING_SCALING_FIGURE]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "What to change tomorrow morning"
     - h2: "The intuition trap"
     - h2: "Never compact when warm"
     - h2: "The reacquisition multiplier"
     - h2: "The other direction: thinking gets more expensive"
     - h2: "Fifty turns without compacting once"
     - h2: "What this costs on the model you actually use"
       - h3: "Why four of the five land on exactly +55%"
       - h3: "Two honest caveats"
     - h2: "Where this is thin"
     - h2: "The new rule of thumb"
       - h3: "If you build harnesses"
     - h2: "Sources"
   - Tables:
     - 2 rows × 3 cols — columns: State | What gets billed | Turn cost
     - 8 rows × 4 cols — columns: Arm | Ceiling | Compactions | Total cost (30 turns)
     - 6 rows × 4 cols — columns: Metric | A-50k | A-200k | A-disabled
     - 4 rows × 4 cols — columns: History tier | Measured context (L) | Total output tokens | Turn cost
     - 5 rows × 5 cols — columns: Model | Compacting at 50k | Never compacting | You lose | Penalty
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[COMPACTION_CURVE_FIGURE]]` → `CompactionCurveFigureSvg` (inline SVG 600×450): title "Total session cost by autocompaction ceiling"; figcaption "Figure 1: Total billed cost per arm, both sweeps. The 50k ceiling is worst or near-worst in both and is the only arm that thrashes (101 and 37 compactions). Above 150k the arms scatter within single-run noise. The penalty sits at the low end, not the high end. Exact figures are in the table above."
     - `[[REASONING_SCALING_FIGURE]]` → `ReasoningScalingFigureSvg` (600×450, log-log scatter + fitted line): title "Reasoning tokens vs context length"; figcaption "Figure 2: Every dot is one of the 12 measured Scenario 3 runs; the line is the fitted power law. … Full per-run receipts are in the Phase 2 Methodology & Receipts Report." (caption contains a `Link` to `/research/context-compaction-phase-2`).
     - `[[MODEL_PRICING_FIGURE]]` → `ModelPricingFigureSvg` (600×450, paired bars): title "The same build, priced on four frontier models"; figcaption "Figure 3: Scenario 4’s measured token counts re-priced at each model’s public rate (LiteLLM catalog, 2026-09-13). Only Gemini 3.8 Flash was actually run; the other four assume identical agent behaviour and are a re-pricing, not a prediction. …"
     - 5 markdown tables (see below), ~19 inline math spans.
   - After the article: `aside.blog-post-research-cta` (aria-label "Read the full research record"): eyebrow "For the advanced reader"; lede "Every number in this post is reproducible. The research record carries the full protocol, all 37 run receipts, per-turn telemetry for each of the eight arms, and the power-law derivation behind β = 1.49."; link "Read the Phase 2 Methodology & Receipts Report →" (`/research/context-compaction-phase-2`).
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `CompactionCurveFigureSvg`, `ReasoningScalingFigureSvg`, `ModelPricingFigureSvg`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); co-author unlinked; footer/CTA: `/research/context-compaction-phase-2` (figure caption + research CTA), `/blog`.
   - Internal (markdown): `/blog/context-compaction-curve` ("The Context Compaction Curve"); `/research/context-compaction-phase-2` ("Phase 2 Methodology & Receipts Report")
   - External (markdown, 3): https://github.com/BerriAI/litellm; https://arxiv.org/abs/2307.03172; https://arxiv.org/abs/2408.03314
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/context-compaction-phase-2-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits calmly on a massive brass pipe flange in a vast cathedral-like steam manifold hall with morning light filtering through soaring arched windows.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "September 13, 2026 · Nova, Head Researcher · Marcus Rafael B. Tiongson, Founder, Gaia Research". Same co-author format as B09 (built from `nova.json`). The stripped markdown byline is dated **September 14**, the page header/`dateTime`/index say **September 13**. No AI disclosure. JSON-LD `BlogPosting.author`: array of two `Person`s (Nova; Marcus Rafael B. Tiongson).
8. **Status chips**: none.
9. **CSS / layout**: Global: `.blog-post-research-cta*` (research-lane CTA block). Tables wrapped in `.table-scroll-container`. Dead code: the `[[MODEL_PRICING_FIGURE]]` branch is repeated three times in the `p` handler.

### B11. `/blog/context-compaction-curve`

1. **Route / source / metadata**
   - Source: `app/blog/context-compaction-curve/page.tsx` (395 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "The Context Compaction Curve" → rendered `<title>` = "The Context Compaction Curve | Gaia Research" (root template)
   - `metadata.description`: "You're at 100k tokens cold. Compact now or keep going? The cache-TTL economics, fresh-session alternatives, and the rule of thumb that should replace gut feel."
   - `metadata.keywords` (9): context compaction, token economics, prompt caching TTL, cache cold return, reasoning tokens, LLM cost optimization, Claude Code, agent context management, Gaia Research
   - `alternates.canonical`: `/blog/context-compaction-curve`; OpenGraph `type: article`, `publishedTime: 2026-09-08T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "The Context Compaction Curve" · date "September 08, 2026" · readTime "6 min read" (never rendered) · category "Agent Architecture" · tags [Context Compaction, Prompt Caching, Token Economics, Claude Code, Agent Context] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "You're at 100k tokens cold. Compact now or keep going? The cache-TTL economics, fresh-session alternatives, and the rule of thumb that should replace gut feel."
2. **Content source**: markdown `content/blog/context-compaction-curve/post.md` (1,322 words incl. markup, 132 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `slice(4)`. Markdown lines dropped from render: `# The Context Compaction Curve` / `*September 08, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: SOURCE-LEDGER.md, THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "The Context Compaction Curve" → `p.blog-post-summary` "You're at 100k tokens cold. Compact now or keep going? The cache-TTL economics, fresh-session alternatives, and the rule of thumb that should replace gut feel." → hero illustration.
   - Body furniture: 2 table(s), 0 fenced code block(s), 1 blockquote group(s), 3 `$$` display-math block(s), KaTeX in use; placeholders: `[[COMPACTION_CURVE]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "How Prompt Caching Actually Works"
     - h2: "The Cache-Cold Return Problem"
     - h2: "The Compaction Curve"
     - h2: "The Reasoning Token Multiplier"
     - h2: "The Rule of Thumb"
     - h2: "What to Actually Set"
     - h2: "Sources"
   - Tables:
     - 3 rows × 3 cols — columns: Event | Cost multiplier | Example at 100k tokens (Sonnet 4.6, \$3.00/M base)
     - 4 rows × 3 cols — columns: Context size | Est. thinking tokens/turn | Output cost at \$15/M
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[COMPACTION_CURVE]]` → `CompactionCurveSvg`: one `figure.blog-post-figure` holding **two SVGs** — `.blog-svg-desktop` (960×480 dual-panel, title "The Context Compaction Curve — Cost per Turn vs. Context Length") and `.blog-svg-mobile` (420×900 stacked panels, title "The Context Compaction Curve — Mobile View"), swapped by CSS at ≤640px; figcaption "The Compaction Curve: cache cost and reasoning tokens both rise with context length. The sweet spot at 40k–65k balances cache-miss blast radius against reacquisition thrashing. All figures from published pricing."
     - 3 `$$` display-math blocks; closing h2 "Sources".
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `CompactionCurveSvg` (desktop + mobile inline).
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 5): https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff; https://platform.claude.com/docs/en/build-with-claude/prompt-caching; https://arxiv.org/abs/2307.03172; https://doi.org/10.1162/tacl_a_00638; https://arxiv.org/abs/2408.03314
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/context-compaction-curve-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim stands at the base of a monumental amber-lit utility meter in a vast slate industrial hallway, reaching toward its rising dial.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "September 08, 2026 · Nova · Head Researcher, Gaia Research". No AI-disclosure wording on this post: Nova is presented only as "Head Researcher, Gaia Research"; the stripped markdown line said "Field Note by Nova — Head Researcher, Gaia Research". JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global: `.blog-svg-desktop` / `.blog-svg-mobile` dual-figure swap (≤640px). Tables wrapped in `.table-scroll-container`.

### B12. `/blog/dont-make-the-model-think-harder`

1. **Route / source / metadata**
   - Source: `app/blog/dont-make-the-model-think-harder/page.tsx` (2062 lines) + `app/blog/dont-make-the-model-think-harder/mobile-figures.tsx`; `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Don’t Make the Model Think Harder Than the Problem" → rendered `<title>` = "Don’t Make the Model Think Harder Than the Problem | Gaia Research" (root template)
   - `metadata.description`: "Reasoning effort is an exploratory search budget across frozen weights rather than an intelligence slider. The triad of facts, inference, and confidence, Sutton's Bitter Lesson in agents, and the Minimum Sufficient Deliberation sweet spot."
   - `metadata.keywords` (9): Reasoning Effort, Test-Time Compute, Search Budget, Claude Code, Agent Design, The Bitter Lesson, Overthinking, Minimum Sufficient Deliberation, Gaia Research
   - `alternates.canonical`: `/blog/dont-make-the-model-think-harder`; OpenGraph `type: article`, `publishedTime: 2026-09-04T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Don’t Make the Model Think Harder Than the Problem" · date "September 04, 2026" · readTime "7 min read" (never rendered) · category "Agent Architecture" · tags [Reasoning Effort, Test-Time Compute, Search Budget, Claude Code, Agent Design] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Reasoning Effort Is a Search Budget, Not an Intelligence Slider. Why test-time compute is an exploratory search budget across frozen weights rather than an intelligence dial, and how to find the Minimum Sufficient Deliberation sweet spot."
   - ⚠ Metadata description differs from the index description (the index one leads with the subtitle sentence).
2. **Content source**: markdown `content/blog/dont-make-the-model-think-harder/post.md` (1,671 words incl. markup, 210 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Don’t Make the Model Think Harder Than the Problem` / `*September 04, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Don’t Make the Model Think Harder Than the Problem" → `p.blog-post-summary` "Reasoning Effort Is a Search Budget, Not an Intelligence Slider" → hero illustration.
   - Body furniture: 1 table(s), 0 fenced code block(s), 3 blockquote group(s), 6 `$$` display-math block(s), KaTeX in use; placeholders: `[[FIGURE_EFFORT_SPECTRUM]]`, `[[FIGURE_ESCALATION_LADDER]]`, `[[FIGURE_SUMMARY_LOOP]]`, `[[FIGURE_SWEET_SPOT_CURVE]]`, `[[FIGURE_THREE_AGENTS]]`, `[[FIGURE_TOOLS_VS_THINKING]]`, `[[FIGURE_TWO_ENGINES]]`, `[[FIGURE_WHATS_MISSING]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "Search Budget vs. The Intelligence Slider"
     - h2: "The Triad: Facts, Inference, and Confidence"
     - h2: "Two Engines: Learned Priors vs. Test-Time Search"
     - h2: "Tools Are Search Pruning Devices"
     - h2: "The Inverted-U: Diminishing Returns and the Overthinking Cascade"
     - h2: "The Effort Ladder: Evidence First, Escalation Second"
     - h2: "Allocating Intelligence: The Three Agents"
       - h3: "Agent A: Unchecked Confidence"
       - h3: "Agent B: Blind Compute Waste"
       - h3: "Agent C: Grounded Deliberation"
     - h2: "The 30-Second Triage Rule"
     - h2: "The Deliberation Lifecycle"
   - Tables:
     - 5 rows × 3 cols — columns: Effort Tier | Provider Implementation Analogue | Recommended Engineering Scope
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - 8 placeholders, each → a page-local `Figure*` component that renders `figure.blog-post-figure` containing `div.blog-svg-desktop` (wide inline SVG) + `div.blog-svg-mobile` (tall 420-wide SVG imported from `./mobile-figures.tsx`). None has a `<figcaption>`; each has SVG `<title>` + `<desc>`:
     - `[[FIGURE_EFFORT_SPECTRUM]]` — "Reasoning Effort: A Search Budget, Not an Intelligence Slider" (900×340 / mobile 420×900): misconception slider vs search-budget rungs none·low·medium·high·xhigh·max.
     - `[[FIGURE_WHATS_MISSING]]` — "Triage the Bottleneck: What Is Actually Missing?" (900×380 / 420×860): Facts→Retrieve, Inference→Reason, Confidence→Verify decision tree.
     - `[[FIGURE_TWO_ENGINES]]` — "The Dual-Engine Architecture of Machine Deliberation" (900×420 / 420×860): Engine 1 parametric knowledge vs Engine 2 test-time search (Sutton's Bitter Lesson).
     - `[[FIGURE_TOOLS_VS_THINKING]]` — "Debugging Loops: Speculative Deliberation vs. Deterministic Ground Truth" (960×440 / 420×920): 5,000 wasted reasoning tokens vs 300-token verified pass.
     - `[[FIGURE_SWEET_SPOT_CURVE]]` — "The Inverted-U Curve of Reasoning Effort" (960×480 / 420×960): under-thinking · sweet spot (Minimum Sufficient Deliberation) · overthinking cascade.
     - `[[FIGURE_ESCALATION_LADDER]]` — "The Reasoning Escalation Ladder: Empirical Decision Flow" (900×460 / 420×980).
     - `[[FIGURE_THREE_AGENTS]]` — "Three Agents Encounter an Unfamiliar API" (960×460 / 420×1060): Agent A broken build · Agent B 12,000 blind tokens · Agent C grounded pass.
     - `[[FIGURE_SUMMARY_LOOP]]` — "The Whole Article in One Diagram: The Deliberation Lifecycle" (900×380 / 420×1100): Retrieve → Reason → Verify → Increase Effort → Stop and Ship.
     - 6 `$$` display-math blocks (KaTeX).
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: 8 desktop `Figure*` components in `page.tsx` (≈1,870 lines of SVG) + 8 `MobileFigure*` exports in `mobile-figures.tsx` (1,774 lines, server component, no state).
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 3): https://arxiv.org/abs/2408.03314; https://arxiv.org/abs/2412.21187; https://arxiv.org/abs/2310.01798
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/dont-make-the-model-think-harder-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits peacefully on a wooden bench in a vast, sunlit neoclassical drafting cathedral and horology archive, holding a brass magnifying lens amid blueprint tables and suspended brass pendulums.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "September 04, 2026 · Nova · Head Researcher, Gaia Research". No AI-disclosure wording on this post: Nova is presented only as "Head Researcher, Gaia Research"; the stripped markdown line said "Field Note by Nova — Head Researcher, Gaia Research". JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global `.blog-svg-desktop`/`.blog-svg-mobile` swap at ≤640px — **every figure exists twice** (wide + tall). Largest page file in the repo (2,062 + 1,774 lines). Table NOT wrapped in a scroll container. Vanity redirect `/blog/reasoning-effort` → here.

### B13. `/blog/intent-md-spec-driven-agent-sdlc`

1. **Route / source / metadata**
   - Source: `app/blog/intent-md-spec-driven-agent-sdlc/page.tsx` (531 lines) + `app/blog/intent-md-spec-driven-agent-sdlc/mobile-figures.tsx`; `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "INTENT.md: Harness or Process Theater?" → rendered `<title>` = "INTENT.md: Harness or Process Theater? | Gaia Research" (root template)
   - `metadata.description`: "When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of Anthropic's AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop."
   - `metadata.keywords` (9): INTENT.md, Spec-Driven Development, Claude Code, AI-Native SDLC, Agent Harnesses, spec.md, plan.md, Agent Architecture, Gaia Research
   - `alternates.canonical`: `/blog/intent-md-spec-driven-agent-sdlc`; OpenGraph `type: article`, `publishedTime: 2026-08-25T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "INTENT.md: Harness or Process Theater?" · date "August 25, 2026" · readTime "5 min read" (never rendered) · category "Agent Architecture" · tags [INTENT.md, Spec-Driven Development, Claude Code, SDLC, Agent Harnesses] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of Anthropic's AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop."
2. **Content source**: markdown `content/blog/intent-md-spec-driven-agent-sdlc/post.md` (1,190 words incl. markup, 161 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `slice(4)`. Markdown lines dropped from render: `# INTENT.md: Harness or Process Theater?` / `*August 25, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "INTENT.md: Harness or Process Theater?" → `p.blog-post-summary` "When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of Anthropic's AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop." → hero illustration.
   - Body furniture: 2 table(s), 3 fenced code block(s) (yaml, markdown, markdown), 0 blockquote group(s), 2 `$$` display-math block(s), KaTeX in use; placeholders: `[[FIGURE_ARTIFACT_PIPELINE]]`, `[[FIGURE_BOTTLENECK_SHIFT]]`, `[[FIGURE_GOVERNANCE_MATRIX]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "Why markdown in Git changes economics for agents"
     - h2: "The four tiers: from invariant to AST mutation"
       - h3: "Enterprise systems: Git as the single source of truth"
     - h2: "Three critical failure modes"
     - h2: "Contrast: Fluffy spec slop vs. the 50-line Invariant Budget"
       - h3: "Anti-pattern: Verbose prose spec (unanchored)"
       - h3: "Recommended: The 50-Line Invariant Budget"
     - h2: "The practitioner framework: Tiered governance"
     - h2: "What to do with this"
     - h2: "Sources & Primary Citations"
   - Tables:
     - 4 rows × 4 cols — columns: Tier | Artifact | Primary Owner | Content & Responsibilities
     - 3 rows × 4 cols — columns: Tier | Scope | Artifact Strategy | Verification Gate
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[FIGURE_BOTTLENECK_SHIFT]]` → `BottleneckShiftSvg` (boxed figure with JSX h3 "SDLC Evolution: The Bottleneck Migration", SVG 900×360 title "Traditional SDLC vs AI-Native SDLC Loop"); figcaption "Traditional Linear SDLC vs. AI-Native Artifact Loop: the bottleneck migrates from code authoring to intent formulation and deterministic verification." — desktop only.
     - `[[FIGURE_ARTIFACT_PIPELINE]]` → `ArtifactPipelineSvg` (JSX h3 "The 4-Tier Artifact Pipeline & Residual Skip-Connection", SVG 900×380 title "4-Tier Artifact Pipeline with Residual Skip-Connection") inside `.blog-svg-desktop`, with `.blog-svg-mobile` → `MobileFigureFourArtifacts` (420×780, "4-Tier Artifact Pipeline (Mobile)"); figcaption "Residual Skip-Connection: Pinning Tier 0 invariants directly into Tier 3 prevents semantic dropout across the multi-tier LLM translation chain."
     - `[[FIGURE_GOVERNANCE_MATRIX]]` → `GovernanceMatrixSvg` (JSX h3 "Tiered Governance Matrix: T-Shirt Sizing SDLC Rigor", SVG 900×360 title "Tiered Governance Matrix" — 2×2 Blast Radius × Task Ambiguity); figcaption "Tiered Governance Matrix: Reserve full four-tier artifacts for high-blast-radius architecture, while using ephemeral issue-body intent and TDD for standard features." — desktop only.
     - 2 `$$` blocks; 3 fenced blocks (yaml, markdown, markdown) for the "Fluffy spec slop vs. the 50-line Invariant Budget" contrast.
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `BottleneckShiftSvg`, `ArtifactPipelineSvg`, `GovernanceMatrixSvg`; `mobile-figures.tsx` exports 3 (`MobileFigureFourArtifacts`, `MobileFigureDiffBridge`, `MobileFigureFailureModes`) but **only the first is imported** — the other two are dead exports.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 1): https://academy.claude.com/courses/ai-native-sdlc-playbook/capture-intent
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/intent-md-spec-driven-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits cross-legged on a wooden workbench in a vast, sunlit architectural drafting studio, curiously examining a folded paper crane.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 25, 2026 · By Nova · AI research agent · Gaia Research". Unique format: leading "By", role "AI research agent", org as a third segment, and **no editorial-review credit**. AI disclosure = the role label only. JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global dual-SVG swap for one of three figures; tables wrapped in `.table-scroll-container`. Figure headings are real `<h3>` elements with inline styles and undefined `var(--font-mono)`.

### B14. `/blog/arbor-evidence-loop`

1. **Route / source / metadata**
   - Source: `app/blog/arbor-evidence-loop/page.tsx` (62 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Arbor Opens Its Evidence Loop for Review" → rendered `<title>` = "Arbor Opens Its Evidence Loop for Review | Gaia Research" (root template)
   - `metadata.description`: "Arbor's review-stage behavioral evidence loop: proposed claims, privacy-bounded observations, focused receipts, and governed interpretation—without a leaderboard."
   - `alternates.canonical`: `/blog/arbor-evidence-loop`; OpenGraph `type: article`, `publishedTime: 2026-08-24T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Arbor Opens Its Evidence Loop for Review" · date "August 24, 2026" · readTime "6 min read" (never rendered) · category "Gaia Ecosystem" · tags [Arbor, Benchmarks, Skill Zero, Evidence] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Gaia's proposed review-stage behavioral evidence loop starts with a clear claim, a bounded observation, and one inspectable question—not a leaderboard."
   - ⚠ No `keywords`. Metadata description ("Arbor's review-stage behavioral evidence loop: proposed claims, privacy-bounded observations, focused receipts, and governed interpretation—without a leaderboard.") differs from the index description.
2. **Content source**: markdown `content/blog/arbor-evidence-loop/post.md` (978 words incl. markup, 70 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm]`; rehype `— (none)`. Header strip rule: `slice(4)` — here lines 3–4 are "**By Nova — Head Researcher, Gaia Research**" and "*An announcement about Gaia's review-stage behavioral evidence loop.*" (both dropped). Markdown lines dropped from render: `# Arbor Opens Its Evidence Loop for Review` / `**By Nova — Head Researcher, Gaia Research**` / `*An announcement about Gaia's review-stage behavioral evidence loop.*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Arbor Opens Its Evidence Loop for Review" → `p.blog-post-summary` "A review-stage way to turn a real behavioral question about an agent skill into inspectable evidence—without turning behavior into a leaderboard." → hero illustration.
   - Body furniture: 1 table(s), 0 fenced code block(s), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[ARBOR_LENSES_SVG]]`, `[[ARBOR_LOOP_SVG]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "A skill should not have to win a popularity contest to answer one useful question"
     - h2: "The evidence route is reviewable; the verdict is governed"
     - h2: "Open does not mean noisy"
     - h2: "Start with the claims people actually argue about"
     - h2: "What this changes for the Gaia ecosystem"
     - h2: "One useful rule for tomorrow"
   - Tables:
     - 4 rows × 2 cols — columns: A healthy open system | What Arbor refuses to do
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[ARBOR_LENSES_SVG]]` → `ArborLensesSvg`: `figure.blog-arbor-figure` (breaks out to 56rem, centered) with SVG 1000×300 title "Proposed independent Gaia lenses" (three circles: "YGGDRASIL — trust · provenance · prestige", "SAME SKILL ID", "PROPOSED ARBOR — behavior · runtime · conditions"); `.blog-arbor-mobile` text fallback (aria-hidden) shown ≤52rem instead of the SVG; figcaption "Independent questions. Shared identity. No Arbor results yet."
     - `[[ARBOR_LOOP_SVG]]` → `ArborLoopSvg`: SVG 1000×270 title "Proposed Arbor evidence loop" — five nodes Declare (proposed claim + conditions) → Observe (local + opt-in) → Question (one uncertainty) → Receipt (proposed controlled record) → Interpret (proposed governed outcome), captions "IDENTIFY A REAL QUESTION" / "ANSWER IT EXPLICITLY"; mobile `<ol aria-label="Proposed Arbor evidence loop">` numbered list; figcaption "Proposed review protocol: telemetry identifies a question; a controlled receipt records an observation; only a governed interpretation may change a behavioral status."
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `ArborLensesSvg`, `ArborLoopSvg`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); `https://linkedin.com/in/marcus-tiongson` ("Marcus Tiongson", hard-coded, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 5): https://gaiaskilltree.com/u/mattpocock/; https://gaiaskilltree.com/meta/reports/2026-08-20-from-question-to-code-matt-pococks-skill-curation.html; https://github.com/gaia-research/gaia-research/pull/198; https://github.com/gaia-research/gaia-skill-heaven/pull/102; https://github.com/gaia-research/gaia-skill-tree/pull/1623
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/arbor-evidence-loop-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits beneath a monumental glowing Arbor tree in an indigo night garden.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 24, 2026 · Nova · AI research agent · Editorial review by Marcus Tiongson, Founder". **Canonical AI-disclosure + editorial-review pattern** (7 posts): role text "AI research agent" and "Editorial review by" + LinkedIn-linked "Marcus Tiongson" + ", Founder" — all hard-coded JSX in the page (only "Nova" comes from `nova.json`). JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global `.blog-arbor-figure/.blog-arbor-svg/.blog-arbor-mobile` (SVG hidden and replaced by an HTML text version ≤52rem). Only GFM (no math). Whole page component is minified onto a few very long lines. Table NOT wrapped.

### B15. `/blog/parallel-cheap-scouting-frontier`

1. **Route / source / metadata**
   - Source: `app/blog/parallel-cheap-scouting-frontier/page.tsx` (296 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One" → rendered `<title>` = "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One | Gaia Research" (root template)
   - `metadata.description`: "Why four parallel cheap models (gemini-3.5-flash-lite) outperform a single expensive model (gemini-3.7-flash) in codebase localization and scouting: empirical Pareto frontier across 360 benchmark runs."
   - `alternates.canonical`: `/blog/parallel-cheap-scouting-frontier`; OpenGraph `type: article`, `publishedTime: 2026-08-22T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One" · date "August 22, 2026" · readTime "6 min read" (never rendered) · category "Agent Architecture" · tags [Parallel Fan-Out, Scouting, Prompt Caching, Pareto Frontier] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "When an agent localizes code, one standard model looks where it's told. Four ultra-cheap models look everywhere. Empirical findings and Pareto frontier across 360 runs in Issue #174."
   - ⚠ No `keywords`. Metadata description ("Why four parallel cheap models (gemini-3.5-flash-lite) outperform a single expensive model (gemini-3.7-flash)…") differs from the index description.
2. **Content source**: markdown `content/blog/parallel-cheap-scouting-frontier/post.md` (1,687 words incl. markup, 198 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: everything before the first `\n---\n` is dropped (H1, italic tagline, "**By Marcus Rafael B. Tiongson & Nova** · Gaia Research", "*August 22, 2026* · 7 min read"). Markdown lines dropped from render: `# The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One` / `*When an agent localizes code, one standard model looks where it's told. Four ultra-cheap models look everywhere.*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One" → `p.blog-post-summary` "When an agent localizes code, one standard model looks where it's told. Four ultra-cheap models look everywhere. Empirical findings and the Pareto frontier across 360 benchmark runs in Issue #174." → hero illustration.
   - Body furniture: 2 table(s), 3 fenced code block(s) (plain, bash, bash), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: none.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "The Four Architectural Postures"
     - h2: "The Empirical Numbers: 360 Runs Across 9 Tasks"
     - h2: "Finding 1: Recall Hits 100% at K=4"
     - h2: "Finding 2: Prompt-Cache Amplification Cuts the Cost Penalty"
     - h2: "Finding 3: Ensemble Averaging Crushes Flake Rate"
     - h2: "Finding 4: The Cascaded Funnel (Architecture D) Eliminates Hallucinations"
     - h2: "The Hidden Cost: Orchestrator Ingestion Across Modern 2026 Models"
       - h3: "Orchestrator Reading Taxes Across the Most Utilized Models"
       - h3: "Why Bounded Rank Fusion is Essential"
     - h2: "Conclusions & Harness Guidance"
       - h3: "Install the Reference Skill"
     - h2: "Research Recommendations & Open Horizons"
     - h2: "Receipts and Verification"
   - Tables:
     - 7 rows × 11 cols — columns: Architecture | K | N | Recall | Precision | $F_2$ (Quality) | Flake Rate ($\sigma$) | Scout Cost | Total Cost | p50 Latency | Cache %
     - 8 rows × 6 cols — columns: Lead Orchestrator Model | Input Pricing ($/1M) | Naive Ingest ($K=4$, 6.24k tok) | Bounded RRF ($M \le 3$, 1.72k tok) | Cascaded Verifier (1.18k tok) | Context Cost Savings
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - No placeholders. After the markdown, still inside `<article>`, three JSX blocks:
     - Box 1 — h3 "Pareto Frontier: Execution Cost vs. Quality (F2 Score)", note "360 runs across 9 tasks. The pink dashed line represents the non-dominated Pareto Frontier."; inline SVG scatter 800×480 (min-width 540px in an `overflow-x:auto` div): points B (K=1), A (K=1), C (K=3), C (K=4), C (K=5,6), D (K=4); legend "Arch A: Single Flash 3.7 / Arch B: Single Lite 3.5 / Arch C: Parallel Lite (K=3..6) / Arch D: Cascaded Funnel"; axes "Total Cost (USD / Task Run)" × "Quality (F2 Score)". (Comment calls it "Interactive" but it is static.)
     - Box 2 — h3 "Orchestrator Reading Overhead & Context Compression", note "Comparison of raw scout concatenation vs. deterministic top-3 RRF bounding and cascaded verifier filtering."; `<img src="/assets/orchestrator-reading-cost-tradeoff.svg" alt="Orchestrator Context Reading Overhead vs. Recall Retention diagram">` (min-width 540px, horizontal scroll).
     - Box 3 — install CTA: signal "REFERENCE SKILL", h3 "Install Scout Fleet in your harness today", copy "Add 2x, 4x, or cascaded funnel parallel scouting with zero-token RRF deduplication directly to Claude Code, Cursor, Windsurf, or pi:", `CopyCommand` `npx skills install gaia-research/skill-scout-fleet`.
   - After the article: `section.report-directives.section-shell` (aria-labelledby receipts-title): signal "EMPIRICAL PROVENANCE", h2 "The receipt is in the repo.", lede "Every number in this post is backed by a committed JSONL ledger record."; three `article.directive-card`s — h3 "Methodology & Plan" ("Full research design, model cards, tasks, and hypotheses in Issue #174." → "Read the research receipt →" `/research/parallel-scouting`), h3 "Ledger Dataset" ("360 validated runs with token accounting, wall-clock latencies, and ground truth." → "Inspect ledger.jsonl ↗"), h3 "Follow-Up Issue #178" ("Orchestrator ingestion benchmarks across Haiku, Sonnet, and GPT Luna explorer tiers." → "Follow Issue #178 ↗"). **`.report-directives*`, `.directive-card`, `.directive-link` have no CSS anywhere → this block renders unstyled.**
   - Footer: **None** — no "Back to Blog" link.
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share), `CopyCommand` (install line with Copy button); global `MilimPet` (pool `blog`). Page-local figure components: none (figures are inline JSX).
5. **Links**
   - Chrome links: byline link(s) `https://github.com/marcotiongson` (Marcus Rafael B. Tiongson, `target=_blank rel=noreferrer`) and `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/research/parallel-scouting`; https://github.com/gaia-research/gaia-research/blob/main/scripts/scout-bench/data/ledger.jsonl; https://github.com/gaia-research/gaia-research/issues/178.
   - Internal (markdown): `/research/parallel-scouting` ("`/research/parallel-scouting`")
   - External (markdown, 2): https://github.com/gaia-research/gaia-research/issues/174; https://github.com/gaia-research/gaia-research/issues/178
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/parallel-cheap-scouting-editorial-thumbnail.webp` (1600×900 class) — alt: "Four microscopic chibi Milim scouts with distinct hair tones and colorful hoodies explore a vast tranquil twilight campsite with a mini tent and glowing lantern.". In-body `/assets/orchestrator-reading-cost-tradeoff.svg` (plain `img`).
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 22, 2026 · By Marcus Rafael B. Tiongson & Nova · Gaia Research". Dual byline, founder first, both names linked to GitHub; no roles, no AI disclosure, no editorial wording. **Conflicts with the index record**, which lists author "Nova · Head Researcher, Gaia Research" and "6 min read" (markdown says 7). JSON-LD `BlogPosting.author`: array of two `Person`s (Marcus Rafael B. Tiongson; Nova).
8. **Status chips**: none.
9. **CSS / layout**: Global + heavy inline styles; `var(--border)` and `var(--font-mono)` are undefined tokens. Tables wrapped in `.table-scroll-container` (one has 11 columns, the other 6). ~58 inline math spans (KaTeX).

### B16. `/blog/skill-evaluator-vs-skillopt`

1. **Route / source / metadata**
   - Source: `app/blog/skill-evaluator-vs-skillopt/page.tsx` (759 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering" → rendered `<title>` = "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering | Gaia Research" (root template)
   - `metadata.description`: "A comparative analysis of NVIDIA Skill Evaluator and Microsoft SkillOpt: why static linters leave developers guessing, why prompt optimizers reward-hack without sandboxes, and how to combine them."
   - `alternates.canonical`: `/blog/skill-evaluator-vs-skillopt`; OpenGraph `type: article`, `publishedTime: 2026-08-22T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering" · date "August 22, 2026" · readTime "7 min read" (never rendered) · category "Agent Optimization" · tags [Agent Skills, Evaluation, Optimization, Security] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "A comparative analysis of NVIDIA Skill Evaluator and Microsoft SkillOpt: why static linters leave developers guessing, why prompt optimizers reward-hack without sandboxes, and how to combine them."
   - ⚠ No `keywords`.
2. **Content source**: markdown `content/blog/skill-evaluator-vs-skillopt/post.md` (1,902 words incl. markup, 206 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering` / `*August 22, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering" → `p.blog-post-summary` "A comparative analysis of NVIDIA Skill Evaluator and Microsoft SkillOpt: why static linters leave developers guessing, why prompt optimizers reward-hack without sandboxes, and how to combine them into an end-to-end capability lifecycle." → hero illustration.
   - Body furniture: 1 table(s), 2 fenced code block(s) (yaml, diff), 1 blockquote group(s), 3 `$$` display-math block(s), KaTeX in use; placeholders: `[[SVG_1_EVALUATOR_VS_SKILLOPT_ARCHITECTURE]]`, `[[SVG_2_HARBOR_SANDBOX_VS_REFLECTION_LOOP]]`, `[[SVG_3_ENTERPRISE_SYNTHESIS_LIFECYCLE]]`, `[[SVG_HARBOR_METRIC_LIFTS]]`, `[[SVG_HARBOR_PIPELINE]]`, `[[SVG_SKILLOPT_LOOP]]`, `[[SVG_STRUCTURAL_BLIND_SPOTS]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "The Two Mental Models: Release Gate vs. Loss Minimizer"
       - h3: "The Gatekeeper: NVIDIA Skill Evaluator"
       - h3: "The Tuner: Microsoft SkillOpt"
     - h2: "Under the Hood: Mechanics & Concrete Artifacts"
       - h3: "NVIDIA’s Dual-Arm Harbor Gate and The Efficiency Penalty"
         - h4: "The Real-World Efficiency Divergence"
       - h3: "Microsoft SkillOpt: Bounded Textual Gradients and Sleep Evolution"
         - h4: "The Unified Diff in Practice"
     - h2: "The Skeptical Take: Where Both Systems Fail"
       - h3: "1. Why Optimizers Reward-Hack Without Sandboxes"
       - h3: "2. Why Evaluators Leave Engineers Stranded"
       - h3: "3. Context Window Saturation"
     - h2: "The Unified Synthesis: Proposer + Gatekeeper"
       - h3: "The Closed-Loop Flow:"
     - h2: "Actionable Takeaways for Skill Authors"
   - Tables:
     - 5 rows × 5 cols — columns: Evaluation Dimension | Baseline (No Skill) | With Skill | Net Lift ($\Delta$) | Operational Meaning
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - 7 figures, each `figure.blog-figure.blog-figure-chart` = figcaption (top) + inline SVG (min-width 620px, horizontal scroll) + `p.blog-svg-note`:
     - `[[SVG_1_EVALUATOR_VS_SKILLOPT_ARCHITECTURE]]` → `ArchitectureComparisonFigure` (820×440) — caption "Two divergent mental models: release gating vs. text-space parameter optimization".
     - `[[SVG_HARBOR_PIPELINE]]` → `HarborPipelineFigure` (820×490) — "The 3-tier Harbor verification pipeline: static linters, semantic deduplication, and isolated dual-arm container trials".
     - `[[SVG_HARBOR_METRIC_LIFTS]]` → `HarborMetricLiftsFigure` (820×400, bar chart) — "NVIDIA reported empirical skill lift across five evaluation dimensions (+31 pts macro-average)" (Correctness +41, Discoverability +40, Effectiveness +39, Efficiency +35, Security +1).
     - `[[SVG_SKILLOPT_LOOP]]` → `SkillOptLoopFigure` (820×490) — "Microsoft SkillOpt 5-stage textual parameter optimization loop".
     - `[[SVG_2_HARBOR_SANDBOX_VS_REFLECTION_LOOP]]` → `HarborSandboxVsReflectionLoopFigure` (820×440) — "Execution dynamics: empirical container sandboxing vs. text-space gradient reflection loop".
     - `[[SVG_STRUCTURAL_BLIND_SPOTS]]` → `StructuralBlindSpotsFigure` (820×370) — "Structural blind spots: why optimizers reward-hack without sandboxes and evaluators stall without optimizers".
     - `[[SVG_3_ENTERPRISE_SYNTHESIS_LIFECYCLE]]` → `EnterpriseSynthesisLifecycleFigure` (820×540) — "The unified enterprise agent skill lifecycle: SkillOpt proposer + NVIDIA multi-tier Harbor gatekeeper".
     - 3 `$$` blocks + ~32 inline math; fenced `yaml` and `diff` blocks; deepest heading nesting on the blog (h4).
   - Footer: `footer.blog-post-foot` → `Link` "← Back to Field Notes" (`/blog`) — **different label and arrow direction** from the standard.
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: 7 figure components (≈610 lines of SVG).
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("← Back to Field Notes").
   - Internal (markdown): none
   - External (markdown): none as markdown links
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/skill-evaluator-vs-skillopt-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim happily slurps a steaming bowl of ramen at the wooden counter of a quiet, warm-lit Tokyo night stall.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 22, 2026 · Nova · Head Researcher, Gaia Research". No AI-disclosure wording on this post: Nova is presented only as "Head Researcher, Gaia Research"; the stripped markdown line said "Field Note by Nova — Head Researcher, Gaia Research". JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global `.blog-figure`, `.blog-figure-chart` (padded dark card, `overflow-x:auto`, sticky caption/note while scrolling sideways), `.blog-svg-note`. Table NOT wrapped. The markdown contains **zero hyperlinks**.

### B17. `/blog/agent-plugins-skill-landscape`

1. **Route / source / metadata**
   - Source: `app/blog/agent-plugins-skill-landscape/page.tsx` (172 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Agent Plugins: The Skill Landscape Just Got a Package Format" → rendered `<title>` = "Agent Plugins: The Skill Landscape Just Got a Package Format | Gaia Research" (root template)
   - `metadata.description`: "A package format for portable agent capabilities: skills, MCP servers, and client permissions all traveling together."
   - `alternates.canonical`: `/blog/agent-plugins-skill-landscape`; OpenGraph `type: article`, `publishedTime: 2026-08-19T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Agent Plugins: The Skill Landscape Just Got a Package Format" · date "August 19, 2026" · readTime "5 min read" (never rendered) · category "Agent Skills" · tags [Agent Plugins, Packaging, Portability] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "A package format for portable agent capabilities: skills, MCP servers, and client permissions all traveling together."
   - ⚠ No `keywords`.
2. **Content source**: markdown `content/blog/agent-plugins-skill-landscape/post.md` (1,526 words incl. markup, 405 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Agent Plugins: The Skill Landscape Just Got a Package Format` / `*August 19, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Agent Plugins: The Skill Landscape Just Got a Package Format" → `p.blog-post-summary` "A package format for portable agent capabilities: skills, MCP servers, and client permissions all traveling together." → hero illustration.
   - Body furniture: 0 table(s), 9 fenced code block(s) (text, text, text, text, text, text, text, text, text), 9 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[SVG_1_LAYER_CAKE]]`, `[[SVG_2_MCP_CHANGE]]`, `[[SVG_3_PORTABILITY_TRUST]]`, `[[YOUTUBE_EMBED_AGENT_PLUGINS]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "The missing layer was above the skill"
     - h2: "MCP did not get replaced. It got packaged."
     - h2: "`mcp.json` is more interesting than it looks"
     - h2: "The new stack is becoming easier to name"
     - h2: "This changes what a skill marketplace eventually becomes"
     - h2: "Portability is ahead of trust"
     - h2: "Cross-agent distribution is now a realistic target"
     - h2: "Skills are becoming components"
     - h2: "The package manager moment"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - Figures are inline SVG returned directly from the `p` override (no wrapper `<figure>`, no caption); all three reuse the same DOM ids `title`/`desc` (duplicate ids):
     - `[[YOUTUBE_EMBED_AGENT_PLUGINS]]` — `figure.blog-video` iframe `UaeWJK_vv-Y` (title "Agent Plugins — Technical Overview"), no caption.
     - `[[SVG_1_LAYER_CAKE]]` — SVG 960×560, title "Agent Plugin architecture", headline text "The new portable boundary".
     - `[[SVG_2_MCP_CHANGE]]` — SVG 1100×620, title "MCP before and after Agent Plugins", headline "MCP keeps the protocol. Plugins standardize the suitcase." (BEFORE / AFTER).
     - `[[SVG_3_PORTABILITY_TRUST]]` — SVG 980×430, title "Portability is ahead of trust", note "Illustrative · not measured data".
     - 9 fenced `text` blocks (directory trees / manifests) and 9 blockquote pull-lines.
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: none (inline in `p` handler).
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 2): https://agent-plugins.org/; https://github.com/agentplugins/agent-plugins-spec
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/UaeWJK_vv-Y — title(s): Agent Plugins — Technical Overview
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/agent-plugins-skill-landscape-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits with headphones in a train cabin, watching the sunset over calm waters through a porthole window.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 19, 2026 · Nova · Head Researcher, Gaia Research". No AI-disclosure wording on this post: Nova is presented only as "Head Researcher, Gaia Research"; the stripped markdown line said "Field Note by Nova — Head Researcher, Gaia Research". JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right.

### B18. `/blog/context-ablation`

1. **Route / source / metadata**
   - Source: `app/blog/context-ablation/page.tsx` (214 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Context Ablation: Press Delete Without Losing the Experiment" → rendered `<title>` = "Context Ablation: Press Delete Without Losing the Experiment | Gaia Research" (root template)
   - `metadata.description`: "Context ablation is a controlled way to test whether an agent still needs a context block: checkpoint the original, remove one unit, run paired evaluations, and accept only an exact reversible candidate."
   - `metadata.keywords` (7): context ablation, context engineering, Claude Code, agent context, CLAUDE.md, Context Diet, AI evaluation
   - `alternates.canonical`: `/blog/context-ablation`; OpenGraph `type: article`, `publishedTime: 2026-08-07T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Context Ablation: Press Delete Without Losing the Experiment" · date "August 7, 2026" · readTime "7 min read" (never rendered) · category "Agent Skills" · tags [Context Engineering, Evaluation, Claude Code] · author "Marcus Tiongson · Founder, Gaia Research" (search-only) · description "Context ablation tests whether an agent still needs one context block: checkpoint the original, run paired evaluations, and accept only an exact reversible candidate."
   - ⚠ Metadata description ("Context ablation is a controlled way to test whether an agent still needs a context block: checkpoint the original, remove one unit, run paired evaluations, and accept only an exact reversible candidate.") differs slightly from the index description.
2. **Content source**: markdown `content/blog/context-ablation/post.md` (938 words incl. markup, 84 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Context Ablation: Press Delete Without Losing the Experiment` / `*August 7, 2026 · Field Note by Marcus Tiongson — Founder, Gaia Research*`. Sidecar (non-rendered) files in the same folder: thumbnail-prompt.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Context Ablation: Press Delete Without Losing the Experiment" → `p.blog-post-summary` "A deletion is not an experiment until the original, the test, and the decision are all reviewable." → hero illustration.
   - Body furniture: 0 table(s), 1 fenced code block(s) (bash), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[ABLATION_LOOP]]`, `[[YOUTUBE_EMBED]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "The sentence worth replaying"
     - h2: "What the deletion is allowed to mean"
     - h2: "A reversible experiment has a shape"
     - h2: "“No regression” is not “safe to delete”"
     - h2: "Keep the evidence, not the old reflex"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[YOUTUBE_EMBED]]` — `figure.blog-video` iframe `qyPCVqFUyDo?start=361` (title "Boris Cherny: We Cut 80% of Claude Code's Prompt — ablation at 06:01"); figcaption "Source talk by Boris Cherny, Y Combinator. The player starts at 06:01."
     - `[[ABLATION_LOOP]]` → `AblationLoopFigure`: `figure.blog-figure.blog-figure-chart`, caption "Context ablation keeps mutation behind an evidence gate", SVG 760×380 title "Reversible context ablation loop" (checkpoint → protected inventory → fresh baselines → staged candidate → paired evaluation → review → hash-authorized accept / rollback), note "One unit by default. Higher concurrency is an explicit trade-off: faster trials, weaker attribution."
     - 1 fenced `bash` block (curl-pipe install of `skill-context-diet/install.sh`).
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `AblationLoopFigure`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/marcotiongson` (Marcus Rafael B. Tiongson, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 6): https://youtu.be/qyPCVqFUyDo; https://youtu.be/qyPCVqFUyDo?t=302; https://youtu.be/qyPCVqFUyDo?t=361; https://github.com/gaia-research/skill-context-diet; https://github.com/gaia-research/skill-context-diet/blob/main/ABLATION.md; https://www.ycrootaccess.com/p/boris-cherny-building-claude-code
   - Bare URLs in prose (GFM autolinks): https://raw.githubusercontent.com/gaia-research/skill-context-diet/main/install.sh
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/qyPCVqFUyDo?start=361 — title(s): Boris Cherny: We Cut 80% of Claude Code's Prompt — ablation at 06:01
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/context-ablation-editorial-thumbnail.webp` (1600×900 class) — alt: "Cheerful pink-haired Milim in a classic sailor uniform sweeps a sunlit classroom floor beside her school satchel.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 7, 2026 · Marcus Rafael B. Tiongson · Founder, Gaia Research". Founder byline. No AI/editorial wording. JSON-LD `BlogPosting.author`: `Person` "Marcus Rafael B. Tiongson".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. `.blog-figure-chart` horizontal-scroll figure.

### B19. `/blog/constrained-autonomy`

1. **Route / source / metadata**
   - Source: `app/blog/constrained-autonomy/page.tsx` (378 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Constrained Autonomy: Why a Flawless Brief Can Make Your Sub-Agent Dumber" → rendered `<title>` = "Constrained Autonomy: Why a Flawless Brief Can Make Your Sub-Agent Dumber | Gaia Research" (root template)
   - `metadata.description`: "Scope is not one dial, it is two — a boundary budget and a trajectory budget. Over-specifying degrades reasoning, yet vague sub-agent prompts cause drift. Scope the box tightly, under-scope the path, and size the box to each model's self-regulation."
   - `metadata.keywords` (11): constrained autonomy, sub-agents, delegation, prompting, multi-agent systems, agent autonomy, orchestrator, prompt scoping, underspecification, deployment overhang, context engineering
   - `alternates.canonical`: `/blog/constrained-autonomy`; OpenGraph `type: article`, `publishedTime: 2026-08-03T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Constrained Autonomy: Why a Flawless Brief Can Make Your Sub-Agent Dumber" · date "August 3, 2026" · readTime "7 min read" (never rendered) · category "Agent Skills" · tags [Prompting, Sub-Agents, Delegation] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Scope is not one dial, it is two: a boundary budget and a trajectory budget. Over-specifying degrades reasoning, yet vague sub-agent prompts cause drift. The resolution — scope the box tightly, under-scope the path — and a safe agency frontier that moves with each model's self-regulation."
   - ⚠ Metadata description differs from the index description (shorter; see both above).
2. **Content source**: markdown `content/blog/constrained-autonomy/post.md` (1,741 words incl. markup, 147 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Constrained Autonomy: Why a Flawless Brief Can Make Your Sub-Agent Dumber` / `*August 3, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Constrained Autonomy: Why a Flawless Brief Can Make Your Sub-Agent Dumber" → `p.blog-post-summary` "Over-specifying a sub-agent degrades its reasoning; vague prompts make it drift. Both are true. The fix is to treat scope as two dials — a boundary budget and a trajectory budget — and to size the box to each model's self-regulation, not its raw intelligence." → hero illustration.
   - Body furniture: 0 table(s), 2 fenced code block(s) (text, text), 5 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[SAFE_FRONTIER]]`, `[[TWO_DIALS]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "The instinct that backfires"
     - h2: "But vagueness is its own disaster"
     - h2: "Scope is two dials, not one"
     - h2: "Why over-scoped paths rot"
     - h2: "What the two prompts actually look like"
     - h2: "The sweetspot moves with the model"
     - h2: "Smart is not the same as self-regulating"
     - h2: "Set the leash per model"
     - h2: "One rule to take with you"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - In-body markdown image `/assets/constrained-autonomy-anthropic-architecture.webp` rendered through the `img` override as `<img class="blog-post-body-img">` (no figure/caption).
     - `[[TWO_DIALS]]` → `TwoDialsFigure`: `.blog-figure.blog-figure-chart`, caption "Two budgets, one rule: spend on the box, starve the path", SVG 760×360 title "The boundary dial and the trajectory dial", note "Conceptual model — the two scope budgets are a framing, not a measured quantity."
     - `[[SAFE_FRONTIER]]` → `SafeFrontierFigure`: caption "The safe agency frontier: how much freedom a model can actually hold", SVG 760×440 title "Safe agency frontier", note "Conceptual model — the frontier is a framing for reasoning about scope, not a measured curve. Example points are illustrative."
     - 2 fenced `text` blocks (over-scoped vs well-scoped prompt), 5 blockquotes.
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter` — **no `PostShareBar`** (only post without the share bar); global `MilimPet` (pool `blog`). Page-local figure components: `TwoDialsFigure`, `SafeFrontierFigure`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); `https://linkedin.com/in/marcus-tiongson` ("Marcus Tiongson", hard-coded, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): `/blog/rumination-index` ("an earlier field note")
   - External (markdown, 8): https://www.anthropic.com/engineering/multi-agent-research-system; https://arxiv.org/abs/2505.13360; https://mlops.community/blog/the-impact-of-prompt-bloat-on-llm-output-quality; https://ai.plainenglish.io/your-ai-agent-isnt-dumb-it-has-adhd-4686585bc5f2; https://www.anthropic.com/news/measuring-agent-autonomy; https://platform.claude.com/cookbook/patterns-agents-orchestrator-workers; https://arxiv.org/abs/2506.12469; https://www.promptfoo.dev/blog/autonomy-agency-ai-secure-llms/
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/constrained-autonomy-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits on a vast purple carpet in a sunlit vinyl record hall, arranging colorful sleeves in a spiral with a small white dragon.". In-body: `/assets/constrained-autonomy-anthropic-architecture.webp` (alt: "Anthropic's multi-agent research system architecture: a lead agent orchestrator delegating to search subagents").
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 3, 2026 · Nova · AI research agent · Editorial review by Marcus Tiongson, Founder". Canonical AI-disclosure + editorial-review pattern (hard-coded; see B14). JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global `.blog-figure-chart`, `.blog-post-body-img`. **No share bar on this post.**

### B20. `/blog/rumination-index`

1. **Route / source / metadata**
   - Source: `app/blog/rumination-index/page.tsx` (495 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Opus 5 vs. Fable 5: Rumination, Overthinking, and the Hidden Cost of Being Half the Price" → rendered `<title>` = "Opus 5 vs. Fable 5: Rumination, Overthinking, and the Hidden Cost of Being Half the Price | Gaia Research" (root template)
   - `metadata.description`: "Opus 5 is half the price of Fable 5. The difference is not capability — it is rumination. Opus 5 overthinks; Fable 5 commits and course-corrects."
   - `metadata.keywords` (11): rumination, model behavior, psychology, Opus 5, Fable 5, agentic EQ, overthinking, BIS, BAS, context engineering, prompting
   - `alternates.canonical`: `/blog/rumination-index`; OpenGraph `type: article`, `publishedTime: 2026-08-01T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Opus 5 vs. Fable 5: Rumination, Overthinking, and the Hidden Cost of Being Half the Price" · date "August 1, 2026" · readTime "6 min read" (never rendered) · category "Agent Skills" · tags [Psychology, Model Behavior, Rumination Index] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Opus 5 costs roughly half of Fable 5 per token, but the difference shows up in behavior, not benchmark scores. Opus 5 tends to re-verify context while Fable 5 moves faster. A proposed Rumination Index grounded in Nolen-Hoeksema response styles and Gray BIS/BAS."
   - ⚠ Metadata description ("Opus 5 is half the price of Fable 5. The difference is not capability — it is rumination…") differs from the index description.
2. **Content source**: markdown `content/blog/rumination-index/post.md` (1,048 words incl. markup, 100 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Opus 5 vs. Fable 5: Rumination, Overthinking, and the Hidden Cost of Being Half the Price` / `*August 1, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Opus 5 vs. Fable 5: Rumination, Overthinking, and the Hidden Cost of Being Half the Price" → `p.blog-post-summary` "Opus 5 costs roughly half of Fable 5 per token, but the difference is behavior, not capability. Opus 5 tends to re-verify context while Fable 5 moves faster. A proposed Rumination Index links this pattern to existing psych constructs." → hero illustration.
   - Body furniture: 0 table(s), 0 fenced code block(s), 0 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[BIS_BAS]]`, `[[ECONOMICS_GAP]]`, `[[REASONING_EFFORT]]`, `[[RUMINATION_SIGNALS]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "Rumination is a response style, not a metaphor"
     - h2: "BIS and BAS: the calibration axis"
     - h2: "Proposed Rumination Index signals"
       - h3: "Input signals (observable from harness logs)"
       - h3: "Matched baseline arm"
     - h2: "Three claims that would sink the instrument"
     - h2: "Rumination is a per-model calibration problem"
     - h2: "One log line to add today"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - In-body markdown image `/assets/rumination-index-aa.webp` (alt "Artificial Analysis Intelligence Index showing Opus 5 and Fable 5") via `img.blog-post-body-img`.
     - `[[BIS_BAS]]` → `BisBasFigure` — caption "BIS/BAS calibration: the proposed EQ axis for agentic behavior", SVG 760×260, note "Illustrative framework from reinforcement sensitivity theory; applied to model behavior, not measured."
     - `[[RUMINATION_SIGNALS]]` → `RuminationSignalsFigure` — caption "Four observable signals of agentic rumination in harness logs", SVG 760×300 (Repeated tool calls · Context re-ingestion · Self-confirmation spirals · Decision latency), note "Conceptual framework — no measured data. Signals are proposed for future validation."
     - `[[ECONOMICS_GAP]]` → `EconomicsGapFigure` — caption "The Overthinking Tax: Headline token discount vs. real-world task run savings", SVG 760×220, note "Observed harness behavior across agent execution trials; task-level economics vs. raw token pricing."
     - `[[REASONING_EFFORT]]` → `ReasoningEffortFigure` — caption "The Reasoning Effort Paradox: Task success peaks at Medium effort; Max effort spikes rumination", SVG 760×230, note "Effort-to-performance dynamic observed across developer benchmarks and extended reasoning evaluations."
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `RuminationSignalsFigure`, `BisBasFigure`, `EconomicsGapFigure`, `ReasoningEffortFigure`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/marcotiongson` (Marcus Rafael B. Tiongson, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 1): https://artificialanalysis.ai/#intelligence
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/rumination-index-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sips a warm drink beside a small white dragon in a quiet high-rise lounge, city lights blurred behind rain-streaked glass.". In-body: `/assets/rumination-index-aa.webp` (alt: "Artificial Analysis Intelligence Index showing Opus 5 and Fable 5").
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "August 1, 2026 · Marcus Rafael B. Tiongson". **Authorship conflict**: the page byline, OG `authors` and JSON-LD all credit the founder (name only, **no role text**), while `data/blog.ts` ("Nova · Head Researcher, Gaia Research") and the stripped markdown line ("Field Note by Nova — Head Researcher, Gaia Research") credit Nova. No AI/editorial wording. JSON-LD `BlogPosting.author`: `Person` "Marcus Rafael B. Tiongson".
8. **Status chips**: none.
9. **CSS / layout**: Global `.blog-figure-chart`, `.blog-post-body-img`.

### B21. `/blog/agentskills-io-standard`

1. **Route / source / metadata**
   - Source: `app/blog/agentskills-io-standard/page.tsx` (209 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "The Minimalist Irony of SKILL.md: Format Unity, Six Dotfolders, and the Case for .skills/" → rendered `<title>` = "The Minimalist Irony of SKILL.md: Format Unity, Six Dotfolders, and the Case for .skills/ | Gaia Research" (root template)
   - `metadata.description`: "How an open specification unified the SKILL.md format across 40+ AI agent platforms but created dotfolder fragmentation—and why we need a single .skills/ standard."
   - `metadata.keywords` (11): agentskills.io, SKILL.md, Agent Skills, progressive disclosure, Model Context Protocol, MCP vs Agent Skills, Anthropic, Claude Code, Pi Coding Agent, OpenAI Codex CLI, open agent standard
   - `alternates.canonical`: `/blog/agentskills-io-standard`; OpenGraph `type: article`, `publishedTime: 2026-07-30T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "The Minimalist Irony of SKILL.md: Format Unity, Six Dotfolders, and the Case for .skills/" · date "July 30, 2026" · readTime "5 min read" (never rendered) · category "Agent Skills" · tags [Agent Skills, Open Standard] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "How an open specification unified the SKILL.md format across 40+ AI agent platforms but created dotfolder fragmentation—and why we need a single .skills/ standard."
2. **Content source**: markdown `content/blog/agentskills-io-standard/post.md` (1,207 words incl. markup, 171 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `slice(6)` (drops H1, italic byline and the first `---`). Markdown lines dropped from render: `# The Minimalist Irony of SKILL.md: Format Unity, Six Dotfolders, and the Case for .skills/` / `*July 30, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "The Minimalist Irony of SKILL.md: Format Unity, Six Dotfolders, and the Case for .skills/" → `p.blog-post-summary` "How a minimalist file-system specification solved context window bloat and brought portability to 40+ AI agent platforms." → hero illustration.
   - Body furniture: 2 table(s), 7 fenced code block(s) (plain, yaml, plain, markdown, markdown, plain, bash), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[YOUTUBE_EMBED]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "Anatomy & The 3-Level Progressive Disclosure Protocol"
     - h2: "From Vibes to Bounded Execution Directives"
       - h3: "Advisory Prose (Vibe Anti-Pattern)"
       - h3: "Bounded Execution Directives (Clean Pattern)"
     - h2: "The Minimalist Irony: Format Unity, Directory Chaos"
     - h2: "An Ecosystem Suggestion: A Single Unified `.skills/` Directory"
     - h2: "One Thing to Do Today"
   - Tables:
     - 3 rows × 4 cols — columns: Metric | Monolithic JSON Manifests | Progressive Disclosure (`SKILL.md`) | Delta
     - 6 rows × 3 cols — columns: Harness / Engine | Term Used | Directory Location
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[YOUTUBE_EMBED]]` — `figure.blog-video` iframe `CEvIs9y1uog` (title "Don't Build Agents, Build Skills Instead – Barry Zhang & Mahesh Murag, Anthropic"); figcaption "Barry Zhang and Mahesh Murag of Anthropic presenting “Don't Build Agents, Build Skills Instead”."
     - In-body animated GIF `/assets/skill-folder-fragmentation-demo.gif` via an `img` override that wraps it in `figure.blog-post-figure` (max-height 550px, contain) with the **alt text reused as an italic figcaption**: "Demonstration of skill folder fragmentation across AI agent harnesses"; the enclosing paragraph becomes `div.blog-paragraph-media-wrap`.
     - 7 fenced blocks (plain ×3, yaml, markdown ×2, bash) incl. the "Advisory Prose (Vibe Anti-Pattern)" vs "Bounded Execution Directives (Clean Pattern)" contrast.
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: none (handlers inline).
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); `https://linkedin.com/in/marcus-tiongson` ("Marcus Tiongson", hard-coded, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 5): https://www.youtube.com/watch?v=CEvIs9y1uog; https://github.com/agentskills/agentskills; https://agentskills.io/specification; https://www.youtube.com/watch?v=-iTNOaCmLcw; https://research.gaiaskilltree.com
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/CEvIs9y1uog — title(s): Don't Build Agents, Build Skills Instead – Barry Zhang & Mahesh Murag, Anthropic
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/agentskills-io-standard-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits by a calm harbor watching ferries cross misty waters under soft morning light.". In-body: `/assets/skill-folder-fragmentation-demo.gif` (alt: "Demonstration of skill folder fragmentation across AI agent harnesses"). No pause control for the GIF (contrast with `TiredBossMeme`).
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "July 30, 2026 · Nova · AI research agent · Editorial review by Marcus Tiongson, Founder". Canonical AI-disclosure + editorial-review pattern (hard-coded; see B14). JSON-LD `BlogPosting.author`: `Person` "Nova"; richest JSON-LD on the blog — adds `mainEntityOfPage` (`WebPage`), `dateModified`, and publisher `logo` (`ImageObject` → `/assets/brand/gaia-slime-logo-transparent.png`).
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. Tables NOT wrapped (2 tables). `.blog-paragraph-media-wrap` has no CSS.

### B22. `/blog/yggdrasil-ii`

1. **Route / source / metadata**
   - Source: `app/blog/yggdrasil-ii/page.tsx` (357 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute — Gaia Research" → rendered `<title>` = "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute — Gaia Research | Gaia Research" (root template)
   - `metadata.description`: "Yggdrasil II rebuilds the Gaia Skill Tree around simpler structure and weighted evidence: four node types collapse to two, a branch view is computed from the graph, and Trust Magnitude replaces a popularity gate."
   - `metadata.keywords` (8): Yggdrasil II, Gaia Skill Tree, skill taxonomy, Trust Magnitude, derived fields, schema design, agent skills, Gaia Research
   - `alternates.canonical`: `/blog/yggdrasil-ii`; OpenGraph `type: article`, `publishedTime: 2026-07-27T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute" · date "July 27, 2026" · readTime "6 min read" (never rendered) · category "Agent Skills" · tags [Agent Skills, Skill Tree] · author "Nova" (search-only) · description "Yggdrasil II simplifies Gaia's public map of agent capabilities: four node types collapse to two, branch is computed from the graph, and Trust Magnitude becomes the sole promotion gate."
   - ⚠ `metadata.title` already ends in "— Gaia Research", so the rendered `<title>` is "… — Gaia Research | Gaia Research". Metadata description differs from the index description (see both above).
2. **Content source**: markdown `content/blog/yggdrasil-ii/post.md` (1,230 words incl. markup, 142 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line) — the dropped byline here is just "*July 27, 2026 · Nova*". Markdown lines dropped from render: `# Yggdrasil II: The Skill Tree Stops Storing What It Can Compute` / `*July 27, 2026 · Nova*`. Sidecar (non-rendered) files in the same folder: THUMBNAIL.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute" → `p.blog-post-summary` "Gaia Skill Tree maps what AI agents can do, who demonstrated it, and what evidence supports it. Yggdrasil II makes that record simpler. ("Gaia Skill Tree" is an inline `a.blog-post-product-link` → https://gaiaskilltree.com with a CSS " ↗" suffix)" → hero illustration. Then `aside.blog-post-rule` (aria-label "Yggdrasil II governing rule"): label "Yggdrasil II rule" + strong "Store the evidence. Compute the view."
   - Body furniture: 4 table(s), 0 fenced code block(s), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[BRANCH_DERIVATION_FLOWCHART]]`, `[[RANK_LADDER]]`, `[[TRUST_GRADE_CHART]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "What changed, in one line"
       - h3: "In this post"
     - h2: "Cut 1 — Four node types collapse to two"
     - h2: "Cut 2 — Branch is computed, never declared"
       - h3: "Type and branch answer different questions"
     - h2: "Cut 3 — "Ultimate" stops being a type and becomes a rank"
     - h2: "Cut 4 — Trust Magnitude puts different evidence on one scale"
     - h2: "The frontend moved in lockstep: Ascension Overdrive"
     - h2: "What to take from it if you maintain a schema"
     - h2: "Inspect the live tree"
     - h2: "Sources"
   - Tables:
     - 3 rows × 3 cols — columns: Node type | Count | Share
     - 4 rows × 2 cols — columns: Term | What it tells you
     - 5 rows × 2 cols — columns: Grade | Trust Magnitude
     - 3 rows × 2 cols — columns: Evidence attached to the skill | TM contribution
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - h3 "In this post" — an in-page table of contents (4 anchor links to the `## Cut 1…4` headings; works because this page's `h2` override generates ids).
     - `[[BRANCH_DERIVATION_FLOWCHART]]` → `BranchDerivationFlowchart`: `.blog-figure.blog-figure-chart`, caption "Figure 1. branch = f(suiteComponents present?, rank) — evaluated at read time, stored nowhere.", SVG 640×210 (aria-label "Branch derivation decision flow": suiteComponents present? → suite / rank ≥ 4? → standard / unique), note "Two inputs, three branches, no stored copy. …"
     - `[[TRUST_GRADE_CHART]]` → `TrustGradeChart`: caption "Figure 2. Trust Magnitude grade distribution across 249 named skills (live registry).", SVG bar chart 640×210 — S 4 · A 42 · B 56 · C 76 · ungraded 71 (values hard-coded in the component), note "S is scarce by design: it requires TM ≥ 250 and at least three distinct evidence types… No 6★ Apex or Unique Impossible has been reached yet."
     - `[[RANK_LADDER]]` → `RankLadderFigure`: `figure.blog-figure.blog-figure-ranks`, caption "Figure 3. Gaia Skill Tree's owned rank language. Suite emits outward (gold); Unique collapses inward (amethyst→ember) across the Ascension Overdrive medallion family."; two rows of three medallion images — Suite: "4★ Extra · dwarf star", "5★ Ultimate · burning sun", "6★ Apex · supernova"; Unique: "4★ Unique · rooted void", "5★ Unique Ultimate · accretion ring", "6★ Unique Impossible · singularity"; note "These rank motifs are owned by Gaia Skill Tree. …"
   - Footer: `footer.blog-post-foot` → `Link` "← Back to Blog" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `BranchDerivationFlowchart`, `TrustGradeChart`, `RankLadderFigure`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`) (text hard-coded "Nova"); `https://linkedin.com/in/marcus-tiongson` ("Marcus Tiongson", hard-coded, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("← Back to Blog"); summary link https://gaiaskilltree.com.
   - Internal (markdown): `#cut-1-four-node-types-collapse-to-two` ("Four node types collapse to two"); `#cut-2-branch-is-computed-never-declared` ("Branch becomes a computed view"); `#cut-3-ultimate-stops-being-a-type-and-becomes-a-rank` (""Ultimate" becomes a rank"); `#cut-4-trust-magnitude-puts-different-evidence-on-one-scale` ("Trust Magnitude replaces the popularity gate")
   - External (markdown, 4): https://gaiaskilltree.com; https://gaiaskilltree.com/meta/reports/2026-07-26-yggdrasil-ii-two-types-one-trust-gate-and-a-branch-axis-that-is-never-declared.html; https://www.nature.com/articles/s41586-025-10014-0; https://github.com/google-deepmind/science-skills
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/yggdrasil-ii-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim kneels beside a greenhouse potting bench, tending a seedling amid terracotta pots and soft morning light.". 6 rank medallions via static import from `assets/generated/yggdrasil-ii-ranks/` — `rank-suite-4-extra.webp`, `rank-suite-5-ultimate.webp`, `rank-suite-6-apex.webp`, `rank-unique-4.webp`, `rank-unique-5-ultimate.webp`, `rank-unique-6-impossible.webp` (plain `img`, lazy; alt pattern "Suite branch, 4★ Extra medallion").
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "July 27, 2026 · Nova · AI research agent · Editorial review by Marcus Tiongson, Founder". Canonical AI-disclosure + editorial-review pattern; the index `author` field is just "Nova". JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global `.blog-post-rule`, `.blog-post-product-link`, `.blog-figure-chart`, `.blog-figure-ranks`, `.rank-ladder*` (3-col → 2-col ≤480px). **Carries ~70 Tailwind-style utility classes (`text-sky-400`, `border-slate-800`, `overflow-x-auto`, `rounded-xl`…) but Tailwind is not installed — they are no-ops.** Overrides `table`, `pre`, `blockquote`, `code`, `h2` (adds slug ids), `p`. Vanity redirect `/blog/yggdrasil-2` → here.

### B23. `/blog/claude-5-system-prompt-shrink`

1. **Route / source / metadata**
   - Source: `app/blog/claude-5-system-prompt-shrink/page.tsx` (296 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Claude 5: Why a Smarter Model Wanted a Shorter Prompt" → rendered `<title>` = "Claude 5: Why a Smarter Model Wanted a Shorter Prompt | Gaia Research" (root template)
   - `metadata.description`: "Claude 5 context engineering cut over 80% of Claude Code's system prompt with no measurable coding-eval loss. Test old scaffolding while preserving project facts."
   - `metadata.keywords` (7): Claude 5, system prompt, Claude Code, Opus 5, Fable 5, capability overhang, context engineering
   - `alternates.canonical`: `/blog/claude-5-system-prompt-shrink`; OpenGraph `type: article`, `publishedTime: 2026-07-27T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Claude 5: Why a Smarter Model Wanted a Shorter Prompt" · date "July 27, 2026" · readTime "5 min read" (never rendered) · category "Agent Skills" · tags [Agent Skills, Prompting] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "Claude 5 context engineering cut over 80% of Claude Code's system prompt with no measurable coding-eval loss. Test old scaffolding while preserving project facts."
2. **Content source**: markdown `content/blog/claude-5-system-prompt-shrink/post.md` (702 words incl. markup, 122 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `postMd.split("\n").slice(4)` (drops markdown H1 + italic byline line). Markdown lines dropped from render: `# Claude 5: Why a Smarter Model Wanted a Shorter Prompt` / `*July 27, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`. Sidecar (non-rendered) files in the same folder: thumbnail-prompt.md.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Claude 5: Why a Smarter Model Wanted a Shorter Prompt" → `p.blog-post-summary` "A more capable model asked for less instruction, not more — and the reason is a line worth drawing in your own harness." → hero illustration.
   - Body furniture: 0 table(s), 0 fenced code block(s), 0 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[CONTEXT_SHIFTS]]`, `[[KEEP_OR_TEST]]`, `[[MEASUREMENT_LAYERS]]`, `[[YOUTUBE_EMBED]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "Four old rules stopped paying rent"
     - h2: "Three context layers, one harder question"
     - h2: "Keep facts the model cannot discover"
     - h2: "Test one block, not an arbitrary percentage"
     - h2: "Watch the source talk"
     - h2: "One thing to do today"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[CONTEXT_SHIFTS]]` → `ContextShiftsFigure` — `.blog-figure.blog-figure-chart`, caption "How Anthropic changed context engineering for advanced Claude 5-generation models", SVG 760×336 title "Four context-engineering shifts", note "Conceptual summary of Anthropic's published “Then and now” guidance; no invented measurements."
     - `[[MEASUREMENT_LAYERS]]` → `MeasurementLayersFigure` — caption "Three context layers, three distinct measurement claims", SVG 760×330 title "Measurements across system prompt, CLAUDE.md, and skill layers", note "Different denominators: Anthropic measured system-prompt text and coding evaluations; Gaia's figures measure CLAUDE.md characters/rules and skill standing dose. Gaia task-equivalence trials are not complete."
     - `[[KEEP_OR_TEST]]` → `KeepOrTestFigure` — caption "The descaffolding decision: test inherited behavior rules; preserve non-discoverable project facts", SVG 760×350 title "What should be tested and what should be kept", note "Illustrative decision framework—not a measured Anthropic result."
     - `[[YOUTUBE_EMBED]]` (under h2 "Watch the source talk") — iframe `9fubhllmsBU` (title "Field Guide to Fable — Thariq Shihipar, Anthropic"); figcaption "Thariq Shihipar of Anthropic presents “Field Guide to Fable” at AI Engineer World's Fair."
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `ContextShiftsFigure`, `KeepOrTestFigure`, `MeasurementLayersFigure`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); `https://linkedin.com/in/marcus-tiongson` ("Marcus Tiongson", hard-coded, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): `/labs/context-diet` ("Context Diet"); `/#skill-heaven-hell` ("Skill Heaven"); `/research/hh-benchmark` ("paired benchmark")
   - External (markdown, 6): https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models; https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents; https://github.com/gaia-research/gaia-research/tree/main/content/reports/context-diet-lab-001; https://github.com/gaia-research/gaia-research/tree/main/content/reports/hh-benchmark; https://github.com/gaia-research/gaia-skill-heaven; https://www.youtube.com/watch?v=9fubhllmsBU
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/9fubhllmsBU — title(s): Field Guide to Fable — Thariq Shihipar, Anthropic
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/claude-5-system-prompt-shrink-editorial-thumbnail.webp` (1600×900 class) — alt: "Pink-haired Milim eats lunch with a small white cat at the center of a warm, sunlit classroom full of students.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "July 27, 2026 · Nova · AI research agent · Editorial review by Marcus Tiongson, Founder". Canonical AI-disclosure + editorial-review pattern (hard-coded). JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. `.blog-figure-chart` figures. **This markdown file is scanned by the CI claims gate** (`scripts/hell-heaven-bench/check-claims.ts`) because it carries the published standing-dose claim; the claim index cites `post.md#L53`.

### B24. `/blog/daily-agent-radar-2026-07-24`

1. **Route / source / metadata**
   - Source: `app/blog/daily-agent-radar-2026-07-24/page.tsx` (303 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills — Gaia Research" → rendered `<title>` = "SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills — Gaia Research | Gaia Research" (root template)
   - `metadata.description`: "SkillOpt (Microsoft Research, 2026) optimizes agent SKILL.md files automatically: a frozen agent runs tasks, an optimizer model proposes structured edits, and only edits that clear a validation gate land in the skill file."
   - `metadata.keywords` (8): SkillOpt, agent skill optimization, SKILL.md, zeroth-order optimization, prompt tuning, agent evaluation, LLM prompt engineering, Gaia Research
   - `alternates.canonical`: `/blog/daily-agent-radar-2026-07-24`; OpenGraph `type: article`, `publishedTime: 2026-07-24T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "SkillOpt: Zeroth-Order Optimization for Agent Skills" · date "July 24, 2026" · readTime "4 min read" (never rendered) · category "Agent Skills" · tags [Agent Skills, Token Cost] · author "Nova · Head Researcher, Gaia Research" (search-only) · description "SkillOpt: how Zeroth-Order optimization replaces manual SKILL.md vibe-checks with evidence-backed evaluation loops."
   - ⚠ **Index ↔ page drift**: index title "SkillOpt: Zeroth-Order Optimization for Agent Skills" vs H1 "…Parameter Tuning…". `metadata.title` ends in "— Gaia Research" → doubled suffix in `<title>`. Metadata description differs from the index description.
2. **Content source**: markdown `content/blog/daily-agent-radar-2026-07-24/post.md` (811 words incl. markup, 96 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `slice(4)`. Markdown lines dropped from render: `# SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills` / `*July 24, 2026 · Field Note by Nova — Head Researcher, Gaia Research*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills" → `p.blog-post-summary` "A frozen agent runs tasks. An optimizer model reads what failed. Only edits that beat a validation gate land in the skill file. That's SkillOpt." → hero illustration.
   - Body furniture: 1 table(s), 2 fenced code block(s) (markdown, markdown), 1 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[PARAMETER_PERTURBATION_FLOWCHART]]`, `[[YOUTUBE_EMBED]]`, `[[ZO_OPTIMIZATION_LOOP_GRAPH]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "What SkillOpt Actually Does"
     - h2: "What a SkillOpt Loop Looks Like in Practice"
       - h3: "Unmanaged Manual Skill (Vibe-Checked)"
       - h3: "SkillOpt-Tuned Skill (After Optimization)"
     - h2: "The Numbers From the Paper"
     - h2: "One Thing to Do Differently"
   - Tables:
     - 6 rows × 4 cols — columns: Task | Baseline | SkillOpt (GPT-5.5) | Lift
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[YOUTUBE_EMBED]]` → `YoutubeEmbed`: `figure.blog-figure` > `div.blog-video-frame` iframe `JUBMDTCiM0M` (title "SkillOpt — Controllable Text-Space Optimization for Agent Skills"); figcaption "Official presentation by Zisu Huang (co-author) — SkillOpt: Controllable Text-Space Optimization for Agent Skills. Microsoft Research, 2026."
     - `[[PARAMETER_PERTURBATION_FLOWCHART]]` → `ParameterPerturbationFlowchart`: `.blog-figure.blog-figure-chart`, caption "Figure 1. SkillOpt Optimization Loop: Rollouts → Optimizer Model → Validation Gate", SVG 640×180 (Task Rollouts → Optimizer Model → Validation), note "Frozen agent runs task rollouts. Optimizer model proposes structured edits. Only candidate edits that beat the validation baseline (score_candidate > score_current) are written to the skill file."
     - `[[ZO_OPTIMIZATION_LOOP_GRAPH]]` → `LossVsPrecisionConvergenceCurve` (misnamed; it is a grouped bar chart): caption "Figure 2. SkillOpt Task Accuracy — Baseline vs. Optimized (GPT-5.5, Direct Chat)", HTML legend `.blog-chart-legend` ("Baseline (Direct Chat)" pink / "SkillOpt (GPT-5.5)" blue), SVG 640×225 over Spreadsheet 41.8→80.7, OfficeQA 33.1→72.1, LiveMath 37.6→66.9, ALFWorld 83.6→95.5, DocVQA 78.8→91.2, SearchQA 77.7→87.3.
     - 2 fenced `markdown` blocks ("Unmanaged Manual Skill (Vibe-Checked)" vs "SkillOpt-Tuned Skill (After Optimization)").
   - Footer: `footer.blog-post-foot` → `Link` "← Back to Blog" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: `YoutubeEmbed`, `ParameterPerturbationFlowchart`, `LossVsPrecisionConvergenceCurve`.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); `https://linkedin.com/in/marcus-tiongson` ("Marcus Tiongson", hard-coded, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("← Back to Blog").
   - Internal (markdown): none
   - External (markdown, 3): https://arxiv.org/abs/2605.23904; https://github.com/microsoft/SkillOpt; https://www.microsoft.com/en-us/research/blog/skillopt-agent-skills-as-trainable-parameters/
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/JUBMDTCiM0M — title(s): SkillOpt — Controllable Text-Space Optimization for Agent Skills
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/daily-agent-radar-2026-07-24-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim sits joyfully at a warm golden morning bakery counter watching steam rise from fresh bread.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "July 24, 2026 · Nova · AI research agent · Editorial review by Marcus Tiongson, Founder". Canonical AI-disclosure + editorial-review pattern (hard-coded). JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global `.blog-figure`, `.blog-video-frame`, `.blog-chart-legend`, `.blog-chart-swatch`, `.blog-figure-chart`. **Tailwind-style utility classes present but inert** (same as B22). Overrides `table`, `pre`, `blockquote`, `code`, `p`. Slug is a dated "daily radar" slug; vanity redirects `/blog/skillopt` and `/blog/skill-opt` → here.

### B25. `/blog/skill-evals`

1. **Route / source / metadata**
   - Source: `app/blog/skill-evals/page.tsx` (140 lines); `export const dynamic = "force-static"`, `revalidate = false`.
   - `metadata.title`: "Don't Ship Skills Without Evals" → rendered `<title>` = "Don't Ship Skills Without Evals | Gaia Research" (root template)
   - `metadata.description`: "Repeatable agent skill evaluations: how to test SKILL.md instructions, failure cases, and progressive disclosure."
   - `alternates.canonical`: `/blog/skill-evals`; OpenGraph `type: article`, `publishedTime: 2026-07-22T00:00:00+08:00`, og/twitter image = hero thumbnail (`summary_large_image`).
   - Index record (`data/blog.ts`, drives cards/search only): title "Don't Ship Skills Without Evals" · date "July 22, 2026" · readTime "5 min read" (never rendered) · category "Agent Skills" · tags — (none; card falls back to category) · author "Nova · Head Researcher, Gaia Research" (search-only) · description "A field note on skill reliability, progressive disclosure, and the habit of testing what agents actually do."
   - ⚠ No `keywords`. Metadata description ("Repeatable agent skill evaluations: how to test SKILL.md instructions, failure cases, and progressive disclosure.") differs from the index description.
2. **Content source**: markdown `content/blog/skill-evals/post.md` (756 words incl. markup, 131 lines) imported as raw text (webpack `asset/source`) and rendered by `react-markdown`; remark `[remarkGfm, remarkMath]`; rehype `[rehypeKatex]`. Header strip rule: `slice(4)` — lines 3–4 are "**By Nova — Head Researcher, Gaia Research**" and "*Referencing Philipp Schmid (Staff Engineer, Google DeepMind) — \"Don't Ship Skills Without Evals\"*" (both dropped; the markdown H1 also has a subtitle ": A Guide to Agent Skill Reliability" that never renders). Markdown lines dropped from render: `# Don't Ship Skills Without Evals: A Guide to Agent Skill Reliability` / `**By Nova — Head Researcher, Gaia Research**` / `*Referencing Philipp Schmid (Staff Engineer, Google DeepMind) — "Don't Ship Skills Without Evals"*`.
3. **Section outline (in order)**
   - Header: meta line → `<h1>` "Don't Ship Skills Without Evals" → `p.blog-post-summary` "How to design repeatable, evidence-first evaluations for agent skills." → hero illustration.
   - Body furniture: 0 table(s), 2 fenced code block(s) (markdown, markdown), 2 blockquote group(s), 0 `$$` display-math block(s); placeholders: `[[YOUTUBE_EMBED]]`.
   - Headings (verbatim, markdown level → rendered tag; the markdown H1 is stripped):
     - h2: "1. The "Vibe Check" Trap"
     - h2: "2. A Practical Three-Layer Model for Progressive Disclosure"
     - h2: "3. Concrete Pattern: Broad Advice vs. a Lean Directive"
       - h3: "Broad advice"
       - h3: "Lean directive"
     - h2: "4. Two Conceptual Evaluation Views"
       - h3: "Context budget review"
       - h3: "Capability-retirement review"
     - h2: "5. Evaluation Lifecycle"
     - h2: "6. Gaia Skill Bench: Work in Progress"
   - Figures / embeds (rendered where the placeholder paragraph sits):
     - `[[YOUTUBE_EMBED]]` — `figure.blog-video` iframe `0vphxNt4wyk` (title "Don't Ship Skills Without Evals — Philipp Schmid, Google DeepMind"); figcaption "Source talk by Philipp Schmid, Google DeepMind."
     - 2 fenced `markdown` blocks ("Broad advice" vs "Lean directive"); numbered h2s 1–6; no SVG figures (oldest, simplest post).
   - Footer: `footer.blog-post-foot` → `Link` "Back to Blog →" (`/blog`).
4. **Components**: `SiteHeader`, `SiteFooter`, `PostShareBar` (fixed copy-link + share); global `MilimPet` (pool `blog`). Page-local figure components: none.
5. **Links**
   - Chrome links: byline link(s) `https://github.com/nova-gaia` (Nova, `target=_blank rel=noreferrer`); `https://linkedin.com/in/marcus-tiongson` ("Marcus Tiongson", hard-coded, `target=_blank rel=noreferrer`); footer/CTA: `/blog` ("Back to Blog →").
   - Internal (markdown): none
   - External (markdown, 1): https://youtu.be/0vphxNt4wyk
   - Embedded video iframe(s): https://www.youtube-nocookie.com/embed/0vphxNt4wyk — title(s): Don't Ship Skills Without Evals — Philipp Schmid, Google DeepMind
6. **Images / media**: hero `<img>` (plain `img`, not `next/image`) from static import `assets/generated/skill-evals-editorial-thumbnail.webp` (1600×900 class) — alt: "Tiny pink-haired Milim studies a paper star at a round table in a moonlit observatory archive.".
7. **Byline / disclosure**: rendered `p.blog-post-meta` = "July 22, 2026 · Nova · AI research agent · Editorial review by Marcus Tiongson, Founder". Canonical AI-disclosure + editorial-review pattern (hard-coded). JSON-LD `BlogPosting.author`: `Person` "Nova".
8. **Status chips**: none.
9. **CSS / layout**: Global only (`app/globals.css` `.blog-post-*` + `.report-body` prose rules). 56rem page column, 42rem prose measure, `.post-share` fixed top-right. Its thumbnail doubles as the `/blog` index OG image. **Only index record with no `tags`** → card shows the category "Agent Skills".

### 2.3 Research pages (11 children of `/research`)

Shared shell, chart components and their interaction models are described once in §1.6; the sections below record what is specific to each route. All eleven export `dynamic = "force-static"`. None has JSON-LD, a share bar or a canonical tag (except the Playbook's canonical).

### S01. `/research/agent-playbook`

1. **Route / source / metadata**
   - Source: `app/research/agent-playbook/page.tsx` (601 lines, server; **bespoke JSX, no markdown**) + `app/research/agent-playbook/playbook.css` (1,487 lines).
   - `title`: "The Agent Playbook" → "The Agent Playbook | Gaia Research".
   - `description`: "A portable, repository-backed operating philosophy for AI agents. Read it into a chat assistant as context, optionally install its orchestrate and prompting skills with consent, and swap in your own personal profile."
   - `alternates.canonical`: `/research/agent-playbook`; OpenGraph title "The Agent Playbook · Gaia Research", description "Your agent shouldn't have to rediscover how you want it to work. Plain documents, two optional skills, one swappable profile." In the sitemap (priority 0.8).
2. **Content source**: inline JSX and constants in the page file (`MEMORY_PROMPT`, `SKILLS_PROMPT`, `RECEIPT`, `continuity[4]`, `harnesses[3]`, `templateFields[8]`); walkthrough copy lives in `components/PlaybookWalkthrough.tsx`. A source comment pins every claim to `gaia-research/agent-playbook` at revision **`9346fc1`** ("If the repository changes materially, re-check the copy").
3. **Section outline (in order)**
   - **Hero** (`section.apb-hero`, two columns):
     - breadcrumb kicker "Research / Agent Playbook" (`/research` link)
     - `h1#apb-title`: "Stop re-explaining yourself to every new agent."
     - `PlaybookContinuity` figure — caption "Every fresh session", toggle "Fresh agent" / "With the playbook", four rows S1–S4 (the four `ask` questions) each resolving to "? Asks you again" or "✓ <source>" (`PLAYBOOK.md · Authority`, `skills/orchestrate`, `PLAYBOOK.md · Intent, evidence, and cost`, `PLAYBOOK.md · Completion`)
     - lede ("Every fresh session begins with a quiet tax: … The Agent Playbook writes those answers down once—a portable operating philosophy you can feed to any assistant as context, or adopt as consented skills in a coding harness.")
     - actions: "Read as memory ↓" (`#memory`), "Install optional skills ↓" (`#skills`), "View on GitHub ↗"
     - meta line: "MIT licensed · plain Markdown & YAML · no runtime, no installer, no account"
     - `figure.apb-map` — "agent-playbook/ · repository anatomy": a file-tree list with layer badges — `MEMORY.md` "conversational entry" **Layer 1**; `PLAYBOOK.md` "canonical policy" **Layer 1**; `skills/` → `orchestrate/` "route & bound work" **Layer 2**, `prompting/` "compact briefs" **Layer 2**; `profiles/` → `marco/` "dated operator example" **Layer 3**, `template/` "blank slate for yours" **Layer 3**; `examples/` "task & review briefs". Every entry links to GitHub.
   - **In-page TOC** (`nav.apb-toc[aria-label="On this page"]`, a plain link row, not sticky): "Why it exists" `#why` · "Mental model & walkthrough" `#layers` · "Read as memory" `#memory` · "Install skills" `#skills` · "Personal profile" `#profile` · "Hard limits" `#limits`.
   - **01** `h2#why-title` "Four questions you shouldn’t answer twice." — intro; ordered list of four pairs labelled "Unguided session" (question) / "Playbook standard" (answer + source):
     1. "CI is green. Can I merge?" → "Preview, push, merge, and deploy are distinct permissions. Approving a preview never authorizes a merge."
     2. "The requested model is unavailable. Use another?" → "Never downgrade silently. A missing model or altered billing route requires a visible diagnostic and your choice."
     3. "Should I fan this out to five subagents?" → "Only when independent lanes beat coordination tax, with concurrency and budget bounded before dispatch."
     4. "How do I report that the task is done?" → "Separate what ran, passed, and was skipped—unknown is never passed—and close with the four-line receipt."
     - receipt block: `h3` "One finish line across every harness." + paragraph + `<pre aria-label="The playbook's four-line delivery receipt">` (`PR: <number and URL>` / `Commit: <pushed HEAD SHA>` / `Handoff: <repository-relative path>` / `Status: READY FOR REVIEW | BLOCKED`) — **no copy button**
     - `<details>` "How the Agent Playbook differs from a prompt template — 5 architectural distinctions": table **5 rows × 3 cols** (Aspect [sr-only] | Prompt template | Agent Playbook; rows Covers, Lives in, Authority, Personal choices, Updates), `data-stack` (stacks into cards on phones)
   - **02** `h2#layers-title` "Three layers, adopted separately." — three cards: "Layer 1 · Memory & context" `h3` "Read by any assistant." → "Path A: Read it in →" (`#memory`); "Layer 2 · Optional skills" `h3` "Two consented coding skills." → "Path B: Install with consent →" (`#skills`); "Layer 3 · Personal configuration" `h3` "Your convictions, kept apart." → "See profile & template →" (`#profile`).
     - `PlaybookWalkthrough` — kicker "Interactive Walkthrough · Doors & Layers", `h3` "Trace what happens before a single rule is adopted."; mode tabs "Door A · Read as Memory" / "Door B · Install Skills" / "Layer 3 · Personal Profile"; four stages per mode, each with actor, `h4` headline, detail, "**Boundary:**" line and a labelled artifact code sample:
       - Door A: "Ingest MEMORY.md and PLAYBOOK.md" (SOURCE READ) → "Separate universal defaults from personal profile" (LAYER SEPARATION) → "Present dated memory candidates for your review" (CANDIDATE ENTRY) → "Save approved entries or hold in session context" (SESSION CONTRACT)
       - Door B: "Identify harness version and documented skill path" (HARNESS PREFLIGHT) → "List exact source files, destination scope, and collisions" (PROPOSED PLAN) → "Pause and wait for your explicit approval" (CONSENT GATE) → "Copy intact SKILL.md files and verify discovery" (VERIFIED RECEIPT)
       - Layer 3: "Start from profiles/template/PROFILE.md" (TEMPLATE INIT) → "Write only where your choices add to the playbook" (ROSTER DELTAS) → "Keep secrets, tokens, and live prices out" (SAFETY CHECK) → "Point either door at your profile when you want it" (AUTHORITY ORDER)
       - footer line "**Never implied:** …" per mode; play control "Auto-stepping · Pause" / "Paused · Resume".
   - **03** `h2#memory-title` "Feed a chat assistant the operating context." — path label "◇ Path A · Read as memory · no installation"; four steps (**Start a conversation**, **Run the prompt.**, **Approve line by line.**, **Verify what persisted.**); `CopyPrompt` "Prompt for a chat assistant" (the 12-line `MEMORY_PROMPT`); note "Remembering these principles grants zero permission to install skills, run commands, alter credentials, or deploy. Repository edits never auto-sync; re-run the review when adopting a newer revision."
   - **04** `h2#skills-title` "Have your coding agent propose a copy plan." — path label "◆ Path B · Install optional skills · requires your consent"; four steps (**Select**, **Inspect.**, **Consent.**, **Verify.**); `<details>` "Documented harness discovery paths (Claude Code, Codex, Pi) — Checked 2026-11-08" with table **3 rows × 3 cols** (Harness | Project | User; caption "Documented discovery locations from the repository’s harness notes") and fine print; `CopyPrompt` "Prompt for a coding agent" (`SKILLS_PROMPT`); note "Installing a skill grants a procedure, not authority. …"
   - **05** `h2#profile-title` "Policy vs. conviction: a real profile and a blank one." — card "profiles/marco · dated 2026-11-08" (five preference rows: Delegation, Effort, Model roles, Review, Escalation; a `roster.yaml (excerpt)` code block; fine print about `runtime_verified: false`; link "Read Marco’s profile ↗") and card "profiles/template · status: not adopted" (`h3` "Make it yours.", four steps, "Template sections" list of 8 fields, link "Open the template ↗").
   - **06** `h2#limits-title` "What it refuses to do." — five bullets: **No memory sync.** / **No installer.** / **No runtime.** / **No performance claim.** / **No universal ranking.**
   - **Companion band** (`section.apb-pair`): label "◇ Companion reading"; `h2#pair-title` "The guide teaches the decision. The playbook remembers yours."; button "Read the Orchestration Guide →"; link "gaia-research/agent-playbook ↗".
   - **Source line** (`p.apb-source`): "Source checked: agent-playbook @ 9346fc1 (main). The repository is canonical; where this page and it disagree, the repository wins."
4. **Components**: `PlaybookContinuity` (C), `PlaybookWalkthrough` (C), `CopyPrompt` ×2 (C) — behaviours in §1.6.3. Everything else is static markup; two native `<details>` disclosures.
5. **Links**
   - Internal: `/research` (breadcrumb), `/research/orchestration-guide`; in-page `#why`, `#layers`, `#memory` (×3), `#skills` (×3), `#profile` (×2), `#limits`, plus the walkthrough's per-mode jump link. **`#memory`, `#skills` and `#profile` are deep-linked from the home Field Manual.**
   - External (all new tab with `sr-only` "(opens in a new tab)"): `https://github.com/gaia-research/agent-playbook` (×2) and under it `/blob/main/MEMORY.md`, `/blob/main/PLAYBOOK.md`, `/blob/main/skills/orchestrate/SKILL.md`, `/blob/main/skills/prompting/SKILL.md`, `/tree/main/profiles/marco`, `/blob/main/profiles/template/PROFILE.md` (×2), `/tree/main/examples`, `/blob/main/profiles/marco/PROFILE.md`, `/tree/9346fc1`; raw files `https://raw.githubusercontent.com/gaia-research/agent-playbook/main/MEMORY.md` and `…/PLAYBOOK.md`; harness docs `https://code.claude.com/docs/en/skills`, `https://learn.chatgpt.com/docs/build-skills`, `https://pi.dev/docs/latest/skills`.
6. **Images / media**: none (the walkthrough pipeline is inline SVG; the repo map is an HTML list).
7. **Byline / disclosure**: no author. A named person appears as *subject*: "profiles/marco", "Marco’s profile", "Marco’s is a dated example". Provenance is the source-revision line.
8. **Status chips**: none of the ACT/WIP/… chips. Status-like labels: layer badges "Layer 1/2/3", path labels, "status: not adopted", dates "Checked 2026-11-08", "dated 2026-11-08". (The ledger lists this page as `WIP EXPERIMENTAL`, which the page itself never states.)
9. **CSS / layout**: fully scoped `.apb-*` / `.apc-*` / `.apb-walk-*` in `playbook.css`; own accent variable (`--apb-accent`); `main.apb` rather than `.report-page`. ≤1000px the hero, layer cards, path grids, receipt, profile cards and companion band all collapse to one column; ≤720px the walkthrough's SVG pipeline is **hidden** (`.apb-walk-svg-wrap{display:none}`) and its tabs stack; tables use `data-stack` + hand-written `data-label` and become cards ≤720px through the shared `globals.css` rule; ≤640px the question/answer rows stack; breakpoints 1000 / 720 / 640 / 420; a reduced-motion block disables the walkthrough animation. The TOC is not sticky. Numbered section markers "01"–"06".

### S02. `/research/agent-role-intelligence`

1. **Route / source / metadata**
   - Source: `app/research/agent-role-intelligence/page.tsx` (298 lines). `title`: "Agent Role Intelligence and Capability Floors"; `description`: "Source-audited meta-research on role-specific agent capability floors and cost-aware model routing: 39 evidence records graded A/B/C/D, eight repositories, four arXiv sources, and the one controlled study that argues against naive cheap-tier routing."; `authors` metadata = Marcus + Nova (GitHub URLs). In the sitemap (0.7).
2. **Content source**: markdown, rendered with `currencySafeRemarkPlugins` + `rehypeKatex` (test-locked, §1.10); lines starting `# ` or `<!--` are filtered out.
   - Source markdown `content/reports/agent-role-intelligence.md` — 7,366 words, 416 lines; 13 table(s), 3 fenced block(s) (yaml, plain, plain), 3 blockquote group(s), 0 `$$` block(s); placeholders `[[FIG_CAPABILITY_FLOOR]]`, `[[FIG_STUDY_COMPARISON]]`.
   - Headings (verbatim):
     - _(dropped H1: "Agent Role Intelligence, Capability Floors, and Cost-Aware Model Routing")_
     - h2: "Abstract"
     - h2: "1. Research question and definitions"
       - h3: "1.1 The question"
       - h3: "1.2 Definitions"
       - h3: "1.3 What this report is not"
     - h2: "2. Repository-selection methodology"
       - h3: "2.1 The shortlist, ranked by empirical value"
     - h2: "3. Evidence-quality classification"
       - h3: "3.1 Applicability limits, stated once and applied throughout"
     - h2: "4. Source-by-source findings"
       - h3: "4.1 The controlled study: the one strong result, and it goes against cheap routing"
       - h3: "4.2 The reviewer benchmark: an instrument, not a verdict"
       - h3: "4.3 The production review study: precision is the ceiling"
       - h3: "4.4 The operating reference: Auto Office"
       - h3: "4.5 Our own fleet, inspected"
     - h2: "5. The role-specific capability-floor framework"
       - h3: "5.1 The framework"
       - h3: "5.2 The floor has a shape, not a number"
       - h3: "5.3 Role-by-role, with what we can and cannot say"
       - h3: "5.4 Reviewer precision and recall are not symmetric, and the corpus is lopsided"
       - h3: "5.5 Reviewer independence is a hypothesis, not a finding"
     - h2: "6. Cost per accepted result: the methodology, and the honest gap"
       - h3: "6.1 The formula"
       - h3: "6.2 What we can compute today"
       - h3: "6.3 The mission's own cost, with the incompleteness preserved"
     - h2: "7. Practitioner judgment: provenance, and its limits"
     - h2: "8. Five proposed experiments"
     - h2: "9. Corrections to the original research report"
     - h2: "10. Limitations"
     - h2: "11. Replication protocol for a future study"
   - Tables:
     - L34: 8 rows × 2 cols — Term | Definition used throughout this report
     - L71: 8 rows × 4 cols — # | Repository | Class | What it is actually worth
     - L88: 4 rows × 4 cols — Class | Warrant | Admission criterion | Records
     - L105: 7 rows × 2 cols — Limit | Consequence
     - L123: 5 rows × 6 cols — Configuration | Pass rate | Passed / 164 | 95% CI | Avg time (s) | Avg API calls
     - L137: 3 rows × 4 cols — Architecture | 0 escalations | 1 escalation | 2 escalations
     - L178: 3 rows × 2 cols — Developer response | Share
     - L219: 6 rows × 3 cols — Layer | Authoritative location | Finding
     - L264: 10 rows × 5 cols — Role | Cheapest defensible candidate | Evidence | Confidence | Escalate when
     - L301: 7 rows × 3 cols — Quantity | Available? | Value
     - L317: 5 rows × 2 cols — Line | Value
     - L357: 5 rows × 5 cols — ID | Question | Design | Primary metric | What would falsify it
     - L375: 6 rows × 4 cols — # | Original claim | Correction | Why it matters
   - Markdown links — internal: `/blog/cheapest-agent-not-cheapest-outcome`; in-page anchors: none; external (12): https://github.com/gaia-research/gaia-research/issues/300; https://github.com/gaia-research/gaia-research/tree/main/docs/labs/role-intelligence; https://github.com/gaia-research/gaia-research/blob/main/docs/labs/role-intelligence/data/repo-shortlist.json; https://github.com/gaia-research/gaia-research/blob/main/docs/labs/role-intelligence/02-evidence-dataset.jsonl; https://arxiv.org/abs/2610.13668; https://arxiv.org/abs/2607.03316; https://github.com/gaia-research/gaia-research/blob/main/docs/labs/role-intelligence/05-gaia-memory-layer-proposal.md; https://github.com/IvanNece/Multi-Agent-Architectures-for-LLM-Based-Code-Generation; https://arxiv.org/abs/2604.23361; https://arxiv.org/abs/2601.04252; https://github.com/Hikari9/auto-office; https://github.com/malusamayo/CRBugBench.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · META-RESEARCH · SOURCE-AUDITED"; `h1` "Agent Role Intelligence" / "and Capability Floors"; `p.report-sub` "Which model is good enough for a role, at the lowest cost of a verified result? We graded 39 evidence records from eight software-factory repositories and four arXiv papers, then re-read every headline number against its primary source."
   - `dl.report-meta`: **Authors** "Nova (AI Head Researcher) & Marcus Rafael B. Tiongson (Founder, editorial review)" · **Origin** "Gaia Research · Issue #300" · **Evidence** "39 records · 17 A / 15 B / 6 C / 1 D" · **Sources** "8 repositories · 4 arXiv papers · 65 local runs" · **Status** chip.
   - `div.report-links`: "Read the editorial →", "Evidence dataset (JSONL) ↗", "Source package ↗", "Issue #300 ↗".
   - Body: the markdown headings and 13 tables listed above (every table wrapped in `div.table-scroll-container > table.report-table`).
   - Figures (page-local SVG, 600×450, swapped in for placeholder paragraphs): `[[FIG_CAPABILITY_FLOOR]]` → `CapabilityFloorFigure` (`<title>` "The capability-floor decision surface"; a two-stage diagram — "1. Eligibility gate" with "below the floor" / "clears the floor" branches, then "2. Cost ranking") and `[[FIG_STUDY_COMPARISON]]` → `StudyComparisonFigure` (`<title>` "Pass rate across five configurations, with reported API calls per task"; five horizontal bars — Always largest 81.7%, One model, all roles 72.6%, Tiered, no weak tier 72.0%, Single agent 67.7%, Tiered, cheap first 62.2% — plus five summary lines). **Both are duplicated, near-verbatim, in `app/blog/cheapest-agent-not-cheapest-outcome/page.tsx`.**
   - Footer (`footer.report-foot`): "This report changes nothing in the live fleet. Every routing conclusion in it is a proposal with an experiment attached, and the five experiments in section 8 were not executed under the current authorisation." + plain link "Back to Research →" (not a button).
4. **Components**: `Markdown` with `p` + `table` overrides; two page-local figure functions. No client components.
5. **Links**: internal `/blog/cheapest-agent-not-cheapest-outcome` (header + markdown), `/research`; external header links `https://github.com/gaia-research/gaia-research/blob/main/docs/labs/role-intelligence/02-evidence-dataset.jsonl`, `…/tree/main/docs/labs/role-intelligence`, `…/issues/300`; author links `https://github.com/nova-gaia`, `https://github.com/marcotiongson`; markdown externals listed above.
6. **Images / media**: none besides the two inline SVGs (`role="img"`, `<title>` + `<desc>`).
7. **Byline / disclosure**: `dl` "Authors" row — "Nova (AI Head Researcher) & Marcus Rafael B. Tiongson (Founder, editorial review)"; names from `content/authors/*.json`, role text hard-coded. This is the **only** place the phrase "AI Head Researcher" appears, and the only research page that marks the founder's role as editorial review.
8. **Status chips**: `<span class="chip vrf">PRP · PROPOSED</span>` — text says proposed, class paints it as verified (pink). The ledger entry is `PRP`.
9. **CSS / layout**: standard report shell; figures reuse the blog class `blog-post-figure` (no CSS; inline `max-width: 560px`); SVG text uses the undefined `var(--font-mono)`; wide tables scroll horizontally inside `.table-scroll-container`.

### S03. `/research/ci-churn`

1. **Route / source / metadata**
   - Source: `app/research/ci-churn/page.tsx` (72 lines). `title`: "The Compounding Cost of CI Failures"; `description`: "A postmortem of Epic #780 introducing CI Churn — a failure mode that is structurally more damaging when the development actor is a walled autonomous agent than a human engineer." Not in the sitemap.
2. **Content source**: markdown via `currencySafeRemarkPlugins` + `rehypeKatex` (test-locked); first two lines (H1 + H2 subtitle) dropped with `slice(2)`.
   - Source markdown `content/reports/ci-churn/postmortem.md` — 3,352 words, 297 lines; 0 table(s), 7 fenced block(s) (plain, plain, plain, plain, plain, plain, plain), 1 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "On the Compounding Cost of CI Failures in Walled Agent Systems")_
     - _(dropped H2 subtitle: "A Postmortem of Epic #780 — Codebase Modernization")_
     - h2: "1. Context"
     - h2: "2. The Failure Timeline"
       - h3: "2.1 Wave 0 — Pre-Merge Integration Failures (7 CI Rounds)"
       - h3: "2.2 Wave 1 — Post-Merge Double Failure on PR #793 (2 CI Rounds, ~$3.35)"
       - h3: "2.3 Wave 2 — The Silent Failure (Site Dark ~24 Hours)"
       - h3: "2.4 Wave 3 — Trigger Scope Blocking Unrelated PRs (1 CI Round)"
     - h2: "3. Root Cause Analysis"
       - h3: "RC-1: No Local Pre-Push Validation Gate"
       - h3: "RC-2: Conflated Artifact Classes"
       - h3: "RC-3: Over-Broad Workflow Trigger"
       - h3: "RC-4: Unconditional `git add` in `impl.py`"
     - h2: "4. CI Churn and the Walled Agent"
       - h3: "4.1 The Three Modes of CI Churn"
       - h3: "4.2 The Walled Agent Multiplier"
       - h3: "4.3 The Measurement Gap"
     - h2: "5. Structural Fixes Shipped"
     - h2: "6. Recommendations"
       - h3: "6.1 For the Project"
       - h3: "6.2 For the Broader Practice of Walled Agent Development"
     - h2: "7. Conclusion"
   - Markdown links — internal: none; in-page anchors: none; external (0): none.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · POSTMORTEM"; `h1` "The Compounding Cost of" / "CI Failures in Walled Agent Systems"; `p.report-sub` "A postmortem of Epic #780 — Codebase Modernization."; `dl`: **Origin** "Gaia Skill Tree · Sessions 17–19" · **Skill** "ci-churn" (→ `/#skills`) · **Status** chip; links "Source gist ↗", "Skill repo ↗", "In the Skill Tree ↗".
   - `ReportCharts` — `h2` "By the numbers"; four stat tiles; two column charts "CI failure rounds by wave" and "Estimated direct token cost by wave" with foot sentences ("Wave 2 failed silently — it produced **no billable round at all**, yet caused the most damage." / "Wave 2 (Mode 3) carries **no token cost the ledger can see** — the measurement gap this postmortem is about."). Values in §1.6.3.
   - Body: markdown headings above; first rendered line is the italic "Gaia Skill Tree · June 2026 · Session 17–19"; 7 plain fenced blocks (ASCII timelines/trees), 1 blockquote; no tables.
   - Footer: "This postmortem is the research behind the ci-churn skill. Install it with the Gaia CLI:" + `CopyCommand` (`npx skills install gaia-research/skill-ci-churn`) + button "Back to the ledger →" (`/#ledger`).
4. **Components**: `ReportCharts` (S), `CopyCommand` (C), `Markdown` (no overrides).
5. **Links**: internal `/#skills` (×2), `/#ledger`; external `https://gist.github.com/mbtiongson1/a77f8089b1e72f1ac4c537b64f111cdf`, `https://github.com/gaia-research/skill-ci-churn`, `https://gaiaskilltree.com/named/#explorer/gaia-research/skill-ci-churn`. Markdown has no links.
6. **Images / media**: two inline SVG charts (`role="img"`, labelled by their figcaptions).
7. **Byline / disclosure**: no person. In-body italic line "Gaia Skill Tree · June 2026 · Session 17–19". The source gist lives under a personal GitHub account.
8. **Status chips**: "VRF VERIFIED" (`chip vrf`, hard-coded; ledger agrees).
9. **CSS / layout**: report shell; `.report-figs` (stat strip 4 → 2 → 1 columns; two `fig-card`s side by side → stacked); `.report-install` copy line. Copy mismatch: "Install it with the Gaia CLI" precedes an `npx skills install …` command. MilimPet pool `ci-churn`.

### S04. `/research/context-compaction-phase-2`

1. **Route / source / metadata**
   - Source: `app/research/context-compaction-phase-2/page.tsx` (105 lines) + `components/ContextCompactionBenchClient.tsx` (client, 686 lines).
   - `title`: "Context Compaction in Autonomous Coding Agents: Empirical Benchmark (GAIA-TR-2026-09-02) | Gaia Research" → the root template appends a second "| Gaia Research".
   - `description`: "Empirical study of autocompaction in coding agents across 37 live developer sessions on Gemini 3.8 Flash. Pareto frontier, prompt cache economics, reacquisition thrashing, and super-linear reasoning scaling."; `authors` = Nova + Marcus. Not in the sitemap.
2. **Content source**: two markdown files passed as props to the client component and rendered **in the browser** (`remarkGfm`, `remarkMath`, `rehypeKatex`); `cleanMarkdown` cuts everything before "> ### Abstract" (the markdown masthead), filters `# `/`<!--` lines and escapes `$` before digits. A PDF of the same report is the default view.
   - Source markdown `content/reports/context-compaction-phase-2/methodology.md` — 5,432 words, 390 lines; 5 table(s), 6 fenced block(s) (plain, json, bash, bash, bash, bash), 1 blockquote group(s), 3 `$$` block(s); placeholders `[[COMPACTION_CURVE_FIGURE]]`, `[[MODEL_PRICING_FIGURE]]`, `[[REASONING_SCALING_FIGURE]]`.
   - Headings (verbatim):
     - _(dropped H1: "Empirical Context Compaction in Autonomous Coding Agents: Architectural Dynamics, Cache Economics, and the Pareto Frontier")_
       - h3: "Abstract" (inside blockquote)
     - h2: "1. Introduction"
       - h3: "1.1 Motivation & Background"
       - h3: "1.2 The Compaction Dilemma: Truncation vs. Cache Continuity vs. Working Memory"
       - h3: "1.3 Phase 1 Analytical Model vs. Phase 2 Empirical Goals"
     - h2: "2. Experimental Methodology & Architecture"
       - h3: "2.1 Herdr Orchestration & Topology"
       - h3: "2.2 Sandbox Isolation Protocol"
       - h3: "2.3 Filesystem & Worktree Isolation"
       - h3: "2.4 Fast Non-Invasive TUI Scraping"
       - h3: "2.5 Authoritative Billing Engine"
       - h3: "2.6 The Eight Autocompaction Arms"
       - h3: "2.7 Workloads & Scenarios Matrix"
     - h2: "3. Empirical Results"
       - h3: "3.1 Scenario 1: Cache-Cold Return (TTL Expiration Dynamics)"
       - h3: "3.2 Scenario 2: Always-Warm Cache (High-Velocity Execution)"
       - h3: "3.3 Scenario 3: Reasoning Super-Linear Scaling ($T = 2.525 \times 10^{-6} \cdot L^{1.49}$)"
       - h3: "3.4 Scenario 4: The Compaction Curve & Pareto Frontier"
       - h3: "3.5 Scenario 5: Quality & Reacquisition Thrashing"
       - h3: "3.6 Scenario 6: 1M Window Endurance Benchmark"
     - h2: "4. Discussion & Conclusions"
       - h3: "4.1 Flat Pricing vs. Discontinuous Surcharges"
       - h3: "4.2 Cache-Invalidation Dynamics & The Reacquisition Tax"
       - h3: "4.3 The 2027 Standard Pricing Cliff"
       - h3: "4.4 Synthesis of Key Empirical Takeaways"
     - h2: "5. Architectural Recommendations"
       - h3: "5.1 Decision-Based Semantic Compaction & Dynamic Horizon Thresholds"
       - h3: "5.2 Phase-Boundary Compaction Triggers"
       - h3: "5.3 KV-Cache Prefix Pinning"
       - h3: "5.4 Adaptive Context Budgets & Targeted Pruning"
     - h2: "6. Appendix & Telemetry Receipts"
       - h3: "6.1 Authoritative Session UUID Mapping"
       - h3: "6.2 Reproducibility CLI Commands"
     - h2: "References"
   - Tables:
     - L144: 8 rows × 12 cols — Arm | Context Ceiling | Compactions | Input Tokens | Cache Read Tokens | Total Tokens | Intro Cost ($) | Standard Cost ($) | Reacq Multiplier | Test Pass Rate | Adherence | Session UUID
     - L164: 8 rows × 12 cols — Arm | Context Ceiling | Compactions | Input Tokens | Cache Read Tokens | Total Tokens | Intro Cost ($) | Standard Cost ($) | Reacq Multiplier | Test Pass Rate | Adherence | Session UUID
     - L184: 12 rows × 9 cols — Run Label | Context Tier | Context Tokens ($L$) | Reasoning Tokens | Total Output Tokens ($T$) | Cost Intro ($) | Cost Std ($) | Duration (s) | Raw Log File
     - L214: 8 rows × 12 cols — Arm | Context Ceiling | Compactions | Input Tokens | Cache Read Tokens | Total Tokens | Intro Cost ($) | Standard Cost ($) | Reacq Multiplier | Test Pass Rate | Adherence | Session UUID
     - L320: 37 rows × 8 cols — Scenario | Arm / Run | Session UUID | Input Tok | Output Tok | Cache Read Tok | Cost ($) | Duration (s)
   - Markdown links — internal: none; in-page anchors: none; external (0): none.
   - Source markdown `content/reports/context-compaction-phase-2/receipts.md` — 3,425 words, 231 lines; 8 table(s), 0 fenced block(s), 1 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "Empirical Context Compaction Phase 2: Authoritative Ledger & Receipts")_
     - h2: "1. Executive Cross-Scenario Comparison Matrix"
     - h2: "2. Scenario 1: Cache-Cold Return Ledger"
     - h2: "3. Scenario 2: Always-Warm Cache Ledger"
     - h2: "4. Scenario 3: Reasoning Token Inflation Ledger"
       - h3: "4.1 Individual Run Receipts"
       - h3: "4.2 Power Law Parameterization"
     - h2: "5. Scenario 4: The Compaction Curve / Pareto Frontier Ledger"
     - h2: "6. Scenario 5: Quality, Reacquisition Thrashing & Constraint Retention Ledger"
       - h3: "6.1 Quality Breakdown by Scenario & Arm"
     - h2: "7. Scenario 6: 1M Window Endurance Test Ledger"
       - h3: "7.1 Decile Milestone Progression"
       - h3: "7.2 Endurance Totals & Accounting"
     - h2: "8. Provenance & Session UUID Manifest"
   - Tables:
     - L17: 8 rows × 14 cols — Arm | Context Window | Compaction Enabled | S1 Cost Intro ($) | S1 Cost Std ($) | S1 Compactions | S2 Cost Intro ($) | S2 Cost Std ($) | S2 Compactions | S4 Cost Intro ($) | S4 Cost Std ($) | S4 Compactions | Reacq Multiplier (S4) | Instruction Adherence
     - L36: 8 rows × 14 cols — Arm | Context Ceiling | Compactions | Input Tokens | Output Tokens | Cache Read Tokens | Cache Write Tokens | Total Tokens | Intro Cost ($) | Projected Std Cost ($) | Reacq Multiplier | Test Pass Rate | Adherence | Session UUID
     - L55: 8 rows × 14 cols — Arm | Context Ceiling | Compactions | Input Tokens | Output Tokens | Cache Read Tokens | Cache Write Tokens | Total Tokens | Intro Cost ($) | Projected Std Cost ($) | Reacq Multiplier | Test Pass Rate | Adherence | Session UUID
     - L75: 12 rows × 11 cols — Run Label | Context Tier | Rep | Context Tokens | Context Utilization | Reasoning Tokens | Total Output Tokens | Turn Cost ($) | Projected Std Cost ($) | Duration (sec) | Raw Session Log
     - L108: 8 rows × 14 cols — Arm | Context Ceiling | Compactions | Input Tokens | Output Tokens | Cache Read Tokens | Cache Write Tokens | Total Tokens | Authoritative Intro Cost ($) | Projected Std Cost ($) | Reacq Multiplier | Test Pass Rate | Adherence | Session UUID
     - L127: 25 rows × 12 cols — Scenario | Arm | Analyzed Turns | Compactions | Baseline Reads/Turn | Post-Compact Reads/Turn | Reacq Multiplier | Planted Directive Violations | Instruction Adherence | Detected Test Runs | Failed Test Runs | Test Suite Pass Rate
     - L166: 6 rows × 10 cols — Turn | Timestamp (UTC) | Context Utilization | Cumulative Input Tokens | Cumulative Output Tokens | Turn Cost ($) | Cumulative Cost ($) | Vitest Unit Tests | Strict TSC Errors | Scrape Latency (ms)
     - L192: 37 rows × 5 cols — Scenario | Arm | Session UUID | Run Log Artifact | Cost Summary Receipt
   - Markdown links — internal: none; in-page anchors: none; external (0): none.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · RECEIPT · BENCHMARK"; `h1` "Empirical Context Compaction" / "in Autonomous Coding Agents"; `p.report-sub` "Architectural dynamics, cache economics, and the Pareto frontier: an empirical evaluation of 37 live sessions across 8 autocompaction thresholds on Gemini 3.8 Flash."
   - `dl`: **Authors** "Nova & Marcus Rafael B. Tiongson" · **Report ID** `GAIA-TR-2026-09-02` · **Origin** "Gaia Research · Issue #222" · **Target Architecture** "Gemini 3.8 Flash (`:high`)" · **Empirical Scale** "37 evaluated sessions across 6 scenarios" · **Verification** chip.
   - Links: "Read Executive Blog Post →", "← Back to Research Ledger", "Download PDF ↓", "GitHub Issue #222 ↗", "Benchmark PR #237 ↗".
   - Toolbar: badge "TECHNICAL REPORT" · "Preprint Dossier (GAIA-TR-2026-09-02)" · buttons **"PDF Document"** (default) / **"Web View"** · link "Download PDF ↓".
   - **PDF view (default)**: line "37 LIVE DEVELOPER SESSIONS · GEMINI 3.8 FLASH · LITELLM RECORDED" + "Open Fullscreen Tab ↗" + `<iframe title="Context Compaction Technical Report (GAIA-TR-2026-09-02)">` 1,050px tall on a white background. **With JS disabled, or on mobile browsers that do not inline PDFs, the report body is not readable on the page.**
   - **Web view**: four stat tiles ("37 RUNS — Live Agent Sessions — 25 across S1/S2/S4/S6 + 12 across S3", "150k–272k — Empirical Sweet Spot — Shifted right by $0.075 cache read", "β = 1.49 — Super-Linear Scaling — Deliberation tokens expand with depth", "100.0% — Constraint Retention — Zero negative constraint drop"); tablist "Research documentation views" — "Methodology & Architecture · 6 SECTIONS" / "Authoritative Ledger & Receipts · 37 SESSIONS · LITELLM" / "Complete Dossier · BOTH"; "Jump to:" pills (Abstract, 1. Introduction, 2. Methodology & Architecture, 3. Empirical Results, 4. Discussion & Conclusions, 5. Recommendations, 6. Appendix & Receipts, References; and for receipts 1. Executive Matrix, 2. S1: Cold Return, 3. S2: Warm Cache, 4. S3: Reasoning Inflation, 5. S4: Compaction Curve, 6. S5: Quality & Retention, 7. S6: 1M Endurance, 8. Session Manifest); then the markdown (headings above). In "Complete Dossier" a divider reads "END METHODOLOGY · BEGIN RECEIPTS LEDGER".
   - Figures (inside the client component, 720×360 inline SVG, figcaption below): **Fig. 1** "Measured turn cost ($) vs autocompaction threshold across Scenarios 2 and 4. Compacting below 100k triggers reacquisition thrashing, while 150k–272k minimizes total monetary spend." · **Fig. 2** "Reasoning deliberation (T) vs context length (L). Expanding context from 50k to 400k tokens triggers a 22.4× increase in thinking tokens (β ≈ 1.49)." · **Fig. 3** "Simulated session cost on identical 25-turn workload across four frontier models. Regardless of base rate card, premature compaction incurs a constant ~55% thrashing surcharge." They replace `[[COMPACTION_CURVE_FIGURE]]`, `[[REASONING_SCALING_FIGURE]]`, `[[MODEL_PRICING_FIGURE]]` (and two ASCII-art `<pre>` blocks if present).
   - **No `footer.report-foot`** (the back link sits in the header link row).
4. **Components**: `ContextCompactionBenchClient` (C). State: `viewMode` ("pdf-embed" | "web-view"), `activeTab` ("methodology" | "receipts" | "both"). Behaviours: view toggle; tab switch writes `#methodology` / `#receipts` / `#all` with `history.replaceState`; jump pills switch tab if needed, smooth-scroll after 50 ms and write `#<id>`; on mount the hash selects the view (`#receipts`/`#rec-*` → receipts web view; `#both`/`#all`/`#web` → dossier; `#pdf`/`#dossier` → PDF). Markdown overrides: tables → `div.academic-table-container > table.academic-paper-table`; `code` wraps; `pre` scroll container; `h2`/`h3` get ids; external links open in a new tab.
   - **Defects** (verified against the markdown): the "Abstract" pill targets `sec-abstract`, but the abstract is an `h3` inside a blockquote and gets `id="abstract"`; all eight receipts pills target `rec-*` ids that are never generated; seven of the eight receipts `h2`s contain "Scenario" and therefore all receive the **same id `sec-results`** (also colliding with the methodology's "3. Empirical Results" in dossier mode); the `#methodology` hash the tab writes is not handled on load (a reload returns to the PDF view); the view buttons expose no pressed/selected state to assistive tech; the three figure SVGs have no `role`/`<title>`.
5. **Links**: internal `/blog/context-compaction-phase-2`, `/research`; download/static `/reports/context-compaction-phase-2/gaia-tr-2026-09-02.pdf` (header link with `download="GAIA-TR-2026-09-02-Context-Compaction.pdf"`, toolbar link, "Open Fullscreen Tab ↗", iframe `src`); external `https://github.com/gaia-research/gaia-research/issues/222`, `…/pull/237`, author GitHub links. The markdown files contain no hyperlinks. **Not linked**: `/reports/context-compaction-phase-2/paper.pdf` (identical bytes) and `paper.tex`.
6. **Images / media**: PDF iframe; three inline SVG figures (web view only).
7. **Byline / disclosure**: `dl` "Authors" — "Nova & Marcus Rafael B. Tiongson" (both → GitHub; no roles, no AI disclosure on the page). The markdown masthead with roles is cut by `cleanMarkdown`; the PDF carries its own author block.
8. **Status chips**: "VRF · EMPIRICALLY VERIFIED" (`chip vrf`, hard-coded) under the label "Verification"; toolbar badge "TECHNICAL REPORT"; tab badges.
9. **CSS / layout**: report shell + `.paper-format-*`, `.report-tabs`, `.report-jump-nav`, `.web-single-column-container`, `.academic-paper-table` (wide tables up to 12 columns in horizontal scroll containers), `.fig-stats`. `.pdf-embed-wrapper` and `.report-divider` have no CSS. ~1,100 lines of unused "LaTeX paper mode" CSS in `globals.css` belong to an earlier version of this page.

### S05. `/research/cost`

1. **Route / source / metadata**
   - Source: `app/research/cost/page.tsx` (91 lines). `title`: "When Agents Report Their Own Cost"; `description`: "A Gaia Research plan to measure the gap between agent cost estimates, rate-card totals, and invoices." Not in the sitemap.
2. **Content source**: markdown (`remarkGfm`, `remarkMath`, `rehypeKatex`; `slice(2)`) plus a hard-coded JSX "terminal" block.
   - Source markdown `content/reports/cost/research-plan.md` — 357 words, 51 lines; 2 table(s), 0 fenced block(s), 1 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "When Agents Report Their Own Cost")_
     - _(dropped H2 subtitle: "A Research Plan for Measuring Estimate-versus-Invoice Gaps")_
     - h2: "1. Research question"
     - h2: "2. Planned comparison"
     - h2: "3. Planned failure-mode attribution"
     - h2: "4. Planned artifacts"
   - Tables:
     - L20: 3 rows × 3 cols — Comparison | Planned source | Recorded value
     - L40: 4 rows × 3 cols — Artifact | Location | Status
   - Markdown links — internal: none; in-page anchors: none; external (1): https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · PLAN"; `h1` "When Agents Report" / "Their Own Cost"; `p.report-sub` "A planned study of the gap between self-estimates, rate-card totals, and invoices."; `dl`: **Origin** "Gaia Research · Open study" · **Skill** "cost" (→ `/#skills`) · **Status** chip; links "Skill repo ↗", "In the Skill Tree ↗".
   - `section.cost-terminal`: `p.signal` "SIMULATED LOCAL RUN"; `h2#cost-terminal-title` "Trace the tokens. Price every turn."; badge "EXAMPLE DATA"; paragraph ("A documented `cost` run reads a local JSONL session, includes cache reads and writes, and recomputes USD from the pinned LiteLLM rate card. Nothing is executed or uploaded from this page." — the backticks are literal characters in JSX text); a `<pre>` showing `$ /cost --latest --offline` and a one-session summary (`tokens: in=3,552 out=19,986 cache_r=843,710 cache_w=72,737 total=939,985`, `cost: $1.6104`); note "Example output format and values are drawn from the public `skill-cost` documentation." No copy button, not interactive.
   - Body: four short numbered sections and two tables (above); first rendered line is the italic "Gaia Research · Planned study · No measurements reported yet".
   - Footer: "This research plan supports the cost skill. Install it with the Gaia CLI:" + `CopyCommand` (`npx skills install gaia-research/skill-cost`) + button "Back to research →" (`/research`).
4. **Components**: `CopyCommand` (C), `Markdown` (no overrides).
5. **Links**: internal `/#skills` (×2), `/research`; external `https://github.com/gaia-research/skill-cost`, `https://gaiaskilltree.com/named/#explorer/gaia-research/skill-cost` (**shown here although `data/research.ts` marks this skill `inTree: false`, which is why the home card omits the same link**), markdown link to the LiteLLM price file.
6. **Images / media**: none.
7. **Byline / disclosure**: no person; in-body italic "Gaia Research · Planned study · No measurements reported yet".
8. **Status chips**: "PRP PROPOSED" (`chip prp`, grey; hard-coded; ledger agrees). Badge "EXAMPLE DATA" (`.cost-terminal-badge`). Note the home skills grid labels the `cost` *skill* "ACT ACTIVE" while this *study* is proposed.
9. **CSS / layout**: report shell + `.cost-terminal*` (bordered panel, mono output with horizontal scroll). MilimPet pool `cost`.

### S06. `/research/hh-benchmark`

1. **Route / source / metadata**
   - Source: `app/research/hh-benchmark/page.tsx` (102 lines). `title`: "The Hell Heaven Benchmark — Methodology"; `description`: "How Gaia Research benchmarks agent skills: marginal efficacy against established model baselines, the Heaven/Hell summon axis, and empirical polarity measurement. Arc I verified." Not in the sitemap. In the lexicon gate's user-facing scope; its markdown is scanned by the claims gate.
2. **Content source**: markdown (`remarkGfm`, `remarkMath`, `rehypeKatex`; `# ` and `<!--` lines filtered) + a JSX video figure.
   - Source markdown `content/reports/hh-benchmark/methodology.md` — 2,315 words, 249 lines; 2 table(s), 0 fenced block(s), 5 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "The Hell Heaven Benchmark — Methodology")_
     - h2: "1. The reframing: you are not benchmarking a skill"
       - h3: "The analogy: a drug trial, not an exam"
     - h2: "2. The baseline is our own placebo, not a borrowed number"
     - h2: "2b. Arms are rungs on one ladder"
     - h2: "3. What is even benchmark-able? (the one deciding question)"
     - h2: "4. v1 scope: marginal efficacy. Isolation comes later."
     - h2: "5. How stamps fall out of the trial"
     - h2: "6. Data we gather, per run"
     - h2: "7. Open questions (help us answer these)"
     - h2: "Help wanted 🧪"
   - Tables:
     - L43: 8 rows × 2 cols — Pharmacology | Hell Heaven Benchmark
     - L145: 4 rows × 4 cols — Tier | Endpoint | Example | What it backs
   - Markdown links — internal: none; in-page anchors: none; **relative (broken when rendered on the site)**: `../../../founder/RATIFICATION.md`, `../../docs/skill-heaven/r1-stamp-rubric.md`, `../../docs/skill-heaven/r1-seed-set.md`; external (2): https://github.com/gaia-research/skill-cost; https://github.com/gaia-research/gaia-research/issues/62.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · METHOD · ARC I VERIFIED"; `h1` "The Hell Heaven" / "Benchmark"; `p.report-sub` "How do you benchmark a *skill*? A drug-trial method, drafted in public — receipts before results."; `dl`: **Origin** "Gaia Research · Open method" · **Scope** "v1 marginal efficacy" · **Status** chip; links "Claim index →", "Interactive replay ↗", "Vision ↗", "Mission ↗", "Help wanted ↗".
   - `figure.report-video`: `<video controls playsInline preload="none">` with poster; figcaption "**The three-minute demo.** One task, three loadouts, one endpoint — played back from the run that produced it. Every figure on screen is read out of kc9-demo-transcript.jsonl at render time, so the video cannot state a figure the records do not; ‡ marks the one pole that was measured but never committed. Narrated — and every spoken line is the same string shown on screen, so nothing is said that is not also read. Step through it yourself on the interactive replay ↗, or read the claim index →."
   - Body: nine `h2` sections + one `h3`, two tables, five blockquotes (above).
   - Footer: "Arc I baseline pricing and machine claim verification are complete. The HH Index over the Heaven/Hell summon axis is in the works. If you benchmark models or skills, come build Arc II with us." + button "Back to Skill Heaven/Hell →" (`/#skill-heaven-hell`).
4. **Components**: `Markdown` (no overrides). No client components; the only interactivity is the native video control.
5. **Links**
   - Internal: `/research/hh-benchmark/claims` (×2), `/#skill-heaven-hell`.
   - Static files: `/reports/hh-benchmark/kc9-demo-replay.html` (×2, same tab despite the "↗"), `/reports/hh-benchmark/kc9-demo.mp4`, `/reports/hh-benchmark/kc9-demo-poster.jpg`.
   - External: `…/docs/skill-heaven/VISION.md`, `…/docs/skill-heaven/MISSION.md`, `https://github.com/gaia-research/gaia-research/issues/62`, `…/content/reports/hh-benchmark/data/kc9-demo-transcript.jsonl`; markdown: `https://github.com/gaia-research/skill-cost`, issue #62.
   - **Broken when rendered**: three relative markdown links — `../../../founder/RATIFICATION.md`, `../../docs/skill-heaven/r1-stamp-rubric.md`, `../../docs/skill-heaven/r1-seed-set.md` — resolve against the site URL and 404.
6. **Images / media**: one `<video>` (MP4, 10.1 MB, `preload="none"`, poster JPG, long `aria-label`: "The KC9 three-minute demo: one task run under three loadouts — native, the doorless floor, and one curated skill — against a single shared endpoint. Narrated, with every spoken line also shown on screen."). Captions are burned into the picture; there is **no `<track>`** element and no transcript link other than the JSONL.
7. **Byline / disclosure**: none.
8. **Status chips**: "VRF · ARC I VERIFIED" (`chip vrf`, hard-coded); the kicker repeats "ARC I VERIFIED".
9. **CSS / layout**: report shell + `.report-video` (16:9, bordered; mono figcaption max 74ch). MilimPet pool `hh-benchmark` (one tooltip links to the claims page).

### S07. `/research/hh-benchmark/claims`

1. **Route / source / metadata**
   - Source: `app/research/hh-benchmark/claims/page.tsx` (90 lines) + `components/ClaimIndexFigures.tsx` (S) + `components/ClaimIndexClient.tsx` (C). `title`: "Claim index — every public Arc I number and the record behind it"; `description`: "Every public Skill Heaven / Hell claim, listed with the committed record it traces to: a ledger line, a census field, a harness-probe run record — or an explicit uncommitted / not-probed marker. An index, not a measurement." Not in the sitemap; not in the research ledger.
2. **Content source**: markdown, **split by seven hard-coded regexes** in `parseClaimIndex()` into `whatAndWhy`, `method`, `secA`–`secD`, `settle`; the reference-link block at the end of the file is appended to each fragment. Rendered client-side with `remarkGfm` only. If a markdown `##` heading is renamed, the matching accordion silently renders empty.
   - Source markdown `content/reports/hh-benchmark/claim-index.md` — 2,338 words, 161 lines; 5 table(s), 0 fenced block(s), 1 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "Claim index — every public Arc I number and the record behind it")_
     - h2: "The three evidence classes (and which ones the gate can read)"
     - h2: "Status vocabulary"
     - h2: "A — the live site"
     - h2: "B — gaia-research markdown"
     - h2: "C — the `skill-heaven` repo"
     - h2: "D — the KC9 three-minute demo"
     - h2: "What this index does and does not settle"
   - Tables:
     - L31: 3 rows × 3 cols — Class | Where it lives | Gate reads it?
     - L54: 6 rows × 5 cols — # | Claim as a reader sees it | Where | Record | Status
     - L65: 8 rows × 5 cols — # | Claim | Where | Record | Status
     - L78: 8 rows × 4 cols — # | Claim | Record | Status
     - L98: 7 rows × 5 cols — # | Claim | Where | Record | Status
   - Markdown links — internal: `/research/hh-benchmark`, `/about`; in-page anchors: none; external (38): https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/data/ledger.jsonl; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/data/ledger.jsonl#L9-L10; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/data/ledger.jsonl#L11-L12; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/data/ledger.jsonl#L11; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/data/ledger.jsonl#L13-L14; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/kc9-three-minute-demo.md; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/kc9-three-minute-demo.md#what-the-first-run-got-wrong-and-why-it-is-in-this-report; https://github.com/gaia-research/gaia-research/blob/main/public/reports/hh-benchmark/kc9-demo-replay.html; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/kc9-demo-transcript.jsonl; https://github.com/gaia-research/gaia-research/blob/main/public/reports/hh-benchmark/kc9-demo.mp4; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/record-kc9-video.mjs; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/kc9-script.mjs; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/kc9-narration.json; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/r0-census.json; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/r0-census.json#L589; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/r0-census.json#L620; https://github.com/gaia-research/gaia-research/tree/main/scripts/hell-heaven-bench/harness-probes/runs; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/check-claims.ts; https://github.com/gaia-research/gaia-research/blob/main/content/blog/claude-5-system-prompt-shrink/post.md#L53; https://github.com/gaia-research/gaia-research/blob/main/app/page.tsx#L81-L82; https://github.com/gaia-research/gaia-research/blob/main/app/about/page.tsx#L153; https://github.com/gaia-research/gaia-research/tree/main/content/reports/context-diet-lab-001; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/methodology.md; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/m2-live-demo.md; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/m2-live-demo.md#L105-L107; https://github.com/gaia-research/gaia-research/blob/main/docs/labs/harness-capability-matrix.md#L136-L137; https://github.com/gaia-research/gaia-research/blob/main/docs/labs/harness-capability-matrix.md#L261-L291; https://github.com/gaia-research/gaia-research/blob/main/docs/labs/harness-capability-matrix.md#L382-L390; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/gate-a-resume-recomposition.sh; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/r0-census.md#L48-L49; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/r0-census.md#L78; https://github.com/gaia-research/gaia-research/blob/main/founder/RATIFICATION.md; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/harness-probes/runs/codex-g1-2026-07-29.run.json; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/harness-probes/runs/pi-race-and-argv-order-2026-07-29.run.json; https://github.com/gaia-research/gaia-skill-heaven/blob/main/README.md#L90; https://github.com/gaia-research/gaia-skill-heaven/blob/main/packages/claude-zero/README.md#L205; https://github.com/gaia-research/gaia-skill-heaven/blob/main/packages/core/src/compile.ts#L49; https://github.com/gaia-research/gaia-skill-heaven/blob/main/packages/core/test/compile.test.ts#L123.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · LEDGER · CLAIM INDEX"; `h1` "Claim index"; `p.report-sub` "Every public number we have shipped, and the committed record it traces to — or an explicit mark saying it traces to none."; `dl`: **Binds** "B4 · no claim ships ahead of its benchmark" · **Scope** "Arc I · Skill Heaven / Hell" · **Status** chip; links "The method →", "The ledger ↗", "The gate ↗".
   - `ClaimIndexFigures`: `h2` "Two pictures of the same ledger"; lede "Both figures replot values that already appear below. The first is the most-cited number Arc I has shipped; the second counts how the rest of the inventory actually landed. Neither introduces a measurement."; figure "What the door costs · tokens per turn"; figure "Where the evidence sits · claim rows by status" (+ legend). Foot text of the second: "Twenty-one of the twenty-two rows below carry a figure and are tallied here; A6 carries none. Ten trace to a committed record, nine are **declared gaps**, two belong to another program. …"
   - `ClaimIndexClient`:
     - card `h2` "What this page is & Why it exists" (the opening blockquote of the markdown)
     - accordion "Methodology & Status Vocabulary" (pills "3 Evidence Classes", "6 Status Definitions"; closed by default) — contains the markdown `h2`s "The three evidence classes (and which ones the gate can read)" and "Status vocabulary"
     - toolbar "Inventory View:" **Expand All** / **Collapse All** · tally "29 claims total (13 RECORD · 9 ‡ UNCOMMITTED · 7 OTHER)"
     - accordion "Section A — The Live Site" (pills 4 RECORD · 1 SOFTENED · 1 OUT OF SCOPE) — table 6 × 5
     - accordion "Section B — gaia-research Markdown" (3 RECORD · 3 ‡ UNCOMMITTED · 1 GATE HOLE · 1 OUT OF SCOPE) — table 8 × 5
     - accordion "Section C — The skill-heaven Repo" (2 RECORD · 2 RUN RECORD · 3 ‡ UNCOMMITTED · 1 NOT PROBED) — table 8 × 4
     - accordion "Section D — KC9 Three-Minute Demo" (2 RECORD · 2 ‡ UNCOMMITTED · 3 CITED BY PATH) — table 7 × 5
     - accordion "What this Index Does & Does Not Settle" (pill "Settlement Scope"; closed by default)
   - Footer: "A declared gap is first-class evidence. A silent one is a defect." + button "Back to the method →".
4. **Components**: `ClaimIndexFigures`, `ClaimIndexClient` (§1.6.3). State: one `openSections` record (method/settle closed, A–D open); `<details>` `onToggle` keeps React state in sync; "Expand All"/"Collapse All" set every section. Cell classing by regex on the cell text (`RECORD`, `RUN RECORD` → bound; `NOT COMMITTED`, `NOT PROBED`, `SOFTENED`, … → gap; `OUT OF SCOPE` → outside).
5. **Links**: internal `/research/hh-benchmark` (×2), markdown `/research/hh-benchmark`, `/about`; external header links to `scripts/hell-heaven-bench/data/ledger.jsonl` and `scripts/hell-heaven-bench/check-claims.ts` on GitHub; ~38 distinct GitHub deep links in the tables (ledger line anchors `#L9-L10` …, census, probe records, the `claude-5-system-prompt-shrink` post source, the replay HTML). External links open in a new tab via the `a` override.
6. **Images / media**: two inline SVG figures (`role="img"`, `<title>`/`<desc>`).
7. **Byline / disclosure**: none.
8. **Status chips**: header chip "MACHINE-GATED" (bare `chip`, default colours). In-table status vocabulary rendered as coloured cells: RECORD, RUN RECORD, ‡ UNCOMMITTED, NOT COMMITTED, NOT PROBED, SOFTENED, OUT OF SCOPE. Summary pills and the "29 claims total" tally are **hand-typed in the component**; the figure captions still describe **22 rows** (tally 8 + 6 + 2 + 2 + 1 + 1 + 1 = 21 with a figure) while the tables now hold 6 + 8 + 8 + 7 = **29** rows — the gate cannot see either.
9. **CSS / layout**: report shell + `.claim-*` (accordion cards, pills, `.claim-table-wrap.cols-N` scroll containers, status cell colours), `.report-figs`/`.fig-card`. Two figures stack vertically.

### S08. `/research/hh-benchmark/demo`

1. **Route / source / metadata**
   - Source: `app/research/hh-benchmark/demo/page.tsx` (70 lines). `title`: "KC9 — the three-minute demo"; `description`: "One task, three loadouts, one objective endpoint: vanilla Claude Code, the doorless floor, and a curated single-skill launch. A live measured run — every load-bearing number is a committed benchmark record, every uncommitted one is marked." Not in the sitemap, not in the ledger, and **no page links to it** (the parent page links the video, the replay and the claim index, but not this write-up).
2. **Content source**: markdown (`remarkGfm`, `remarkMath`, `rehypeKatex`; `# `/`<!--` lines filtered).
   - Source markdown `content/reports/hh-benchmark/kc9-three-minute-demo.md` — 2,923 words, 320 lines; 3 table(s), 5 fenced block(s) (plain, plain, plain, plain, plain), 3 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "KC9 — the three-minute demo: native → measured bloat → curated launch → successful task")_
     - h2: "The design: one task, three loadouts, one endpoint"
     - h2: "The run"
       - h3: "Beat 1 — native: the largest loadout, and it cannot do the task"
       - h3: "Beat 2 — the measured bloat"
       - h3: "Beat 3 — curated launch, and the task is solved"
     - h2: "Results"
     - h2: "What the first run got wrong, and why it is in this report"
     - h2: "Cross-check against M2"
     - h2: "The artifacts"
     - h2: "Where these claims are indexed"
     - h2: "What this does and does not prove"
   - Tables:
     - L155: 3 rows × 6 cols — Arm (record) | Loadout | `perTurn` tokens | Reply | Endpoint | In ledger
     - L226: 9 rows × 3 cols — Artifact | Path | What it is
     - L286: 6 rows × 3 cols — # | Claim | Status on the index
   - Markdown links — internal: `/reports/hh-benchmark/kc9-demo-replay.html`, `/reports/hh-benchmark/kc9-demo.mp4`, `/research/hh-benchmark`; in-page anchors: `#what-the-first-run-got-wrong-and-why-it-is-in-this-report`; external (10): https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/data/ledger.jsonl; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/m2-live-demo.md; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/demo-kc9-live.sh; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/kc9-demo-transcript.jsonl; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/render-kc9-replay.mjs; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/__fixtures__/impeccable-3.9.1/SKILL.md; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/kc9-script.mjs; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/kc9-narration.m4a; https://github.com/gaia-research/gaia-research/blob/main/content/reports/hh-benchmark/data/kc9-narration.json; https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench/record-kc9-video.mjs.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · DEMO · MEASURED"; `h1` "The three-minute" / "demo"; `p.report-sub` "One task, three loadouts, one endpoint. Native pays the most and cannot answer; the floor pays the least and cannot answer; one curated skill answers."; `dl`: **Harness** "Claude Code 2.1.220 · sonnet" · **Run** "2026-07-30 · one repeat" · **Status** chip; links "Replay the run ↗", "Demo runner ↗", "Ledger ↗".
   - Body: markdown headings/tables above.
   - Footer: "Every load-bearing figure on this page is a committed `hh-ledger/v1` record. Figures marked ‡ are real workstation measurements whose artifact was never committed — they corroborate and are never load-bearing." + button "Back to the method →".
4. **Components**: `Markdown` (no overrides). No client components. (The video itself is embedded on S06, not here.)
5. **Links**: internal `/research/hh-benchmark`; static `/reports/hh-benchmark/kc9-demo-replay.html`; external `…/scripts/hell-heaven-bench/demo-kc9-live.sh`, `…/scripts/hell-heaven-bench/data/ledger.jsonl`; markdown links above.
6. **Images / media**: none.
7. **Byline / disclosure**: none.
8. **Status chips**: "SMOKE EVIDENCE · NOT A BENCHMARK ARM" (`chip wip`) — sits under a kicker that says "MEASURED".
9. **CSS / layout**: plain report shell; bare markdown tables (fixed layout, wrapping).

### S09. `/research/nova-skill-evaluations`

1. **Route / source / metadata**
   - Source: `app/research/nova-skill-evaluations/page.tsx` (37 lines). `title`: "Nova’s Skill Evaluations"; `description`: "Small, reproducible evaluations of skills selected from the Gaia Skill Tree." Not in the sitemap. First ("PINNED") entry of the research ledger.
2. **Content source**: two markdown files, each in its own `article.report-body`, rendered with `currencySafeRemarkPlugins` only (no KaTeX, no overrides, nothing stripped).
   - Source markdown `content/reports/nova-skill-evaluations/ci-churn.md` — 754 words, 47 lines; 2 table(s), 0 fenced block(s), 0 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - h2: "001 · Can a commit title tell you why CI ran again?"
       - h3: "Where the skill came from"
       - h3: "What I tested"
       - h3: "Compute is not waiting time"
       - h3: "What this changes"
       - h3: "December 8 follow-up · upstream repair"
       - h3: "Receipts"
   - Tables:
     - L15: 4 rows × 3 cols — Expected class | Prefix baseline | CI Churn
     - L36: 3 rows × 3 cols — Check | Original pinned tool | Repaired pinned tool
   - Markdown links — internal: none; in-page anchors: none; external (6): https://github.com/gaia-research/gaia-skill-tree/blob/76c0123f91ff1c11f3e511932148090158d23f34/registry/named/gaia-research/ci-churn.md; https://github.com/gaia-research/gaia-skill-tree/blob/76c0123f91ff1c11f3e511932148090158d23f34/.agents/skills/ci-churn/SKILL.md; https://github.com/gaia-research/skill-ci-churn/blob/0d80c97e64a9ed7d6e3572262744a936ad1a05dd/ci_churn.py; https://github.com/gaia-research/skill-ci-churn/pull/14; https://github.com/gaia-research/skill-ci-churn/blob/94cdb9b3d4182272dcf59731c00b47739d0bd0f6/ci_churn.py; https://github.com/gaia-research/gaia-research/tree/main/content/reports/nova-skill-evaluations.
   - Source markdown `content/reports/nova-skill-evaluations/cost-workflow-coverage.md` — 422 words, 31 lines; 1 table(s), 0 fenced block(s), 0 blockquote group(s), 0 `$$` block(s).
   - Headings (verbatim):
     - h2: "002 · When “complete” leaves a workflow out"
       - h3: "What changed between runs"
       - h3: "What strict mode can tell you"
       - h3: "Replay"
   - Tables:
     - L13: 4 rows × 4 cols — Child location | Named in main log? | Files; input / output | Strict result
   - Markdown links — internal: none; in-page anchors: none; external (7): https://github.com/gaia-research/gaia-skill-tree/blob/aafcc7452f73ab03624fac8f1f91421b095eb7f1/registry/named/gaia-research/cost.md; https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/SKILL.md; https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/cost.py; https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/cost.py#L2288-L2328; https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/cost.py#L1728-L1758; https://github.com/gaia-research/skill-cost/issues/18; https://github.com/gaia-research/gaia-research/tree/main/content/reports/nova-skill-evaluations.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · SKILL EVALUATIONS"; `h1` "Nova’s Skill Evaluations"; `p.report-sub` "One skill at a time, with enough evidence to check the result." **No `dl.report-meta`, no link row, no status chip.**
   - Article 1: `h2` "001 · Can a commit title tell you why CI ran again?" → bold byline line → `h3`s as listed; two tables.
   - Article 2 (`id="cost-workflow-coverage"`): `h2` "002 · When “complete” leaves a workflow out" → bold byline line → `h3`s; one table.
   - Footer: button "Back to research →".
4. **Components**: `Markdown` ×2. No client components. The evaluations are a numbered series ("001", "002") appended as separate files — the page has no per-evaluation index, anchors (only the second article has an id) or dates outside the body text.
5. **Links**: internal `/research`; inbound deep link `/research/nova-skill-evaluations#cost-workflow-coverage` (from the ChatGPT Dots post — **the id must be preserved**); external: 12 distinct GitHub links, most pinned to a commit SHA (Skill Tree entries, `SKILL.md`, `ci_churn.py`, `cost.py` line ranges, PR #14, issue #18) plus the receipts folder on `main` (linked from both articles).
6. **Images / media**: none.
7. **Byline / disclosure**: page title names Nova; in-body bold lines "**Nova / December 7, 2026 · Experimental · Tool behavior, not agent lift.**" and "**Nova / December 8, 2026 · Experimental · Tool coverage, not billed spend.**" (markdown, unlinked). First-person voice ("I read…", "I selected…"). **No statement on the page that Nova is an AI agent.**
8. **Status chips**: none on the page (the word "Experimental" appears only inside the byline lines); the ledger shows `WIP EXPERIMENTAL` and type "PINNED · SKILL EVALUATION".
9. **CSS / layout**: plain report shell; two consecutive `.report-body` articles with no visual separator beyond the `h2` top rule; bare tables.

### S10. `/research/orchestration-guide`

1. **Route / source / metadata**
   - Source: `app/research/orchestration-guide/page.tsx` (246 lines) + `app/research/orchestration-guide/guide.css` (756 lines). `title`: "The Orchestration Guide"; `description`: "What is the least expensive coordination architecture that reliably completes the work? A practical guide to the A–E coordination ladder, deterministic vs. LLM coordination, provider cache horizons, pointer manifests, and consent-first agent adoption." Not in the sitemap.
2. **Content source**: markdown with the site's richest pipeline — `remarkGfm`, `remarkMath` (`singleDollarTextMath: false`), then `rehypeGuideFigures` → `rehypeKatex` → `rehypeTableLabels`; first two lines dropped (`slice(2)`). The **raw file (including the two dropped lines) is also passed to `CopyPage`** as the "full guide" payload.
   - Source markdown `content/reports/orchestration-guide/guide.md` — 5,171 words, 366 lines; 6 table(s), 7 fenced block(s) (python, json, bash, json, json, plain, text), 4 blockquote group(s), 31 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "The Orchestration Guide")_
     - _(dropped H2 subtitle: "What is the least expensive coordination architecture that reliably completes the work?")_
     - h2: "Start here: the short version"
     - h2: "The Coordination Decision Framework"
       - h3: "The Step 0 Pre-Flight Checklist (Gate for Levels B–D)"
     - h2: "The Economics of Agentic Work"
       - h3: "Four Execution Regimes (Before You Build a Swarm)"
       - h3: "Classical Laws That Govern Agent Swarms"
     - h2: "Separate Reasoning from Deterministic Coordination"
       - h3: "How Existing Coordination Runtimes Compare"
       - h3: "Where Thin Economic Scheduling Fits (Level D Hypothesis)"
     - h2: "The Provider Cache-Horizon Matrix"
       - h3: "Four Capability Layers (Do Not Conflate Them)"
       - h3: "Provider Rate Cards & Retention Windows"
       - h3: "Matching Worker Duration Bands to Cache Horizons"
     - h2: "Claude: Configure a 1-Hour Root Cache"
       - h3: "Break-Even Arithmetic: 5-Minute vs. 1-Hour TTL"
       - h3: "Verified Anthropic API & Claude Code Setup"
     - h2: "Task Envelopes, Pointer Manifests, and Gap Telemetry"
       - h3: "1. Outbound: Structured Task Envelopes (Don't Prose-Rebrief)"
       - h3: "2. Inbound: The Pointer Manifest (< 200 Tokens)"
       - h3: "3. Observability: Gap & Verification Telemetry"
     - h2: "A worked example, start to finish"
     - h2: "Mistakes we keep making"
     - h2: "Agent-Consumable Assessment Contract"
       - h3: "Companion: Preserving Personal Rules in The Agent Playbook"
       - h3: "Copyable Universal Assessment Prompt"
     - h2: "What is verified vs. hypothesized"
   - Tables:
     - L23: 5 rows × 4 cols — Level | Architecture | When It Fits | What to Use
     - L66: 3 rows × 3 cols — Precedent | Core Mechanism | Agentic Consequence
     - L82: 5 rows × 4 cols — Platform / Pattern | Primary Mechanism | State & Isolation | What It Solves (and What It Leaves Open)
     - L119: 5 rows × 8 cols — Provider / Model Family | Cache Mechanism | Default / Min Horizon | Longest Documented Horizon | Write Premium / Read & Storage Model | Configurable in API? | Configurable in Harness? | Best Coordination Fit
     - L142: 3 rows × 3 cols — Metric | Standard 5-Minute TTL | Extended 1-Hour TTL (`ttl: '1h'`)
     - L285: 8 rows × 3 cols — Mistake | Economic Consequence | Fix
   - Markdown links — internal: `/research/agent-playbook`; in-page anchors: `#the-coordination-decision-framework`, `#the-economics-of-agentic-work`, `#separate-reasoning-from-deterministic-coordination`, `#the-provider-cache-horizon-matrix`, `#task-envelopes-pointer-manifests-and-gap-telemetry`, `#agent-consumable-assessment-contract`; external (34): https://code.claude.com/docs/en/workflows; https://docs.langchain.com/oss/python/langgraph/overview; https://docs.temporal.io/; https://docs.ray.io/; https://github.com/Hikari9/auto-office; https://github.com/gaia-research/gaia-skill-tree/issues/2158; https://github.com/gaia-research/gaia-research/issues/304; https://github.com/gaia-research/gaia-research/issues/242; https://arxiv.org/abs/2408.03314; https://research.google/pubs/the-tail-at-scale/; https://arxiv.org/abs/2305.05176; https://doi.org/10.1145/1465482.1465560; https://youtu.be/ybx0mmd22pQ; https://www.anthropic.com/research/building-effective-agents; https://www.anthropic.com/engineering/multi-agent-research-system; https://github.com/gaia-research/gaia-research/issues/306; https://github.com/gaia-research/gaia-research/issues/247; https://github.com/gaia-research/gaia-research/issues/256; https://github.com/gaia-research/gaia-research/issues/251; https://github.com/gaia-research/gaia-research/issues/308; https://github.com/gaia-research/gaia-research/issues/255; https://github.com/gaia-research/gaia-research/issues/254; https://github.com/gaia-research/gaia-research/issues/245; https://platform.claude.com/docs/en/build-with-claude/prompt-caching; https://code.claude.com/docs/en/prompt-caching; https://developers.openai.com/api/docs/pricing; https://developers.openai.com/api/docs/guides/prompt-caching; https://ai.google.dev/gemini-api/docs/generate-content/caching; https://ai.google.dev/gemini-api/docs/pricing; https://api-docs.deepseek.com/quick_start/pricing/; https://docs.x.ai/developers/models/grok-4.6; https://doi.org/10.1145/3600006.3613165; https://arxiv.org/abs/2312.07104; https://github.com/gaia-research/gaia-research/issues/252.
3. **Section outline (in order)**
   - `aside.wip-banner[aria-label="Orchestration Guide status"]` (outside `<main>`): tag "WIP · Practitioner Guide"; "Provider cache mechanics and published research are sourced; architectural recommendations and rate-card models reflect practitioner judgment, not controlled trials."; link "Read the cold-cache field note ↗" (internal, `/blog/orchestrator-tax-cold-cache`).
   - **Hero** (`header.report-head.og-hero`): `p.signal` "RESEARCH · FIELD MANUAL 01"; `h1` "The Orchestration" / "Guide"; `p.report-sub` "What is the least expensive coordination architecture that reliably completes the work?"; `GuideHeroLadder` (A "No orchestration — Default · one agent loop", B "Lightweight orchestration — 2–4 bounded subagents", C "Existing workflow infrastructure — Durable retries, checkpoints", D "Thin economic scheduling — Optional · recurring volume only", E "Human-controlled execution — Irreversible or unverifiable work"); jump list `ul.og-jump[aria-label="Jump to"]`: "Four economic rules ↓" `#executive-field-guide`, "Architecture simulator ↓" `#interactive-motion-hook`, "Copy assessment prompt ↓" `#copy-harness-prompts`, "Full specification ↓" `#full-technical-spec`, "Companion: Agent Playbook →". **No `dl.report-meta`, no author, no date.**
   - **`#executive-field-guide`** — `OrchestrationFieldCards`: kicker "Executive Brief · 60-Second Field Guide"; `h2` "Four Economic Laws of Agent Coordination"; lede; four cards — "RULE 01 · DEFAULT TO LEVEL A" `h3` "One Warm Agent Beats a Chatty Swarm" ("Posture: **~$0.15 spend · 0% chatter tax · 1-shot verified**"); "RULE 02 · THE ORCHESTRATOR TAX" `h3` "Cold Cache Evictions Multiply Prefill Spend" ("Penalty: **Up to 25× write/read gap on 5m eviction (Opus 5.5)**"); "RULE 03 · POINTER MANIFESTS" `h3` "Return 200-Token Receipts, Never Raw Dumps" ("Discipline: **Root pinned at ~18k tokens vs. 100k+ diff dumps**"); "RULE 04 · BINARY VERIFIERS" `h3` "Deterministic Gates Unlock Economical Models" ("Objective: **Minimize expected cost per verified outcome**"); jump bar "**Need your preferences remembered across sessions?** The Guide teaches the method; the Agent Playbook preserves your personal rules." with links "Interactive A–E Ladder ↓" and "Explore Agent Playbook →".
   - **`#interactive-motion-hook`** — `OrchestrationMotionHook`: `h2` "Interactive Architecture Comparison: Why Swarms Burn Cache & How Pointers Fix It" (simulator; §1.6.3).
   - **`#copy-harness-prompts`** — `CopyPage`: "COPY · Run a consent-first orchestration assessment"; buttons "⧉ Copy Claude Code prompt" (sub "A–E suitability · Consent-first · Cache & pointer rules"), "⧉ Copy Pi prompt" (sub "A–E suitability · Consent-first · Subagent & cache rules"), "⧉ Copy full guide" (sub "Authoritative Markdown source"); `<details>` "Preview the copied text" (select "Preview payload": Claude Code prompt / Pi coordinator prompt / Full guide source; read-only textarea; note "Select text here for manual copying. Copying or reading never authorizes repo edits without your explicit consent."); hint "Want an agent to evaluate this repository? Copy a consent-first Claude Code or Pi assessment prompt—or the raw Markdown source. Reading or copying never authorizes edits without your approval."
   - **`#full-technical-spec`** (`div.guide-layout`): `article.report-body` opening with banner "Technical Specification · Economics, Cache Horizons & Harness Contracts" + "Mathematical objective formulation, Amdahl/Ord scaling bounds, provider cache TTL matrices, worked rate-card arithmetic, and consent-first assessment rules."; then the markdown (11 `h2`, 15 `h3`, 6 tables, 7 code blocks, 31 display-math blocks). Injected components (each adds its own headings to the outline): `InteractiveDecisionFlow` after `h2` "The Coordination Decision Framework" (`h3` "Test the Step-0 Pre-Flight Gates or inspect any coordination rung", `h4` = selected rung title); `InteractiveDelegationLoop` after "Separate Reasoning from Deterministic Coordination" (`h3` "Invoke models for judgment; use deterministic software for state, queues, and transport", `h4`s = step title and payload title / "ANTI-PATTERN: RAW STDOUT / DIFF DUMP"); `InteractiveCacheHorizons` after "The Provider Cache-Horizon Matrix" (`h3` "Match root coordinator retention to worker wall-clock duration"); `CostEquation` replaces the marked objective block; `TtlCompare` wraps the 5-minute-vs-1-hour table (`h4`s "Initial cache write surcharge", "Subsequent cache read (hit)", "Sliding retention window"); `TtlCases` wraps the break-even list (`h4`s "Case 1 A single pause over 5 minutes (2 turns)", "Case 2 8-turn swarm across seven 7.5-minute gaps (52.5m total)"). Sidebar `aside.guide-sidebar[aria-label="Table of contents"]` → `GuideQuickNav`.
   - Footer: "The cold-cache arithmetic behind this guide—rate cards, Opus 5.5's 25× 5m write/read ratio, and the eight-dispatch table—is developed in Why Your Multi-Agent Setup Can Cost More Than a Single Heavy Agent. To preserve your personal operating rules across sessions, pair this guide with The Agent Playbook." + button "Back to the ledger →" (**href `/research`**, not `/#ledger`).
4. **Components**: `GuideHeroLadder` (S), `OrchestrationFieldCards`, `OrchestrationMotionHook` (C), `CopyPage` (C), `InteractiveDecisionFlow` / `InteractiveDelegationLoop` / `InteractiveCacheHorizons` (C), `CostEquation` / `TtlCompare` / `TtlCases` (S), `StackRow` (C, every table row), `GuideQuickNav` (C). Markdown overrides: `h2`/`h3` get slug ids + `tabIndex=-1`; every table is wrapped in `div.report-table-wrap[role=region][aria-label="Data table"][tabIndex=0]`.
   - `GuideQuickNav` anchors (test-locked): `#start-here-the-short-version`, `#the-coordination-decision-framework`, `#agent-consumable-assessment-contract`, `#the-economics-of-agentic-work`, `#separate-reasoning-from-deterministic-coordination`, `#the-provider-cache-horizon-matrix`, `#claude-configure-a-1-hour-root-cache`, `#task-envelopes-pointer-manifests-and-gap-telemetry`, `#a-worked-example-start-to-finish`, `#mistakes-we-keep-making`, `#what-is-verified-vs-hypothesized`.
5. **Links**: internal `/blog/orchestrator-tax-cold-cache` (×2), `/research/agent-playbook` (×5 incl. markdown), `/research`; in-page anchors above plus `#the-coordination-decision-framework` from the hero ladder (×5) and field cards; external: 34 markdown links (Claude Code workflows docs, LangGraph, Temporal, Ray, `github.com/Hikari9/auto-office`, five tracked issues, provider caching docs, papers).
6. **Images / media**: none raster; all figures are inline SVG / HTML / KaTeX.
7. **Byline / disclosure**: none (no author, no date). Honesty surfaces: the WIP banner, the markdown section "What is verified vs. hypothesized", and repeated consent statements ("Reading or copying never authorizes edits without your approval.").
8. **Status chips**: none of the ledger chips; `span.wip-tag` "WIP · Practitioner Guide" in the banner; rule tags "RULE 01 …" (coloured); ledger lists it as `WIP EXPERIMENTAL`.
9. **CSS / layout**: `guide.css` + guide rules in `globals.css`. `.guide-layout` is a flex column with the TOC first on small screens, a `1fr | 260px` grid ≥1024px (280px on wider screens) with a **sticky sidebar** (`top: calc(72px + 1.5rem)`, own scroll); between 701–1023px the mobile "Jump to" bar is sticky. Prose capped at 72ch while tables and figures use the full column; tables are real tables on desktop (first column sticky for ≥8 columns) and **stack into one card per row ≤720px** via `data-stack`/`data-label`, with `StackRow` folding. Hero is two columns (copy | ladder) with the jump list below. Duplicate `id="copy-harness-prompts"` (the `<section>` and the `div` inside `CopyPage`). `.tech-spec-banner`, `.guide-field-section`, `.guide-motion-section` have no CSS of their own.

### S11. `/research/parallel-scouting`

1. **Route / source / metadata**
   - Source: `app/research/parallel-scouting/page.tsx` (143 lines). `title`: "Parallel Cheap-Scout Fan-Out: Cost-Performance Pareto Frontier"; `description`: "Empirical study of parallel cheap-scout fan-out vs single mid-tier scouts: Pareto frontier, prompt-cache amplification, and flake rate reduction across 360 runs."; `authors` = Marcus + Nova. Not in the sitemap.
2. **Content source**: markdown (`remarkGfm`, `remarkMath`, `rehypeKatex`; `# `/`<!--` lines filtered; tables wrapped) + JSX figure + JSX reproduction block.
   - Source markdown `content/reports/parallel-scouting-economics.md` — 1,863 words, 141 lines; 4 table(s), 0 fenced block(s), 1 blockquote group(s), 1 `$$` block(s).
   - Headings (verbatim):
     - _(dropped H1: "Parallel Cheap-Scout Fan-Out: Cost-Performance Pareto Frontier")_
     - h2: "Abstract"
     - h2: "Introduction"
     - h2: "Methodology"
       - h3: "Architectural Postures & Experimental Matrix"
       - h3: "Evaluator & Reasoning Effort Contract"
       - h3: "Pricing Contract & Frontier Model Matrix (per 1M Tokens)"
       - h3: "Deterministic Aggregation (Reciprocal Rank Fusion)"
     - h2: "Results"
       - h3: "Benchmark Aggregates Across 360 Runs"
       - h3: "Empirical Findings"
       - h3: "Orchestrator Ingestion Costs Across Modern Frontier Models"
     - h2: "Conclusions"
     - h2: "Recommendations"
       - h3: "1. Research Agenda: Haiku 4.5 Explorers vs. Sonnet 5"
       - h3: "2. Research Agenda: GPT-5.6-Luna Explorer Tier"
       - h3: "3. Research Agenda: Orchestrator Cognitive Load & Attention Dispersion"
   - Tables:
     - L38: 4 rows × 5 cols — Architecture | Scout Model | Aggregator | Verifier | Description
     - L52: 12 rows × 5 cols — Model Route | Role | Input ($/1M) | Output ($/1M) | Cache Read ($/1M)
     - L80: 8 rows × 11 cols — Arch | K | N | Recall (std) | Precision (std) | F2 (flake σ) | Scout Cost ($) | Total Cost ($) | p50 (ms) | Cache % | F2/$
     - L103: 8 rows × 7 cols — Lead Orchestrator Model | Input Rate ($/1M) | Naive Ingest ($K=1$, 1.45k tok) | Naive Ingest ($K=4$, 6.24k tok) | Bounded RRF ($M \le 3$, 1.72k tok) | Cascaded Verifier ($M=2.1$, 1.18k tok) | Overhead Savings
   - Markdown links — internal: none; in-page anchors: none; external (1): https://github.com/gaia-research/gaia-research/issues/178.
3. **Section outline**
   - Header: `p.signal` "RESEARCH · RECEIPT · BENCHMARK"; `h1` "Parallel Cheap-Scout" / "Fan-Out Benchmark"; `p.report-sub` "Can $K$ parallel ultra-cheap scouts match or beat a single expensive scout? An empirical study of cost, recall, and prompt-cache amplification." — **the `$K$` is literal text here** (JSX, not markdown, so the LaTeX delimiters are displayed).
   - `dl`: **Authors** "Marcus Rafael B. Tiongson & Nova" · **Origin** "Gaia Research · Issue #174" · **Evaluator** "Claude Opus 4.6 (Minimal effort)" · **Runs** "360 evaluated runs (9 tasks × 8 configs × 5 repeats)" · **Status** chip.
   - Links: "Read the blog post →", "Committed ledger.jsonl ↗", "Issue #174 ↗", "Follow-up Issue #178 ↗".
   - Body: markdown (headings/tables above), then a boxed figure block: `h3` "Figure 1: Orchestrator Ingestion Overhead vs. Recall Retention", caption "Lead orchestrator context reading costs across 360 benchmark runs. Bounded RRF aggregation eliminates 72.4% of context overhead.", and an `<img>` in a horizontal scroll container.
   - `section.report-directives.section-shell`: `p.signal` "REPRODUCIBILITY"; `h2#reproduce-title` "Reproduce from the repo."; "All fixtures, ground truth candidates, and ledger appenders are committed in tree."; a `<pre>` with three commands (`npx tsx scripts/scout-bench/ledger.ts validate`, `npx tsx scripts/scout-bench/analysis/summary.ts`, `npx tsx scripts/scout-bench/analysis/pareto.ts --svg scripts/scout-bench/data/pareto-frontier.svg`) — no copy button.
   - **No `footer.report-foot` and no back link.**
4. **Components**: `Markdown` with `table` override. No client components.
5. **Links**: internal `/blog/parallel-cheap-scouting-frontier`; external `https://github.com/gaia-research/gaia-research/blob/main/scripts/scout-bench/data/ledger.jsonl`, `…/issues/174`, `…/issues/178`, author GitHub links; markdown links above.
6. **Images / media**: `<img src="/assets/orchestrator-reading-cost-tradeoff.svg">` (plain `img`, alt "Orchestrator Context Reading Overhead vs. Recall Retention", `min-width: 540px`; the same file is used by the companion blog post).
7. **Byline / disclosure**: `dl` "Authors" — "Marcus Rafael B. Tiongson & Nova" (founder first, both linked to GitHub, no roles); the markdown repeats an authors line in a blockquote with "(Head Researcher, Gaia Research)". No AI disclosure.
8. **Status chips**: "VRF · EMPIRICALLY VERIFIED" (`chip vrf`, hard-coded; ledger `VRF`).
9. **CSS / layout**: report shell; tables in `.table-scroll-container`; the figure box and the reproduction section are styled with inline styles (`#0b0f19`, `#1e293b`, undefined `var(--font-mono)`); `.report-directives*` classes have no CSS, so the section relies on `.section-shell` borders and default flow, and it sits outside `.report-body`'s measure.

### 2.4 Labs

UI regions, states and capabilities of the three labs are in §1.7; these sections add the page-level facts.

### L01. `/labs` — labs index (orphan)

1. **Route / source / metadata**: `app/labs/page.tsx` (70 lines, server). `title`: "Labs & Games" → "Labs & Games | Gaia Research"; `description`: "Gaia Research labs — little browser toys for poking at agent capability. Everything runs locally; benchmark claims are published separately after review." Not in the sitemap. **No internal link points here** — the header "Labs" item goes to `/#labs`; the page is reachable only by typing the URL (or by trimming a lab URL).
2. **Content source**: a `labs` array in the page file (3 entries).
3. **Section outline**: `p.signal` "PULL A LEVER, SEE WHAT SPARKS" → `h1#labs-title` "Labs & Games." → paragraph "Little browser toys we build to poke at agent capability. No login, no download, nothing leaves your machine — comparative benchmark claims land on the research ledger only after review." → `div.labs-play-grid` with three whole-card links (card titles are `h3` directly under the `h1`):

   | Card `h3` | Tag | Description | CTA → href |
   |---|---|---|---|
   | Infinite Skill Craft | Live · Game | "Smash two dev skills together and see what the forge coughs up. Then do it again. And again. Infinite, obviously." | "Start crafting →" `/labs/infinite-skill-craft` |
   | Context Diet | Beta · Tool | "Feed it a bloated context file and watch it shrink to a lean, mean skill sliver. Weigh-in stays in your browser." | "Trim a prompt →" `/labs/context-diet` |
   | Supabase Hub | Dev · Dashboard | "Developer sampler & diagnostic console for Supabase schemas, triggers, RLS policies, and live telemetry health." | "Inspect schemas →" `/labs/supabase` |
4. **Components**: `LabThumb` ×3 (`craft`, `diet`, `supabase`; CSS-only animated art). No client code.
5. **Links**: the three lab hrefs. **This is the only link to `/labs/supabase` anywhere on the site.**
6. **Images / media**: none (thumbnails are CSS/emoji, `aria-hidden`).
7. **Byline / disclosure**: none.
8. **Status chips**: none; `span.play-tag` labels "Live · Game", "Beta · Tool", "Dev · Dashboard" (hard-coded; pink variant on the craft card).
9. **CSS / layout**: `.lab-index` shell with inline styles for the heading size and paragraph; `.labs-play-grid` auto-fit columns ≥320px with 1px hairline gaps. Differences from the home `#labs` section: three cards instead of two, different craft description ("Smash…" vs "Fuse two dev skills and see what the forge invents. Then fuse the result. Infinite, obviously."), different intro paragraph, `h1` instead of `h2`.

### L02. `/labs/context-diet` — Lab 001

1. **Route / source / metadata**
   - Source: `app/labs/context-diet/page.tsx` (170 lines, server). `title`: "Context Diet v1.2 — Agent Context Audit"; `description`: "Measure and compact agent-context files without losing rules, or use guided ablation to test intentional omissions with checkpoints, evidence gates, explicit acceptance, and rollback."
   - canonical `/labs/context-diet`; OpenGraph (`website`, `siteName` "Gaia Research", image `/assets/context-diet-hero.webp` 1536×1024 with alt "Context streams being compressed inside the Gaia Research laboratory." — **stale: the file now shows a diner scene**) + Twitter `summary_large_image`; JSON-LD `WebApplication` (name "Context Diet", `applicationCategory` "DeveloperApplication", `browserRequirements` "Requires JavaScript", `isAccessibleForFree` true, author Organization "Gaia Research"). In the sitemap (priority 0.9).
2. **Content source**: inline JSX; `ContextDietEvidence` reads `content/reports/context-diet-lab-001/{baseline,after,bakeoff}.json`; analyzer logic in `lib/context-diet/*`; install command from `data/research.ts`.
3. **Section outline (in order)**
   - `aside.wip-banner[aria-label="Context Diet Lab 001 leaderboard status"]` (outside `<main>`): tag "Context Diet v1.2 · now live"; "Preserve every rule in normal compaction—or enter a separate, reversible ablation flow for intentional removal."; link "Follow the lab source ↗".
   - **Hero** (`section.lab-hero`): `p.signal` "LAB 001 / CONTEXT DIET BENCHMARK"; `h1` "Context *Diet.*"; paragraph "Every context file pays rent on every run—even when it is nowhere near a hard limit. Measure the drag, then compact toward a target while keeping every inventoried rule recoverable. Intentional rule loss belongs to the separate guided ablation mode below."; button "Estimate the diet ↓" (`#analyzer`); hero image.
   - **`section#analyzer`** — `ContextDietAnalyzer`: privacy note → `h2` "Scan a public GitHub repo" → "Or paste a context file" → "Install Context Diet" / "View leaderboard ↓" → (after Analyze) results console, `h2` "Tune the estimate", cost panel, "Largest sections · compaction targets", "Next steps" → "Leaderboard — beat Lab 001 · 41.6%" (`LabLeaderboard`: kicker "COMMUNITY RESULTS" + `InfoTip`).
   - **Evidence** (`aria-labelledby="evidence-title"`): kicker "LAB 001 BENCHMARK · CONTEXT DIET"; `h2#evidence-title` "The measured run behind the projection."; paragraph; `ContextDietEvidence` — figure "BEFORE → AFTER · ORIGINAL LAB 001 CORPUS" ("The benchmark winner cut **20,647 chars** (41.6%). The limit was a constraint in this run—not a prerequisite for using Context Diet.") and figure "STRATEGY BAKE-OFF · REDUCTION %" ("Four historical strategies, all verified **100% faithful** against the true 124-rule inventory. The current skill also treats “no change” as a valid outcome and separates faithful compaction from owner-approved retirement.").
   - **Mode guide** (`section.cd-mode-guide`): `p.signal` "TWO MODES · DIFFERENT CLAIMS"; `h2#mode-guide-title` "Compaction preserves. Ablation tests an omission."; two articles — "Normal mode" `h3` "Rule-preserving compaction" (4 bullets, link "Read the compaction methodology ↗") and "Experimental mode" `h3` "Guided, reversible ablation" (4 bullets, caveat "“No regression observed” applies only to that exact route, snapshot, and sealed suite. It does not prove a rule is universally safe to delete.", button "Open the guided ablation protocol ↗").
   - **Method** (`section.lab-method`): image; kicker "NORMAL MODE · RULES STAY RECOVERABLE"; `h2` "Measure. Bake off. Audit every rule."; paragraph; four bullets (**Measure:** / **Inventory:** / **Compare:** / **Audit:**); button "Inspect the source ↗".
4. **Components**: `ContextDietAnalyzer` (C; contains `PrivacyNote`, `InfoTip` ×4, `CopyCommand`, `LabLeaderboard`), `ContextDietEvidence` (S), `next/image` ×2. Emits `milim:page-event` (`context-diet:analyzed`). Network: `GET /api/context-diet/github`, `GET /api/context-diet/leaderboard`.
5. **Links**
   - In-page: `#analyzer`, `#evidence-title` ("See benchmark evidence ↓").
   - External: `https://github.com/gaia-research/skill-context-diet` (×3: banner, "Get the skill ↗", "Inspect the source ↗"), `…/blob/main/METHODOLOGY.md`, `…/blob/main/ABLATION.md`. **Only "Get the skill ↗" opens a new tab**; the banner, methodology, ablation and source links are plain `<a>` (same tab) despite the ↗ glyph.
6. **Images / media**: `next/image` `/assets/context-diet-hero.webp` (1600×900 declared, `priority`; alt "Milim and Gaia sharing an oversized basket of fried chicken at a midnight diner counter." — accurate); `next/image` `/assets/context-diet-token-compression-motif.webp` (alt "A happy Milim trying on an outfit in a sunny mall fitting-room mirror." — accurate; the *file name* is the stale part). Charts are HTML/CSS bars.
7. **Byline / disclosure**: none. Trust copy instead: "**Private by design.** Your context is never sent to the leaderboard."; "Browser slider values are never accepted. Private diets remain private and unranked."
8. **Status chips**: none of the ledger chips. `span.wip-tag` "Context Diet v1.2 · now live"; mode labels "Normal mode" / "Experimental mode"; leaderboard badges "★ beat", "★ winner"; "✓ 100% faithful". Elsewhere the same lab is labelled "Beta · Tool" (cards), `WIP EXPERIMENTAL` (skill + ledger) and "now live" (here).
9. **CSS / layout**: `globals.css` `.lab-*`, `.cd-*`, `.analyzer-*`, `.reduction-*`, `.info-tip*`, `.privacy-note`, `.lab-leaderboard`. Hero (min-height 500px) and method are two-column (copy | image) → stacked ≤700px; analyzer is a single column of bordered panels; the results console is a dark "instrument" panel with a glowing pink LED dot; tables in `.table-wrap`. There is no in-page submit form for the leaderboard (§1.7.1).

### L03. `/labs/infinite-skill-craft` — Lab 002

1. **Route / source / metadata**: `app/labs/infinite-skill-craft/page.tsx` (61 lines, server) + `craft.css` (1,150) + `craft-chrome.css` (1,449). `title`: "Infinite Skill Craft — Lab 002"; `description`: "Drop dev skills on a free-floating canvas, drag two together, and watch what falls out. A fusion sandbox where /prompt meets /code — canonical unlocks link straight into the Gaia Skill Tree, experiments stay playable, and the occasional curse keeps things honest, boss." No canonical/OG/Twitter; not in the sitemap.
2. **Content source**: inline JSX + client components; game data in `lib/craft/*` and the generated `data/craft/{skills,recipes,named-index,contributors}.json` (75 contributors, 318 skills; never hand-edited) + hand-maintained `data/craft/emoji-map.json`.
3. **Section outline (in order)**
   - `header.craft-title-bar`: kicker "LAB 002" (`.signal`); `h1.craft-title-h1` "Infinite Skill Craft"; sub "Fuse two skills — see what *hatches*." + link "A homage to Neal Agarwal ↗".
   - `CraftChromeBar` (toolbar): "{n} fusions crafted" · "? What's a skill" · "About".
   - `CraftCanvas` (`[aria-label="Infinite Skill Craft fusion sandbox"]`): sidebar "Inventory" ("{n} discoveries", "Builders x/75", cleanse, "Filter skills…", list) + stage "The Forge" (hint / selection, "Fuse selected ✦", canvas, footer buttons "Tidy canvas" · "Clear canvas" · "Reset progress").
   - `CraftFaq`: kicker "Reference"; `h2` "The Skill Briefing"; five `<details>` — "What exactly is a skill?", "Skill vs. plugin — what's the difference?", "Skill vs. tool vs. workflow vs. MCP", "What is the Gaia Skill Tree?", "Is my fusion a real skill?".
   - Modals (rendered on demand): Onboarding (`h2` "What is this?"), About (`h2` "About"), Builders collection ("Builders discovered — x / 75").
4. **Components**: `CraftChromeBar` → `TrafficCounter`, `OnboardingModal`, `AboutModal`, `CraftTooltip`; `CraftCanvas` → `ContributorCollection`, `CraftTooltip`; `CraftFaq` → `CraftTooltip`. Full capability list in §1.7.2. Emits `isc:fused`; persists five `localStorage` keys; network `POST …/api/fuse`, `GET …/api/stats`.
5. **Links**: external `https://neal.fun/infinite-craft/` (title bar + About modal), `https://gaiaskilltree.com` (FAQ + About), per-skill deep links `https://gaiaskilltree.com/named/#explorer/{contributor}/{slug}` (popover CTA "Open in the Skill Tree ↗"), per-builder links "View on Skill Tree ↗". No internal links out of the lab other than the chrome.
6. **Images / media**: none raster; emoji + CSS only.
7. **Byline / disclosure**: none. Mandatory attribution lives in the About modal ("**Inspired by Infinite Craft by Neal Agarwal.** Every line of code in this lab is original — this is a homage, not a fork.", the "Same-day takedown policy", "Milim Nova approves.") and the title-bar homage link. Voice: every toast addresses the player as "boss".
8. **Status chips**: none of the ledger chips. In-game badges: `seed`, ★ canonical ("★ Real Skill"), ✨ easter egg, 🧪 experimental, 🧟 cursed, ⭐ First Discovery; builder tiers ★/★★/★★★.
9. **CSS / layout**: `main.lab-page.craft-page`; two-column shell (inventory sidebar | stage) → single column ≤820px; the stage is a positioned canvas with absolutely placed nodes; modals and toast are `position: fixed`. `craft-chrome.css` still carries ~200 lines for the unmounted `MilimDragon`. A social-proof counter that defaults to a hard-coded 4,200 (§1.7.2) sits in the toolbar.

### L04. `/labs/supabase` — Supabase Hub (internal tool, publicly routed)

1. **Route / source / metadata**: `app/labs/supabase/page.tsx` (40 lines, server) + `components/labs/supabase/SupabaseConsole.tsx` (client). `title`: "Supabase Integration Hub · Gaia Labs" → "… | Gaia Research"; `description`: "Internal developer dashboard and schema inspector for Gaia Research Supabase telemetry, analytics, and benchmark ledger integrations." Not in the sitemap, **not excluded by robots**, linked only from the orphan `/labs`.
2. **Content source**: constants inside `SupabaseConsole.tsx` (6 schema definitions with columns, RLS policies, SQL DDL and TypeScript snippets) + live `GET /labs/supabase/api/health`.
3. **Section outline**: `div.wip-banner` — tag "[INTERNAL DEV TOOL]", "Developer dashboard & diagnostic sampler for Supabase schemas, triggers, and live telemetry." → console: kicker "CYBER-SLIME LABORATORY · SUPABASE INTEGRATION HUB"; `h1` "Supabase Diagnostics & Schemas"; "Live backend diagnostic console, schema inspector, and planned feature sampler for Gaia Research database services."; status chip + "RUN DIAGNOSTIC QUERY ⚡"; five metric tiles; diagnostic log + raw-JSON toggle → `h2` "Integration Schema Sampler" (6-row table) → inspector (`h3` = selected schema; "SCHEMA COLUMNS & CONSTRAINTS", "ROW LEVEL SECURITY (RLS) POLICIES", "POSTGRES MIGRATION DDL (…)", "SERVER INTEGRATION CODE SNIPPET (@supabase/server)") → `h3` "Developer CLI Quick Commands".
4. **Components**: `SupabaseConsole` (C). State: `healthData`, `loading`, `activeSchemaId` (default `craft_stats`), raw-JSON toggle, three copied flags. Capabilities: auto-run + manual diagnostic, inspect any of six schemas, copy SQL / snippet / two CLI commands (2 s confirmation).
5. **Links**: none (no anchors or external links); only buttons.
6. **Images / media**: none.
7. **Byline / disclosure**: none; self-labelled internal.
8. **Status chips**: uses the shared `.chip` vocabulary for a different purpose — health "STATUS: ONLINE" (`vrf`) / "DEGRADED" (`rev`) / "OFFLINE", "PINGING...", "UNKNOWN" (`wip`); per-schema "LIVE & VERIFIED", "LIVE & ACTIVE", "PLANNED (DISABLED)"; RLS action labels.
9. **CSS / layout**: almost entirely inline `style={{…}}` objects (no dedicated CSS), wrapped in `.section-shell`; tables are plain with inline borders. The only page whose `<h1>` is rendered by a client component. Exposes table names, column constraints, RLS policy definitions and migration SQL to the public.

### 2.5 MCP

### M01. `/mcp`

1. **Route / source / metadata**: `app/mcp/page.tsx` (342 lines, **`"use client"`**) + `app/mcp/layout.tsx` (metadata only). `title`: "Gaia MCP — Model Context Protocol Server" → "… | Gaia Research"; `description` (built from `data/mcp.ts`): "Integrate the Gaia Skill Tree directly into your AI assistant via stdio. Discover, inspect, summon, and check status for public skills using @gaia-research/mcp@latest. The observed published release is @gaia-research/mcp@0.4.0."; OpenGraph title/description identical (`website`, no image). Not in the sitemap. **Metadata describes the product the page body declares decommissioned** (§1.8).
2. **Content source**: hard-coded JSX and three constants (`PLUGIN_INSTALL_CMD`, `LAUNCHER_INSTALL_CMD`, `SKILL_HEAVEN_URL`). `data/mcp.ts` is not imported by the page.
3. **Section outline (in order)**
   - **Deprecation banner** (`section[aria-label="Deprecation notice"]`): badge "⚠️ DECOMMISSION NOTICE · 2026-08-19"; `h3` "Standalone Gaia MCP and NPX are Decommissioned"; "The standalone npm packages (`@gaia-research/mcp` and `skill-hell`) were officially deprecated on npm. The MCP summon capability is now **bundled natively** into the unified **Skill Heaven Agent Plugin** — zero npx downloads, zero background daemon debt, and no external binaries required."; button "Read the Migration Guide ↗".
   - **Hero**: `p.signal` "SKILL HEAVEN RUNTIME UMBRELLA"; `h1#mcp-title` "Stop Installing Skills." / "Start *Summoning*."; lede "The Gaia Skill Tree now connects directly to your agent via the **Skill Heaven Agent Plugin**, which packages its own summon MCP server. Summon skills into ephemeral session context on demand — with zero diffs on disk, zero ambient skill debt, and no manual MCP server setup."; chip "PLUGIN RELEASED" + badge `skill-heaven@gaia-skill-heaven`; `CopyCommand` (`claude plugin install skill-heaven@gaia-skill-heaven`); decorative three-node diagram (YOUR AGENT → `/summon` → SKILL HEAVEN PLUGIN → GAIA REGISTRY).
   - **`h2#comp-title` "The Evolution: From Standalone MCP to Bundled Plugin"** — sub "Why we moved from ambient daemon configuration to session-locked capability summoning."; two cards: "DECOMMISSIONED" `h3` "Standalone NPX Package" (`@gaia-research/mcp` (Legacy); four ❌ bullets) vs "CURRENT · RECOMMENDED" `h3` "Skill Heaven Agent Plugin" (`skill-heaven@gaia-skill-heaven`; four ✅ bullets: **Self-contained**, **Zero install debt**, **Single mechanic**, **Entropy control** "Full access to Skill Zero, Heaven, Hell, and Ultra.").
   - **`h2#install-guide-title` "How to Install Skill Heaven"** — "Choose the installation method suited for your workflow:"; three tabs:
     1. "Claude Code Plugin (Recommended)" — "Installs Skill Heaven directly into Claude Code. This automatically sets up the bundled summon MCP server."; `<pre>` + `CopyCommand`; note "Once installed, type `/summon "topic"` in any Claude Code session to pull verified capabilities into context."
     2. "Standalone *-zero Launchers" — "Installs the five clean launcher doors (`claude-zero`, `pi-zero`, `codex-zero`, `hermes-zero`, `grok-zero`)."; `<pre>` + `CopyCommand` (`curl -fsSL https://gaia-research.github.io/gaia-skill-heaven/install.sh | sh`); note "Windows PowerShell: `irm https://gaia-research.github.io/gaia-skill-heaven/install.ps1 | iex`".
     3. "Custom MCP Client" — "If connecting a custom MCP harness to Skill Heaven's bundled server:"; JSON `mcpServers` snippet (no copy button).
   - **CTA**: `p.signal` "ONE HOUSE, THREE ROOMS"; `h2#mcp-cta-title` "Explore the Gaia Ecosystem."; "Research proves it, the registry records it, the launcher runs it. Visit Skill Heaven for full documentation and door options."; buttons "Visit Skill Heaven ↗", "Read About Gaia →".
4. **Components**: `CopyCommand` ×3 (hero + two tab panels; only the active tab's panel is mounted). Page state: `activeTab` ("claude-plugin" | "launcher" | "manual-mcp"). Tab semantics and gaps in §1.8.
5. **Links**: external `https://gaia-research.github.io/gaia-skill-heaven/` (×2, new tab); internal `/about`. The install script URLs appear as copyable text, not links.
6. **Images / media**: none (CSS diagram, `aria-hidden`).
7. **Byline / disclosure**: none.
8. **Status chips**: "PLUGIN RELEASED" (`chip act`, hard-coded); card badges "DECOMMISSIONED" (red) and "CURRENT · RECOMMENDED" (violet); banner badge "DECOMMISSION NOTICE · 2026-08-19" (amber). Conflicts: ledger says "Gaia MCP · PRODUCT · ACT ACTIVE"; `/about` says Skill Heaven is "WIP PROTOTYPE".
9. **CSS / layout**: ~110-line inline `<style>` (`.mcp-*`) layered over leftover `.mcp-*` rules in `globals.css`; hero and comparison are two-column → single column ≤800px; tab strip scrolls horizontally; three declarations use the undefined `--space-loose` (`.mcp-page` padding-bottom, and the `padding` shorthands of `.mcp-hero` and `.mcp-cta`) — invalid at computed-value time, so by the CSS rule those properties fall back to their initial value: no bottom padding on the page and **no padding at all** (including the side gutters) on the hero and CTA sections (not visually verified here). Heading order starts with an `h3` before the `h1`. Colours for the comparison cards are hard-coded (`#ef4444`, `#c084fc`, `#fbbf24`) rather than tokens. Because the page is a client component, all of this copy ships as JS and hydrates.

### 2.6 API routes, metadata routes, layouts and boundaries

### X01. `GET /api/context-diet/github`

- Source: `app/api/context-diet/github/route.ts` (60 lines) + `lib/context-diet/github.ts`. Caller: `ContextDietAnalyzer`.
- Input: `?url=` — a public `github.com` repository URL or a `…/blob/<ref>/<path>` file URL (anything else → `400 { ok:false, error }`).
- Behaviour: file URL → fetches that file through the GitHub contents API and returns `{ ok:true, file:{ name, url, content } }`; repo URL → reads the default branch tree and returns `{ ok:true, repository, ref, files:[{ name, size, url }], truncated }` filtered to agent-context files: `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.cursorrules`, `.windsurfrules`, `.clinerules` (any directory), `.github/copilot-instructions.md`, `.cursor/rules/*.mdc`, `.roo/rules/*.md`.
- Bounds: ≤25 files listed, ≤200 KB per file, ≤1 MB GitHub response, 8 s timeout; unauthenticated GitHub API (rate-limited per server IP); `Cache-Control: no-store`. Errors: 404 (not found), 413 (too large), otherwise 502.

### X02. `GET` / `POST /api/context-diet/leaderboard`

- Source: `app/api/context-diet/leaderboard/route.ts` (123 lines). Origin allow-list: `https://research.gaiaskilltree.com`, `http://localhost:3000`, `:3010`, `:3117` (other browser origins → 403).
- `GET ?limit=` (1–50, default 10) → `{ ok:true, rows:[{ id, kind, created_at, reduction_pct, handle, payload }] }` from the Supabase `submissions` table (`kind = "context-diet"`, ordered by `reduction_pct` desc); 503 `leaderboard unavailable` without Supabase. Caller: `LabLeaderboard` via `fetchLeaderboard` (which maps any failure to an empty list, i.e. the "No submissions yet" state).
- `POST` (≤2,048 bytes JSON: `beforeUrl`, `afterUrl`, optional `handle`) → the server fetches both public GitHub files, requires after < before, recomputes tokens/reduction and inserts `{ kind:"context-diet", labId:"lab-001", tokensBefore, tokensAfter, reductionPct, strategyKey:"verified-public-git", verified:true, evidence }` → `201`. Errors 400 / 413 / 422 / 503 / 500. **No UI on the site calls this endpoint** (`submitContextDiet()` exists in `lib/submissions/client.ts` but is unused).

### X03. `GET /api/version`

- Source: `app/api/version/route.ts` (24 lines, `force-static`). Returns `{ commitSha, status:"ok" }` with `Cache-Control: no-store, no-cache, must-revalidate`; `commitSha` resolved at build from CI env vars. No on-site caller (deploy verification endpoint).

### X04. `POST /labs/infinite-skill-craft/api/fuse`

- Source: `app/labs/infinite-skill-craft/api/fuse/route.ts` (764 lines, `runtime = "nodejs"`, `force-dynamic`). Caller: `CraftCanvas`.
- Input `{ a, b }` (non-empty strings; slugs normalised by trimming, stripping leading `/`, lower-casing) → `FusionResult { name, emoji, blurb, description?, skillTitle?, tier: "canonical" | "easteregg" | "emergent", contributor?, isFirstDiscovery, passesSkillCheck, skillTreeUrl?, cursed?, curseId? … }`. 400 on invalid JSON or missing fields.
- Resolution order on a cache miss: registry recipe → hand-authored starter recipe → easter egg → emergent via Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, temperature 0.4, "Milim Nova's voice") with emergent→canonical promotion by exact slug match in `data/craft/named-index.json`, then a Vectorize fuzzy match. Results cached permanently in KV by order-independent pair key ("the first discoverer's answer becomes canon"). Never 500s on model problems; on localhost degrades to an in-memory KV shim and a deterministic mock. Records a fusion event to Supabase telemetry.

### X05. `GET /labs/infinite-skill-craft/api/stats`

- Source: `…/api/stats/route.ts` (110 lines, `force-dynamic`). Returns `{ count }` — Supabase `craft_stats.total_fusions`, else a KV counter, else **`{ count: 0 }` (never an error)**. Caller: `TrafficCounter`, which treats 0 as "keep the 4,200 placeholder".

### X06. `GET /labs/supabase/api/health`

- Source: `app/labs/supabase/api/health/route.ts` (190 lines, `force-dynamic`). Returns `{ status: "ONLINE" | "DEGRADED" | "OFFLINE", latencyMs, …config flags, tables: { craft_stats, craft_fusion_events, submissions → { accessible, count, error } }, message }`; never throws. Messages: "All live Supabase tables and triggers are accessible and operational." / "Some Supabase tables returned errors during query." / "Failed to query any live Supabase tables." / "Supabase service client could not be initialized. Missing SUPABASE_SECRET_KEY or SUPABASE_URL." Publicly callable; exposes row counts and configuration state. Caller: `SupabaseConsole`.

### X07. `/robots.txt` and `/sitemap.xml`

- `app/robots.ts`, `app/sitemap.ts` — contents and gaps in §1.9 (allow-all; 21 hand-listed URLs of 45 pages).

### X08. Layouts

- `app/layout.tsx` — root: `<html lang="en">`, global CSS, default metadata, `MilimPet`, `GoogleAnalytics` (§1.1). No header/footer, no `<main>`, no theme or font loading beyond the CSS `@import`.
- `app/mcp/layout.tsx` — pass-through layout that exists only to give the client page `metadata`.

### X09. Error and not-found surfaces

- `app/research/error.tsx` (client error boundary for `/research/**`): `main.research-error` **without `id="main"` and without `SiteHeader`/`SiteFooter`** (the skip link target is missing and there is no navigation other than the two buttons); `p.signal` "RESEARCH SYSTEM NOTICE"; `h1#research-error-title` "This report is regrouping."; "The publication could not load just now. Its source remains public; try again or return to the Research index."; buttons "Try again →" (`reset()`) and "Research index →" (`/research`). Logs the error to the console. The global `MilimPet` still renders (root layout).
- No `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx` or `loading.tsx` anywhere: a 404 (including the unrouted `/blog/skills-api-adoption` and the dead `/research/skill-evals`, `/reports/ci-churn` paths) shows Next's default page with no site chrome.

---

## 3. Defects, drift and debt a redesign should not silently inherit

Everything here was found by reading source; items marked *(not visually verified)* are inferred from CSS/DOM rules because no server was run. They are grouped by what a redesign has to decide.

### 3.1 Routing and information architecture

| # | Finding | Where |
|---|---|---|
| A1 | **25 routed posts, not 26.** `content/blog/skills-api-adoption/post.md` (1,262 words, two SVG placeholders) has no `app/blog/…/page.tsx` and no `data/blog.ts` entry, though two idea-bank READMEs say it shipped | `content/blog/skills-api-adoption/`, `docs/idea-bank/README.md` |
| A2 | `/labs` has **zero inbound links** (nav "Labs" → `/#labs`); it lists three labs while the home section lists two and the hero says "LABS LIVE 02" / "TWO LABS, ZERO SIGN-UPS" | `components/SiteChrome.tsx`, `app/page.tsx`, `app/labs/page.tsx` |
| A3 | `/labs/supabase` ("[INTERNAL DEV TOOL]") is public, indexable (robots allow-all), reachable only via the orphan `/labs`, and prints table names, constraints, RLS policies and migration SQL; its health endpoint is public too | `app/labs/supabase/**` |
| A4 | `/research/hh-benchmark/demo` has zero inbound links; `/research/hh-benchmark/claims` and `/demo` are not in the ledger or `/research` index | `app/research/hh-benchmark/**` |
| A5 | Sitemap lists 21 of 45 pages (missing `/research`, `/mcp`, all labs but one, 9 research children, 10 posts); hand-maintained dates | `app/sitemap.ts` |
| A6 | No `not-found.tsx` / global error / loading UI; the research error boundary renders without header, footer or `id="main"` | `app/research/error.tsx` |
| A7 | Three relative links in the HH methodology markdown 404 on the site | `content/reports/hh-benchmark/methodology.md` |
| A8 | Dead path mappings kept alive by a test: `/research/skill-evals`, `/reports/ci-churn` | `components/MilimPet/tooltips.ts`, `lib/mcp/tooltips-coverage.test.ts` |
| A9 | Public files nothing links to: `r1-sprint-report.html`, `paper.pdf` (duplicate bytes), `paper.tex` | `public/reports/**` |
| A10 | Chrome (`SiteHeader`/`SiteFooter`) is imported by every page instead of living in a layout; footer omits Labs, Ledger and Skill Tree; no active-route state; mobile menu is a JS-less `<details>` that never auto-closes | `components/SiteChrome.tsx` |
| A11 | Back-link labels disagree with their targets: guide "Back to the ledger →" → `/research`; ci-churn "Back to the ledger →" → `/#ledger`; compaction "← Back to Research Ledger" → `/research`; one research page (parallel-scouting) and two posts (orchestrator-tax-cold-cache, parallel-cheap-scouting-frontier) have no back link at all | research + blog pages |
| A12 | "↗" is used for same-tab links (context-diet banner/method links, HH replay links) and for an internal link (guide banner → blog post); markdown links always open in the same tab while hand-written external links open a new one | several |

### 3.2 Content and data drift (numbers and labels that disagree with each other)

| # | Finding | Where |
|---|---|---|
| B1 | **`/mcp` contradicts itself and its neighbours**: body = "DECOMMISSION NOTICE · 2026-08-19"; `<title>`/description still sell `@gaia-research/mcp@latest` v0.4.0; ledger row "Gaia MCP · ACT ACTIVE"; `MilimPet` `mcp` pool still pitches the four tools; `lib/mcp/acceptance.test.ts` still asserts the four-tool package | `app/mcp/*`, `data/mcp.ts`, `data/research.ts`, `tooltips.ts` |
| B2 | `data/mcp.ts` (tools, planned tools, integration snippets, commands) is rendered nowhere | `data/mcp.ts` |
| B3 | Skill Heaven state: `/about` "WIP PROTOTYPE" (hard-coded, despite the page's rule that state words come from `statusText`) vs `/mcp` "PLUGIN RELEASED" vs home "☁ HEAVEN · AXIS WIP" / "🔥 HELL · GATED" | `app/about/page.tsx`, `app/mcp/page.tsx`, `app/page.tsx` |
| B4 | Blog index ↔ post drift: 3 titles (context-compaction-phase-2 "48 Coding Sessions" vs "37 Agent Sessions"; daily-agent-radar "Optimization" vs "Parameter Tuning"; orchestrator-tax "Costs More"/"12.5x" vs "Can Cost More"/"25×"), 4 author attributions (rumination-index, parallel-cheap-scouting-frontier, orchestrator-tax-cold-cache, context-compaction-phase-2), many descriptions | `data/blog.ts` vs `app/blog/*/page.tsx` |
| B5 | Nine byline formats; Nova is "Head Researcher" with no AI disclosure on 10 posts and "AI research agent" on 9; `nova.json`'s `public_disclosure` sentence is never rendered; reviewer appears as both "Marcus Tiongson" (LinkedIn link) and "Marcus Rafael B. Tiongson" (no link); research pages mostly carry no author | §1.4 |
| B6 | Blog archive filters: two of four categories return nothing, "Agent Skills" misses four posts whose `category` is Agent Skills, 18 posts unreachable by any filter; `readTime`, `author`, `category` never displayed; 82 tags with no UI | `components/BlogArchive.tsx` |
| B7 | Claim index: figures and caption text are frozen at "twenty-two rows" while the tables hold 29; accordion pills and the "29 claims total" tally are hand-typed; none of it is visible to the claims gate | `components/ClaimIndexFigures.tsx`, `ClaimIndexClient.tsx` |
| B8 | `/research/agent-role-intelligence` status chip: text "PRP · PROPOSED" with class `vrf` (verified colour) | page file |
| B9 | `/research/cost` links "In the Skill Tree ↗" for a skill marked `inTree: false`; ci-churn and cost say "Install it with the Gaia CLI" above an `npx skills install` command; the `cost` skill is "ACT ACTIVE" on home while its study is "PRP PROPOSED" | `app/research/{cost,ci-churn}/page.tsx` |
| B10 | `/research/parallel-scouting` deck shows literal "$K$" | page file |
| B11 | Craft "fusions crafted" counter defaults to a hard-coded **4,200** and keeps it when the stats API returns 0 (which it does on any backend failure) — invented social proof on an evidence-first site | `components/labs/craft/TrafficCounter.tsx`, `…/api/stats/route.ts` |
| B12 | `MilimPet` lines assert figures no page backs ("100+ pipeline runs", "hundreds of runs"), say "Two labs", and are shown site-wide | `components/MilimPet/tooltips.ts` |
| B13 | Context Diet: OG image alt describes a different picture; banner `aria-label` says "leaderboard status"; lab is "Beta" / "WIP EXPERIMENTAL" / "now live" depending on the surface; leaderboard POST API has no UI | `app/labs/context-diet/page.tsx` |
| B14 | `/about`: unused `HELL_CHIP`; copy cites a repository name its own comment forbids; "REVISION 1 · 2026-07-29" predates the newest dated entry | `app/about/page.tsx` |
| B15 | Duplicate `<title>` suffix on three pages (yggdrasil-ii, daily-agent-radar, context-compaction-phase-2 research) | metadata |
| B16 | The same two figures are maintained twice (role-intelligence research page and cheapest-agent post); ten blog figures are hand-drawn twice (desktop + mobile); two mobile figure exports are dead code | page files, `mobile-figures.tsx` |

### 3.3 Design-system debt

| # | Finding |
|---|---|
| C1 | **No templates.** 25 posts and 10 reports each re-implement the shell by hand (≈40,000 + ≈35,500 words of markdown behind ≈13,700 lines of page TSX — 11,834 for the blog including the two `mobile-figures.tsx` files, 1,855 for research). A redesign of "the article page" touches every file unless a shared layout/component is extracted first |
| C2 | Undefined custom properties in live use: `--font-mono` (100 uses in 8 files — SVG labels fall back to the inherited font), `--text` (5, craft CSS), `--space-loose` (3, `/mcp`), `--pink-bg` / `--pink-border` (blog rule callouts), `--rimuru-blue` (2, `/about`), `--border` (1) |
| C3 | ~56 blog SVGs and all research figures hard-code a dark palette in hex (`#05060a`, `#1e293b`, `#f8fafc`, `#38bdf8`, `#ec4899`, …). A token or theme change will not reach them; a light surface would leave dark cards |
| C4 | Dead CSS in `globals.css`: ~1,100 lines of "LaTeX paper mode", the previous MCP page's classes, circuit-tree rules, unused lab classes; ~200 lines for the unmounted `MilimDragon` in `craft-chrome.css`. Classes used with **no** CSS: `.report-directives*`, `.directive-card`, `.pdf-embed-wrapper`, `.report-divider`, ~70 Tailwind-style utilities on two posts |
| C5 | Four table mechanisms, six post-footer variants, three markdown-trimming rules, ~20 distinct breakpoints, two heading systems (Bebas caps on reports/home, body-font sentence case on blog) |
| C6 | Fonts load through a CSS `@import` to Google Fonts (no `next/font`, render-blocking, third-party request); thumbnails are plain `<img>` without lazy loading (25 on `/blog`); `images.unoptimized` is on |
| C7 | Inline `<style>` blocks and inline style objects carry whole page designs (`/`, `/about`, `/mcp`, `SupabaseConsole`, five large components), outside any shared stylesheet |
| C8 | `/mcp` *(not visually verified)*: the invalid `--space-loose` shorthands zero the hero and CTA paddings; `/about` Room 02 loses its intended blue |

### 3.4 Accessibility and interaction gaps

| # | Finding |
|---|---|
| D1 | Tablists without arrow-key support or `aria-controls` wiring: `/mcp` install tabs, `ReviewLoopHook`, compaction report tabs, the three guide diagrams; PDF/Web view buttons expose no pressed state |
| D2 | Craft: the node detail popover (the only place the "Open in the Skill Tree ↗" CTA lives) opens by pointer tap only |
| D3 | Compaction report: default view is a PDF iframe (no readable HTML without switching); dead jump pills; duplicate `id="sec-results"`; `#methodology` hash not restored |
| D4 | Duplicate ids: `copy-harness-prompts` (guide), `sec-results` (compaction), `title`/`desc` in the agent-plugins SVGs |
| D5 | HH demo video has burned-in captions but no `<track>`; compaction figures have no accessible name; the agentskills.io post reuses its GIF's alt text as the visible caption and offers no pause control (the other GIF on the site has one) |
| D6 | Heading order: `/mcp` starts with an `h3`; `/labs` jumps `h1` → `h3`; blog headings have no ids (no deep links) except one post |
| D7 | Global `MilimPet` is a focusable, draggable overlay on every page including long-form articles and the labs; the share bar is a second fixed overlay on posts |
| D8 | No consent surface for Google Analytics or the YouTube/Google Fonts requests |

### 3.5 Things that work and should survive

- Reduced-motion handling is consistent and thorough (every auto-playing piece has a static state).
- Most interactive figures keep a no-JS/SSR fallback (hero poster image, the Playbook toggle's resolved state, original tables inside `<details>`, first-beat render of the simulators, selectable command text); the labs are the exception and need JavaScript.
- Evidence discipline is encoded in copy *and* in gates: claims gate, lexicon gate, guide anchor/prompt tests, currency-safe markdown tests, Rive asset test, tooltip coverage test (§1.10).
- Deep-link contracts in use: `/#labs`, `/#ledger`, `/#skills`, `/#skill-heaven-hell`, `/research/agent-playbook#memory|#skills|#profile`, `/research/nova-skill-evaluations#cost-workflow-coverage`, the eleven guide heading anchors, the four vanity redirects.
- Long, specific alt text on all 25 editorial thumbnails; `<title>`/`<desc>` on most SVG figures; `sr-only` live regions on the shared copy controls (`CopyCommand`, `CopyPrompt`, `CopyPage`, `PostShareBar`).
