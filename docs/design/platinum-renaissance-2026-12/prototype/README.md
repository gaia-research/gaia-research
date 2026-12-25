# Gaia Research design prototype: The Light Table

A browser prototype of the proposed site-wide redesign. It is a design artifact, isolated from the production app: nothing under `app/`, `components/`, `lib/` or `data/` is changed, and nothing here is deployed.

**Frozen.** This is the design as approved. It is generated from the site as it was before the migration, so it can only be rebuilt from commit `9d3071d`; production has since moved on.

## Run it

```bash
npm ci                                   # at the repository root, once
cd docs/design/platinum-renaissance-2026-12/prototype
node tools/build.mjs                     # generates .build/ (gitignored)
node tools/serve.mjs                     # http://localhost:4173
```

## How it is put together

- `index.html` is the shell: the peg bar (the three pegs are the three names), the colophon, the companion's mount point.
- `views/<name>.html` holds one view's markup. `js/views/<name>.js` (optional) exports `default async function init(root, ctx)` and may return a cleanup function. `css/views/<name>.css` holds styles only that view needs.
- `js/app.js` is a hash router. Links are written exactly as the live site writes them (`/research/hh-benchmark`, `/#ledger`); the router maps each production path to a view. A path with no view lands on a notice that names the missing sheet.
- `tools/build.mjs` generates three things under `.build/`:
  - `site-data.js` from `data/blog.ts`, `data/research.ts`, `data/mcp.ts` and `content/authors/*.json`. Every count, status, date and link on a page comes from here; none is typed into markup.
  - `islands/milim.js`: the production Milim components (`MilimLive`, `MilimPet`, `HeroMilimBridge`) bundled without edits. The character, the companion and the hand-off are the real ones.
  - `islands/pages.js` and `legacy.css`: every production article and report page (`app/blog/*/page.tsx`, `app/research/**/page.tsx`) as a lazily loaded chunk, so the body of a publication (its prose, figures, tables, interactive components) is the real one. `js/views/read.js` puts the redesigned frame around it. `tools/legacy.mjs` and `tools/figure-palette.mjs` hold the presentation transforms; they are also the migration rules for the figures.
- `tools/serve.mjs` serves images, sprites, the Rive file and its runtime straight from `public/` and `assets/`. No asset is copied into this directory.

## The world in one paragraph

The site is the lab's light table. Pages are sheets of backlit animation paper registered on a peg bar. Milim is a cel laid over the sheet. Colour comes from her own colour model and each colour has one job: **pink** is the lab's voice and the primary action, **blue** is the pencil line (links, tethers, construction, Nova's research), **yellow** is the check sheet (review, receipts, the ledger), **ink** is her hoodie black. Gold and violet belong to the Skill Tree and Skill Heaven and appear only inside their gateways. Night is the Skill Tree scene with the lights off.

## Rules for a view

**Content: keep the substance, rewrite the delivery**

The founder's instruction for this redesign: preserve the core of the content, not its wording. Copywriting, page structure and delivery are redesigned along with the look.

1. Keep every fact, finding, status, number, attribution, link and capability the live page has. Read them from `app/**/page.tsx`, `components/**`, `content/**` and `.build/site-data.js`. Nothing is invented: no new numbers, dates, results, claims, features or testimonials.
2. Rewrite the words around those facts. Headings, ledes, section intros, labels, button text, empty and error states are written for this design, in the voice below. Re-order, merge, split or drop sections when it makes the page easier to use. If two sections say the same thing, keep one.
3. Published work is not re-edited. The prose of blog posts and research reports, their figures, tables and data stay as their authors wrote them. What is redesigned is how they are delivered: the frame, the byline, the navigation, the way figures, tables and code are set.
4. Anything the site keeps in `data/*.ts` is rendered from `.build/site-data.js` through `js/lib.js`. Counts are computed, never typed.
5. Statuses come from `statusText` through `stamp()`, which prints the short key alone ("VRF"). The word is the tooltip and the spoken name; never print key and word together. Product truth follows `founder/RATIFICATION.md` and `founder/LEXICON.md`: one line of seven rungs (`zero · low · med · high · xhigh · max · ultra`), no rung carries a count, nothing on the line refuses, per-skill stamps are not built, no performance claim ahead of its benchmark. Milim is the lab's mascot; she is not the Skill Heaven persona.
6. Keep every link with its real `href`. External links keep `target="_blank" rel="noreferrer"`.

**Voice**

- Say the claim, then show the receipt. Plain words, short sentences, second person.
- Specific beats grand. "Drag two skills together" rather than "explore infinite possibilities".
- Honest about state. If something is experimental, the sentence says so.
- Dry wit is welcome in small doses. Milim's own lines are hers; the site does not talk like her.
- Not used: hype words (revolutionary, seamless, empower, unlock, supercharge), a label above a heading, a sentence that only restates its heading, three-item lists for rhythm.
- Sentence case everywhere. Labels are words, not capitals with tracking.

**Mode**

- Persuade (home, About, Labs index, gateways): the world may own and structure the page. One dominant move per viewport.
- Read (research, reports, blog, guides, MCP): the world owns the frame (title area, rails, the way tables, code and notes are set); the reading column stays calm, set in `--f-read` at 65 to 75 characters.
- Operate (Context Diet, Supabase Hub): a working tool first. The world lends type, palette, density and one signature move. Every control is a standard one: `button`, `input`, `select`, tabs, tables.
- Experience (Infinite Skill Craft): the game leads and the chrome recedes.

**Parts to use** (all in `css/base.css`, `css/chrome.css`, `css/sheets.css`)

`.sheet` `.shell` `.sheet-pad` `.sheet-head` `.sheet-head-side` · fields `.field-paper` `.field-method` `.field-check` `.field-milim` `.field-blush` `.field-heaven` `.field-night` `.field-ink` · type `.t-display-1/2/3` `.t-title` `.t-lede` `.t-read` `.t-label` `.t-note` `.hot` · `.link` `.go` `.btn` `.btn-primary` `.btn-ink` `.actions` · `.stamp[data-s]` · `.tblock` · `.slip` · `.callout` · `.plate` · `.pegs` · `.sheet-table` in `.table-scroll` · `.cmd` with `data-copy` · `.code-block` · `.tabs` · `.fold` · `.field` `.input` `.seg` · `.meter` · `.kv` · `.state` `.skeleton` · `.anno` (hidden when the light table is off).

Icons are the symbols in `index.html`, used as `<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>`: `arrow` `out` `down` `back` `copy` `check` `search` `grid` `list` `close` `plus` `layers` `link` `share` `play` `clock`. Add a symbol there if you need another, in the same 24 by 24, 1.9 stroke, round-cap style.

**Never**

- A small label above a heading. Section metadata goes in a `.tblock` beside the heading or into the running copy.
- Numbered section markers, unless the content is a real sequence.
- A coloured bar down one side of a box. Gradient text. Glass or blur as decoration. Hard offset shadows. A border and a soft wide shadow on the same element.
- Emoji or Unicode glyphs as icons. Monospace for anything but code, commands and measured values.
- Decorative grid or stripe backgrounds. Hand-drawn or sketch-style SVG. Fake textures.
- Identical icon-heading-text card grids as page structure. Cards inside cards.
- A corner radius above 16px on a card. Display type above 6rem. Letter-spacing tighter than -0.04em.
- Body text under 4.5:1 contrast. Grey text on a coloured field: use the field's `--fg-2` / `--fg-3`.
- Motion that hides content until it runs. Every animation has a reduced-motion form.

**Always**

- Real headings in order, landmarks, labels on controls, `aria-pressed` / `aria-selected` on toggles and tabs, visible focus, 44px touch targets.
- Works from 360px to 1600px with no horizontal page scroll. Wide tables scroll inside `.table-scroll`.
- Hover, focus-visible, active, disabled, loading, empty and error states where the surface has them.
- Space between groups, more above a heading than below it.

## Checking your work

Any screenshot tool works against the local server. The view at `#<name>` is the page: `http://localhost:4173/#labs-context-diet`.
