# Documenter notes (for the lead)

Written on 2026-12-25 UTC. The prototype was read from its source files and measured in a browser at `http://localhost:4173`.

## 1. Files written

| File | Lines | Note |
|---|---|---|
| `DESIGN.md` | 281 | New document. The 14 type, radius and spacing values that have a direct counterpart and all 30 colours were compared with `tokens.css` by script and match. |
| `PRODUCT.md` | 94 | Rewritten in product schema 1. |
| `.impeccable/design.json` | 695 | Sidecar, schema version 2, stamped. Its 10 component snippets were rendered in shadow DOM and checked by eye. **Git ignores it today**: see section 3. |
| `docs/design/archived/DESIGN-2026-07-north-star-v2.md` | 138 | Identical to `DESIGN.md` at `HEAD` (compared with `cmp`). |
| `docs/design/archived/README.md` | 13 | Why it was archived and what replaced it. |

Overwriting `DESIGN.md` needs the user's choice under `reference/document.md`. The founder's request to reinitialise it, as relayed in the brief, was taken as that choice. The `init` interview could not be held, so three statements in `PRODUCT.md` are marked *(inferred)*: the second positioning sentence, the reasons visitors arrive, and the absence of testimonials, adoption figures and press quotes.

## 2. Commands and results

`impeccable` is `.agents/skills/impeccable/scripts/impeccable`.

| Command | Result |
|---|---|
| `impeccable context`, before | `CONTEXT_STALE` for `config-build-path-unset`. |
| `impeccable doctor --json`, before | Six findings: `product-deprecated-register`, `product-schema-legacy`, `design-md-sprawl` (9199 bytes), `design-md-coverage`, `config-build-path-unset`, `hook-not-installed`. |
| `impeccable design-sidecar stamp` | "Stamped DESIGN.md content fingerprint in .impeccable/design.json." Exit 0. Run again after the last edit. |
| `impeccable doctor`, first run after writing | A new finding, `design-md-dead-path`, for the short path `css/tokens.css`. Fixed by writing the full path. |
| `impeccable doctor`, final | Three findings: `design-md-sprawl` (12858 bytes), `hook-not-installed`, `config-build-path-unset`. Exit 0. |
| `impeccable context`, final | Exit 0, no `CONTEXT_STALE`. It loads the product sections and a map of `DESIGN.md`. |
| `impeccable design-compact`, without `--write` | Would reduce `DESIGN.md` from 12858 to 7134 bytes. Not applied: the skill needs the founder's consent. |
| `npx tsx scripts/lexicon/check-lexicon.ts` | "lexicon clean — 84 terms, 63 files scanned, 0 new findings". Exit 0. `--strict` gives the same result. The gate's scopes do not include `DESIGN.md` or `PRODUCT.md`, so this shows nothing else broke, not that those two were scanned. |
| `impeccable detect 'http://localhost:4173/#home'` | 15 findings on the home page. The ones confirmed by eye are in section 5. |

**The sprawl finding remains.** In a scratch project the finding was absent at 1533 bytes and present at 2533, so a document with the sections the skill requires will trigger it. Its effect is that agents receive a map and open the file for detail.

**The other two are the founder's.** `config-build-path-unset` asks whether new landing pages start from an image or from code. `hook-not-installed` asks whether to turn the design hook on or off (`impeccable hooks on` or `off`).

## 3. What the skill wants committed under `.impeccable/`

`.gitignore` line 43 ignores the whole directory. The skill says, in `.agents/skills/impeccable/reference/init.md`, line 105:

> Tell the user once which files to commit: PRODUCT.md, DESIGN.md, `.impeccable/config.json`, `.impeccable/surfaces/`, `.impeccable/design.json`, `.impeccable/live/config.json`, and `.impeccable/critique/ignore.md` (avoid a blanket `.impeccable/` gitignore; runtime dirs ignore themselves and `.impeccable/config.local.json` stays local).

Two of the listed `.impeccable/` paths exist now and are ignored: `design.json` and `surfaces/`. `config.json`, `live/config.json` and `critique/ignore.md` do not exist.

Suggested replacement for line 43. It was tested in a scratch repository and tracks only the listed paths:

```gitignore
.impeccable/*
!.impeccable/config.json
!.impeccable/design.json
!.impeccable/surfaces/
!.impeccable/live/
.impeccable/live/*
!.impeccable/live/config.json
!.impeccable/critique/
.impeccable/critique/*
!.impeccable/critique/ignore.md
```

An allowlist is safer here than removing the line, because `.impeccable/reference/` (about 2.9 MB of images) has no `.gitignore` of its own. One old critique file is already tracked and stays tracked.

## 4. Stale descriptions of the old visual system

None of these files was edited. The live site still renders the old system, so change the first group when these documents merge, and the second with the production migration.

### Change with these documents

**`CLAUDE.md`, line 166**
> `PRODUCT.md` and `DESIGN.md` define the mascot voice (Milim — high-energy, playful-rigorous) and the visual system (Milim Pink `#ec4899`, Rimuru Blue `#38bdf8`, obsidian dark canvas, Bebas Neue + Syne typography). Copy and UI work in this repo should match that register; the ledger-side (`/atlas` in the future app) uses a more solemn palette per `CONSOLIDATION_PRD.md`.

Suggested: "`PRODUCT.md` defines the brand commitments and voice. `DESIGN.md` defines the visual system, The Light Table; its source is `docs/design/platinum-renaissance-2026-12/prototype/css/tokens.css`. Until the production migration, `app/globals.css` still carries the archived system in `docs/design/archived/`."

**`README.md`, line 89**
> | [`PRODUCT.md`](PRODUCT.md) | Strategic goals, brand voice (Milim's high-energy academic style), audience profiles. |

Suggested description: "Users, purpose, positioning, constraints, brand commitments and product principles."

**`README.md`, lines 106 to 111**
> ## 🎨 Visual Design: The Cyber-Slime Laboratory
>
> Gaia Research embraces a high-impact, technical aesthetic featuring:
> *   **The Slate-to-Obsidian Canvas:** Sleek, high-contrast dark surfaces.
> *   **Brand Highlights:** Vibrant **Milim Pink** (`#ec4899`) for actions and verified states, contrasted with **Rimuru Blue** (`#38bdf8`) for borders and stable navigation.
> *   **Bold Typography:** Punchy, ultra-condensed Bebas Neue headings balanced by geometric body text and monospaced HUD readouts.

Suggested: "## Visual design: The Light Table", then "Pages are sheets of bright animation paper on a peg bar. Pink is the lab's voice, blue is the pencil line, yellow is the check sheet, and ink is text. Receipts are tethered to the claims they support. The system is prototyped and not yet in production."

**`ARCHITECTURE.md`, lines 82 and 83**
> ├── PRODUCT.md              # Brand voice (Milim's high-energy), target audience
> ├── DESIGN.md               # Visual styling tokens (Milim Pink, Rimuru Blue)

Suggested comments: "Users, purpose, constraints, brand commitments" and "Visual system: The Light Table".

**`.pi/skills/gaia-image-production/SKILL.md`, line 104**
> - `DESIGN.md` — Cyber-Slime Laboratory visual system.

Suggested: "`DESIGN.md`: The Light Table visual system."

**`.pi/skills/gaia-image-production/SKILL.md`, line 124, and `.agents/skills/gaia-image-production/SKILL.md`, line 155**
> - Use Gaia colors: Milim Pink `#ec4899`, Rimuru Blue `#38bdf8`, obsidian dark canvas.

Suggested: "Use the colours in `DESIGN.md`: pink `#f5489c`, blue `#006ddd`, yellow `#fce053`, ink `#1e1b26`, paper `#f8fafd`. Use night `#0b0a18` only for Skill Tree scenes and the finished-cut hero." The hex values are sRGB conversions measured in Chromium.

**`docs/assets/pi-image-gen-playbook.md`, lines 203 to 206**
> - Cyber-Slime Laboratory.
> - Obsidian dark lab canvas.
> - Milim Pink `#ec4899`.
> - Rimuru Blue `#38bdf8`.

Suggested: the same colour list. The sample prompts at lines 52, 74, 82 and 101 use the old wording too.

**`docs/plans/north-star-decisions-and-asset-commission.md`, line 133**
> - Cyber-Slime Laboratory: obsidian dark canvas, sharp HUD geometry, Milim Pink, Rimuru Blue.

Suggested: "The Light Table: see `DESIGN.md`." The same file says "Vercel is the locked deployment target", which `package.json` and `wrangler.jsonc` contradict: the site deploys to Cloudflare.

`AGENTS.md` only points to `CLAUDE.md` and needs no change. `docs/skill-heaven/VISION.md` and `MISSION.md` (line 6 of each) quote the voice in `PRODUCT.md`; those words were kept, so both remain correct.

### Change with the production migration

- `assets/brand/BRAND.md`: line 30 says "All brand colors are drawn directly from [DESIGN.md](../DESIGN.md) `tokens.css`." That is no longer true of the tables below it (lines 36 to 58) or of the lockup at lines 134 and 135 (Syne and Bebas Neue). The relative link is also wrong: from `assets/brand/` it needs `../../DESIGN.md`. The logo files use the old hex values, so this needs a founder decision on the mark first.
- `assets/brand/ui/status/README.md`, lines 29 and 31, and its copy `public/assets/brand-ui/status/README.md`: LED colours for active and verified.
- `app/labs/supabase/page.tsx`, line 6 ("adhering to the Cyber-Slime Laboratory visual design language (DESIGN.md)"), and `components/labs/supabase/SupabaseConsole.tsx`, lines 12 and 361. Line 361 is visible to visitors: "CYBER-SLIME LABORATORY · SUPABASE INTEGRATION HUB".
- Code comments that name the old colours: `components/field-manual.css` line 3, `components/ClaimIndexFigures.tsx` line 16, `components/ReportCharts.tsx` line 11, `scripts/assets/generate-contact-sheet.ts` lines 109 and 161, `scripts/scout-bench/analysis/pareto.ts` line 74.
- `.agents/skills/gaia-blog-post/template.md`, lines 264 and 284: figure backgrounds of `#05060a`. The pink accent `#ec4899` in the thumbnail templates (this file, `milim-thumbnail`, `milim-editorial-thumbnail`) belongs to an illustration style, not the site palette. Changing it is optional.

### Leave as records

`docs/commissions/`, `docs/plans/gaia-research-nextjs-north-star.md`, `docs/plans/milim-*.md`, `content/blog/*/THUMBNAIL.md` and `CONSOLIDATION_PRD.md` describe work at the time it was done. If the commissions are reused, their palette lines need the new values.

## 5. Not written into the system

**Defects in the prototype.** `DESIGN.md` does not present these as rules.

1. At 1280 by 800 and 1366 by 768, the first receipt slip covers the lower half of the home title block, and at 1280 by 800 it also covers the "House rules" link. At 1440 by 900 it is clear.
2. At 390 by 844, Milim's speech bubble runs under the two hero buttons.
3. On phones, `.signal` ("Research · Postmortem") sits above the report title. That is the label above a heading that the README and the skill's craft floor both rule out. On wide screens it moves beside the heading.
4. Some smaller titles also have a label above them: post dates over card titles, stamps over the field manual and lab titles, and "The record" over the names in the three-sheet stack. `DESIGN.md` limits its rule to sheet headings, where it holds.
5. The README forbids a border and a soft shadow on one element, but the docked companion portrait and the Research sheet in the stack have both. It also asks for 44px targets, but the peg links are 30px tall, the companion's buttons are 28px, and report links are 36px. Neither rule is in `DESIGN.md`, because neither is true of the build.
6. `css/fonts.css` contains output from the font tool between its rules ("2 files in fonts. Paste these rules…"). The browser drops the `@font-face` that follows each one. Four extended-Latin faces do not load: Zen Kaku Gothic New 400, Literata italic 400, Klee One 600 and M PLUS 1 Code 400. Deleting those lines fixes it.
7. The `#system` specimen says each motion plays once. The pencil tests on the home and labs pages loop, and `DESIGN.md` says so.
8. `--s-1` to `--s-9`, `--night-2` and `--z-plate` are defined, but no stylesheet uses them through `var()`. They are left out of `DESIGN.md`.

**Decisions left to the founder.** `DESIGN.md` and `PRODUCT.md` do not settle the primary action on the home page, the four-item navigation, the companion starting docked on phones, Nova's avatar, or the "Who is in the lab" section. `DESIGN.md` does describe the companion docking on tool and game pages, which is built and is not on the open list.

**Where the direction contract and the build differ.** The build was followed. The contract has the headline "Pushing the limits of agent capability." with "Read the blog" first; the build has "Evidence beats vibes." with "Open the ledger" first.

## 6. Not carried over from the old documents

| Old content | Reason |
|---|---|
| `## Register` | Deprecated by the skill. |
| Design principles 1 and 3 (font contrast; "No Saturated Beige" and the obsidian canvas) | Visual recipes for the replaced look. |
| References to Solo Leveling status boards and premium streetwear portals | Visual references for the replaced look. Nous Research stays, because it is a reference for how the site works. |
| "The fluid, tactical wisdom of Rimuru" and the name Rimuru Blue | Tied to the old palette. The name also belongs to an existing character, and the project's own rule asks for original ones. |
| "The data is flawless", "literally the strongest research group" | Claims without evidence, which conflict with the claims discipline. |
| Milim's voice in hero headlines and calls to action, and the house words *Directives, Research Vault, Verification, Fusion, Boss!* | The new voice guide keeps Milim's voice to her own lines. **This changes a brand rule, so please confirm it with the founder.** "High-Energy Academic" and "Joy. Rigor. Spark." are kept. |
| "Vercel is locked for deployment" | The repository deploys to Cloudflare, so `PRODUCT.md` says Cloudflare. |
| "Gaia Skill Tree is considered complete for this planning phase", and the asset and commission backlog | Planning notes from July 2026. The backlog's own document still exists. |
| "Milim and Nova avatars are done" | The asset ledger marks Nova's avatar "candidate", and its use is an open founder decision. |
