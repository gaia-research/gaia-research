# Thumbnail — `/blog/the-right-to-ship`

Generated via the **`milim-editorial-thumbnail`** skill (`.agents/skills/milim-editorial-thumbnail/SKILL.md`) using the authorized production provider **GPT Image 2.6** (`gpt-image-2.6`) via Codex CLI (`image_gen__imagegen`).

Topic: **Monumental Penrose impossible staircase courtyard with tiny Milim sitting on a lower-right landing drinking boba milk tea while tiny white baby dragon Gaia flies in a loop around the upper steps.**
Palette: Warm sunlit parchment cream, soft limestone, muted terracotta clay, calm slate sky blue, and a single Milim-pink accent `#ec4899`.

## Prompt

```text
Use case: illustration-story.
Asset type: 16:9 Gaia Research blog thumbnail.
Primary request: A vast, calm sunlit open-air courtyard gallery featuring a monumental M. C. Escher-inspired Penrose impossible staircase in clean isometric flat editorial perspective — four connected stone-and-terracotta stair flights forming an unmistakable, continuous impossible loop surrounded by serene pale arched plaster alcoves and soft open sky. Seated comfortably on a sunlit lower-right corner landing of the impossible staircase with legs dangling cheerfully, a microscopic, tiny 8-year-old chibi girl (Milim Nova) happily sipping from a clear boba milk tea cup with visible dark tapioca pearls and a pink straw. Flying playfully in a gentle looping arc around the upper flights of the impossible staircase is Gaia, a tiny cute chubby white baby dragon (soft off-white body with gentle pale-blue shading, tiny wings, tiny horns, NOT pink), with a whisper-thin curved motion trail suggesting a cool endless loop.
Scale directive: Milim is extremely small, about 4-6% of total image height; Gaia is even tinier; the impossible staircase courtyard and calm negative space occupy 88-92% of the frame.
Character details: very long, perfectly straight, completely loose bright pink hair flowing down her back in a single unbroken drape, completely untied and flat against her back, neat straight bangs with two small yellow star clips, bright blue eyes, relaxed smile, oversized pitch-black hoodie with a cute white baby dragon doodle (no text), black thigh-high socks with two thin neon-pink stripes, chunky black-and-white sneakers with pink accents. Clean rounded crown, zero ahoge or hair loops.
Style: flat editorial screenprint illustration; warm sunlit parchment cream, soft limestone, muted terracotta clay, calm slate sky blue, and a single Milim-pink accent #ec4899; broad flat shapes, subtle paper texture.
Constraints: no twintails, no pigtails, no ahoge; no trees, roots, branches, canopies, or forests; no readable text, letters, numbers, labels, logos, watermarks, UI, code, charts, graphs, or diagrams; not 3D or photorealistic rendering.
```

## Pipeline

1. Candidate generated into `assets/workbench/generated/the-right-to-ship-v02.png` (gitignored, `1672 × 941` PNG) via Codex CLI `image_gen__imagegen` (`gpt-image-2.6`).
2. Exported `1600 × 900` WebP (quality 90, fit `cover`, position `attention`) to both:
   - `assets/generated/the-right-to-ship-editorial-thumbnail.webp`
   - `public/assets/the-right-to-ship-editorial-thumbnail.webp`
3. Synced and validated with `npx tsx scripts/assets/sync-asset-ledger.ts` and `npx tsx scripts/assets/check-asset-ledger.ts --strict`.
