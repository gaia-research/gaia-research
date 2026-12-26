---
name: gaia-image-production
description: Gaia Research image-generation harness for pi-image-gen/gpt-image-2.6 and Termux Antigravity OAuth workflows. Use when generating, iterating, refining, cropping, upscaling, making transparent cutouts, compressing, or ledgering visual assets for Gaia Research, especially Context Diet, Milim/Nova, hero, OG, social images, and blog editorial thumbnails.
---

# Gaia Image Production Harness

Use this skill whenever the user asks for generated images, image iteration, asset production, responsive crops, transparency/cutouts, upscaling, social cards, or final production exports in this repository.

## Authorized image-generation providers

Only these two model families are approved for new generation, including mockups. GPT Image 2.6 API variants are `gpt-image-2.6-sunburst` and `gpt-image-2.6-flare`. Nano Banana Pro, 2 and 2.1 are retired for new work. Verify exact route/model before every call; no silent substitution.

**Living authorization registry (owner-maintained):** This numbered list is the current approved set, not a permanent or exhaustive catalog. The Gaia Research founder may add, remove, replace, or reprioritize providers and models whenever checkpoints, availability, or policy change by editing this section in a docs-only update. Changes take effect for future, not-yet-dispatched work after the updated documentation is adopted; do not silently reinterpret an in-flight job or override a frozen brief. Before each new generation, read the latest approved list and preflight the selected route/model. A newer release is **not automatically authorized** just because it exists. Record the chosen provider/model in the job receipt; if no listed route works, stop for owner direction rather than silently falling back.

1. **GPT Image 2.6** (`gpt-image-2.6`), preferred when its generation route is available and confirmed.
2. **Nano Banana 3** (`gemini-nano-banana-3`), via verified AGY only.

Do not silently substitute Nano Banana 2 (`gemini-3.1-flash-image`), Nano Banana v1, or other image models. If the named model or AGY route is unavailable, stop and report the blocker; obtain explicit owner authorization before any change. Record provider, resolved model, route, and generated asset provenance. Respect frozen job briefs and review gates.

For Milim Editorial Thumbnails, follow `.agents/skills/milim-editorial-thumbnail/SKILL.md` and the canonical character reference.

## Legacy Termux Antigravity example (not authorized for new generation)

Historical sample targeting `gemini-3.1-flash-image` (`nano-banana-2`) only. **Do not run it for new image generation**: it is not Nano Banana 3. For authorized Nano Banana 3 generation, use the supported AGY route, preflight the resolved model, and preserve receipt provenance. Never expose credentials:

```js
import fs from 'fs';
import sharp from 'sharp';

// 1. Load active Antigravity OAuth credentials
const auth = JSON.parse(fs.readFileSync('/data/data/com.termux/files/home/.pi/agent/auth.json', 'utf8'));
const antigravityCreds = auth['google-antigravity'];
const token = antigravityCreds.access;
const projectId = antigravityCreds.projectId;

const url = 'https://daily-cloudcode-pa.sandbox.googleapis.com/v1internal:streamGenerateContent?alt=sse';

// 2. Build model payload with prompt and MILIM.md character injection
const payload = {
  project: projectId,
  model: 'gemini-3.1-flash-image', // nano-banana-2
  request: {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ]
  }
};

// 3. Stream SSE request to Cloud Code Assist endpoint
const res = await fetch(url, {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json',
    'User-Agent': 'antigravity/1.21.9',
    'Accept': 'text/event-stream'
  },
  body: JSON.stringify(payload)
});

// 4. Parse SSE inlineData base64 image bytes
const text = await res.text();
for (const line of text.split('\n')) {
  if (line.startsWith('data: ')) {
    try {
      const data = JSON.parse(line.slice(6));
      const candidates = data.response?.candidates || [];
      for (const cand of candidates) {
        for (const part of (cand.content?.parts || [])) {
          if (part.inlineData?.data) {
            const rawBuf = Buffer.from(part.inlineData.data, 'base64');
            // Export 16:9 WebP at 90% quality via Sharp
            const processedBuf = await sharp(rawBuf)
              .resize(1600, 900, { fit: 'cover', position: 'attention' })
              .webp({ quality: 90 })
              .toBuffer();
            fs.writeFileSync(outputPath, processedBuf);
          }
        }
      }
    } catch (e) {}
  }
}
```

## Canonical repo paths

- Asset helper scripts: `scripts/assets/`
- Asset workflow docs: `docs/assets/asset-production-workflows.md`
- Asset ledger: `content/assets/asset-ledger.json`
- Export recipes: `content/assets/export-recipes.json`
- Workbench outputs: `assets/workbench/` (gitignored)
- Generated WebP derivatives: `assets/generated/` — **PNG masters stay out of Git.** Masters stay in the local workbench (`assets/workbench/masters/`) and are backed up frequently to Google Drive (`rclone`) or Unraid; only WebP derivatives are committed under `assets/generated/`; the ledger `notes` field records the master's local/backup location and SHA-256. (Founder ruling, 2026-11-27: _"/gaia-image-production requires webp for png assets. All should go through here to minimize repo size. PNG should go to workbenches locally, backed up frequently either to google drive rclone or unraid."_)
- Brand/avatar assets: `assets/brand/`

## Standard workflow

### 1. Read the current brief and references

Check the relevant docs before generating:

- `DESIGN.md` — Cyber-Slime Laboratory visual system.
- `PRODUCT.md` — Milim voice and brand personality.
- `../marketing-tasks/MILIM.md` — mascot character design authority (pink hair, blue eyes, NO twintails, black dragonoid hoodie, thigh-high socks, high-top sneakers).
- `docs/plans/north-star-decisions-and-asset-commission.md` — locked decisions and asset backlog.
- `docs/assets/asset-production-workflows.md` — helper script usage.

### 2. Plan the asset batch

Before generation, specify:
- asset purpose: hero, OG, social, badge, icon, cutout, UI panel, blog thumbnail, empty state, etc.
- target route/surface: homepage, blog, Context Diet, Twitter/X, Reddit, GitHub, docs.
- required aspect ratios and final dimensions (16:9 for blog thumbnails).
- character consistency rules from `MILIM.md`.

### 3. Generate through an authorized provider

Prompt rules:
- Ask for **original characters only**; no direct anime/IP copying.
- Inject full `MILIM.md` character traits when depicting Milim (no twintails, long pink hair, blue eyes, star hairpins, dragonoid hoodie).
- Do not request rasterized UI text unless it is a one-off social graphic.
- Use Gaia colors: Milim Pink `#ec4899`, Rimuru Blue `#38bdf8`, obsidian dark canvas.

### 4. Sync the asset ledger

After adding any generated or curated image under `assets/`, run:

```bash
npx -y --package=tsx --package=sharp --package=@img/sharp-wasm32 \
  tsx scripts/assets/sync-asset-ledger.ts
```

### 5. Create crops and responsive exports

Direct mode:

```bash
npx -y --package=tsx --package=sharp --package=@img/sharp-wasm32 \
  tsx scripts/assets/export-responsive.ts \
  --input assets/workbench/generated/context-diet-hero-v01.png \
  --out assets/workbench/exports/context-diet-hero \
  --width 1200 \
  --height 630 \
  --fit cover \
  --position attention \
  --formats avif,webp,png
```

### 6. Validate before final handoff

```bash
npx -y --package=tsx --package=sharp --package=@img/sharp-wasm32 \
  tsx scripts/assets/check-asset-ledger.ts --strict
```
