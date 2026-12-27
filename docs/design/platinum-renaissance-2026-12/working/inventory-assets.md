# Gaia Research — Asset & Character Inventory

Read-only audit for the site-wide redesign. Date of audit: 2026-12-25 (UTC). Nothing in any repo was modified; no network was used.

- Site repo: `/home/user/gaia-research` (branch `dev/gifted-brahmagupta-ngrhpk`, HEAD `3a8d1ee`). Paths below are relative to it unless they start with `/home/user/…`. The tree was clean when I started; an untracked `docs/design/platinum-renaissance-2026-12/prototype/` appeared at 14:52 UTC from another session. I did not create or touch it, and it is not covered here.
- Method: ledger parsed with Python; every raster measured with Pillow; alpha/fringe numbers come from `/tmp/claude-0/s/812142518365/scratchpad/inv/alpha_audit.py`; "where used" comes from grepping `app/ components/ data/ lib/ content/` for each filename.
- "Visual estimate" means I looked at the image; everything else is measured or quoted.

---

## 0. Redesign-critical findings (read this first)

### 0.1 Light-background hazards (measured)

| Asset | True alpha? | What happens on a light background |
|---|---|---|
| Nav/footer logo `public/assets/brand/gaia-slime-logo-transparent.png` (295×295) | **No, not a real cutout.** Only 4.4% of pixels are alpha 0; **73.7% are semi-transparent near-black** (mean RGB ≈ 2,1,1; median alpha 199). | Composites to a **dark-grey square** (whole-tile mean over white ≈ RGB 92,92,102) with pale halos around the mark. Unusable on light surfaces. Use the vector `logo-mark.svg` / `logo-black.svg` / `logo-monochrome.svg`, or get the slime mark recut. |
| Hero Milim poster `public/milim/milim-c7d02c8547.webp` and the live `.riv` (same rig) | Yes (RGBA, 61.1% fully transparent) | **Dark ragged fringe along the hair silhouette.** Semi-transparent pixels are dark (mean RGB 86,51,66; 65% below luma 64). Where the interior is light (hair/skin, mean 227,138,165) the 2-px edge band is mean **81,40,60** and 71% of it is below luma 64. Cause: black-matte residue in the rig source (`q04-exposed-arms-2048.png`) and in the layer images embedded in the `.riv`. I did not render the live canvas, but it is built from those same layers, so expect the same fringe there. Invisible on obsidian, visible on white. |
| Hero CSS | n/a | `.milim-sprite` and `.milim-live-canvas` both carry `filter:drop-shadow(0 22px 18px rgba(0,0,0,.6))`; `.sprite-reflection` is a blue blur; the hero `:after` is an obsidian gradient. All assume a dark stage. |
| Gold-master sprite `public/assets/north-star-live/milim-live-full-body-sprite-v01.webp` (1024×1536) | Yes, but effectively 1-bit (only 46 semi-transparent pixels) | **No dark halo** (light-fill edges mean 185,134,142, 6.8% dark). Edges are stair-stepped with a thin pale cream / yellow-green rim (1.07% of edge pixels). Cleaner on light than the Rive poster, but aliased. |
| Pet sheet `public/assets/pets/milim-gaia-spritesheet.webp` | Yes, properly anti-aliased | **No dark halo** (light-fill edges mean 204,157,164 vs interior 221,149,168; 8.8% dark). Small green/yellow chroma-key spill on hair tips (1.1% green-dominant + 2.2% yellow-green edge pixels). **Gaia the dragon is white**, so he loses contrast on white or near-white surfaces. |
| `public/assets/milim-take-root-final.webp` (RegistryHandoff) | Yes (RGBA, 50% transparent) | Edges are pale gold (mean 187,185,136), no dark fringe, but the glow is built for black: over white the semi-transparent leaves average luma 231 against 255, so the tree washes out. Needs a dark stage. |

### 0.2 Canon conflicts and stale metadata

1. **Legacy off-canon Milim art is still in the repo and still in the ledger.** `assets/brand/Milim-avatar.*` (+ 6 exports), `assets/generated/chief-scout-hero.png` (+ 6 exports), `assets/generated/research-og.png` (+ 5 exports), `assets/generated/exports/social/gaia-research-*`, `assets/brand/Brand Toolkit - Gaia Research.png`, and the three `assets/North Star - *.png` comps show an earlier Milim: **twin tails / side ponytail, magenta eyes, cat-ear headphones, black cyber jacket, crop top, blue slime sidekick**. That contradicts `/home/user/marketing-tasks/MILIM.md` ("**No twintails**", blue eyes, two yellow star pins, `DRAGONOID No. 1` hoodie). None of these are referenced by site code.
2. **Avatar status disagrees between docs.** `DESIGN.md` and `docs/plans/north-star-decisions-and-asset-commission.md` say "Milim and Nova avatars are done … treated as approved brand assets"; the ledger marks all 16 avatar entries `candidate`; and the Milim avatar contradicts the later MILIM.md. Treat the Milim avatar as needing a founder decision before reuse. I did not find a ruling that settles it.
3. **Hoodie print text is garbled in the shipped rig.** The gold master reads `DRAGONOID No.1`; the Q04 reconstruction and the Rive poster read roughly `DRAGONIIIO NO.1` (see `/tmp/claude-0/s/812142518365/scratchpad/inv/print-compare.png`). MILIM.md requires the text to read "exactly **"DRAGONOID No. 1"**". At hero size the text is only a few pixels tall.
4. **The "tiny Milim, 4–6% of frame height" rule is not what shipped.** Across the 25 thumbnails Milim is roughly 8% to 56% of frame height (visual estimate); only about six are "small". Four show an ahoge and/or twin-tail-like side bunches, which the skill forbids.
5. **Image-model policy is written differently in eight places** (table in §2.4). `CLAUDE.md` is the stated source of truth: prefer `gpt-image-2.6`, fall back to `nano-banana-2` or `gemini-3-pro-image`, never `nano-banana` v1.
6. **Nova byline is rendered inconsistently.** Of 21 Nova-bylined post pages, only 8 print an "Editorial review by" line and 9 print "AI research agent"; the rest stop at "Head Researcher, Gaia Research" (§2.6).
7. **`three-names.png` has baked raster text with errors**: the "O" in "ONE ECOSYSTEM" and the "C" in the "RESEARCH" label are corrupted glyphs, "CAPABILITY LAYEM" is a typo, and the Skill Tree subtitle reads "evidence-backed capabilities who ground ai skills". Its Milim has magenta eyes and a bow-like clip rather than two stars (§5.4). Zoom: `/tmp/claude-0/s/812142518365/scratchpad/inv/three-names-text.png`.
8. **Stale alt text.** The ledger alt for `orchestrator-tax-cold-cache-editorial-thumbnail` describes a railway concourse, the file is an alpine meadow. `data/blog.ts` alts for `economics-of-agentic-work` and `missing-economic-scheduler` say "microscopic chibi Milim … arranging paper cubes" / "on a wooden bench"; the images show Milim large, with other characters, at a map table / café table.
9. **Name collision.** Marketing calls the mascot "**Milim Nova**" (MILIM.md, ADR-0001, `lib/craft/prompt.ts`), while "**Nova**" is a separate character (the AI Head Researcher). The lexicon's canonical term for the mascot is just `Milim`.
10. **"Mini Milim" is not a term used in any repo.** In code the companion is `MilimPet`, "Milim & Gaia sprite companion", aria-label "Milim and Gaia page companion", pet id `milim-gaia`, root class `.gaia-web-pet`.

### 0.3 Documented brand rules a light theme would touch

- `assets/brand/BRAND.md` §7.4: "**Dark backgrounds only** for the full-color mark. Use monochrome/white/black variants on other backgrounds."
- `PRODUCT.md` principle 3: "**No Saturated Beige:** Skip the generic warm-beige AI default. We build on sleek, obsidian dark canvases that make our pink and blue highlights strike like lightning!"
- `app/globals.css` `:root` declares `color-scheme: dark`.

---

## 1. Asset ledger

Files: `content/assets/asset-ledger.json` (112,257 B), `content/assets/asset-ledger.schema.json`, `content/assets/export-recipes.json`.

### 1.1 Schema

`{ "$schema": "./asset-ledger.schema.json", "assets": [ … ] }`. Each asset:

| Field | Type | Required | Meaning / actual values |
|---|---|---|---|
| `id` | string | yes | Stable id derived from filename (e.g. `context-diet-hero`, `logo-logo-mark`, `brand toolkit - gaia research`). |
| `path` | string | yes | Repo-relative path. **Every entry is under `assets/`**; nothing under `public/` is tracked. |
| `kind` | string | yes | `illustration`, `icon`, `hero-illustration`, `avatar`, `vector-decoration`, `logo`, `og-image`, `badge`, `reference-comp`. |
| `status` | enum | yes | `reference` / `candidate` / `approved` / `deprecated`. There is **no "canonical" or "brand" status**; "brand" is a `sourceType`. |
| `sourceType` | string | yes | `brand` (under `assets/brand/`), `generated` (under `assets/generated/`), `source` (root comps + `assets/svg/`). |
| `license` | string | no | All 186 = `internal-review-required`. |
| `credit` | string | no | Free text; the only place the image model is recorded. Default `Gaia Research asset workflow`. |
| `alt` | string | no | Empty on most; filled on 26 entries (all 24 approved ones plus two candidates). |
| `sha256`, `bytes` | string, number | yes | All 186 match disk (0 drift). |
| `dimensions` | `{width,height}` | no | Present on all. |
| `derivatives` | string[] | no | Export paths registered by `export-responsive.ts`. |
| `notes` | string | no | Present on 17 entries (source file, approval, master location). |

`scripts/assets/sync-asset-ledger.ts` scans `assets/` (skipping the gitignored `assets/workbench/`), defaults new files to `candidate` (or `reference` when the name contains "north star" or the path contains `/figma/`), credit `Gaia Research asset workflow`, license `internal-review-required`, and preserves hand-edited fields.

### 1.2 Counts (186 assets)

| By kind | n | | By status | n | | By sourceType | n | | By format | n |
|---|---|---|---|---|---|---|---|---|---|---|
| illustration | 73 | | candidate | 156 | | brand | 91 | | .webp | 75 |
| icon | 33 | | approved | 24 | | generated | 91 | | .svg | 64 |
| hero-illustration | 21 | | reference | 6 | | source | 4 | | .png | 37 |
| avatar | 16 | | deprecated | 0 | | | | | .avif | 7 |
| vector-decoration | 13 | | | | | | | | .jpg | 3 |
| logo | 12 | | | | | | | | | |
| og-image | 11 | | | | | | | | | |
| badge | 5 | | | | | | | | | |
| reference-comp | 2 | | | | | | | | | |

Kind × status: avatar 16 candidate · badge 5 candidate · hero-illustration 3 approved / 17 candidate / 1 reference · icon 33 candidate · illustration 17 approved / 54 candidate / 2 reference · logo 4 approved / 8 candidate · og-image 10 candidate / 1 reference · reference-comp 2 reference · vector-decoration 13 candidate.

### 1.3 `credit` values (which model produced what)

| n | `credit` | Entries |
|---|---|---|
| 163 | `Gaia Research asset workflow` (default, **model not recorded**) | Everything else, including both avatars, all logos, the gold-master sprite, lab plate, gateway panels, take-root, rank art, 13 thumbnails |
| 5 | `Gaia Research · gpt-image-2 editorial commission` | `claude-5-system-prompt-shrink`, `context-ablation`, `context-compaction-curve`, `orchestrator-tax-cold-cache`, `skill-evals` thumbnails |
| 2 | `Generated via image-gen-2.5 (Codex CLI) · Milim editorial thumbnail` | `capability-amplification`, `reflex-agents-classifiers` |
| 1 | `Generated via Codex CLI (gpt-image-2.5) · Milim editorial thumbnail` | `cheapest-agent-not-cheapest-outcome` |
| 1 | `Generated via Codex CLI (gpt-image-2.6) · Milim editorial thumbnail` | `the-right-to-ship` |
| 3 | `Generated via gemini-3.1-flash-image (nano-banana-2) · Milim editorial thumbnail` | `economics-of-agentic-work`, `if-everything-can-be-recreated`, `missing-economic-scheduler` |
| 1 | `Gaia Research · nano-banana-2 diagram commission (permitted fallback, 2026-09-14)` | `fast-workers-diagram` |
| 1 | `Hydrogen (AGY image-generator), Nano Banana 2 per founder attestation 2026-11-26 (no model preflight available)` | `st-redesign-a3-observatory-floor-1600x1600` |
| 4 | `Sol (Codex), Blender 4.3.2 deterministic render` | `st-redesign-a1-*` (2), `st-redesign-a2-*` (2) |
| 4 | `Sol (Codex), canonical Diamond Seal and EB Garamond SemiBold, deterministic SVG` | `st-redesign-a5-keystone-ygg-*` (4) |
| 1 | `Gaia Research; generated with OpenAI’s ChatGPT image generator, exact model identifier not exposed; exact illustration approved by the founder` | `milim-dots-laundromat-editorial-thumbnail` |

No entry credits `gemini-3-pro-image`. Model tally where recorded: gpt-image-2 ×5, gpt-image-2.5 ×3, gpt-image-2.6 ×1, nano-banana-2 ×5, ChatGPT (unspecified) ×1.

### 1.4 `approved` entries (24)

- **12 editorial thumbnails:** `capability-amplification`, `cheapest-agent-not-cheapest-outcome`, `claude-5-system-prompt-shrink`, `context-ablation`, `context-compaction-curve`, `economics-of-agentic-work`, `if-everything-can-be-recreated`, `missing-economic-scheduler`, `orchestrator-tax-cold-cache`, `reflex-agents-classifiers`, `skill-evals`, `the-right-to-ship`.
- **Context Diet:** `context-diet-hero`, `context-diet-token-compression-motif`.
- **Diagram:** `fast-workers-diagram`.
- **Skill Tree redesign set (founder verdict FD-04, 2026-12-06):** `st-redesign-a1-arbor-plate-hell-1600x1200` and `-900x1200`, `st-redesign-a2-hall-stage-2560x1440` and `-900x1200`, `st-redesign-a3-observatory-floor-1600x1600`, `st-redesign-a5-keystone-ygg-112` / `-192` / `-320` / `-flat` (these four are `kind: logo`). Notes record private PNG masters on Google Drive with SHA-256.

Everything character- or brand-defining (logos, avatars, gold-master sprite, pet sheet, lab plate, take-root, `three-names`) is **`candidate` or untracked**.

### 1.5 Character / brand entries in the ledger

| Subject | Ledger entries |
|---|---|
| Milim | `milim-avatar-jpg`, `milim-avatar-png`, 6 × `brand-exports-milim-avatar-*`; `milim-live-full-body-sprite-v01-png` / `-webp`; `milim-take-root-final`; `milim-dots-laundromat-editorial-thumbnail`; `ui-decorations-milim-directive-console`; all 25 editorial thumbnails; `chief-scout-hero` (+6), `research-og` (+5) |
| Nova | `nova-avatar-jpg`, `nova-avatar-png`, 6 × `brand-exports-nova-avatar-*` |
| Gaia the dragon | No dedicated entry. Named in alts of `context-diet-hero` ("Milim and Gaia sharing an oversized basket of fried chicken…") and `the-right-to-ship-editorial-thumbnail` ("tiny white baby dragon Gaia flies in a loop"). The pet sheet is not in the ledger. |
| Lucy / Lucia | **None.** |
| Logos | `logo-logo-mark` (svg), `logo-logo-mark-png`, `logo-gaia-slime-logo`, `logo-logo-monochrome`, `logo-logo-white`, `logo-logo-black`, `logo-logo-outline`, `logo-gaia-research-lockup-frame` (all candidate); `st-redesign-a5-keystone-ygg-*` (approved, Skill Tree) |
| Hero | `chief-scout-hero` + 6 exports, `context-diet-hero` + 6 hero exports, `ui-overlays-hero-*` (4 svg), `gaia-research-hero` (reference), `st-redesign-a1-*` |
| OG | `research-og` + 5 exports, `context-diet-og-bg`, `context-diet-og-png` / `-webp`, `raphael-archive-preview`, `brand-figma-ref-main-logo` (reference) |

### 1.6 Export recipes (`export-recipes.json`)

| Recipe | assetId | Exports (fit `cover`) |
|---|---|---|
| `chief-scout-hero` | `chief-scout-hero` | `desktop-16-9` 1920×1080, `tablet-4-3` 1024×768, `mobile-3-4` 768×1024; position `attention`; avif + webp |
| `research-og` | `research-og` | `og` 1200×630 (png, webp, avif); `twitter` 1200×675 (png, webp); position `attention` |
| `milim-avatar` | `milim-avatar` | 512, 256, 128 square; position `centre`; png + webp |
| `nova-avatar` | `nova-avatar` | 512, 256, 128 square; position `centre`; png + webp |
| `context-diet` | `context-diet-hero` | `og` 1200×630 (png, webp); `hero-16-9` 1920×1080, `hero-4-3` 1024×768, `hero-3-4` 768×1024 (avif, webp); position `attention` |

Note: the `context-diet` 1920×1080 export upsizes a 1600×900 source.

### 1.7 Ledger gaps and drift

- **Not tracked because they live only in `public/`:** `public/milim/*.riv`, the Rive poster, `public/rive/*.wasm`, `public/assets/pets/milim-gaia-spritesheet.webp`, `public/assets/brand/gaia-slime-logo-transparent.{png,webp}`, `public/assets/three-names.webp`, `public/favicon.ico`, `public/assets/constrained-autonomy-anthropic-architecture.webp`, `public/assets/orchestrator-reading-cost-tradeoff.svg`, `public/assets/im-tired-boss-jaden-gpu*.{gif,webp}`.
- **In `assets/` but not in the ledger:** `assets/brand/icon/favicon.ico`, `assets/generated/skill-folder-fragmentation-demo.gif`.
- **Dangling derivatives:** `milim-avatar-jpg` lists 6 paths under `assets/workbench/exports/milim-avatar/` (gitignored, absent).
- **`assets/workbench/` does not exist in this checkout**, so no generation originals or PNG masters are available here (founder ruling 2026-11-27: PNG masters stay in the local workbench and Drive/Unraid backups).
- **Extension mismatch:** `assets/generated/fast-workers-diagram.png` (and its `public/` copy) contains **JPEG** data.
- **`public/` vs `assets/generated/` copies:** all byte-identical except `the-right-to-ship-editorial-thumbnail.webp` (public 151,196 B vs source 306,250 B; same 1600×900 picture, mean abs pixel diff ≈ 2.6/255). Two thumbnails have no `public/` copy: `agent-plugins-skill-landscape`, `skill-evals`.
- `next.config.mjs` sets `images.unoptimized: true`, so files are served at their stored size.

### 1.8 Key site-relevant assets

"Used" = referenced by running code (`app/`, `components/`, `data/`, `lib/`). Sizes are pixel dimensions.

| # | Ledger id | Path(s) | Size | Format | Credit / model | Status | Where used |
|---|---|---|---|---|---|---|---|
| 1 | not in ledger | `public/milim/milim-5aea2675a1.riv` | artboard 800×1600 | Rive, 689,397 B | Built from `gaia-research/milim` `rive/milim` @ `793eaae`; byte-identical to `/home/user/milim/rive/viewer/candidates/keyframed.riv` | untracked | `lib/milim-rive/asset.ts` → `character.ts` → `components/MilimLive.tsx` → `app/page.tsx` hero |
| 2 | not in ledger | `public/milim/milim-c7d02c8547.webp` | 800×1600 | WebP RGBA, 115,672 B | Frame rendered from the same rig; sharp WebP q82, alphaQuality 95 | untracked | `asset.ts` `poster` → `MilimLive` fallback `<Image class="milim-sprite">` and `data-transition-src` (fly-clone hero layer) |
| 3 | not in ledger | `public/rive/rive-webgl2-2.43.1.wasm` | n/a | wasm, 2,224,503 B | Copy of `node_modules/@rive-app/webgl2/rive.wasm` | untracked | `asset.ts` `wasm` → `RuntimeLoader.setWasmUrl` |
| 4 | not in ledger | `public/assets/pets/milim-gaia-spritesheet.webp` | 1536×2288 (8×11 cells of 192×208) | WebP RGBA, 2,481,748 B | Byte-identical to `/home/user/pets/pets/milim-gaia/spritesheet.webp`; model not recorded | untracked | `components/MilimPet/MilimPet.tsx`, `components/HeroMilimBridge.tsx` |
| 5 | `milim-live-full-body-sprite-v01-png` / `-webp` | `assets/generated/north-star-live/…` + `public/assets/north-star-live/…` | 1024×1536 | PNG RGBA 2,026,104 B; WebP RGBA 151,562 B | Default credit. **This is the Milim gold master** (same SHA-256 as `/home/user/milim/rive/milim/source/gold-master-neutral-1024.png`) | candidate | No code reference (superseded by the Rive poster); public copies still shipped |
| 6 | `north-star-live-lab-plate-v01-webp` / `-png` | `assets/generated/north-star-live/…` + `public/…` | 1672×941 | WebP RGB 169,682 B; PNG 1,651,985 B | Default | candidate | `app/page.tsx` hero background `<Image class="lab-plate" fill priority>` (webp); png unused |
| 7 | not in ledger | `public/assets/brand/gaia-slime-logo-transparent.png` (+ `.webp`) | 295×295 | PNG RGBA 107,186 B; WebP 40,520 B | n/a | untracked | `components/SiteChrome.tsx` header (30×30) and footer (26×26); `app/layout.tsx` icons; JSON-LD logo in `app/blog/agentskills-io-standard/page.tsx`. `.webp` unused |
| 8 | `logo-gaia-slime-logo`, `logo-logo-mark-png` (same bytes) | `assets/brand/logo/gaia-slime-logo.png`, `logo-mark.png`; `public/assets/brand/{gaia-slime-logo,logo-mark}.{png,webp}` | 295×295 | PNG RGB 79,655 B; WebP 15,584 B | Default | candidate | Unused |
| 9 | `logo-logo-mark` (= `icon-icon-primary`) | `assets/brand/logo/logo-mark.svg`; `public/assets/brand/logo-mark.svg`; `…/icon/icon-primary.svg` | viewBox 64×64 | SVG, 1,312 B | Hand-authored | candidate | `app/layout.tsx` `icons.icon` |
| 10 | `logo-logo-monochrome`, `-white`, `-black`, `-outline` | `assets/brand/logo/*.svg` (not in `public/`) | 64×64 | SVG | Hand-authored | candidate | Unused |
| 11 | `logo-gaia-research-lockup-frame` | `assets/brand/logo/gaia-research-lockup-frame.svg` | 360×96 | SVG, 444 B | Hand-authored | candidate | Unused. Placeholder (bars, no letters) |
| 12 | `icon-*` (8) | `assets/brand/icon/*`, `public/assets/brand/icon/*`, `public/favicon.ico` | 16, 32, 180, 192, 512; svg 16 | PNG RGBA, ICO (PNG inside), SVG | Default | candidate | `app/layout.tsx`: `/favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`. Others unused |
| 13 | `main` | `assets/brand/main.jpg` | 1774×887 | JPEG | Default | candidate | Unused. Only raster of the full GAIA [RESEARCH] lockup |
| 14 | `three-names` | `assets/brand/three-names.png`; `public/assets/three-names.{png,webp}` | 2056×765 | PNG RGB 2,308,347 B; WebP 335,848 B | Default | candidate | `app/about/page.tsx` (figure, OG and Twitter image) |
| 15 | `ui-*` (54 SVGs) | `assets/brand/ui/**` = `public/assets/brand-ui/**` (identical) | 24×24 icons, etc. | SVG | Hand-authored | candidate | **No code references** |
| 16 | `milim-avatar-jpg` / `-png` + 6 exports | `assets/brand/Milim-avatar.{jpg,png}`; `assets/brand/exports/milim-avatar/milim-avatar-{128,256,512}.{png,webp}` | 1024×1536; squares | JPEG / PNG RGBA / WebP | Default | candidate (DESIGN.md says "approved") | Unused. **Off-canon** (twin tails, cat-ear headphones, cyber jacket) |
| 17 | `nova-avatar-jpg` / `-png` + 6 exports | `assets/brand/Nova-avatar.{jpg,png}`; `assets/brand/exports/nova-avatar/nova-avatar-{128,256,512}.{png,webp}` | 1254×1254; squares | JPEG / PNG RGB / WebP | Default | candidate (DESIGN.md says "approved") | **Unused in code.** Not in `public/` |
| 18 | `chief-scout-hero` + 6 exports | `assets/generated/chief-scout-hero.png`; `assets/generated/exports/chief-scout-hero/*` | 1536×1024; 1920×1080, 1024×768, 768×1024 | PNG; AVIF + WebP | Default | candidate | Unused. Off-canon Milim |
| 19 | `research-og` + 5 exports | `assets/generated/research-og.png`; `assets/generated/exports/research-og/*` | 1536×1024; 1200×630; 1200×675 | PNG; PNG / WebP / AVIF | Default | candidate | Unused. Off-canon Milim. The site has no default OG image in `app/layout.tsx` |
| 20 | `gaia-research-github-1280x640-*`, `gaia-research-reddit-1920x384-*` | `assets/generated/exports/social/*` | 1280×640; 1920×384 | PNG + WebP | Default | candidate | Unused |
| 21 | `raphael-archive-preview` | `assets/generated/raphael-archive-preview.png` | 1536×1024 | PNG | Default | candidate | Unused |
| 22 | `context-diet-hero` + 8 exports | `assets/generated/context-diet-hero.webp`; `public/assets/context-diet-hero.webp`; `assets/generated/exports/context-diet/*` | 1600×900 | WebP RGB, 136,618 B | Default; approved from workbench `context-diet-hero-chicken-diner-b.png` | **approved** | `app/labs/context-diet/page.tsx` |
| 23 | `context-diet-token-compression-motif` | `assets/generated/…`, `public/assets/…` | 1600×900 | WebP, 100,276 B | Default; approved from `context-diet-method-mall-mirror-approved.png` | **approved** | `app/labs/context-diet/page.tsx` |
| 24 | `context-diet-prompt-analyzer-support`, `-empty-state`, `-error-state`, `-loading-state`, `-og-bg` | `assets/generated/…` (first also in `public/assets/`) | 1536×1024 | WebP | Default | candidate | Unused |
| 25 | `milim-take-root-final` | `assets/generated/…`, `public/assets/…` | 937×1678 | WebP RGBA, 330,038 B | Default (brief names gpt-image-2) | candidate | `components/RegistryHandoff.tsx` |
| 26 | `gateway-labs-panel`, `-benchmarks-panel`, `-ledger-panel`, `-docs-panel` | `assets/generated/…`, `public/assets/…` | 1536×1024 | WebP RGB | Default | candidate | **Unused** (only a stale `.gateway>img` selector in the reduced-motion block) |
| 27 | `gateway-skill-tree-panel` | same | 1024×1536 | WebP | Default | candidate | Unused |
| 28 | `rank-unique-4`, `-5-ultimate`, `-6-impossible`, `rank-suite-4-extra`, `-5-ultimate`, `-6-apex` | `assets/generated/yggdrasil-ii-ranks/`, `public/assets/yggdrasil-ii-ranks/` | 800×800 | WebP RGBA | Default | candidate | `app/blog/yggdrasil-ii/page.tsx` (static imports from `@/assets/generated/…`) |
| 29 | `fast-workers-diagram` | `assets/generated/…`, `public/assets/…` | 896×1200 | `.png` holding JPEG data, 616,881 B | nano-banana-2 (permitted fallback, 2026-09-14) | **approved** | No `app/` reference; only `content/blog/orchestrator-tax-cold-cache/DIAGRAM-PROMPT.md` |
| 30 | `orchestrator-tax-cold-cache-actual-run` | `assets/generated/…`, `public/assets/…` | 1600×1197 | WebP | Default | candidate | `app/blog/orchestrator-tax-cold-cache/page.tsx` |
| 31 | `rumination-index-aa` | `assets/generated/…`, `public/assets/…` | 1600×900 | WebP | Default | candidate | `content/blog/rumination-index/post.md` |
| 32 | not in ledger | `public/assets/constrained-autonomy-anthropic-architecture.webp` | 1600×900 | WebP | n/a | untracked | `content/blog/constrained-autonomy/post.md` |
| 33 | not in ledger | `public/assets/orchestrator-reading-cost-tradeoff.svg` | n/a | SVG, 6,577 B | n/a | untracked | `app/research/parallel-scouting/page.tsx`, `app/blog/parallel-cheap-scouting-frontier/page.tsx` |
| 34 | not in ledger | `assets/generated/skill-folder-fragmentation-demo.gif` + `public/` copy | 1200×1358, 243 frames | GIF, 4,055,242 B | n/a | untracked | `content/blog/agentskills-io-standard/post.md` |
| 35 | not in ledger | `public/assets/im-tired-boss-jaden-gpu.gif`, `-poster.webp` | 270×480 | GIF 1,634,131 B (34 frames); WebP | n/a | untracked | `components/TiredBossMeme.tsx` |
| 36 | `st-redesign-a1-arbor-plate-hell-1600x1200` / `-900x1200` | `assets/generated/skill-tree-redesign/st-redesign-a1-arbor-plate-hell/` | 1600×1200; 900×1200 | WebP | Sol (Codex), Blender 4.3.2 | **approved** (FD-04) | No code reference in this repo |
| 37 | `st-redesign-a2-hall-stage-2560x1440` / `-900x1200` | `…/st-redesign-a2-hall-stage/` | 2560×1440; 900×1200 | WebP | Sol (Codex), Blender 4.3.2 | **approved** | None |
| 38 | `st-redesign-a3-observatory-floor-1600x1600` | `…/st-redesign-a3-observatory-floor/` | 1600×1600 | WebP | Hydrogen (AGY), Nano Banana 2 per founder attestation | **approved** | None |
| 39 | `st-redesign-a5-keystone-ygg-112` / `-192` / `-320` / `-flat` | `…/st-redesign-a5-keystone-ygg/` | 112, 192, 320; svg 64 | WebP; SVG | Sol (Codex), Diamond Seal + EB Garamond SemiBold | **approved** | None |
| 40 | `gaia-research-hero`, `gaia-research`, `gaia-skill-tree`, `brand-figma-ref-*` (3) | `assets/North Star - *.png`; `assets/brand/figma/*.png` | 864×1821; 1536×1024; 1024×1536; 1717×916; 1774×887 | PNG | Default | **reference** | Must not ship (the ledger check warns on reference leakage). None referenced |
| 41 | `brand toolkit - gaia research` | `assets/brand/Brand Toolkit - Gaia Research.png` | 1536×1024 | PNG | Default | candidate | Unused. Legacy board with the twin-tail Milim |
| 42 | 25 × `*-editorial-thumbnail` | `assets/generated/*-editorial-thumbnail.webp` (+ 23 `public/assets/` copies) | 1600×900 | WebP RGB | Mixed (§6) | 12 approved, 13 candidate | `data/blog.ts` static imports from `@/assets/generated/…`; rendered by `components/BlogPostCard.tsx` and each post page; used for per-post OG/Twitter images |

---

## 2. Character canon documents

### 2.1 Index

Not present in `/home/user/gaia-research`: any `MILIM.md`, and any `docs/personas/` directory. The Milim authority and the persona docs live in `/home/user/marketing-tasks`.

| Document | Governs | Status |
|---|---|---|
| `/home/user/marketing-tasks/MILIM.md` | **Milim character design + voice.** "This document is the **absolute source of truth** for generating marketing and media assets featuring our mascot, Milim Nova." | Authority. Not in this repo; the skills reference it as `../marketing-tasks/MILIM.md` |
| `/home/user/milim/docs/MILIM-FACE.md` | Milim's face (settei): measured anchors, eye and mouth states, review checklist | "Ratified by: _pending Marco_" |
| `/home/user/milim/rive/README.md`, `rive/milim/art/LAYER-CONTRACT.md`, `rive/milim/rig.json`, `rive/milim/source/README.md` | Rive rig contract, layers, pivots, source authority | Active |
| `PRODUCT.md` | Mascot role and voice ("Milim — Chief Capability Scout"), brand personality "Joy. Rigor. Spark." | Downstream, non-decisive |
| `DESIGN.md` | "The Cyber-Slime Laboratory" tokens, type, UI patterns, locked North Star decisions | Downstream, non-decisive |
| `assets/brand/BRAND.md`, `assets/brand/README.md` | Logo construction, colour tokens, SVG style, usage rules | Active |
| `.agents/skills/milim-editorial-thumbnail/SKILL.md`, `.agents/skills/milim-thumbnail/SKILL.md` | Editorial thumbnail art direction (near-duplicate files) | Active; model lines stale |
| `.agents/skills/gaia-image-production/SKILL.md` | Image toolbelt, authorized providers, WebP-only rule | Active |
| `.agents/skills/gaia-blog-post/SKILL.md` (Phase 4) | Thumbnail pipeline for blog posts | Active |
| `.agents/skills/milim-voice-production/SKILL.md` + `CLAUDE.md` | Milim's spoken voice | Active |
| `docs/assets/pi-image-gen-playbook.md` (2026-07-09), `docs/assets/asset-production-workflows.md` | Generation playbook, ledger workflows, standard dimensions | Active; playbook model rule stricter than CLAUDE.md |
| `docs/plans/north-star-decisions-and-asset-commission.md` (2026-07-09) | Locked decisions, asset backlog, commission brief | Partly stale (Vercel; avatars "approved") |
| `docs/commissions/milim-take-root-illustration.md` | Brief for the RegistryHandoff illustration | "Active" |
| `docs/commissions/milim-live2d-rig.md` | Superseded as a commission; "**The character lock, required expressions, motion intent, accessibility requirements, and visual acceptance criteria below remain authoritative.**" | Historical + active spec |
| `docs/commissions/milim-layered-source.md` | Layer inventory | Historical |
| `docs/plans/milim-alive-rive-reboot.md` | Site consumes the official Rive runtime behind a thin adapter | Active direction (2026-09-27) |
| `docs/plans/milim-pet-companion-plan.md`, `milim-player-pipeline-plan.md`, `milim-live2d-model-plan.md` | Older CSS-pet and custom-player plans | Historical; the sprite engine replaced the CSS pet |
| `docs/authorship/nova-editorial-authority.md`, `content/authors/nova.json`, `content/authors/marcus.json` | Nova's public identity and byline | Authority for this repo |
| `/home/user/marketing-tasks/docs/community/personas/nova/SOUL.md`, `MEMORY.md`, `NOVA-STATE.json` | Nova's community-posting persona (operational) | Scoped to marketing-tasks |
| `/home/user/marketing-tasks/docs/adr/ADR-0001-mascot-persona-brand-alignment.md` (2026-09-25) | Which persona fronts which pillar | Accepted |
| `/home/user/marketing-tasks/docs/gaia-brand-positioning-strategy.md` | "Three names, three verbs", voice by pillar | Defers to RATIFICATION / LEXICON |
| `founder/RATIFICATION.md` N7; `founder/LEXICON.md` `gaia.brand` | Milim vs Lucia/Lucy | **INVARIANT** |
| `CREDITS.md` | Infinite Craft homage, contributors | No character rules ("Milim Nova approves.") |
| `/home/user/gaia-lore/characters/{milim,gaia,lucy}/PROFILE.md` | Working fiction only | "not a canonical product or artwork specification" |

### 2.2 Milim: canonical visual traits (quoted from MILIM.md)

Base:
- "**Name:** Milim Nova" · "**Role:** Demon Lord of Joy, AI Agent Mascot" (site title: "Chief Capability Scout", `PRODUCT.md` and the hero caption `MILIM · CHIEF CAPABILITY SCOUT`).
- "**Age Representation:** Visually appears as an 8-to-10-year-old child."
- "**Body Type:** Cute, youthful "Chibi" proportions. Slightly oversized head relative to the body to emphasize expressiveness."

Head:
- "**Hair Color:** Bright, vibrant pink."
- "**Hair Style:** **No twintails.** Her hair is very long, flowing naturally down her back, completely unbound. She has neat, choppy bangs framing her face."
- "**Hair Accessory:** Two small, bright yellow star-shaped hairpins clipping back the left side of her bangs." (MILIM-FACE.md pins this down as "on her right (viewer left)", which is where they sit in the gold master.)
- "**Eyes:** Large, expressive bright blue eyes with prominent eyelashes."
- "**Signature Detail:** A tiny, cute stylized fang that peeks out when she smiles broadly."

Outfit ("Milim must **always** wear this exact outfit configuration unless specifically requested otherwise for a special campaign"):
- "**The Hoodie (Top):** An oversized, drop-shoulder pitch-black hoodie."
  - "**Print:** A graphic of a cute, chubby **white baby dragon** (resembling "Gaia" from the Slime anime) sitting above bold, colorful text that reads exactly **"DRAGONOID No. 1"**."
  - "**Sleeve Details:** Small scattered decal patches (like little stars or dragon scales) on the lower forearms/wrists."
  - "**Fit:** The sleeves are slightly too long for her, drooping over her hands to create a cute "sweater paws" effect. Drawstrings are bright neon pink."
- "**The Bottoms:** Short black denim cut-off shorts that are only *barely* visible beneath the oversized hemline of the hoodie."
- "**The Socks:** Black thigh-high socks. They feature exactly two thin, neon pink horizontal stripes wrapping around the top hem just below the knee/thigh."
- "**The Sneakers:** Chunky, retro-style high-top sneakers." "**Colorway:** Predominantly black and white, with neon pink accents." "**Details:** Thick white soles, black tongues, and bright pink shoelaces."

Face lock ("Face Composition (Settei)"):
- "Every expression changes **only her eyes (and lash tips), mouth, and blush strength**; everything else holds still. That covers the face outline, the small pointed chin, the ~20° three-quarter head tilt, the cheeks and blush placement …, the bangs (one strand falls between her eyes) and the two star pins."
- Eyes: "Each iris runs from dark navy at the top, through bright blue, to pale cyan at the bottom, with a darker vertical pupil and two white highlights. The upper lash line is thick and dark brown, ending in a small outer wing. Her near (right) eye sits a little larger and lower than her far eye."
- Mouth: "A small, thin, asymmetric smirk that rises toward her left, with **one tiny fang** at the upturned corner."
- "**The test:** Put any new Milim beside the gold master. If it takes a second look to confirm it's her, it fails. Check in this order: eye placement and size, then the mouth and fang, then the jaw and cheeks, then the bangs and pins, and only then style."

Approved expressions (MILIM.md) and their rig mapping (MILIM-FACE.md §6):

| MILIM.md look | Use | Rig `expression` | Master |
|---|---|---|---|
| "**The Joyful Winker**" (Default): wide smile, fang, one eye winking | CTAs and hooks | `joyful` | `/home/user/milim/rive/milim/source/donors/joyful-winker.png` |
| "**The Demon Lord Smirk**": cheeky grin, lowered eyelids | Bold claims | `thinking` | `donors/demon-lord-smirk.png` |
| "**The Starry Awe**": sparkling eyes with star highlights, open smile | Looking at the Skill Tree | `surprised` | `donors/starry-awe.png` |
| "**The Chaos Gremlin**": puffed cheeks or teasing shocked face | Reacting to bad practice | (spare, not wired) | `donors/chaos-gremlin.png` |
| neutral cheeky smirk (the gold master) | Rest | `neutral` | `gold-master-neutral-1024.png` |

Do / don't that recur across the docs:
- No twintails, no pigtails, **no ahoge or hair loops** ("Clean rounded crown, zero ahoge or hair loops", thumbnail skill). Exactly two star pins, "Never a third, never moved" (MILIM-FACE).
- "Youthful, joyful, non-sexualized, original; no third-party IP." "no adult-coded posing, framing, or costume treatment" (`milim-live2d-rig.md`).
- "Ship no rasterized core-site text except the approved hoodie graphic."
- Identity preservation: "Visible pixels come from the approved masters; generation only fills hidden regions or creates variants, via crop-patch-composite" (`/home/user/milim/AGENTS.md`).

Palette. MILIM.md gives **no hex values** for the character. Hexes that are specified:

| Token | Hex | Source |
|---|---|---|
| Milim Pink | `#ec4899` (rgb 236,72,153) | DESIGN.md, BRAND.md, `--pink` in `app/globals.css` |
| Rimuru Blue | `#38bdf8` (rgb 56,189,248) | same, `--blue` |
| Obsidian background | `#05060a` | `--bg` |
| Surface / raised | `#0b0c13` / `#10121d` | `--surface`, `--surface-raised` |
| Ink / muted / dim / line (shipped CSS) | `#f0f1f5` / `#bec2d4` / `#858ba4` / `#242a40` | `app/globals.css` (differs from DESIGN.md's `#8c90aa`, `#545770`, `#141624`) |
| Amber / danger | `#fbbf24` / `#f87171` | `--amber`, `--danger` |
| Status proposed / active / review / verified | `#545770` / `#38bdf8` / `#fbbf24` / `#ec4899` | DESIGN.md, `brand-ui/status/status.css` |
| LED success / error | `#22c55e` / `#ef4444` | `status.css` |
| Gaia (dragon) body, CSS pet plan | `#f4f5fb` | `docs/plans/milim-pet-companion-plan.md` |

Colours **measured** from the gold master (median of small opaque patches; not canon values): hair mid-tones ≈ `#fc849c`, `#fc6c9c`, `#fc9cb4`; hair highlight ≈ `#fdb8c0`; hair shadow ≈ `#c4437e`, `#cc3c6c`; star pins ≈ `#fcd361`; iris ≈ `#2d84d8` (dark part ≈ `#2050a0`); hoodie ≈ `#1f1820` to `#2b242a`; drawstring ≈ `#f76fa6`; sock stripe ≈ `#f4599e`; laces ≈ `#e54f83`; skin ≈ `#fde0d0`; socks ≈ `#18161f`; shoe white ≈ `#e3d4dc`. Her hair is a lighter, rosier pink than the `#ec4899` brand token.

Copy voice (MILIM.md "Inline Character Persona"): "Write in short, energetic sentences with vivid verbs and a confident rhythm." "Address the user as **boss** when speaking directly to them." "Make every CTA feel like a dare, not an obligation." Don'ts: "sound corporate, timid, preachy, or breathlessly salesy", "use "revolutionary," "seamless," or "empower."", "invent metrics, testimonials, capabilities, or certainty", "overuse exclamation marks, baby-talk, threats, or anime references". The in-site tooltip header (`components/MilimPet/tooltips.ts`) describes her as `HIGH energy, short, punchy, "boss!" / "gosh!" / "golly!", chaotic-good scientist who is literally the strongest`.

Spoken voice (`CLAUDE.md`): "**Voice `0mEHhncrwNcxHPYG8b63` ("Little Dragon Girl V2") on model `eleven_v3` at `stability: 0.5` (Natural).**" "Never substitute a stock voice."

### 2.3 Editorial-thumbnail art direction (quoted from `milim-editorial-thumbnail/SKILL.md`)

- Intent: "Create an authentic everyday slice-of-life editorial moment, not a product illustration, explainer, diagram, or hero scene."
- "**Scale Ratio**: Milim MUST be **very small (about 4–6% of total image height)**."
- "**World Ownership**: The environment MUST occupy **88–92% of the frame**, offering expansive, calm negative space."
- "**Flexible Positioning**: Milim can be placed on the **left, center, or right side**."
- Character: "Keep her childlike (8-to-10-year-old chibi proportions), long-haired, unbound, and **never give her twintails**. Ensure she wears two yellow star hairpins in her bangs and her mascot outfit (black dragonoid hoodie, thigh-high socks with pink stripes, chunky sneakers)."
- Format: "Use 16:9 landscape (1600×900 WebP) for blog cards and inline editorial images." Blog-post skill adds: "Export **1600×900 WebP, quality 90, fit cover, position attention** to **both** `assets/generated/` and `public/assets/`."
- Subject bans: "Do not use trees, roots, branches, canopies, forests, or tree-derived imagery as the primary subject." "Never add readable text, letters, numbers, labels, logos, watermarks, UI, code, dashboards, charts, graphs, diagrams, or report pages."
- Emotions: Cozy / Content, Curious / Focused, Joyful / Bubbly, Sleepy / Relaxed.
- Settings and palettes ("Vary the setting and color palette across every post. Do not default to the same night/starry scene"): Vast Morning Bakery Conservatory (warm golden amber and cream); Rainy Bus Stop & Umbrella (teal and indigo, yellow umbrella); Sunlit Greenhouse Plant Bench (sage green, sunlit cream); Cozy Vinyl Record & Book Nook (warm brown, pastel lavender); Night Market Tea & Stationery Stall (indigo and amber); Harbor Dock & Morning Sea (seafoam blue). `milim-thumbnail` adds Vast Horology & Drafting Archive (golden brass, vellum cream, charcoal).
- Style line of the prompt skeleton: "Style: flat editorial screenprint illustration; [Palette description: e.g. warm golden amber, cream, and single Milim-pink accent #ec4899]; broad flat shapes, subtle paper texture."
- Constraints line: "no twintails, no pigtails, no ahoge; no tree-derived imagery; no text, UI, code, charts, graphs, diagrams, logos, watermarks, or hyper-detailed rendering."
- Character block of the skeleton: "very long, perfectly straight, completely loose bright pink hair flowing down her back in a single unbroken drape, completely untied and flat against her back, neat straight bangs with two small yellow star clips, blue eyes, black oversized hoodie with cute white baby dragon print, thigh-high socks with pink stripes. Clean rounded crown, zero ahoge or hair loops."
- Lighting is not specified as a rule; it comes from the setting list (sunlit glass arches, lamp light, morning mist).
- Workflow: generate into `assets/workbench/generated/`, export to `assets/generated/` and `public/assets/`, then `sync-asset-ledger.ts` and `check-asset-ledger.ts --strict`.

For contrast, the take-root illustration follows a different brief (`docs/commissions/milim-take-root-illustration.md`): "Dramatic, cinematic, epic concept art. Less anime-like", "extreme high-altitude bird's eye view", composition "heavily weighted to the **right side**", "Pure solid black background", Milim "as a microscopic, tiny silhouette".

### 2.4 Image-model policy as written in each document

| Document | Rule |
|---|---|
| `CLAUDE.md` (stated source of truth; ruling 2026-09-15, updated 2026-11-05) | "**prefer `image-gen-2.6` (`gpt-image-2.6`); fall back to `nano-banana-2` or `gemini-3-pro-image` when `image-gen-2.6` is unavailable. Never use `nano-banana` (v1) for Gaia Research production assets.**" "Record the model actually used in the asset ledger `credit` field". Experiments go to `assets/workbench/` first. |
| `.agents/skills/gaia-image-production/SKILL.md` | Only "**GPT Image 2.6**" and "**Nano Banana Pro**, **via AGY (Antigravity)** only"; "if unavailable or ambiguous, stop and ask for authorization rather than substituting Nano Banana 2, Nano Banana v1, `gpt-image-2`, another Gemini model". Also: "**PNG masters stay out of Git.**" |
| `.agents/skills/milim-editorial-thumbnail/SKILL.md` | "Prefer `image-gen-2.5` (Codex). Fallback to `nano-banana-2` or `gemini-3-pro-image`" (stale 2.5) |
| `.agents/skills/milim-thumbnail/SKILL.md` | Guardrail says 2.5; workflow step says "`image-gen-2.6` (preferred), `gpt-image-2.6`, or `gemini-3-pro-image`" |
| `.agents/skills/gaia-blog-post/SKILL.md` | "**Model: prefer `image-gen-2.5`**… `CLAUDE.md` is the source of truth and it overrides any alternate-model line in a downstream skill" |
| `docs/assets/pi-image-gen-playbook.md` | "**Always use image gen 2.6 / `gpt-image-2.6`.**" "**Never use `nano-banana` or `nano-banana-2` for Gaia Research production assets.**" (stricter than CLAUDE.md, which permits `nano-banana-2` as a fallback) |
| `docs/commissions/*.md` | "always use image gen 2 / `gpt-image-2`" (historical) |
| `/home/user/milim/AGENTS.md` | "Generation goes through Codex's built-in `image_gen` (gpt-image-latest / gpt-image-2.5). Never nano-banana or other fallbacks." |

### 2.5 Gaia the dragon: canonical traits

There is **no dedicated design document** for the dragon. What exists:

- MILIM.md (hoodie print): "a cute, chubby **white baby dragon** (resembling "Gaia" from the Slime anime)".
- `/home/user/pets/pets/milim-gaia/pet.json`: "Milim Nova and her bright white baby dragon Gaia, causing joyful little trouble together." `/home/user/pets/pets/gaia/pet.json`: "Milim's bright white baby dragon, full of playful demon-lord energy."
- `docs/plans/milim-pet-companion-plan.md`: "WHITE baby dragon (Gaia), not pink"; "The white dragon uses `#f4f5fb` + blue-tinted shadows (Gaia is white, not pink — Milim's hair carries the pink)."
- Site copy treats Gaia as "he": "Gaia says hi. That was a squeak. He's shy but he's a No. 1 dragonoid!"; "Gaia's asleep on my hood again."
- `/home/user/gaia-lore/characters/gaia/PROFILE.md` is fiction only: "Do not invent visual details that conflict with approved Gaia Research assets."

Traits as drawn (observed in `/home/user/pets/pets/gaia/spritesheet.webp`, the duo sheet, and the thumbnails):
- Small, chubby, bright white body; about a third of chibi Milim's height.
- Large round **blue** eyes with white highlights; pink blush.
- A crown of soft white rounded spikes fanning from the back of the head.
- One **pink five-point star** on the side of the forehead.
- Small pale sky-blue bat-style wings.
- Pale-blue chevron marks on the chest, pale-blue back fins and spots on a tail that curls into a spiral.
- Open smile with pink tongue and two tiny fangs; tiny dark claws.
- The solo pet is a soft 3D-toy render; the duo sheet and thumbnails draw the same design in 2D anime style.
- The **hoodie print** is a simplified monochrome version: white line-art dragon, dot eyes, five back spikes, small dark wing, curled tail, no colour accents.

Legacy note: the unused `components/labs/craft/MilimDragon.tsx` ("Milim the dragon mascot", CSS-only) is not imported anywhere.

### 2.6 Nova

**Canonical public identity** (`docs/authorship/nova-editorial-authority.md`):
- "Nova is Gaia Research's **AI Head Researcher** and an official writer for the lab. Nova may author research explainers, lab notes, and analysis when its contribution is material. Its public GitHub identity is [`nova-gaia`](https://github.com/nova-gaia)."
- "Nova is not presented as a human author. A Nova byline, author card, or profile must state that Nova is an AI research agent operating for Gaia Research."
- "Marcus Tiongson is the Founder of Gaia Research and Nova's human editorial reviewer. … Nova does not have autonomous final-publication authority."
- Canonical byline:
  > **Nova — Head Researcher, Gaia Research**
  > AI research agent · Editorial review by Marcus Tiongson, Founder
- "For compact cards, use `Nova · Head Researcher, Gaia Research` and expose the AI disclosure and editorial-review relationship on the destination page or author profile."
- "Public content must use the canonical data record above rather than infer Nova's role from operational instructions."

`content/authors/nova.json`: `"display_name": "Nova"`, `"role": "Head Researcher"`, `"organization": "Gaia Research"`, `"identity": { "kind": "ai_research_agent", "public_disclosure": "Nova is Gaia Research's AI research agent and an official Gaia Research writer." }`, `"links": { "github": "https://github.com/nova-gaia" }`, reviewer `"Marcus Rafael B. Tiongson"`, `"Founder, Gaia Research"`, responsibilities "Reviews factual claims, citations, and attribution before publication." and "Approves the final public version of Nova-authored material."

**As shipped:** `data/blog.ts` uses `Nova · Head Researcher, Gaia Research` on 19 posts, `Nova · AI research agent, Gaia Research` on one, bare `Nova` on one, and `Marcus Tiongson · Founder, Gaia Research` on four. Among the 25 post pages, 8 print an "Editorial review by" line (`agentskills-io-standard`, `arbor-evidence-loop`, `cheapest-agent-not-cheapest-outcome`, `claude-5-system-prompt-shrink`, `constrained-autonomy`, `daily-agent-radar-2026-07-24`, `skill-evals`, `yggdrasil-ii`) and 9 print "AI research agent"; the other Nova posts show only "Head Researcher, Gaia Research". There is no author profile page and no avatar anywhere in site code.

**Visual identity: an avatar exists but is unused.**
- Files: `assets/brand/Nova-avatar.png` (1254×1254 RGB, 1,969,276 B), `assets/brand/Nova-avatar.jpg` (443,403 B), exports `assets/brand/exports/nova-avatar/nova-avatar-{128,256,512}.{png,webp}`. Ledger status `candidate`, default credit (model not recorded). Not in `public/`.
- Description (512 export viewed): chibi anime girl inside a thin cyan ring on black. Long **light-blue hair in twin tails** with an ahoge; large blue eyes; **round black-rimmed glasses** that she adjusts with one hand; pixel-slime hair clips and blue hex ornaments; a smiling **blue slime sitting on her head**; white lab jacket with black trim, a `NOVA` sleeve patch and a barcode; fingerless glove; she hugs a dark tablet labelled `RESEARCH LEDGER` with a slime icon. Cyan and blue palette with one pink sparkle. The labels are baked raster text.
- No written visual spec for Nova exists in any repo I searched. The marketing persona doc describes posture only: "a quiet, curious peer — like Milim's genuinely interested younger sister"; tone "demure, curious, technically precise"; "Milim's outer voice is bold and teasing; Nova's voice is warmer and quieter. Do not blend them in public comments." That doc also says "Internal knowledge: Head Researcher of gaia-research; never announced publicly", which applies to community posting and is explicitly out of scope for this site ("It does not replace the operational community-posting persona").
- No other Nova images exist in `/home/user/marketing-tasks` (only a Reddit proof screenshot), `/home/user/gaia-lore`, `/home/user/milim`, `/home/user/pets`, `/home/user/milim-player`, `/home/user/lucy-3d`, `/home/user/gaia-skill-heaven`.

### 2.7 Sibling repositories: what exists

`/home/user/marketing-tasks`
- `MILIM.md`: Milim character and voice authority.
- `assets/brand/milim/milim-live2d-sprite-reference.{png,webp}`: the gold master again (same SHA-256).
- `assets/brand/asset-ledger.json`, `asset-ledger.schema.json`, `export-recipes.json`: copies of this repo's ledger files.
- `assets/docs/brand-voice.md`: three bullets (Evidence-first, Attribution-first, Plain-language over hype).
- `docs/gaia-brand-positioning-strategy.md`: brand architecture; Research **measures**, Skill Tree **verifies**, Skill Heaven **summons**.
- `docs/adr/ADR-0001-mascot-persona-brand-alignment.md`: persona-to-pillar mapping.
- `docs/community/personas/nova/{SOUL.md,MEMORY.md,NOVA-STATE.json}`: Nova's posting persona.
- `docs/personas/lucy-soul.md`, `docs/personas/lucy-image-production-rules.md`: Lucy voice and image rules.
- `queue/2026-07-16-logo-brand-style.md`: "**Slime wins.** Boss confirmed the slime mascot mark over the geometric SVG mark." (2026-08-01).
- `deliverables/tasks/brand-consistency-checklist-slime-mark.md`: rollout checklist for the slime mark.
- `deliverables/personas/heaven-persona-brand-board.md`: early mockup that cast Milim as "Hell"; superseded by N7.
- `assets/media/*`: campaign art (`2026-11-21-skill-cost-v3-milim.png`, `2026-11-22-skill-cost-v4-milim-prism.png`, `milim-devto-celebration.png`, `context-diet/context-diet-milim-*.png`, Lucy off-duty pieces).
- No brand character sheet for Gaia Research beyond MILIM.md.

`/home/user/milim` (private; "Private source of truth for the **Milim Alive** character")
- `rive/milim/source/gold-master-neutral-1024.png`: 1024×1536, "binding visual gold master … Identity reference."
- `rive/milim/source/q04-exposed-arms-2048.png`: **2048×3072, the largest canonical Milim**; "founder-approved exposed-arms reconstruction … All visible rig pixels are partitioned from it." Has the black-matte fringe.
- `rive/milim/source/donors/{joyful-winker,demon-lord-smirk,starry-awe,chaos-gremlin,greet,point}.png`: 1024×1536 expression and gesture masters; `closed-left-eye-gen.png`.
- `rive/milim/art/layers/*.png`: registered 2048×3072 rig layers (body, hair-back, hair-front, head, arms, face parts); `LAYER-CONTRACT.md`.
- `rive/milim/art/poses/{celebrate,point,wave}.png`: whole-pose keyframes.
- `rive/milim/rig.json`: pivots; artboard `[800, 1600]`, scale 0.5.
- `rive/milim/project/scene.rml` + `img/*.webp`: **the Rive source** (RML) for candidate A "keyframed"; `project-idle/` is candidate B.
- `rive/viewer/candidates/keyframed.riv`: byte-identical to the site's `.riv`; also `idle.riv`, `q04-reference.webp`.
- `rive/lab/poster.mjs`: renders the poster headlessly; `rive/lab/index.html`, `capture.mjs`.
- `rive/web/{MilimLive.tsx,character.ts,sync-rive.mjs,verify-hero.mjs}`: parked copies of the site integration.
- `rive/tools/*.py`, `rive/evidence/*.jpg`, `docs/MILIM-FACE.md`, `docs/MILIM-ALIVE-SHIPPING-BRIEF.md`.

`/home/user/pets` (private; "Do not publish the spritesheets or mirror them into a public package without approval.")
- `pets/milim-gaia/{pet.json,spritesheet.webp}`: **source of the site's pet sheet** (byte-identical).
- `pets/gaia/{pet.json,spritesheet.webp}`: Gaia-only pet, 1536×2288, same grid.
- `pets/lucy/`: Lucy Zero v5 pet (seated, eyes closed). `pets/lucy-chibi/`: Lucy Chibi v2. `archive/lucy-four-forms-v5/`: former four-form package with QA.
- `web/pet-sprite.js`, `web/pet-sprite.css`: upstream renderer the site forked. `web/lucy.html`: preview.
- `scripts/assets/{clean-lucy-pet-edges.py,lucy-matte-guard.py}`: matte tooling. `README.md`: atlas contract and integration guide.

`/home/user/milim-player` (public prototype): `player/*.js`, `docs/player-api.md`. "It is no longer the required production runtime."

`/home/user/gaia-lore`: `characters/{milim,gaia,lucy}/PROFILE.md`, `ARCS.md`, `RELATIONSHIPS.md`, `provenance/*`, `workshop/REFERENCE-BOARD.md`. Text only, no images.

`/home/user/lucy-3d`: `README.md` and `.gitignore` only. "Working art. Nothing here is approved for public use until the owner says so."

---

## 3. Milim live assets (Rive)

### 3.1 Files

| File | Facts |
|---|---|
| `public/milim/milim-5aea2675a1.riv` | 689,397 B; sha256 `5aea2675a11985a8edd16cc0b370f72940392c07b302cac80b58f46f181f8c29` |
| `public/milim/milim-c7d02c8547.webp` | Poster, 800×1600 RGBA WebP, 115,672 B. Milim's bounding box is x 38–759, y 136–1553 |
| `public/rive/rive-webgl2-2.43.1.wasm` | 2,224,503 B; matches `@rive-app/webgl2` pinned at `2.43.1` in `package.json` |

`lib/milim-rive/asset.ts` (generated; "do not edit by hand"):

```ts
export const MILIM_RIVE = {
  src: "/milim/milim-5aea2675a1.riv",
  riv: { sha256: "5aea2675…8c29", bytes: 689397 },
  poster: { src: "/milim/milim-c7d02c8547.webp", width: 800, height: 1600 },
  wasm: "/rive/rive-webgl2-2.43.1.wasm",
  runtime: "@rive-app/webgl2@2.43.1",
  source: { repo: "gaia-research/milim", path: "rive/milim", commit: "793eaae" },
} as const;
```

`lib/milim-rive/asset.test.ts` asserts the `.riv` bytes and hash, that the poster and wasm exist, and that the wasm equals the installed runtime's.

### 3.2 Semantic API (`lib/milim-rive/character.ts`)

- `EXPRESSIONS = ["neutral", "joyful", "thinking", "surprised"]`
- `GESTURES = ["greet", "point", "celebrate"]`; lengths `{ greet: 2500, point: 2300, celebrate: 2100 }` ms, used to block stacking.
- `createMilimCharacter(canvas, { autonomy?, onReady? }) → Promise<MilimCharacter>`
- `MilimCharacter`:
  - `expression(name)`: writes the view-model enum `expression`.
  - `look({ x, y })`: targets in −1..1 (clamped); smoothed per frame with `k = 1 - Math.exp(-dt * 5.5)`; writes view-model numbers `lookX`, `lookY`.
  - `perform(name) → boolean`: fires the view-model trigger of that name; returns `false` while a gesture is still running.
  - `setRunning(running)`: `instance.play()` / `instance.pause()` and starts or stops the rAF loop.
  - `resize()`: `resizeDrawingSurfaceToCanvas()`.
  - `destroy()`: cancels rAF, `instance.cleanup()`.
- **Autonomy:** when `autonomy` is on and `look()` has not been called for 4000 ms, gaze wanders to `x = ±0.45`, `y = ±0.25` every 2200–6000 ms.
- **Rive construction:** `artboard: "Milim"`, `stateMachines: "Milim"`, `autoplay: false`, `autoBind: true`, `layout: new rive.Layout({ fit: rive.Fit.Contain, alignment: rive.Alignment.BottomCenter })`. The view model is also named `Milim` (`/home/user/milim/rive/README.md`). Throws if the `.riv` has no bound view model.
- Runtime is lazy: `import("@rive-app/webgl2")` then `RuntimeLoader.setWasmUrl(MILIM_RIVE.wasm)`. One `instance.drawFrame()` at start "so a paused character is never blank".
- Rig state-machine layers (milim README): `breath`, `sway`, `arms`, `hair`, `hair-tips`, `head`, `blink`, `expression`, `gesture`, plus a joystick for look. "Faces never change shape." "Arms are never separate images."

### 3.3 Page behaviour (`components/MilimLive.tsx`)

- Markup: `div.live-stage[data-transition-src][data-live]` containing `div.orbit.orbit-one`, `div.orbit.orbit-two`, `div.spark-field` ("✦ · ✦ · ✦"), `div.sprite-reflection`, `<Image class="milim-sprite" priority>`, `canvas.milim-live-canvas`, `button.milim-poke` (aria-label "Say hi to Milim", only when live), `div.milim-hero-bubble[role=status][aria-live=polite]` with `p` and `span.milim-hero-bubble-tail`, and `p.sprite-caption`.
- Progressive enhancement: the poster is the no-JS, reduced-motion and failure surface; the canvas fades in once Rive has drawn. **Reduced motion never loads the runtime.**
- Pauses when offscreen (IntersectionObserver threshold 0.02), when the tab is hidden, and while `data-dormant="true"`. Sets `data-running`.
- Pointer gaze: face centre at 50% x / 24% y of the canvas; reach `max(260, min(innerWidth, innerHeight) * 0.55)`.
- Tooltips (home pool) when `enableTooltips`: first after 1400 ms, then every 8–15 s, each held 6500 ms. Reactions: first line → `greet` + `joyful`; line with a link → `point`; contains "?" → `thinking`; contains "!" → `joyful`; back to `neutral` after 3200 ms.
- Poke: `surprised`, then after 420 ms `joyful` plus `celebrate` or `greet` alternately, back to `neutral` after 2600 ms.
- Home usage: `<MilimLive fallbackAlt="Milim, Gaia Research's Chief Capability Scout, standing in a laboratory hoodie." sizes="(max-width: 700px) 88vw, (max-width: 1200px) 46vw, 34vw" caption="MILIM · CHIEF CAPABILITY SCOUT" enableTooltips />`.

### 3.4 `scripts/milim/sync-rive.mjs`

`node scripts/milim/sync-rive.mjs --riv <path/to/milim.riv> --poster <path/to/poster.png> [--source-commit <sha>]`

1. Deletes existing `public/milim/milim-<10 hex>.(riv|webp)`.
2. Copies the `.riv` to `public/milim/milim-<sha256[0:10]>.riv`.
3. Converts the poster with sharp: `resize({ height: 1600, withoutEnlargement: true })`, `webp({ quality: 82, alphaQuality: 95, effort: 6 })` → `public/milim/milim-<hash>.webp` ("The stage tops out around 680 CSS px tall; 1600 px covers 2x displays.").
4. Copies `node_modules/@rive-app/webgl2/rive.wasm` to `public/rive/rive-webgl2-<version>.wasm`, removing other `.wasm` files there.
5. Rewrites `lib/milim-rive/asset.ts`.

Inputs come from the private `gaia-research/milim` repo: the `.riv` from `rive rive/milim/project --once`, the poster from `node rive/lab/poster.mjs <out.png> [width=1200]` (headless Chromium screenshot of the web runtime with `omitBackground: true`). `scripts/milim/verify-hero.mjs` captures viewports, look, poke, reduced motion, offscreen pause, console errors and byte weight. `scripts/promote-milim-release.mjs` and `tests/milim-promotion.test.mjs` belong to the retired custom `milim-player` release flow, not to the Rive flow.

### 3.5 Alpha and edge audit

Definitions: "semi" = pixels with 0 < alpha < 255. "Edge band" = pixels with alpha > 0 within 2 px of an alpha-0 pixel. "Light-fill edges" = edge-band pixels whose interior (estimated from opaque pixels a few px inward) has luma > 110, i.e. hair, skin, white. Luma = 0.2126R + 0.7152G + 0.0722B.

| Metric | Rive poster `public/milim/milim-c7d02c8547.webp` | Gold master `public/assets/north-star-live/milim-live-full-body-sprite-v01.webp` | Pet sheet `public/assets/pets/milim-gaia-spritesheet.webp` |
|---|---|---|---|
| Size, mode | 800×1600, **RGBA** | 1024×1536, **RGBA** | 1536×2288, **RGBA** |
| alpha = 0 / = 255 / semi | 61.107% / 35.534% / **3.360%** (43,004 px) | 69.855% / 30.142% / **0.003%** (46 px) | 69.223% / 24.776% / **6.002%** (210,925 px) |
| Distinct alpha values | 216 | 37 | 256 |
| Semi pixels, mean RGB | **86, 51, 66** | 103, 74, 76 (46 px only) | **174, 129, 136** |
| Semi pixels, median RGB | 56, 32, 49 | 112, 73, 75 | 208, 132, 143 |
| Semi pixels, luma < 64 | **65.1%** | 30.4% | 21.1% |
| Semi pixels over white: mean RGB | 174, 151, 160 | 199, 188, 189 | 213, 186, 192 |
| …share more than 100 luma darker than white | **48.0%** | 21.7% | 26.5% |
| Semi pixels over mid-grey (128): mean RGB | 116, 93, 103 | 118, 107, 108 | 152, 125, 131 |
| …more than 40 darker / more than 40 lighter than grey | 37.2% / 4.3% | 13.0% / 0% | 13.5% / 14.9% |
| Edge band: count, mean RGB, luma < 64 | 24,675; 62, 34, 48; **76.8%** | 21,085; 148, 109, 118; 26.3% | 220,725; 175, 133, 138; 20.7% |
| **Light-fill edges:** mean RGB vs interior mean | **81, 40, 60** vs 227, 138, 165 | 185, 134, 142 vs 221, 132, 160 | 204, 157, 164 vs 221, 149, 168 |
| Light-fill edges with luma < 64 | **70.6%** | 6.8% | 8.8% |
| Light-fill edges more than 60 luma darker than interior | **76.5%** | 11.4% | 11.6% |
| Green-dominant / yellow-green edge pixels | 0.10% / 0.02% | 0.00% / 1.07% | **1.10% / 2.24%** |
| Stray semi pixels more than 3 px from any opaque pixel | 3,461 (mean alpha 21, RGB 49, 27, 41) | 0 | 3,458 (mean alpha 29, RGB 195, 149, 143) |
| RGB stored under alpha 0 | near black (71% pure black) | magenta-ish (mean 93, 43, 91) | pure black (100%) |

Verdicts:
- **Poster:** true transparency, **dark halo confirmed.** On white, broken black contour fragments sit just outside the pink hair on both sides, and faint dark smudges float off the silhouette. Clothing and shoe edges are clean. See `/tmp/claude-0/s/812142518365/scratchpad/inv/poster-white-hairL.png` and `poster-white-hoodR.png`.
- **Why:** the rig's source layers carry it. `/home/user/milim/rive/milim/source/q04-exposed-arms-2048.png` has semi pixels with median RGB 0, 0, 11 and an edge band that is 81.7% dark; the layer images in `/home/user/milim/rive/milim/project/img/` show the same (`hair-back.webp` edge band 54% dark, `plate-neutral.webp` 77.7%). The live canvas was not rendered in this audit; since it draws those layers, the same fringe is expected. Side-by-side of gold master and Q04 at the same hair edge (third panel is a poster crop from a nearby region): `/tmp/claude-0/s/812142518365/scratchpad/inv/edge-compare-white.png`.
- **Gold master:** hard-edged cutout, no dark halo, jagged at 1:1.
- **Pet sheet:** clean anti-aliased edges in the character's own colours, slight green spill on hair tips.

### 3.6 Pet spritesheet structure and appearance

- 1536×2288 = **8 columns × 11 rows of 192×208** (no remainder). 74 of 88 cells are drawn.

| Row | State (`lib/pet-sprite.js`) | Frames used / fps | Cells drawn |
|---|---|---|---|
| 0 | `idle` | 6 / 3 | 7 (column 6 is drawn but never shown) |
| 1 | `running-right` | 8 / 10 | 8 |
| 2 | `running-left` | 8 / 10 | 8 |
| 3 | `waving` | 4 / 5 | 4 |
| 4 | `jumping` | 5 / 7 | 5 |
| 5 | `failed` | 8 / 5 | 8 |
| 6 | `waiting` | 6 / 3 | 6 |
| 7 | `running` (active work, not locomotion) | 6 / 6 | 6 |
| 8 | `review` | 6 / 4 | 6 |
| 9 | look directions 0° to 157.5° (counter-clockwise from East, 22.5° steps) | pointer-driven | 8 |
| 10 | look directions 180° to 337.5° | pointer-driven | 8 |

What the pet looks like (frames viewed over white, ice `#f0f1f5` and obsidian):
- **Milim**, chibi, about 2.5 heads tall: very long loose bright-pink hair to her knees, two yellow star clips on her right bangs, big blue eyes, small fanged smile, oversized black hoodie with pink drawstrings and a tiny white dragon print, a pink star-and-scale decal on the sleeve, black shorts with a frayed pale hem, black thigh-highs with two pink stripes, chunky black/white/pink high-tops. On-model with MILIM.md.
- **Gaia** rides in her arms or on her shoulder: small white dragon, blue eyes, pink star on the forehead, pale-blue wings and belly/tail spots, open happy mouth.
- Poses: idle (hugging Gaia, gentle sway), run left/right (hair streaming, Gaia clinging), wave (sleeve raised, Gaia on shoulder), jump (crouch and leap, squeezing Gaia), failed (crouched, eyes shut, hugging Gaia), waiting (finger to chin), review (hands in pocket, looking aside), and 16 head-turn frames.
- Artefacts: green/yellow flecks on hair tips over light backgrounds; one orange patch on the thigh in jump frame (row 4, col 2).
- Previews: `/tmp/claude-0/s/812142518365/scratchpad/inv/pet-frames-white.png`, `pet-frames-more-ice.png`, `petsheet-overview-midgray.png`, `gaia-solo-frames.png`.

---

## 4. Pet / companion system

Mounted globally: `app/layout.tsx` renders `<MilimPet />` after `{children}` and imports `components/MilimPet/milim-pet.css`.

### 4.1 `components/MilimPet/milim-pet.css` (every visual rule)

Header comment: "Uses the global token system from app/globals.css. No new colours or fonts." (The header's "Scales: sm=0.5, md=0.65, lg=0.85" is outdated; scale is continuous.)

Root `.gaia-web-pet`
- `position: fixed; left: 0; top: 0;`
- `width: calc(192px * var(--pet-scale, 0.65)); height: calc(208px * var(--pet-scale, 0.65));` (default 124.8 × 135.2 px)
- `transform: translate3d(var(--pet-x, calc(100vw - 160px)), var(--pet-y, calc(100vh - 216px)), 0);`
- **`z-index: 200`**; `touch-action: none; user-select: none;`
- `transition: opacity 300ms ease;`
- Focus: `outline: 3px solid var(--blue); outline-offset: 4px; border-radius: 6px;`

Hidden-for-hero state
- `.gaia-web-pet[data-hero-hidden="true"] { opacity: 0; pointer-events: none; }`
- Fade is the root's `opacity 300ms ease` (reduced motion: `opacity 200ms linear`). No display change, so the element keeps its box.

Sprite `.gaia-web-pet__sprite`
- `position: absolute; top: 0; left: 0; width: 192px; height: 208px;`
- `transform: scale(var(--pet-scale, 0.65)); transform-origin: top left;`
- `background-image: var(--pet-sheet); background-repeat: no-repeat; background-size: 1536px 2288px;`
- `cursor: grab` (`grabbing` while `data-dragging="true"`); `image-rendering: auto;` `transition: background-position 0s;`

Speech bubble `.gaia-web-pet__bubble`
- `position: absolute; right: 0; bottom: calc(100% + 0.5rem); width: min(260px, calc(100vw - 2rem));`
- `background: linear-gradient(160deg, color-mix(in srgb, var(--pink) 10%, var(--surface-raised)), var(--surface));`
- `border: 1px solid color-mix(in srgb, var(--pink) 60%, var(--line)); border-radius: 14px; padding: 0.65rem 0.85rem;`
- `box-shadow: 0 6px 24px rgba(0, 0, 0, 0.55), 0 0 20px color-mix(in srgb, var(--pink) 30%, transparent);`
- `animation: mp-bubble-in 0.28s cubic-bezier(0.16, 1, 0.3, 1) both;` where `mp-bubble-in` goes from `opacity: 0; transform: translateY(6px) scale(0.96)` to `opacity: 1; transform: translateY(0) scale(1)`.
- `[hidden] { display: none; }`
- Text `.gaia-web-pet__bubble-text`: `margin: 0; font: 500 0.82rem/1.45 var(--body); color: var(--ink); text-wrap: pretty;` (`--body` is Manrope).
- Link `.milim-bubble-link`: `color: var(--blue); border-bottom: 1px solid color-mix(in srgb, var(--blue) 50%, transparent); font-weight: 600;` hover → `var(--pink)`.
- Tail `.gaia-web-pet__bubble-tail`: 12×12 square, `bottom: -7px; right: 20px; background: var(--surface);` right and bottom borders in the bubble border colour, `transform: rotate(45deg)`.
- Flipped tail (`[data-flip-v="true"]`): `bottom: auto; top: -7px;` borders move to left and top.

Resize handle `.gaia-web-pet__resize`
- `position: absolute; bottom: 0; right: 0; width: 18px; height: 18px; cursor: se-resize; opacity: 0; transition: opacity 0.18s ease;`
- Three diagonal grip lines from a 135° `linear-gradient` in pink at 70%, 50% and 35%.
- Visible (`opacity: 1`) on `.gaia-web-pet:hover`, `:focus-within`, and while `data-resizing="true"`.

Mini pill (minimized) `.gaia-web-pet__mini`
- `display: flex; width: 52px; height: 56px; overflow: hidden; background: var(--surface-raised);`
- `border: 1px solid color-mix(in srgb, var(--pink) 55%, var(--line)); border-radius: 999px; padding: 0; cursor: pointer;`
- `box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45), 0 0 12px color-mix(in srgb, var(--pink) 20%, transparent);`
- Hover: `border-color: var(--pink);` stronger shadow; `transform: translateY(-1px)`. Focus: `outline: 3px solid var(--blue); outline-offset: 3px;`
- `.gaia-web-pet__mini-sprite`: 192×208 box showing cell (0,0), `transform: scale(0.27); transform-origin: top left; pointer-events: none;`

Controls `.gaia-web-pet__controls`
- `position: absolute; top: -0.4rem; right: -0.4rem; display: flex; gap: 0.3rem; opacity: 0; transform: translateY(-2px); pointer-events: none;` Revealed on hover and focus-within.
- `.gaia-web-pet__toggle`: 28×28 circle, `background: var(--surface-raised); border: 1px solid var(--line); color: var(--dim); font: 1rem/1 var(--mono); box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);` Hover: pink border and text, `background: color-mix(in srgb, var(--pink) 12%, var(--surface-raised));`

Minimized state `.gaia-web-pet[data-minimized="true"]`
- `width: auto; height: auto;`
- Sprite, bubble, controls and resize handle get `display: none`. Only the pill remains, so there is no visible minimize button while minimized; clicking the pill restores.

Reduced motion: root opacity `200ms linear`; sprite `transition: none`; bubble `animation: none`; controls `transition: none`.

Responsive: `@media (max-width: 600px)` bubble `width: min(220px, calc(100vw - 1.5rem)); font-size: 0.8rem;`

### 4.2 `lib/pet-sprite.js`: class `WebPet` (capabilities)

Forked from `/home/user/pets/web/pet-sprite.js`. Constructor: `new WebPet(root, options)`; throws without `root` or `options.sheetUrl`.

- **Options and defaults:** `scale: 0.65`, `initialState: "idle"`, `storageKey: "gaia:web-pet"`, `tooltipDuration: 7000`, `trackPointer: true`. The site passes `sheetUrl: "/assets/pets/milim-gaia-spritesheet.webp"`, `scale: 0.65`, `storageKey: "milim-pet:v1"`, `tooltipDuration: 0`, `trackPointer: true`, `initialState: "idle"`.
- **DOM it builds** (root gets class `gaia-web-pet`, `tabIndex 0`, aria-label "Milim and Gaia page companion. Drag or use arrow keys to move.", CSS vars `--pet-scale`, `--pet-sheet`): `.gaia-web-pet__bubble[role=status][aria-live=polite]` › `.gaia-web-pet__bubble-text` + `.gaia-web-pet__bubble-tail`; `.gaia-web-pet__sprite`; `button.gaia-web-pet__mini` › `.gaia-web-pet__mini-sprite`; `.gaia-web-pet__resize`; `.gaia-web-pet__controls` › `button.gaia-web-pet__toggle` ("−").
- **States:** the nine rows in §3.6. `setState(name)` throws on unknown names, resets the frame and leaves look mode.
- **Animation:** one rAF loop; advances at the state's fps by changing `background-position`; skipped when the document is hidden, under reduced motion, or while dragging.
- **Drag:** pointerdown on the root (not on the toggle) starts a drag with pointer capture and sets `data-dragging="true"`. While dragging, horizontal movement over 2 px shows the `running-right` or `running-left` row. On release: back to the current state, `_adjustBubble()`, `store()`.
- **Clamp:** x between 8 and `innerWidth - width - 8`; y between **64** and `innerHeight - height - 8`. Re-clamped on window resize. Default position `x = max(16, innerWidth - 176)`, `y = max(72, innerHeight - 208)`.
- **Keyboard:** Arrow keys move 8 px, Shift+Arrow 24 px; `preventDefault`; position stored.
- **Minimize / restore:** `minimize()` sets `data-minimized="true"`, hides sprite and bubble, shows the pill, relabels the toggle "Restore page companion", stores. `restore()` reverses it. The toggle button and the pill both call them.
- **Resize:** drag the handle up or right to grow, down or left to shrink: `delta = (dy + dx) / 180`, scale clamped to **0.35–1.15** (67×73 px to 221×239 px), sets `--pet-scale` and `data-resizing`, stores on release. `cycleSize()` is a no-op.
- **Pointer tracking** (`lookAt(clientX, clientY)`, throttled by rAF, off when minimized, under reduced motion, or with `trackPointer: false`): distance under 48 px → idle; beyond `max(innerWidth, innerHeight) / 4` → idle; otherwise angle `atan2(-dy, dx)` quantised to 16 steps, drawing row 9 (index 0–7) or row 10 (8–15). The frame holds while the pointer rests.
- **Persistence:** `localStorage[storageKey] = JSON.stringify({ position: { x, y }, minimized: boolean, scale: number })`. Site key: **`milim-pet:v1`**. Restored at construction, errors ignored.
- **`setHeroHidden(hidden)`:** sets `data-hero-hidden` to `"true"` or `"false"`; when hiding, clears the tooltip timer and hides the bubble. "Purely a data-attr flip — the CSS opacity transition does the fade."
- **`say(html)`:** writes `innerHTML` ("may contain safe inline `<a>` tags (no user input)"), shows the bubble, calls `_adjustBubble()`, and auto-hides after `tooltipDuration` if that is above 0. **`hideBubble()`** hides and clears inline positioning.
- **`_adjustBubble()`** (bubble auto-flip): clears previous overrides, then on the next frame with a 10 px margin: if the bubble's left edge is off-screen, `right: auto; left: max(0, margin - petLeft)`; if its right edge is off-screen, `left: max(0, innerWidth - margin - bubbleWidth - petLeft)`; if its top is off-screen, sets `data-flip-v="true"`, `bottom: auto; top: petHeight + 8px` (the tail flips in CSS).
- **Reduced motion:** read once at construction. No frame animation, no run frames while dragging, no pointer tracking; a still idle frame.
- **Mobile:** no separate code path. Pointer events cover touch, `touch-action: none` on the root, and the bubble narrows at 600 px. The toggle and resize handle are revealed only by `:hover` and `:focus-within`.
- **Other:** `visibilitychange` resets the tick clock; `destroy()` removes listeners and empties the root. `sizeBtn` is referenced but never defined (harmless leftover).

### 4.3 `components/MilimPet/MilimPet.tsx` (React wrapper)

- Constants: `CYCLE_MIN 8000`, `CYCLE_MAX 15000`, `TIP_HOLD 6500`, `BORED_AFTER 60000`, `REACT_HOLD 4000`.
- Page context from the pathname (`contextFromPathname`): `craft`, `context-diet`, `supabase`, `labs`, `ci-churn`, `cost`, `hh-benchmark`, `skill-evals`, `research`, `blog`, `about`, `mcp`, else `home`. Pools `idle` and `celebrate` are pseudo-contexts.
- Home: the pet starts hidden (`setHeroHidden(true)`) and emits `milim:pet-ready`. Other pages: visible, first line after 1400 ms.
- Bored watchdog: after 60 s, state `waiting` plus an `idle` line, back to `idle` after 3 s.
- `isc:fused` (craft lab): big unlock → `jumping`, `waving` at 1.2 s, `idle` at 3.5 s with a `celebrate` line; ordinary fusion → `waving` then `idle` at 2.2 s.
- `milim:page-event` with `{ topic }`: state `review`, a topic line (`context-diet:analyzed` is the only keyed topic), `idle` at 2.8 s.
- `milim:pet-set-hidden`: hide stops the ambient cycle; show on home restarts it (600 ms delay when animated).

### 4.4 Bridge and orchestrator

`lib/milim-bridge.ts` events on `window`: `milim:hero-visible`, `milim:hero-hidden`, `milim:pet-ready`, `milim:pet-set-hidden` (`{ hidden, animate }`), `milim:transition-start`, `milim:transition-end` (`{ direction: "to-pet" | "to-hero", reducedMotion }`).

`components/HeroMilimBridge.tsx` (home only, renders null): "exactly one is ever the "active" character".
- Observes `.live-stage` at threshold 0.3 on desktop. At `(max-width:700px)` it observes the whole `.hero` at threshold 0, so the pet arrives only after the reader has scrolled past the hero.
- First observation adopts state with no animation. Later changes are debounced 120 ms and guarded against overlap; a reconciliation pass runs after each flight.
- Before a flight the leaving Milim says a line from `TRANSITION_TO_PET` or `TRANSITION_TO_HERO` in its own bubble for 2000 ms.
- Reduced motion: no flight; state settles and the CSS opacity transitions crossfade.
- On unmount it emits `petSetHidden { hidden: false }` so the pet is never left hidden.

### 4.5 `lib/milim-transition.ts`: the hero ↔ pet fly-morph

`flyMilim({ direction, heroStage, heroSprite, petRoot, petSheetUrl, reducedMotion, onComplete }) → cancel()`

**DOM it needs**
- `.live-stage` with `data-transition-src` (the poster URL) → `heroStage`
- `.milim-sprite` inside it → `heroSprite` (measured even when faded out; it keeps its box)
- `.gaia-web-pet` → `petRoot`
- The pet sheet URL `/assets/pets/milim-gaia-spritesheet.webp`
- For the spoken lines: `.milim-hero-bubble`, `.milim-hero-bubble p`, `.gaia-web-pet__bubble`, `.gaia-web-pet__bubble-text`
- `.hero` (mobile observer target)

**Sequence**
1. Hide the source: to-pet sets `heroStage.dataset.dormant = "true"` (CSS fades sprite and canvas to 0 in 250 ms and pauses animation); to-hero sets `petRoot.dataset.heroHidden = "true"`.
2. to-hero first waits for **100 ms of scroll silence** so the hero rect has settled. to-pet starts immediately.
3. On the next animation frame, measure `heroSprite` and `petRoot` rects. A degenerate rect skips to the end state.
4. Create `div.milim-fly-clone` on `document.body` (`position: fixed; z-index: 300; pointer-events: none; overflow: hidden`) at the source rect, with `transform: translate(0px, 0px) scale(1)`, `transform-origin: top left`, `will-change: transform, opacity, filter`, and on desktop `filter: blur(3px)`.
5. Two stacked children:
   - `.fly-layer.fly-layer-hero`: `background-image` = the poster, `background-size: contain; background-position: bottom center`; opacity 1 (to-pet) or 0 (to-hero); `transition: opacity 300ms ease`.
   - `.fly-layer.fly-layer-pet`: `background-image` = the sheet, `background-position: 0 0`, `background-size: (srcW / 192 * 1536)px (srcH / 208 * 2288)px` so the idle cell fills the clone; opacity is the inverse.
6. Force a reflow, then set `transition: transform {dur}ms cubic-bezier(0.16, 1, 0.3, 1)` (desktop also `, filter {dur}ms …`) and `transform: translate(dx, dy) scale(dst.width / src.width)`; desktop filter goes to `blur(0px)`.
7. **Crossfade** the two layers at 250 ms on desktop, or at `round(dur * 0.35)` on mobile.
8. Finish on the `transform` `transitionend`, with a fallback timer at `dur + 120` ms. Remove the clone, reveal the target, call `onComplete()`.
9. Reveal: to-pet sets `data-hero-hidden="false"` and adds class `milim-landing` for 400 ms; to-hero deletes `data-dormant`.

**Durations:** to-pet 700 ms (mobile 500); to-hero 550 ms (mobile 380). "Mobile" here is `(max-width: 768px)`. Easing `cubic-bezier(0.16, 1, 0.3, 1)`. These are CSS transitions, not keyframes.

**Landing keyframes** (`app/globals.css`):
- `.gaia-web-pet.milim-landing .gaia-web-pet__sprite{animation:milim-fly-land 350ms cubic-bezier(0.16,1,0.3,1) both}` with `@keyframes milim-fly-land{0%{transform:scale(var(--pet-scale))}55%{transform:scale(calc(var(--pet-scale) * 1.1))}100%{transform:scale(var(--pet-scale))}}`
- `.gaia-web-pet.milim-landing{animation:milim-fly-glow 380ms ease-out both}` with `@keyframes milim-fly-glow{0%{filter:drop-shadow(0 0 0px var(--pink))}45%{filter:drop-shadow(0 0 18px var(--pink))}100%{filter:drop-shadow(0 0 0px transparent)}}`

**Reduced motion:** `.milim-fly-clone{display:none!important}` and both landing animations off; `flyMilim` also snaps if called with `reducedMotion: true`.

Implementation notes for anyone restyling it (read from the code, not observed in a browser):
- Scale uses widths only, so the clone keeps the **source** aspect ratio. Flying to the pet, the 192×208 pet cell is stretched to the hero sprite's taller box for the whole flight, and the clone lands taller than the pet.
- The hero layer always uses the static poster, not the live frame (there is a `TODO(live2d)` about `canvas.toDataURL()`).
- The geometry constants (192, 208, 1536, 2288) are duplicated in `milim-transition.ts`, `pet-sprite.js` and `milim-pet.css`.

### 4.6 `app/globals.css`: hero and stage rules (verbatim)

The stylesheet is minified. Full extraction of these rules with their media-query context: `/tmp/claude-0/s/812142518365/scratchpad/inv/css-extract.txt`.

Tokens:
```css
:root {
  color-scheme: dark;
  --bg:#05060a; --surface:#0b0c13; --surface-raised:#10121d; --ink:#f0f1f5; --muted:#bec2d4; --dim:#858ba4; --line:#242a40;
  --blue:#38bdf8; --pink:#ec4899; --amber:#fbbf24; --danger:#f87171;
  --display:'Bebas Neue', Impact, sans-serif; --atlas:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif; --brand:Syne, Arial, sans-serif; --body:Manrope, Arial, sans-serif; --mono:'DM Mono', monospace;
  --page-max:1380px; --gutter:clamp(1rem, 4vw, 4rem); …
  --type-body:1rem; --type-compact:.75rem; --type-display-1:clamp(3.75rem, 7.5vw, 6rem); …
}
```
Body: `background:var(--bg)` plus a 54px grid of `rgba(56,189,248,.035)` lines. Fonts load from Google Fonts: Bebas Neue, DM Mono, Manrope 400–800, Syne 700/800.

Hero:
```css
.hero{position:relative;isolation:isolate;overflow:hidden;border-bottom:1px solid var(--line);padding:var(--space-spectacle) max(var(--gutter),calc((100vw - var(--page-max))/2)) 0}
.lab-plate{object-fit:cover;object-position:center;z-index:-3;opacity:.7}
.hero:after{content:"";position:absolute;inset:0;z-index:-2;background:linear-gradient(90deg,rgba(5,6,10,.99) 0%,rgba(5,6,10,.84) 40%,rgba(5,6,10,.35) 74%,rgba(5,6,10,.52))}
.hero-layout{width:min(var(--page-max),100%);margin:0 auto;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(360px,.9fr) 152px;gap:clamp(1.5rem,3vw,3.5rem);align-items:flex-end;padding-bottom:var(--space-expansive)}
.hero-copy{position:relative;z-index:1;max-width:620px}
.hero-lede{max-width:52ch;color:var(--muted);font-size:1.0625rem}
.hero-strip{position:relative;z-index:1;min-height:48px;background:rgba(5,6,10,.9);border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;align-items:center;padding: .65rem max(var(--gutter),calc((100vw - var(--page-max))/2));font:var(--type-compact)/1.4 var(--mono);letter-spacing:.04em;color:var(--muted)}
.hero-strip i{display:inline-block;width:7px;height:7px;background:var(--pink);border-radius:50%;margin-right:.4rem}
```

Stage and character:
```css
.live-stage{position:relative;justify-self:center;width:min(100%,470px);height:clamp(540px,48vw,680px);z-index:1}
@media(min-width:1201px){.live-stage{transform:translateY(6px)}}
.milim-sprite{object-fit:contain;object-position:bottom;position:absolute!important;inset:auto 0 0!important;width:100%!important;height:100%!important;filter:drop-shadow(0 22px 18px rgba(0,0,0,.6))}
.milim-live-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;opacity:0;transition:opacity .45s ease;filter:drop-shadow(0 22px 18px rgba(0,0,0,.6))}
.milim-live-canvas[data-live=shown]{opacity:1}
.milim-sprite[data-live=hidden]{opacity:0;transition:opacity .6s ease}
.milim-poke{position:absolute;z-index:3;left:28%;width:44%;top:6%;height:90%;background:transparent;border:0;border-radius:40% 40% 12% 12%;cursor:pointer;-webkit-tap-highlight-color:transparent}
.milim-poke:focus-visible{outline:2px dashed var(--pink);outline-offset:4px}
.live-stage[data-dormant="true"] .milim-sprite,
.live-stage[data-dormant="true"] .milim-live-canvas{opacity:0;animation-play-state:paused;transition:opacity 250ms ease}
```

Decoration:
```css
.orbit{position:absolute;left:5%;width:100%;height:21%;border:1px solid rgba(56,189,248,.55);border-radius:50%;transform:rotate(-11deg);animation:orbit 13s linear infinite}
.orbit-one{top:45%}
.orbit-two{top:56%;width:86%;left:10%;border-color:rgba(236,72,153,.35);animation-duration:17s;animation-direction:reverse}
.spark-field{color:var(--pink);position:absolute;top:27%;width:100%;word-spacing:5rem;animation:float 4.5s ease-in-out infinite reverse}
.sprite-reflection{position:absolute;bottom:0;left:9%;width:82%;height:14%;background:rgba(56,189,248,.35);filter:blur(25px);transform:rotateX(65deg);border-radius:50%}
.sprite-caption{position:absolute;right:-8%;bottom:2%;font:var(--type-compact) var(--mono);color:var(--blue);white-space:nowrap;text-shadow:0 1px 6px rgba(5,6,10,.95),0 0 2px rgba(5,6,10,.95)}
@keyframes float{50%{transform:translateY(-12px)}}
@keyframes orbit{to{transform:rotate(349deg)}}
```

Hero bubble:
```css
.milim-hero-bubble{position:absolute;top:1%;left:4%;z-index:4;max-width:min(195px,42%);background:linear-gradient(160deg,color-mix(in srgb,var(--pink) 10%,var(--surface-raised)),var(--surface));border:1px solid color-mix(in srgb,var(--pink) 60%,var(--line));border-radius:14px;padding:.65rem .85rem;box-shadow:0 6px 24px rgba(0,0,0,.55),0 0 20px color-mix(in srgb,var(--pink) 28%,transparent);animation:mp-bubble-in .28s cubic-bezier(0.16,1,0.3,1) both;pointer-events:none}
.milim-hero-bubble p{margin:0;font:500 .82rem/1.45 var(--body);color:var(--ink);text-wrap:pretty}
.milim-hero-bubble-tail{position:absolute;bottom:-7px;right:16px;width:12px;height:12px;background:var(--surface);border-right:1px solid color-mix(in srgb,var(--pink) 60%,var(--line));border-bottom:1px solid color-mix(in srgb,var(--pink) 60%,var(--line));transform:rotate(45deg)}
@media (max-width:1200px){.milim-hero-bubble{top:auto;bottom:97%;left:-4%;max-width:min(220px,60%)}}
@media (max-width:700px){.milim-hero-bubble{top:auto;bottom:calc(100% + 8px);left:8%;max-width:min(200px,80vw)}}
```
The hero bubble is `pointer-events:none`, so links inside hero tooltips cannot be clicked; the pet bubble is `pointer-events: auto`.

Status rail:
```css
.status-rail{align-self:end;width:152px;border-top:1px solid rgba(56,189,248,.4);background:rgba(5,6,10,.72);padding:.8rem;font:var(--type-compact)/1.5 var(--mono);opacity:.82;transition:opacity .3s ease}
.status-rail:hover,.status-rail:focus-within{opacity:1}
.status-rail>p{color:var(--blue);margin-bottom:.5rem}
.status-rail dl div{border-top:1px solid var(--line);padding:.45rem 0;display:flex;justify-content:space-between;gap:.5rem}
.status-rail dt{color:#b8bed4}
.status-rail dd{margin:0;color:var(--pink)}
.status-rail a{display:block;color:var(--blue);border-top:1px solid var(--line);padding-top:.55rem}
```

Breakpoints:
- `@media(max-width:1200px)`: `.hero-layout{grid-template-columns:minmax(0,1fr) minmax(340px,.9fr)…}`; `.status-rail` becomes a full-width row (`grid-column:1/-1;grid-row:2;width:auto;opacity:1;display:grid;grid-template-columns:auto 1fr auto`).
- `@media(max-width:700px)`: `.hero{overflow:visible;padding-top:var(--space-dense)}`, `.hero-layout{display:block…}`, `.hero h1{font-size:clamp(3.7rem,16vw,5.4rem)}`, `.live-stage{height:clamp(390px,112vw,560px);width:min(88vw,520px);margin:clamp(9rem,38vw,11.5rem) auto 0}`, `.hero:after` switches to a vertical gradient, `.hero-strip` goes single column, `.sprite-caption{display:none}`.
- `@media (prefers-reduced-motion:reduce)`: `.milim-sprite,.orbit,.spark-field,.tree-signal{animation:none!important}`, `.milim-live-canvas,.milim-poke{display:none!important}`, `.milim-sprite[data-live=hidden]{opacity:1!important}`, `.orbit{transform:rotate(-11deg)!important}`.

Stacking order: site header `z-index:5`, skip link 20, hero bubble 4, poke 3, canvas 2, **pet 200, fly clone 300**.

Hero copy as shipped: signal "PUBLIC RESEARCH SIGNAL"; H1 "Pushing the limits of *agent* capability."; status rail "LABORATORY STATUS / LABS LIVE 02 / LEDGER OPEN / SOURCE PUBLIC / READ THE DIRECTIVES →"; strip "VERIFIED EVIDENCE · TWO LABS, ZERO SIGN-UPS · BUILDING IN PUBLIC".

---

## 5. Brand marks

### 5.1 Two different marks share the "logo" name

| Mark | Files | Description |
|---|---|---|
| **Slime mark** (raster; the chosen logo, "**Slime wins.**" 2026-08-01) | `public/assets/brand/gaia-slime-logo.png` = `logo-mark.png` (same bytes), `.webp` versions, and `gaia-slime-logo-transparent.{png,webp}`; sources in `assets/brand/logo/` | 295×295. A glossy **sky-blue slime** with two narrowed, angry-looking white eyes sits in the centre. Behind it a thin cyan reticle ring with crosshair ticks. Around it a **hot-pink hexagon frame** drawn in broken segments, with a second parallel stroke along the lower edges. A large **pink four-point spark** overlaps the top-left corner. A small blue orb and a short column of cyan dots sit at the upper right. Black background. No vector version exists. |
| **Hex-lens mark** (vector) | `public/assets/brand/logo-mark.svg` (= `assets/brand/logo/logo-mark.svg` = `icon/icon-primary.svg`), viewBox 64×64 | Pointy-top hexagon outline, circumradius 28, `#ec4899`, 2 px stroke. Inside it a dashed hexagon (radius 22, pink at 40%, dash 4 2). Horizontal and vertical crosshair lines `#38bdf8` at 50%, 0.75 px. A dashed blue circle r 18. A pink four-point spark centred at (12,12) with a blue centre dot r 1.5. No fills, no slime. BRAND.md calls this "the **core brand symbol**". |

Variants of the hex-lens mark (in `assets/brand/logo/` only): `logo-monochrome.svg` (`currentColor`), `logo-white.svg` (`#FFFFFF`), `logo-black.svg` (`#000000`), `logo-outline.svg` (1 px strokes, spark outlined).

Icons (`public/assets/brand/icon/`):
- `favicon.svg`, 16×16, `currentColor`: hexagon outline (radius 7) with two eye dots and one faint highlight dot.
- `mask-icon.svg`: solid black hexagon plus a small spark.
- `favicon-16x16.png`, `favicon-32x32.png`, `favicon.ico` (a 32×32 PNG), `apple-touch-icon.png` (180), `pwa-192x192.png`, `pwa-512x512.png`: transparent RGBA rasters.
- `public/favicon.ico`: same 32×32 PNG.

### 5.2 Wordmark and lockup

- **There is no SVG wordmark or lockup.** BRAND.md, under "Full Lockup":
  > - Mark + **GAIA** wordmark (Syne, expanded, bold)
  > - + **[RESEARCH]** subtitle (Bebas Neue, condensed, tracked)
  > - *(Not yet implemented — requires font embedding or outline conversion)*
- `assets/brand/logo/gaia-research-lockup-frame.svg` (360×96) is a placeholder: obsidian rectangle, a pink diamond with a blue cross, and three grey bars where the text would go.
- The only drawn lockup is raster: `assets/brand/main.jpg` (1774×887) and the reference `assets/brand/figma/ref-main-logo.png`. Slime mark on the left; "GAIA" in a heavy geometric white face whose two A's have a pink and a blue triangle counter; "[ R E S E A R C H ]" in spaced blue mono inside pink brackets; tagline "OPEN SCIENCE. VERIFIED CAPABILITIES. LIMITLESS POTENTIAL."; black background. BRAND.md says the `figma/` PNGs "must not be shipped".
- In the live header the lockup is HTML: the slime PNG plus `<span>GAIA <b>RESEARCH</b></span>` styled `.brand{font:800 .95rem/1 var(--brand);letter-spacing:.025em}` with `.brand b{color:var(--pink)}` (Syne 800, "RESEARCH" in pink). Footer: `<strong>GAIA RESEARCH</strong>` with "Open evidence for agent capability research."

### 5.3 `public/assets/brand-ui/**` (identical to `assets/brand/ui/**`; none referenced by code)

| Folder | Files | Notes |
|---|---|---|
| `icons/` (25) | `api`, `arrow-right`, `benchmark`, `benchmarks`, `close`, `community`, `cost-saved`, `dataset`, `docs`, `export-validity`, `external-link`, `faithfulness-retained`, `github`, `home`, `latency-saved`, `ledger`, `menu`, `paper`, `protocol`, `research`, `search`, `settings`, `skill-tree`, `spec`, `token-reduction` | 24×24, `stroke="currentColor"`, width 2, round caps and joins, no fills |
| `decorations/` (13) | `corner-tl`, `corner-br`, `crosshair`, `divider`, `grid-dots`, `hex`, `hex-filled`, `ring`, `separator`, `spark`, `spark-small`, `target`, `milim-directive-console` | `currentColor` except `milim-directive-console.svg` (480×220: obsidian chamfered panel, pink outline, four blue text bars, pink ring with blue crosshair) |
| `badges/` (5) | `badge` (80×28 rounded rect with a 4×4 corner stamp), `badge-pill` (72×28), `context-diet-badge-frame`, `context-diet-benchmark-001-frame`, `context-diet-lab-001-frame` (160×56 arrow-ended frames, obsidian fill; pink outline for the first two, blue for `lab-001`) | Text is meant to be overlaid in HTML |
| `motifs/` (4) | `context-compression-arrow` (240×80), `skill-md-export-chip` (180×48), `token-block-before`, `token-block-after` (240×120) | Hard-coded pink, blue and obsidian |
| `overlays/` (4) | `hero-grid` (40 px grid, blue at 8%), `hero-circuits-blue` (12 vertical traces with nodes, blue at 22%), `hero-sparks-pink` (12 four-point sparks, pink at 35%), `hero-vignette` (radial `#05060a` from 0 to 86%, centre 72% / 40%) | 1600×900; vignette and grid assume an obsidian page |
| `status/` | `led.svg`, `led-pulse.svg` (1.2 s opacity pulse), `status.css`, `README.md` | "One Primitive, Many Colors": classes `.led-proposed`, `.led-active`, `.led-review`, `.led-verified`, `.led-success`, `.led-error`, `.led-warning`, `.led-pending` |

Also `assets/svg/hexagon-spark.svg` (100×100, blue-gradient hexagon, pink dashed inner hexagon, pink spark with blue centre; unused) and `assets/brand/preview.html` (brand preview page).

### 5.4 `public/assets/three-names.png` / `.webp` (2056×765, used on `/about` and as its OG image)

A dark triptych banner with all text baked in.

- Top centre: "ONE ECOSYSTEM —— REAL PROGRESS" in spaced caps (the "O" of ECOSYSTEM is a corrupted glyph).
- **Left third, "GAIA RESEARCH"** (heavy sans; GAIA white, RESEARCH pink). Small pink label "RESEARCH" (its "C" is a corrupted glyph). Subtitle "the open agent-capability lab". Four icon rows: EXPLORE, EVALUATE, PUBLISH, OPEN SOURCE. Art: Milim sitting with her chin on her hand in a neon-magenta night city under a huge pink moon, beside a translucent pink-lavender slime with a sleepy face; stacked books lettered DATA, AGENTS, COMMUNITY. Her hair is long and loose and she wears the black hoodie and pink-striped socks, but **her eyes are magenta and her clip looks like a bow, not two stars**; the rendering is older-looking than the chibi canon.
- **Centre third, "Gaia Skill Tree"** (serif; "Gaia" white, "Skill Tree" gold). Subtitle "evidence-backed capabilities who ground ai skills". Rows: MEASURE, CONNECT, GROW, RECOGNIZE (gold icons). Art: a glowing golden tree on a floating rock island with light rings, a white castle and a moon behind.
- **Right third, "SKILL HEAVEN"** (heavy sans; SKILL white, HEAVEN pale blue). Label "CAPABILITY LAYEM" (typo). Subtitle "zero · heaven · hell · ultra". Rows: TOOLS, SKILLS, POSTURES, FLOW. Art: **Lucy** in profile, white hair, eyes closed with a red tear, black sailor uniform with pale-blue neckerchief, wrapped in blue-white ribbons of water or flame; a sword planted in rock; white flowers; a stone carved "HIGHER AGENTS BRIGHTER PEOPLE".
- Footer strip: left "PEOPLE × AGENTS × KNOWLEDGE / IN SERVICE OF A BRIGHTER TOMORROW"; centre a pink four-point star with "GAIA" and "RESEARCH · SKILL TREE · SKILL HEAVEN"; right "OPEN CAPABILITIES FOR A BRIGHTER TOMORROW".

### 5.5 Other art viewed

- **`public/assets/milim-take-root-final.webp`** (937×1678 RGBA, transparent background; RegistryHandoff, displayed on `#030712`): a colossal dark-barked tree seen from high above, veined with glowing gold filaments and covered in glowing cream-gold leaves with pink sakura petals drifting down; it stands on a dark rock outcrop. Tiny Milim (long pink hair, black hoodie, bare legs) sits among the roots near the bottom. The composition hugs the right edge; the left 40% is empty. Caption in code: "A quiet place beneath the Skill Tree, where open research becomes a permanent record."
- **`public/assets/north-star-live/north-star-live-lab-plate-v01.webp`** (1672×941; hero background at 70% opacity under an obsidian gradient): a dark navy laboratory with a tall glowing blue containment cylinder holding a luminous slime-like specimen at right of centre, surrounded by glassware and holographic rings. Blue only, no pink. The left 45% is near-black.
- **Gateway panels** (unused): `gateway-labs-panel` has pink and blue glowing flasks and cubes on the right with dark tendrils, left half empty; `gateway-benchmarks-panel` is a HUD frame with a pink/blue target on a beam pedestal and pink/blue meter bars; `gateway-ledger-panel` is a symmetric vault with floating data tablets and a pink crystal on a dais; `gateway-docs-panel` is a HUD tray of pastel pink and periwinkle blank cards; `gateway-skill-tree-panel` (portrait) is a deep-blue hexagonal circuit-tree corridor.
- **Context Diet**: `context-diet-hero` is a flat screenprint of a night diner counter with an oversized basket of fried chicken, sauce bottles and pendant lamps; small chibi Milim reaches for a piece and Gaia holds a drumstick. `context-diet-token-compression-motif` is a sunlit cream-and-peach boutique where Milim meets her reflection at a fitting-room mirror. `context-diet-prompt-analyzer-support` (unused) is a dark HUD in which a mosaic of pink and blue blocks funnels into a thin blue token line above bar meters and a dial.
- **Yggdrasil II ranks** (800×800 RGBA medallions): `rank-unique-4` violet arcane ring with a lightning tree; `rank-unique-5-ultimate` copper ring with a black hole and branches; `rank-unique-6-impossible` pale engraved silver ring around a black void with wispy branches; `rank-suite-4-extra` gold and purple-enamel ring with a pink crystal tree on parchment; `rank-suite-5-ultimate` gold and ivory with a radiant golden tree; `rank-suite-6-apex` gold ring with a white-hot tree of light.
- **Skill Tree redesign set** (approved, unused here): A1 black-ink circuit tree with red terminal rings on **warm paper** (the only light-ground approved piece); A2 a low umber plinth in a pool of warm light; A3 a top-down dark observatory floor with gold, blue-magenta and prismatic beams; A5 a bevelled gold diamond with a serif "G".
- **Unused legacy**: `chief-scout-hero` and `research-og` (twin-tail Milim in a cyber jacket with a blue slime); `raphael-archive-preview` (ivory and gold, a white-haired archivist in a luminous library).

Contact sheets: `/tmp/claude-0/s/812142518365/scratchpad/inv/sheet-gateway-cd.png`, `sheet-brand-refs.png`, `sheet-ranks-st.png`, `slime-logo-3bg.png`.

---

## 6. Editorial thumbnails

- **25 files** in `assets/generated/*-editorial-thumbnail.webp`, one per blog post (25 posts). **All are 1600×900 RGB WebP (16:9). No aspect-ratio outliers.**
- **23** have a copy in `public/assets/`; missing: `agent-plugins-skill-landscape`, `skill-evals`. All copies are byte-identical except `the-right-to-ship` (§1.7).
- **Code uses the `assets/generated/` files** through static imports in `data/blog.ts`; the `public/assets/` copies are referenced only by `content/blog/*/THUMBNAIL.md`.
- **Largest resolution available in the repo is 1600×900 for every thumbnail.** Originals were generated into `assets/workbench/generated/` (gitignored; absent here). Recorded examples: `the-right-to-ship-v02.png` at 1672×941, `context-compaction-curve-thumbnail-v6.png`, `skill-evals-observatory-screenprint-v01.png`, `milim-no-twintail-candidate-3.png`. PNG masters are kept locally and on Drive/Unraid by policy.
- Per-post specs live in `content/blog/<slug>/THUMBNAIL.md` (older: `thumbnail-prompt.md`).

"Milim ≈" is her height as a share of frame height, **visual estimate** from contact sheets. "Luma" is the mean image luminance (0–255).

| Thumbnail (prefix of `-editorial-thumbnail.webp`) | Post | Bytes | Ledger status | Credit / model | Luma | Milim ≈ | Scene and deviations |
|---|---|---|---|---|---|---|---|
| `agent-plugins-skill-landscape` | `/blog/agent-plugins-skill-landscape` | 241,048 | candidate | not recorded | 193 | 21% (seated) | Pastel train cabin, round window, sunset; Gaia with headphones. **No `public/` copy** |
| `agentskills-io-standard` | `/blog/agentskills-io-standard` | 180,016 | candidate | not recorded | 189 | 13% (seated) | Harbour dock, seafoam sea, ferries; Gaia beside her |
| `arbor-evidence-loop` | `/blog/arbor-evidence-loop` | 94,614 | candidate | not recorded | **38** | 8% | **Different style:** dark indigo with the glowing gold take-root tree (painterly glow, tree imagery) |
| `capability-amplification` | `/blog/capability-amplification` | 484,664 | approved | image-gen-2.5 (Codex CLI) | 163 | 30% each | Sunlit bakery conservatory; Milim lifts a miniature twin (two Milims). Spec notes the approved candidate "supersedes the earlier microscopic-character … targets" |
| `cheapest-agent-not-cheapest-outcome` | `/blog/cheapest-agent-not-cheapest-outcome` | 333,912 | approved | gpt-image-2.5 (Codex CLI) | 180 | 27% | Glass-elevator atrium, grocery cart |
| `claude-5-system-prompt-shrink` | `/blog/claude-5-system-prompt-shrink` | 363,016 | approved | gpt-image-2 | 160 | 28% (seated) | Classroom with about 14 other students; white cat companion |
| `constrained-autonomy` | `/blog/constrained-autonomy` | 292,520 | candidate | not recorded | 120 | 17% (seated) | Vinyl record hall, purple carpet; Gaia present |
| `context-ablation` | `/blog/context-ablation` | 160,850 | approved | gpt-image-2 | 189 | 22% | Sunlit classroom; Milim in a **sailor uniform**, not the hoodie |
| `context-compaction-curve` | `/blog/context-compaction-curve` | 133,804 | approved | gpt-image-2 | 106 | **56%** | Slate industrial hallway with a giant amber meter; large Milim |
| `context-compaction-phase-2` | `/blog/context-compaction-phase-2` | 353,592 | candidate | not recorded (spec says gpt-image-2) | 132 | 31% (seated) | Steam manifold hall, brass pipes |
| `daily-agent-radar-2026-07-24` | `/blog/daily-agent-radar-2026-07-24` | 141,572 | candidate | not recorded | 191 | **53%** (seated) | Bakery; **ahoge and twin-tail-like side bunches** |
| `dont-make-the-model-think-harder` | `/blog/dont-make-the-model-think-harder` | 184,778 | candidate | not recorded (spec: "gpt-image-2 / Antigravity") | 129 | 34% (seated) | Sepia horology and drafting archive |
| `economics-of-agentic-work` | `/blog/economics-of-agentic-work` | 228,470 | approved | gemini-3.1-flash-image (nano-banana-2) | 112 | **55%** | Library hall; Milim with three other children at a map table. Alt text stale |
| `if-everything-can-be-recreated` | `/blog/if-everything-can-be-recreated` | 125,912 | approved | gemini-3.1-flash-image (nano-banana-2) | 175 | **50%** ×2 | Artist atelier; two identical Milims; **ahoge on both** |
| `intent-md-spec-driven` | `/blog/intent-md-spec-driven-agent-sdlc` | 213,982 | candidate | not recorded | 157 | **50%** (seated) | Blue-white drafting studio; **ahoge and side tail**; Gaia on the desk |
| `milim-dots-laundromat` | `/blog/what-a-chatgpt-dot-can-do` | 388,836 | candidate | ChatGPT image generator, model not exposed; founder-approved | 132 | **55%** | Laundromat at dawn, teal and amber |
| `missing-economic-scheduler` | `/blog/missing-economic-scheduler` | 319,796 | approved | gemini-3.1-flash-image (nano-banana-2) | 104 | **55%** (seated) | Station café overlooking trains; other adults present. Alt text stale |
| `orchestrator-tax-cold-cache` | `/blog/orchestrator-tax-cold-cache` | 346,438 | approved | ledger says gpt-image-2 (stale) | 160 | 10% | Alpine meadow, four chibi friends playing ring toss. Ledger alt describes a different image |
| `parallel-cheap-scouting` | `/blog/parallel-cheap-scouting-frontier` | 140,428 | candidate | not recorded | 81 | 45% | Twilight campsite; **four scouts with different hair colours**, one with orange twin tails |
| `reflex-agents-classifiers` | `/blog/reflex-agents-and-classifiers` | 392,072 | approved | image-gen-2.5 (Codex CLI) | 129 | 16% | Horology hall with giant gears |
| `rumination-index` | `/blog/rumination-index` | 240,176 | candidate | not recorded | **60** | 23% (seated) | Rainy night lounge, purple city bokeh; Gaia present |
| `skill-evals` | `/blog/skill-evals` | 292,260 | approved | gpt-image-2 | **70** | 44% (seated) | Navy and cream observatory screenprint with paper stars. **No `public/` copy.** Also the blog index OG image |
| `skill-evaluator-vs-skillopt` | `/blog/skill-evaluator-vs-skillopt` | 104,048 | candidate | not recorded | **49** | 44% | Night ramen stall; **ahoge and side ponytail** |
| `the-right-to-ship` | `/blog/the-right-to-ship` | 306,250 | approved | gpt-image-2.6 (Codex CLI) | 184 | 15% | Penrose staircase courtyard, terracotta and sky blue; Gaia flying a loop |
| `yggdrasil-ii` | `/blog/yggdrasil-ii` | 129,094 | candidate | not recorded (spec: gpt-image-2) | 185 | 22% (kneeling) | Misty greenhouse, sage and cream |

Style summary:
- **Shared look:** flat to semi-flat editorial illustration, one chibi Milim in a large architectural or landscape setting, warm light, limited palette, no text.
- **Palette split:** 20 light or mid scenes (mean luma above 100) and 5 dark ones: `arbor-evidence-loop` (38), `skill-evaluator-vs-skillopt` (49), `rumination-index` (60), `skill-evals` (70), `parallel-cheap-scouting` (81).
- **Scale:** small (20% or less) in 6; medium (21–35%) in 9; large (44% or more) in 10. None meets the written 4–6% rule.
- **Odd ones out:** `arbor-evidence-loop` (dark, painterly, tree subject); `context-ablation` (sailor uniform); the four ahoge / side-tail pieces; the five with other characters (`claude-5-system-prompt-shrink`, `economics-of-agentic-work`, `missing-economic-scheduler`, `orchestrator-tax-cold-cache`, `parallel-cheap-scouting`).
- **Closest to the written brief:** `the-right-to-ship`, `agentskills-io-standard`, `reflex-agents-classifiers`, `orchestrator-tax-cold-cache`, `constrained-autonomy`, `yggdrasil-ii`.

Contact sheets: `/tmp/claude-0/s/812142518365/scratchpad/inv/sheet-thumbs-A.png` and `sheet-thumbs-B.png`.

---

## 7. Lucy / Lucia (Skill Heaven persona, not Milim)

### 7.1 Rules about who she is and where she belongs

- `founder/RATIFICATION.md` **N7 (INVARIANT)**: "**Milim is Gaia Research's lab mascot, not the Skill Heaven / Skill Hell persona.** The line's design is final. The persona's official first name is `Lucia` and her nickname is `Lucy`; both are approved for public use, `Lucy` stays the everyday name, and no surname is ratified. Credit Matt Pocock for naming Skill Hell; the frame is "Stop installing. Start summoning.""
- `founder/LEXICON.md` (`gaia.brand`, all canonical): `Milim` "Gaia Research's lab mascot. Not the Skill Heaven / Skill Hell persona."; `Lucia` "Official first name of the Skill Heaven / Skill Hell persona. Approved for public use; no surname is ratified. Not Milim."; `Lucy` "Public nickname of Lucia … the familiar everyday name she is known by. Approved for public use. Not Milim."
- `/home/user/marketing-tasks/docs/adr/ADR-0001-mascot-persona-brand-alignment.md`: "**Lucy** is the exclusive brand ambassador and mascot for Gaia Skill Heaven. Milim Nova must NEVER represent Skill Heaven." "Marketing assets for `gaia-research` use `voice: Milim` or `voice: Nova`." On X: "**Lucy** may appear as a cited voice or featured guest when discussing Skill Heaven releases".
- `/home/user/marketing-tasks/docs/personas/lucy-soul.md`: "Lucy belongs to **Gaia Skill Heaven**, not Gaia Research." "**Boundary:** Lucy speaks for Skill Heaven. Milim speaks in Gaia Research's demon-lord voice; Nova speaks as the research lead. Do not put their catchphrases in Lucy's mouth." "In mixed-brand collateral, label the speaker or use neutral product copy."
- `/home/user/marketing-tasks/docs/personas/lucy-image-production-rules.md`: "Lucy is Skill Heaven's ambassador, **not Milim**." "**Off Duty is not a fifth runtime state.**" Character locks: shoulder-length silver-white hair; porcelain skin with cyan/magenta bounce; near-black sailor blouse and short pleated skirt; prismatic ribbon "**always visible**"; "**Barefoot, canonically, even Off Duty.**"; no feather wings. One generation call per assigned job. "If it looks stunning but stops looking like Lucy, it doesn't ship."
- `/home/user/gaia-skill-heaven/docs/lucy/authority/LUCY_CANONICAL_CHARACTER_SHEET.md`: "*One girl. Different entropy.*" "**Lucy's anatomy does not transform. Her rendering does.**" "**ZERO rests. HEAVEN converges. HELL inverts. ULTRA governs.**"
- `/home/user/lucy-3d/README.md`: "Working art. Nothing here is approved for public use until the owner says so."
- `/home/user/pets/README.md`: "Do not publish the spritesheets or mirror them into a public package without approval."
- **Not found:** any rule in this repo that says whether Lucy art may or may not appear on `research.gaiaskilltree.com`. Current practice: she appears once, inside `three-names.png` on `/about`; the homepage Skill Heaven section is text only (chips "☁ HEAVEN · AXIS WIP" and "🔥 HELL · GATED"). Adding Lucy art to a Research-site gateway is a founder call.

### 7.2 Assets

In `/home/user/gaia-research`: **no Lucy image files.** Only the right panel of `public/assets/three-names.{png,webp}`, and vocabulary in `founder/lexicon.gaia.brand.json`, `founder/LEXICON.md`, `founder/RATIFICATION.md`.

In `/home/user/gaia-skill-heaven/packages/site/`:

| Path | What it is |
|---|---|
| `src/assets/lucy/authority/lucy-character-sheet-master.png` | 1536×1024 canonical sheet: four states, turnaround, eye system, wings, katana, expressions, palette |
| `src/assets/lucy/authority/lucy-original-reference.jpg` | 1024×1536 founder's original reference (profile, closed eyes, red tear, blue flame hair) |
| `src/assets/lucy/models/lucy-neutral.webp` | 692×1442 RGBA neutral standing model: silver-white hair, dark sailor uniform, pale-blue prism ribbon, barefoot, sheathed katana |
| `src/assets/lucy/v5/delivery/lucy-{zero,heaven,hell,ultra}.webp` + `DELIVERY_MANIFEST.json` | Latest state renders, RGBA, 2048×3072 (ultra 2190×2874). Zero seated with eyes closed and katana across her lap; Heaven falling with blue upswept hair; Hell colour-inverted (white uniform, dark skin, orange-prism hair); Ultra dual katanas with gold prism shards |
| `src/assets/lucy/v5/masters/lucy-{zero,heaven,hell,ultra}.png` | 1024×1536 PNG masters |
| `src/assets/lucy/portraits/lucy-{neutral,zero,heaven,hell,ultra}.webp` | Portrait crops |
| `src/assets/lucy/states/lucy-{zero,heaven,hell,hell-white,ultra}.webp`, `states/panels/` | State art and panels |
| `src/assets/lucy/hero/lucy-heaven-desktop-wide.webp` (2560×1080), `lucy-heaven-alternate.webp`, `lucy-ultra-desktop-wide.webp`, `lucy-ultra-primary.webp` | Hero compositions |
| `src/assets/lucy/mobile/lucy-{heaven,ultra}-hero-1440x2560.webp` | Mobile heroes |
| `src/assets/lucy/social/lucy-og-1200x630.webp`, `lucy-portrait-1080x1350.webp`, `lucy-square-1080.webp`, `lucy-story-1080x1920.webp` | Social crops (OG is a dark field with Ultra Lucy at right) |
| `src/assets/lucy/identity/` (25 files) | `lucy-diamond-eye`, `lucy-red-tear`, `lucy-wing-{heaven,hell,ultra}`, `lucy-state-icon-{zero,heaven,hell,ultra}` (svg + webp), `lucy-divider-*`, `lucy-avatar-{heaven,zero}.webp`, `lucy-horizontal-header.webp` |
| `src/assets/lucy/components/` | `expressions/` (9), `eyes/` (5), `katana/` (8), `ribbons/` (8), `shards/` (23), `wings/` (10) |
| `src/assets/lucy/fx/` (32), `backgrounds/` (4), `refractions/{heaven,ultra}/`, `assemblies/*.json` | Effects, backgrounds, assembly recipes |
| `src/assets/lucy/brandkit/APPROVED_BRANDKIT_MANIFEST.json`, `v4-approved/` (sets a, b, c + `APPROVED_V4_ASSET_MANIFEST.json`), `v4-candidates/`, `v3/`, `v2/`, `frontpage/{variation-a,variation-b,katana-authority-v2}/` | Approved manifests and earlier generations |
| `public/lucy-live/012bd2c6ea/lucy.riv` (4,776,226 B) + `assets/*.png` | Lucy's live Rive character and its layer images (`hell-*`, `ultra-*`) |
| `src/assets/brand/skill-heaven-logo.png` (1536×1024 RGBA), `skill-heaven-mark.webp` (126×84), `skill-heaven-icon.png` (96×96) | Skill Heaven mark: Lucy's head in profile with closed eye and red tear, trailing a prism-shard wing |
| `src/assets/hero-commission/v01/{sword,wing-left,wing-right,slash-arc,sword-debris}.png` | Hero commission parts |
| `/home/user/gaia-skill-heaven/docs/lucy/authority/*`, `production/*`, `rive/LUCY_ALIVE.md` | Canon sheet, commission packs, `lucy-canon.json`, production ledger, Rive direction |

Elsewhere:
- `/home/user/lucy-3d`: README and `.gitignore` only; no assets checked in.
- `/home/user/pets/pets/lucy/` (Lucy Zero v5 pet sheet, 1536×2288), `pets/lucy-chibi/` (Lucy Chibi v2 sheet), `archive/lucy-four-forms-v5/`, `web/lucy.html`.
- `/home/user/marketing-tasks/assets/media/lucy-og-1200x630.{png,webp}`, `lucy-off-duty-reference.png`, `2026-09-25-lucy-off-duty-hero.png`, `2026-11-14-lucy-casual-operator-approved.png`, `2026-11-21-skill-heaven-v2-zero-lucy.png`, `2026-11-22-skill-heaven-v{3,4,5}-*-lucy.png`; `assets/workbench/refs/lucy/{lucy-character-sheet-master,lucy-zero,lucy-heaven,lucy-hell,lucy-ultra}.png`; `campaigns/2026-11-creative-tournament/studios/_shared/kit/lucy-*` (expressions 01–09, sheet master, original reference, off-duty hero).
- `/home/user/gaia-lore/characters/lucy/PROFILE.md`: fiction dossier.

Contact sheet: `/tmp/claude-0/s/812142518365/scratchpad/inv/sheet-lucy.png`.

---

## 8. What is safe to reuse, and what needs a decision

Safe to reuse as-is (on-model, in use, or approved):
- Live Milim rig and poster (on a dark stage), the pet sheet, the gold-master sprite.
- `context-diet-hero`, `context-diet-token-compression-motif`, `milim-take-root-final` (dark stage).
- The 12 approved thumbnails; the other 13 are live but `candidate`.
- `logo-mark.svg` and its monochrome / white / black / outline variants; the favicon set; the `brand-ui` SVG pack (currently unused).
- The six rank medallions; the lab plate.

Needs a founder decision before reuse:
- Milim avatar, `chief-scout-hero`, `research-og` and their exports (off-canon Milim).
- Nova avatar (unused, `candidate`, no written spec).
- Any Lucy art on the Research site.
- A light theme against BRAND.md §7.4, PRODUCT.md principle 3 and `color-scheme: dark`.
- Whether the slime mark gets a clean cutout or vector, since the current "transparent" PNG fails on light.

Needs repair if it will sit on a light surface:
- Hero Milim hair fringe (fix belongs in `/home/user/milim`, then re-run `sync-rive.mjs`).
- The black `drop-shadow` on `.milim-sprite` / `.milim-live-canvas`, the blue `.sprite-reflection`, the obsidian `.hero:after` and `hero-vignette.svg`.
- Bubble, pill and toggle surfaces (`--surface`, `--surface-raised`, black shadows).
- Gaia's white body against white.

---

## Limits of this audit

- Nothing was run in a browser. The live Rive canvas, the fly-morph and the pet were read from code and assets, not observed.
- Milim's scale in each thumbnail is a visual estimate from contact sheets, not a measurement.
- Lucy's library is several hundred files; I viewed ten representative images and listed the rest by directory.
- `assets/workbench/` (generation originals, PNG masters) is gitignored and absent, so "largest available" means largest in the repos on this machine.
- Not read in full: `/home/user/marketing-tasks/docs/community/personas/nova/MEMORY.md`, `/home/user/gaia-skill-heaven/packages/site/DESIGN.md` and `PRODUCT.md`, `/home/user/milim/docs/MILIM-ALIVE-SHIPPING-BRIEF.md`, the older Milim plans under `docs/plans/`.

## Appendix: working files from this audit

All under `/tmp/claude-0/s/812142518365/scratchpad/inv/`:

- `/tmp/claude-0/s/812142518365/scratchpad/inv/alpha_audit.py`: the alpha / edge measurement script.
- `/tmp/claude-0/s/812142518365/scratchpad/inv/css-extract.txt`: hero, Milim and pet rules pulled from the minified `app/globals.css`.
- `/tmp/claude-0/s/812142518365/scratchpad/inv/usage.json`: filename → source files that mention it.
- `/tmp/claude-0/s/812142518365/scratchpad/inv/thumb-rows.json`: thumbnail → post mapping with bytes and luma.
- Poster on white: `/tmp/claude-0/s/812142518365/scratchpad/inv/poster-over-white.png`, `poster-white-hairL.png`, `poster-white-hoodR.png`, `poster-white-shoes.png`; three-way edge comparison `edge-compare-white.png`; hoodie print comparison `print-compare.png`.
- Logo on white / grey / obsidian: `/tmp/claude-0/s/812142518365/scratchpad/inv/slime-logo-3bg.png`.
- Pet frames: `/tmp/claude-0/s/812142518365/scratchpad/inv/pet-frames-white.png`, `pet-frames-obsidian.png`, `pet-frames-more-ice.png`, `petsheet-overview-midgray.png`, `gaia-solo-frames.png`.
- Contact sheets: `/tmp/claude-0/s/812142518365/scratchpad/inv/sheet-thumbs.png`, `sheet-thumbs-A.png`, `sheet-thumbs-B.png`, `sheet-gateway-cd.png`, `sheet-brand-refs.png`, `sheet-ranks-st.png`, `sheet-lucy.png`.
