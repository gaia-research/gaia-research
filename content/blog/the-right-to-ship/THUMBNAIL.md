# Thumbnail — `/blog/the-right-to-ship`

Generated via the **`milim-editorial-thumbnail`** skill (`.agents/skills/milim-editorial-thumbnail/SKILL.md`) using the authorized production provider **GPT Image 2.6** (`gpt-image-2.6`) via Codex CLI (`image_gen__imagegen`).

Topic: **Vast sunlit archival sorting room with curved spiral stacks of blank pastel paper slips and a tiny Milim walking toward a sunlit open doorway carrying one small ribbon-tied parcel.**
Palette: Warm parchment cream, calm slate blue, muted terracotta clay, soft sunlit stone, and a single Milim-pink accent `#ec4899`.

## Prompt

```text
Use case: illustration-story.
Asset type: 16:9 Gaia Research blog thumbnail.
Primary request: A vast, calm sunlit archival sorting room with soaring pale arched clerestory windows, tall smooth wooden cubby walls, and neat curved spiral stacks of completely blank pastel paper slips receding into the quiet hall. Placed on the right side, a microscopic, tiny 8-year-old chibi girl (Milim Nova) walking cheerfully toward a sunlit open doorway carrying one small ribbon-tied parcel, peacefully leaving the looping stacks of blank paper slips behind.
Scale directive: Milim is extremely small, about 5% of total image height; the surrounding archival hall and negative space occupy 90% of the frame with huge calm negative space.
Character details: very long, perfectly straight, completely loose bright pink hair flowing down her back in a single unbroken drape, completely untied and flat against her back, neat straight bangs with two small yellow star clips, bright blue eyes, oversized pitch-black hoodie with a cute white baby dragon doodle (no text), black thigh-high socks with two thin neon-pink stripes, chunky black-and-white sneakers with pink accents. Clean rounded crown, zero ahoge or hair loops.
Style: flat editorial screenprint illustration; warm parchment cream, calm slate blue, muted terracotta clay, soft sunlit stone, and a single Milim-pink accent #ec4899; broad flat shapes, subtle paper texture.
Constraints: no twintails, no pigtails, no ahoge; no trees, roots, branches, canopies, or forests; no readable text, letters, numbers, labels, logos, watermarks, UI, code, charts, graphs, or diagrams; not hyper-detailed rendering.
```

## Pipeline

1. Candidate generated into `assets/workbench/generated/the-right-to-ship-v01.png` (gitignored, `1672 × 941` PNG) via Codex CLI `image_gen__imagegen` (`gpt-image-2.6`).
2. Exported `1600 × 900` WebP (quality 90, fit `cover`, position `attention`) to both:
   - `assets/generated/the-right-to-ship-editorial-thumbnail.webp`
   - `public/assets/the-right-to-ship-editorial-thumbnail.webp`
3. Synced and validated with `npx tsx scripts/assets/sync-asset-ledger.ts` and `npx tsx scripts/assets/check-asset-ledger.ts --strict`.
