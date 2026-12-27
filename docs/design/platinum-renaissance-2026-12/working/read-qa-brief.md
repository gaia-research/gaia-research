# Brief: art-directing production pages inside the new reading frame

You are finishing part of a browser design prototype for a site-wide redesign of the Gaia Research website (an open lab for evidence-first AI agent research). The lead designer built the design system, the shell and a reading frame. Your batch of pages already renders inside that frame; your job is to make every page in the batch look finished, on a laptop and on a phone.

Prototype root (PROTO): `/home/user/gaia-research/docs/design/platinum-renaissance-2026-12/prototype`
Repository root (REPO): `/home/user/gaia-research` (do NOT commit, push, switch branches or run git write commands; other agents work in this checkout at the same time).
A server is running at http://localhost:4173 serving PROTO. Do not stop or restart it. Do NOT run `node tools/build.mjs` (the lead owns the build; if you need a rebuild, say so in your report).

## How these pages are rendered

- Every blog post and research report on the live site is a React page component (`REPO/app/blog/<slug>/page.tsx`, `REPO/app/research/**/page.tsx`). The prototype bundles those components unmodified and mounts them inside `<div class="legacy read-root">`. So the prose, figures, tables, code and interactive components are the real ones, and their state and behaviour work.
- `PROTO/js/views/read.js` (owner: lead) then applies the shared frame: title block, canonical byline, margin rail with a table of contents and "receipts" for cited research, copy buttons on code, scroll frames on tables, drawn arrows in place of typed arrow characters, the signature at the foot. The rendered page root is `[data-page-main]` and carries `data-kind` ("post" or "report") and `data-key` (for example `blog/the-right-to-ship` or `research/ci-churn`).
- Styling comes in two layers. `PROTO/.build/legacy.css` is the OLD site's CSS, converted automatically: scoped under `:where(.legacy)`, recoloured, with tracked capitals, glows and glass stripped. It only keeps long-tail components laid out. `PROTO/css/read.css` (owner: lead) is the NEW reading system and wins over it.
- Colours typed as hex inside the page components and their inline SVG figures are recoloured at build time (`PROTO/tools/legacy.mjs`, `PROTO/tools/figure-palette.mjs`): the old dark canvas became paper, light text became ink, sky became pencil blue, and so on. Old CSS variable names (`--surface`, `--muted`, `--mono`, …) are answered from the new tokens at the top of `read.css`.

Read before you start: `PROTO/README.md` (the world, the rules, the voice), `PROTO/css/tokens.css`, `PROTO/css/base.css`, `PROTO/css/read.css`, `PROTO/js/views/read.js`. Look at `/tmp/claude-0/s/812142518365/scratchpad/shots/home2-fold.png`, `home2-s0.jpg`, `home2-s1.jpg` (the finished home page) and `/tmp/claude-0/s/812142518365/scratchpad/shots/read/post1-s0.jpg`, `rep1-s0.jpg`, `post1m-a.jpg` (the frame as it stands) to absorb the visual language.

## What "finished" means here

The world: pages are sheets of bright animation paper on a light table. Ink is near-black. Colour has jobs: pink = the lab's voice, the primary action, the highlighted series or "the point" of a figure; blue = the pencil line (links, construction lines, the neutral or method series); yellow = the check sheet (notes, receipts, review); green = the good outcome and red = the cost or failure inside charts only; violet and gold belong to sibling products and should not appear unless the figure is about them. Titles are Dela Gothic One, labels and UI are Zen Kaku Gothic New, long prose is Literata, code and measured identifiers are M PLUS 1 Code.

For every page in your batch, at 1440 and 390 wide:
1. Figures and diagrams read as crisp ink-and-colour drawings on paper: paper background, a 1.5px ink frame with 8px radius (or frameless if the drawing is its own frame), caption underneath in the label style. No leftover dark panels, glows, gradient fills used as decoration, drop shadows, or washed-out text. Every label has at least 4.5:1 contrast and is at least about 11px when rendered; if a wide SVG's labels would fall below that on a phone and the page has no separate mobile drawing, let the figure scroll sideways inside its frame (give the SVG a `min-width`) instead of shrinking it.
2. Charts follow sound data-visualisation practice: zero-based bars stay zero-based, the highlighted series is pink and the comparison series blue or ink, gridlines are quiet (`--rule`), axis text is `--ink-3` or darker, values are printed where production prints them. Do not change any number, axis or data mark.
3. Interactive components (simulators, tab sets, sliders, toggles, accordions, copy bars) look native to the new world and every state is visible: default, hover, focus-visible, selected, pressed, disabled. Controls are at least 44px tall on touch. Selected tabs are filled ink on paper, like `.tabs` in `base.css`.
4. Small labels sitting above a heading inside a component ("INTERACTIVE LOOP SIM · JS STATE MACHINE" and the like) do not survive as labels above headings: hide them if they repeat the heading, or turn them into a stamp or a line of small text beside or below the heading.
5. Callouts, asides, related-post blocks, install boxes and footers match the frame (see `.callout`, `.slip`, `.cmd`, `.code-block`, `.stamp`, `.tblock` in `base.css` for the vocabulary; you can apply the same look to production class names in your stylesheet).
6. Nothing overflows the page sideways; nothing is clipped; no element is hidden under the page companion (the small pink-haired character fixed at the bottom right, `.gaia-web-pet`) in a way that blocks use.
7. Motion is quiet and respects `prefers-reduced-motion`.

## What you may change

- Your own stylesheet(s) and hook module(s), named in your task. Nothing else. Scope every CSS rule under `.legacy` plus either `[data-key="…"]` or the component's own class prefix, and give it enough specificity to beat `read.css` only where you mean to.
- A hook module exports `default function hook(page, ctx)`. It runs once after the frame is applied. `ctx` is `{ key, kind, params, data, icon, stamp, esc }` (`icon("arrow")` returns an SVG icon string; the available symbols are in `PROTO/index.html`). Use it when delivery needs more than CSS (re-ordering blocks, adding a control, replacing typed glyphs in static text). Do not mutate nodes that a React component re-renders (anything with state: tabs, simulators): style those with CSS only. Static markdown output is safe to adjust.
- Do NOT edit `read.css`, `read.js`, `base.css`, `tokens.css`, `index.html`, anything under `tools/`, or any file under REPO outside PROTO. If a shared rule is wrong (a colour mapped badly, a property that should not have been stripped, a frame rule that hurts your pages), do not work around it globally: fix your pages locally if you can and report the shared problem precisely (file, selector or colour, what it should be).
- Do not change words, numbers, data or links in published work. Wording inside figures is content.

## How to work

For each page: capture, look, fix, re-capture.

```
mkdir -p /tmp/claude-0/s/812142518365/scratchpad/shots/<your-batch>
cd /tmp/claude-0/s/812142518365/scratchpad/tools
node proto-shot.cjs ../shots/<your-batch> <label> <hash> 1440 900 1     # desktop, writes <label>-fold.png and <label>-full.png
node proto-shot.cjs ../shots/<your-batch> <label>-m <hash> 390 844 1    # phone
python3 tiles.py ../shots/<your-batch>/<label>-full.png 1800 3 0.5      # cuts a tall capture into readable sheets (<label>-s0.jpg …)
node el-shot.cjs ../shots/<your-batch>/<name>.png <hash> "<css selector>" 1440 900   # one element at full size
```

The hash for a page is its production path with slashes turned into dashes: `/blog/the-right-to-ship` → `blog-the-right-to-ship`; `/research/hh-benchmark/claims` → `research-hh-benchmark-claims`. `proto-shot.cjs` prints console and network errors and any element that causes sideways overflow. For interactive states write a small Playwright script (`require('playwright')` works from that tools directory) that clicks through the states and captures them. Pages are long: always tile or crop before viewing, and look at figures at full size with `el-shot.cjs`.

Budget your attention: fix what a reader would notice first (broken or unreadable figures, wrong colours, cramped or clipped components), then polish.

## Report back (under 400 words)

Per page: what you fixed, what remains. Then: shared problems for the lead (precise), production defects you noticed (content that contradicts itself, broken links, typed glyphs in dynamic labels that should become icons in production), and anything you could not verify.
