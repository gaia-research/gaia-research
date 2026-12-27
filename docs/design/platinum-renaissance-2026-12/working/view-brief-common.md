# Common brief for a view builder (Gaia Research redesign prototype, "The Light Table")

You are building ONE view of a browser design prototype for a site-wide redesign of the Gaia Research website (an open lab for evidence-first AI agent research). The lead designer has already built the shell, the design system and the home page. Your view must look and feel like it belongs to the same world, at the same level of finish.

Prototype root (PROTO): `/home/user/gaia-research/docs/design/platinum-renaissance-2026-12/prototype`
Repository root (REPO): `/home/user/gaia-research` (git branch `dev/gifted-brahmagupta-ngrhpk`; do NOT commit, push, switch branches, or run git write commands; other agents are working in this checkout at the same time).

A local server is already running at http://localhost:4173 and serves PROTO (plus images from REPO/public). Do not stop or restart it. If it is down, start it with `cd PROTO && (node tools/serve.mjs > /dev/null 2>&1 &)`.

## Read first, in this order

1. `PROTO/README.md`: how the prototype works and the rules for a view. These rules are binding.
2. `PROTO/css/tokens.css`, `PROTO/css/base.css`, `PROTO/css/sheets.css`, `PROTO/css/chrome.css`: tokens and shared parts. Use them. Never redefine a token or restyle a shared part globally.
3. `PROTO/views/home.html` and `PROTO/js/views/home.js`, plus `PROTO/js/lib.js` and `PROTO/js/parts.js`: the reference implementation (data slots, icons, stamps, copy buttons, tabs).
4. View these screenshots of the finished home page to absorb the visual language: `/tmp/claude-0/s/812142518365/scratchpad/shots/home-d-fold.png`, `home-d-t2.jpg`, `home-d-t3.jpg`, `home-d-t4.jpg`, `home-d-t5.jpg`, `home-d-t7.jpg`, `home-m-a.jpg`, `home-m-b.jpg` (same directory).

## The world, briefly

The site is the lab's light table. Pages are sheets of bright, backlit animation paper registered on a peg bar. Colour comes from the mascot Milim's own colour model and each colour has one job: pink is the lab's voice and the primary action; blue is the pencil line (links, construction, annotations); yellow is the check sheet (review, receipts, notes laid on the page); ink is near-black. Large regions may be printed on one colour (`.field-*`) and then everything inside is tinted from that colour. Titles are heavy and wide (Dela Gothic One), forms and controls are a clean gothic (Zen Kaku Gothic New), long reading is a serif (Literata), short handwritten notes are Klee One (use sparingly), code is M PLUS 1 Code. Metadata lives in small ruled "title blocks" (`.tblock`) beside headings, never as a tiny label above a heading. Statuses are stamps. Motion is quiet: sheets settle, a stamp presses once, exponential ease-out, no bounce.

## Files you own

Exactly three files, named in your task: `PROTO/views/<name>.html`, `PROTO/js/views/<name>.js`, `PROTO/css/views/<name>.css` (the CSS file is already linked from `index.html`; scope every selector under a class unique to your view so nothing leaks). You may not create or edit any other file in the repository. If you need a shared change (a new icon symbol in `index.html`, a new shared part), do not make it: describe it at the end of your report.

The router already maps your production path to your view. Your JS file exports `default async function init(root, ctx)`; `root` is `<main>`; `ctx.data` is the site data; return a cleanup function if you add listeners outside `root`, timers or observers.

## Content rules (changed by the founder mid-campaign; these replace any "copy verbatim" instruction you may see elsewhere)

The founder's instruction: keep the core of the content, not its wording. Copywriting, page structure and delivery are to be redesigned along with the look. PROTO/README.md has the full rules and the voice guide under "Rules for a view"; they are binding. In short:

- Keep every fact, finding, status, number, attribution, link and capability the production page has. Invent nothing: no new numbers, dates, results, claims or features.
- Rewrite the words around those facts in the voice in the README: headings, ledes, intros, labels, button text, empty and error states. Re-order, merge, split or drop sections when that makes the page easier to use.
- Published research prose, figures, tables and data are not re-edited; their delivery is.
- Never render a small label above a heading. Sentence case everywhere.
- Keep every link with its real `href`; internal links keep their production paths (`/research/...`), external links keep `target="_blank" rel="noreferrer"`.
- Where production calls a server API that the static prototype cannot reach, build the full UI and show honest states (loading, empty, error, unavailable in the prototype). Demonstration rows must be visibly labelled as synthetic sample data.
- Emoji used as UI icons are replaced by the SVG symbols in `index.html`. Emoji that are game or data content stay.

## Quality bar

High-fidelity and finished, not a wireframe: real spacing rhythm, aligned grids, every interactive state styled (hover, focus-visible, active, disabled, selected), keyboard operable, labelled controls, 44px touch targets, no horizontal page scroll from 360px to 1600px, body text contrast at least 4.5:1, reduced-motion respected. Compose for the phone rather than shrinking the desktop.

## Verify before you finish (required)

Capture desktop and phone and LOOK at the images:

```
mkdir -p /tmp/claude-0/s/812142518365/scratchpad/shots/<name>
cd /tmp/claude-0/s/812142518365/scratchpad/tools
node proto-shot.cjs ../shots/<name> d <name> 1440 900 1
node proto-shot.cjs ../shots/<name> m <name> 390 844 1
```

The tool prints console/network errors and any element that causes horizontal overflow, and writes `<label>-fold.png` (first viewport) and `<label>-full.png` (full page). Tall full-page images are easier to judge if you crop them into tiles with python3/Pillow before viewing. Fix what you see and re-capture. Zero console errors and zero overflow offenders are required. For interactive states, write a small Playwright script (`require('playwright')` works from that tools directory) to drive the state and capture it.

## Report back (under 300 words)

Files written; which production content and capabilities are represented; anything left out and why; states covered; any shared change you need from the lead; known issues.
