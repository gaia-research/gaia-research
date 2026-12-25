# Handoff: implementing The Light Table in production

For the founder to read, and then for one engineering campaign to follow. Everything here was read from the files or checked in the running prototype on 2026-12-25 unless it says "not verified". The prototype is frozen: it is the design being submitted, and nothing in it is waiting to be finished.

Paths beginning `prototype/` and `working/` are in this directory. All other paths start at the repository root. Prototype addresses are written as `#home`, `#about` and so on, at `http://localhost:4173`.

**Contents:** 1 What this document governs · 2 The design in twelve decisions · 3 Tokens · 4 Parts · 5 Page specifications · 6 Interaction specifications · 7 Implementing it in the production app · 8 Assets · 9 Pending work · 10 Defects, and who may touch them · 11 Order of work and definition of done · 12 Decisions that are the founder's

## 1. What this document governs

The approved artefact is the prototype in `prototype/` together with the root design documents, `DESIGN.md` and `PRODUCT.md`. Both root documents were rewritten to match on the date above, and the old `DESIGN.md` was archived in `docs/design/archived/`. Where prose and prototype disagree, the prototype wins for appearance and this document wins for behaviour and constraints. An engineer who finds a case that neither covers stops and asks; the answer is added here. Engineering works from `prototype/`, never from the exported copy (`prototype/tools/export.mjs`), which differs in six small ways that are not design decisions.

Out of scope: product facts, the text, figures and data of published research, benchmark code, the ledger of record in `scripts/hell-heaven-bench/`, `founder/RATIFICATION.md` and the lexicon. This document presents no pending or held work as shipped.

Two companion documents are not repeated here. `COVERAGE.md` shows where every live route and capability went. `IDENTITY.md` covers Milim, her companion and Nova. `prototype/README.md` holds the concept, the content rules and the voice; its "Never" and "Always" lists bind production too. `working/DECISIONS-LOG.md` records why the prototype changed during its reviews; where two entries differ, the later one stands.

## 2. The design in twelve decisions

| # | Decision | Reason | See it |
|---|---|---|---|
| 1 | The site is the lab's light table: pages are sheets of bright animation paper registered on three pegs, and Milim is a cel laid over the sheet. | A lab that asks to be believed should let you see through its layers. | `#home`, first screen |
| 2 | Colour comes from Milim's colour model, and each colour has one job. Pink is the lab's voice and the primary action. Blue is the pencil line. Yellow is the check sheet. Ink is text. Gold and violet appear only for the Skill Tree and Skill Heaven. | A reader can learn what a colour means and rely on it. | `#system`, Colour |
| 3 | Five faces, one role each: Dela Gothic One for titles, Zen Kaku Gothic New for controls and labels, Literata for reading, Klee One for pencil notes, M PLUS 1 Code for code and commands. | Type tells you whether you are reading, operating or copying. | `#system`, Type |
| 4 | The strip above the navigation has three pegs, and they are the three names: Skill Tree, Research, Skill Heaven. | The system is legible, and one press away, before a word of explanation. | Any page, top edge |
| 5 | Four items in the navigation: Research, Blog, Labs, About, plus GitHub. Ledger is now Research. MCP moves to the footer and the Skill Heaven section. Skill Tree moves to the pegs. Labs opens `/labs` instead of a home page anchor. | Two of the old items were anchors, one led to a retired package and one was a sibling site. | Any page |
| 6 | "Show the work" turns the working layer on and off across the site. It is on by default. Off, the same bright sheet stays and only the working layer goes. | The lab's method is visible by default and can be lifted away for a clean read. | The switch in the header |
| 7 | Claims are tied to receipts by a drawn line. | It is the lab's argument, made visible. | `#home` hero, `#blog-the-right-to-ship`, `#research-hh-benchmark-claims` |
| 8 | The home page puts evidence first: the claim, the latest work, the ledger, then labs, skills, manuals and the wider system. | A sceptical visitor looks for proof before products. | `#home` |
| 9 | One reading frame surrounds every publication. The publication inside it is unchanged. | The frame can improve without touching what authors signed. | Any post or report |
| 10 | One byline component, fed by the author records. Nova's always says "AI research agent". The live site has nine byline formats and many omit it. | `docs/authorship/nova-editorial-authority.md` requires the disclosure on the destination page. | Title block and foot of any Nova post |
| 11 | The companion is the production one. She starts docked on the three tool and game pages, on the four full-width reading pages, and on phones everywhere except home. | She should not sit on a tool or cover a small screen. The founder has accepted that she overlaps the edge of other wide pages. | `#labs-context-diet`, any page at 390px |
| 12 | Motion is three moves from the drawing desk: a sheet settles, a stamp presses, a tether draws. Exponential ease-out, no bounce. | Movement explains the world and then stops. | `#system`, Motion |

## 3. Tokens

The source is `prototype/css/tokens.css`. Copy it whole. In production no component may type a colour, a font family or an easing. The prototype does not fully meet that rule: see "Values still typed outside the token file" below.

### 3.1 Custom properties

**Colour**

| Name | Value | Job |
|---|---|---|
| `--paper` | `oklch(0.985 0.004 250)` | The page: backlit animation paper |
| `--paper-under` | `oklch(0.955 0.009 250)` | The sheet beneath, seen at edges: code, plates, quotations, skeletons |
| `--ink` | `oklch(0.23 0.022 300)` | Hoodie black: text and rules that matter |
| `--ink-2` | `oklch(0.42 0.026 290)` | Secondary text |
| `--ink-3` | `oklch(0.50 0.03 282)` | Form labels and captions; the lightest neutral allowed on text |
| `--rule` | `oklch(0.86 0.028 250)` | The printed form rule |
| `--pink` | `oklch(0.67 0.22 355)` | Her hair: the lab's voice, the primary action, the `VRF` stamp. A fill, a mark or display type; never small text |
| `--pink-deep` | `oklch(0.50 0.20 356)` | Pink that carries small text on paper |
| `--pink-wash` | `oklch(0.945 0.036 352)` | Her sheet, pale |
| `--blue` | `oklch(0.55 0.19 256)` | Her eyes: the pencil line. Tethers, construction, focus rings, the `ACT` stamp. A line or a fill; 4.75:1 on paper, less on every other ground |
| `--blue-ink` | `oklch(0.50 0.19 256)` | Blue that carries links and small text; 5:1 or better on paper and the pale washes, 4.59:1 on yellow |
| `--blue-soft` | `oklch(0.80 0.085 248)` | Construction lines |
| `--blue-wash` | `oklch(0.955 0.024 244)` | The method sheet |
| `--yellow` | `oklch(0.905 0.158 98)` | Star clips: the check sheet. Receipts, notes, review |
| `--yellow-edge` | `oklch(0.80 0.15 92)` | Rules drawn on yellow |
| `--night` | `oklch(0.155 0.028 285)` | The Skill Tree, lights off: its scene on the home page and its room on About. The switch no longer turns any page dark |
| `--night-2` | `oklch(0.21 0.03 285)` | Second layer of the night scene (listed in the specimen; no rule outside it uses it) |
| `--night-ink` | `oklch(0.955 0.012 95)` | Text on night |
| `--night-ink-2` | `oklch(0.80 0.02 95)` | Secondary text on night |
| `--gold` | `oklch(0.82 0.135 86)` | The Skill Tree |
| `--violet` | `oklch(0.56 0.19 300)` | Skill Heaven |
| `--violet-wash` | `oklch(0.948 0.034 302)` | Skill Heaven's pale sheet |
| `--fig-green` | `oklch(0.52 0.13 155)` | The good outcome |
| `--fig-green-soft` | `oklch(0.80 0.11 155)` | Good outcome, as a mark |
| `--fig-green-wash` | `oklch(0.945 0.045 155)` | Good outcome, as a ground |
| `--fig-red` | `oklch(0.56 0.21 28)` | The cost, the failure |
| `--fig-red-soft` | `oklch(0.78 0.11 25)` | Cost, as a mark |
| `--fig-red-wash` | `oklch(0.945 0.035 25)` | Cost, as a ground |
| `--fig-amber` | `oklch(0.66 0.145 72)` | Attention |
| `--fig-violet-soft` | `oklch(0.80 0.09 300)` | A violet series |
| `--fig-rule-strong` | `oklch(0.74 0.032 255)` | A stronger rule for plots |

**Type**

| Name | Value | Job |
|---|---|---|
| `--f-title` | `"Dela Gothic One", "Arial Black", sans-serif` | Display headings and names |
| `--f-form` | `"Zen Kaku Gothic New", system-ui, sans-serif` | Controls, navigation, tables, labels, short headings |
| `--f-read` | `"Literata", Georgia, serif` | Ledes, articles, reports |
| `--f-note` | `"Klee One", "Zen Kaku Gothic New", cursive` | Pencil notes, used sparingly |
| `--f-code` | `"M PLUS 1 Code", ui-monospace, monospace` | Code, commands and measured values only |
| `--t-display-1` | `clamp(2.6rem, 6.3vw, 6rem)` | Page titles that persuade |
| `--t-display-2` | `clamp(2.05rem, 4.3vw, 3.9rem)` | Section titles |
| `--t-display-3` | `clamp(1.55rem, 2.7vw, 2.5rem)` | Item titles |
| `--t-title` | `1.3125rem` | Short headings in the form face |
| `--t-body` | `1.0625rem` | Reading size on persuade and operate pages (articles use 1.0938rem) |
| `--t-form` | `0.9375rem` | Controls and body default |
| `--t-label` | `0.8125rem` | Labels and captions |

**Space**

| Name | Value | Job |
|---|---|---|
| `--gutter` | `clamp(1.125rem, 4.2vw, 3.75rem)` | Side margin |
| `--page` | `82.5rem` | Widest content |
| `--shell` | `min(var(--page), calc(100% - (var(--gutter) * 2)))` | The content column every section uses |
| `--s-1` to `--s-9` | `0.25rem · 0.5rem · 0.75rem · 1rem · 1.5rem · 2rem · 3rem · 4rem · 6rem` | Spacing steps |
| `--band` | `clamp(4rem, 9vw, 8rem)` | Vertical room a sheet region takes |

**Shape and depth**

| Name | Value | Job |
|---|---|---|
| `--r-chip` | `5px` | Stamps, inputs, commands, code |
| `--r-sheet` | `8px` | Sheets, figures, panels |
| `--r-frame` | `16px` | The hero's frame guide only |
| `--r-pill` | `999px` | Buttons, chips, pegs |
| `--lift-slip` | `0 9px 14px -8px oklch(0.35 0.06 285 / 0.34), 0 2px 3px oklch(0.35 0.06 285 / 0.10)` | Slips and notes |
| `--lift-sheet` | `0 22px 30px -18px oklch(0.35 0.06 285 / 0.30), 0 3px 6px oklch(0.35 0.06 285 / 0.08)` | Stacked sheets |
| `--lift-cel` | `drop-shadow(0 20px 14px oklch(0.30 0.07 290 / 0.22))` | Milim, as a CSS filter |

**Motion and stacking**

| Name | Value | Job |
|---|---|---|
| `--ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | The one easing: exponential out |
| `--d-1` | `160ms` | Colour and press feedback |
| `--d-2` | `280ms` | Small moves |
| `--d-3` | `560ms` | Large fills and crossfades |
| `--d-stamp` | `220ms` | A stamp presses once: this long, everywhere |
| `--z-cel` | `3` | The hero cel |
| `--bar` | `1.875rem + 3.75rem + 1.5px`; at 700px and below, and on touch screens, `2.75rem + 3.75rem + 1.5px` | The header's height at rest. The game's table fills the rest of the window from it |
| `--bar-stuck` | the same; at 700px and below, and on touch screens, `3.75rem + 1.5px` | What is left of the header once the page has moved. Every sticky contents bar sits below it |
| `--z-header` | `60` | Peg bar |
| `--z-menu` | `70` | Phone menu |
| `--z-pet` | `200` | Companion |
| `--z-fly` | `300` | The hand-off clone |

No rule outside the specimen uses `--night-2`, so leave it out unless a use appears. `--bar` and `--bar-stuck` are defined in `css/chrome.css`, beside the header they measure; everything else in this section is in `css/tokens.css`.

### 3.2 Fields

A field is a region printed on one colour. It sets six local properties, and everything inside reads those instead of the global tokens. This is why grey text never sits on a coloured ground.

| Field | `--bg` | `--fg` | `--fg-2` | `--fg-3` | `--line` | `--link` |
|---|---|---|---|---|---|---|
| `.field-paper` | `var(--paper)` | `var(--ink)` | `var(--ink-2)` | `var(--ink-3)` | `var(--rule)` | `var(--blue-ink)` |
| `.field-method` | `var(--blue-wash)` | `var(--ink)` | `oklch(0.40 0.05 262)` | `oklch(0.47 0.07 258)` | `oklch(0.83 0.06 248)` | `oklch(0.47 0.2 258)` |
| `.field-check` | `var(--yellow)` | `var(--ink)` | `oklch(0.36 0.05 85)` | `oklch(0.42 0.07 85)` | `var(--yellow-edge)` | `var(--ink)` |
| `.field-milim` | `var(--pink)` | `var(--ink)` | `oklch(0.27 0.06 350)` | `oklch(0.26 0.07 352)` | `oklch(0.56 0.2 355)` | `var(--ink)` |
| `.field-blush` | `var(--pink-wash)` | `var(--ink)` | `oklch(0.40 0.06 350)` | `oklch(0.44 0.09 352)` | `oklch(0.84 0.07 350)` | `oklch(0.47 0.2 258)` |
| `.field-heaven` | `var(--violet-wash)` | `var(--ink)` | `oklch(0.40 0.07 300)` | `oklch(0.46 0.1 300)` | `oklch(0.84 0.065 300)` | `oklch(0.45 0.2 300)` |
| `.field-night` | `var(--night)` | `var(--night-ink)` | `var(--night-ink-2)` | `oklch(0.72 0.03 95)` | `oklch(0.36 0.04 285)` | `var(--gold)` |
| `.field-ink` | `var(--ink)` | `var(--paper)` | `oklch(0.84 0.015 280)` | `oklch(0.72 0.02 280)` | `oklch(0.40 0.03 295)` | `var(--paper)` |

`.field-night` and `.field-ink` also set `color-scheme: dark`. The page itself is `color-scheme: light`; the live site declares `dark`.

### 3.3 From the old site's tokens to the new ones

The compatibility layer is the `.legacy` block at the top of `prototype/css/read.css`. Old names keep working inside it, with these new values.

| Old property | Old value (`app/globals.css`) | Now answers with |
|---|---|---|
| `--bg` | `#05060a` | `--paper` |
| `--surface` | `#0b0c13` | `--paper-under` |
| `--surface-raised` | `#10121d` | `--paper` |
| `--ink` | `#f0f1f5` | `--ink` (same name, now dark) |
| `--muted` | `#bec2d4` | `--ink-2` |
| `--dim` | `#858ba4` | `--ink-3` |
| `--line` | `#242a40` | `--rule` |
| `--blue` | `#38bdf8` | `--blue` for lines and fills (same name, new value); `--blue-ink` for links and small text |
| `--pink` | `#ec4899` | `--pink` (same name, new value) |
| `--amber` | `#fbbf24` | `--fig-amber` |
| `--danger` | `#f87171` | `--fig-red` |
| `--display` | Bebas Neue | Zen Kaku Gothic New 900, through the alias face `Gaia Legacy Display` |
| `--brand` | Syne | `--f-title` |
| `--body` | Manrope | `--f-form` |
| `--atlas` | Iowan Old Style stack | `--f-read` |
| `--mono`, `--font-mono` | DM Mono; `--font-mono` was never defined | `--f-form`. Labels were monospaced for effect. `code`, `kbd`, `samp`, `pre` and `textarea` are set to `--f-code` separately. |
| `--page-max`, `--shell-width` | `1380px`; derived | `--page`; `--shell` |
| `--space-tight` | `clamp(1.25rem, 2vw, 2rem)` | unchanged |
| `--space-loose` | never defined | `clamp(1.5rem, 3vw, 2.5rem)` |
| `--space-dense` | `clamp(3rem, 5vw, 5rem)` | `clamp(2.5rem, 5vw, 4rem)` |
| `--space-expansive` | `clamp(5rem, 10vw, 10rem)` | `clamp(3.5rem, 7vw, 6rem)` |
| `--space-spectacle` | `clamp(6rem, 12vw, 12rem)` | `clamp(4rem, 9vw, 8rem)` |
| `--type-body`, `--type-compact` | `1rem`, `.75rem` | `1rem`, `0.8125rem` |
| `--type-display-1`, `-2`, `-3` | clamps up to `6rem`, `4.75rem`, `3.4rem` | `--t-display-1`, `-2`, `-3` |

Two names collide. Fields set `--bg` and `--line` as local properties, and the old site used both as globals. In production the field meaning wins. Pull request #342 uses `--bg`, `--line`, `--surface`, `--surface-raised`, `--muted`, `--dim` and `--mono`, so keep the aliases on the report container until #342 and #357 have merged or been reworked, then delete them.

### 3.4 Figure colours: hex to role

Figures type their colours as hex, so changing a token cannot reach them. `prototype/tools/figure-palette.mjs` is the mapping. In production, replace each typed hex with the property named here.

| Role | Use this property | Old values that become it |
|---|---|---|
| paper | `--paper` | `#05060a` `#030712` `#090d16` `#0b0f19` `#0b1220` `#0c1222` `#0e1424` `#0f172a` `#0b0c13` `#000000` |
| paperUnder | `--paper-under` | `#10121d` `#111827` `#1e293b` `#1f2937` |
| rule | `--rule` | `#141624` `#242a40` `#334155` `#374151` |
| ruleStrong | `--fig-rule-strong` | `#475569` `#4b5563` |
| ink3 | `--ink-3` | `#64748b` `#6b7280` `#858ba4` |
| ink2 | `--ink-2` | `#94a3b8` `#9ca3af` `#bec2d4` `#8c90aa` `#cbd5e1` `#d1d5db` |
| ink | `--ink` | `#e2e8f0` `#e5e7eb` `#f1f5f9` `#f0f1f5` `#f8fafc` `#ffffff` `#fff` |
| blue | `--blue` | `#38bdf8` `#0ea5e9` `#0284c7` `#3b82f6` `#60a5fa` `#2563eb` |
| blueSoft | `--blue-soft` | `#7dd3fc` `#bae6fd` `#93c5fd` |
| blueWash | `--blue-wash` | `#082f49` `#0c4a6e` `#075985` |
| pink | `--pink` | `#ec4899` `#f472b6` `#f9a8d4` |
| pinkDeep | `--pink-deep` | `#db2777` `#be185d` |
| pinkWash | `--pink-wash` | `#fbcfe8` `#500724` `#831843` |
| yellow | `--yellow` | `#fde68a` `#fcd34d` `#fef3c7` `#451a03` `#78350f` |
| amber | `--fig-amber` | `#fbbf24` `#f59e0b` `#d97706` `#eab308` `#facc15` |
| green | `--fig-green` | `#34d399` `#10b981` `#22c55e` `#059669` `#16a34a` `#4ade80` |
| greenSoft | `--fig-green-soft` | `#6ee7b7` `#a7f3d0` `#86efac` |
| greenWash | `--fig-green-wash` | `#064e3b` `#022c22` `#065f46` `#14532d` |
| red | `--fig-red` | `#f87171` `#ef4444` `#dc2626` `#f43f5e` `#e11d48` `#fb7185` |
| redSoft | `--fig-red-soft` | `#fca5a5` `#fda4af` `#fecaca` |
| redWash | `--fig-red-wash` | `#450a0a` `#7f1d1d` `#4c0519` `#881337` |
| violet | `--violet` | `#a855f7` `#818cf8` `#8b5cf6` `#6366f1` `#c084fc` `#a78bfa` |
| violetSoft | `--fig-violet-soft` | `#c4b5fd` `#ddd6fe` `#2e1065` `#1e1b4b` |

**Colours outside the table.** The files hold some 240 one-off shades. `byRule()` maps each by its OKLCH values, where L is lightness and C is chroma.

1. A colour counts as neutral when C is below 0.05 (if L is below 0.22), below 0.03 (if L is below 0.35), or below 0.045 otherwise. Slate greys carry a little blue and are still neutrals.
2. A neutral maps by lightness: below 0.24 to `--paper`, below 0.34 to `--paper-under`, below 0.45 to `--rule`, below 0.58 to `--fig-rule-strong`, below 0.72 to `--ink-3`, below 0.86 to `--ink-2`, and anything lighter to `--ink`.
3. Any other colour takes a family from its hue in degrees: 340 to 10 pink, 10 to 45 red, 45 to 110 amber, 110 to 185 green, 185 to 275 blue, 275 to 340 violet.
4. Within the family, lightness picks the job: below 0.34 the wash, below 0.5 the soft tone, below 0.82 the main tone, and lighter than that the deep tone.

**White and black.** White used as a background is a surface, so it becomes `--paper`. White used anywhere else was text or a line on the dark canvas, so it becomes `--ink`. Named `black` in a colour position becomes `--paper`. `rgb(0,0,0)` with an alpha was a shadow or a dimmer: it becomes `--ink` at 30% of the original alpha. A three-digit value is mapped only if it contains a letter, because `#800` in a sentence is a pull request.

**Colour used on text.** A tone that works as a line or fill is unreadable as small lettering on paper. Wherever a colour is set on text (`fill` on `<text>` or `<tspan>`, and `color`), take the deep tone.

| If the mapped colour is | On text use |
|---|---|
| `--blue-soft`, `--blue-wash` | blue deep, `oklch(0.4 0.14 256)` |
| `--pink`, pink soft, `--pink-wash` | `--pink-deep` |
| `--fig-amber`, `--yellow`, amber wash | amber deep, `oklch(0.45 0.1 72)` |
| any green | green deep, `oklch(0.38 0.1 155)` |
| any red | red deep, `oklch(0.42 0.16 28)` |
| violet soft, violet wash | violet deep, `oklch(0.4 0.15 300)` |
| `--rule`, `--fig-rule-strong`, `--paper-under` | `--ink-3` |
| `--paper` | `--ink` |

### 3.5 Values still typed outside the token file

These are real gaps in the prototype. Resolve them as tokens in the foundation step, before any page is built.

| Value | Where | Production token to add |
|---|---|---|
| Text tones for figures and components, `--tx-blue`, `--tx-pink`, `--tx-green`, `--tx-red`, `--tx-amber` | Defined separately, with slightly different values, in `css/views/post.css`, `post-b.css`, `guide.css` and `playbook.css`; `figure-palette.mjs` has a fourth set of deep tones | `--fig-blue-deep`, `--fig-green-deep`, `--fig-red-deep`, `--fig-amber-deep`, `--fig-violet-deep`, with the values in the table above. The visible difference is small; the design owner approves one set on the specimen. |
| Deep violet `oklch(0.45 0.2 300)` | `mcp.css` as `--violet-deep`, and the link colour of `.field-heaven` | `--violet-deep` |
| Stamp text blue `oklch(0.42 0.19 258)` and `oklch(0.45 0.19 258)` | `.stamp`, `.by-kind`, `.lg-stamp`, `.cites-ledger`, `.legacy .chip`, `.paper-format-badge` | one token, `--blue-deep`, at the darker value |
| Skill Heaven peg, three violets: `oklch(0.72 0.16 300)`, `oklch(0.78 0.13 300)`, `var(--violet)` | peg bar and About; the home page's three-names section; About's Skill Heaven room | `--violet-peg` for the peg on ink; `--violet` elsewhere |
| Primary button hover `oklch(0.72 0.2 355)` | `css/base.css` and the guide, Playbook, post and specimen stylesheets | `--pink-lift` |

Breakpoints are not tokens either. The prototype's stylesheets use more than 30 different widths. Production may keep each value the prototype uses, because the layouts were tuned to them. Do not round them to a scale during this campaign.

## 4. Parts

Every part is shown in all its states at `#system`. The class names below are the ones to use in production.

### 4.1 Shared parts

**From `css/base.css`**

| Part | What it is | States | Production counterpart |
|---|---|---|---|
| `.t-display-1/2/3`, `.t-title`, `.t-read`, `.t-lede`, `.t-label`, `.t-note` | The type voices | none | Heading rules in `app/globals.css`; the uppercase Bebas headings and `.signal` labels go |
| `.link` | A pencil line under words | underline at 45% strength; full on hover | Ad hoc link colours and borders |
| `.hold-motion` | The button that holds every looping drawing on a page | `aria-pressed`; the label changes to "Let the drawings move" | new |
| `.go` | A way forward: words, then an arrow that leans 4px in the direction of travel | hover, focus; `.out` leans up and right | `.report-links a`, text links that end in a typed arrow |
| `.btn`, `.btn-primary`, `.btn-ink` | Pill buttons, 48px tall, ink outline, flat paint | hover, active (moves down 1px), focus, disabled at 45% | `.button`, `.button.secondary` |
| `.stamp[data-s]` | A status. It prints the short key alone (`VRF`). The word ("Verified") is its tooltip and its spoken name | `vrf` pink, `act` solid blue, `rev` yellow, `wip` blue wash, `prp` blue outline, `pln` dashed, `dep` grey and struck through | `.chip` and `.research-status`, now one part |
| `.tblock` | Title block: the ruled form that carries metadata beside a heading. One that counts statuses decodes the keys: "VRF: 4 verified" | none | `.signal` labels, the home status rail, `.report-meta` |
| `.slip` | A yellow receipt laid on the sheet | hover lifts 3px | new |
| `.plate` | A painted picture with registration corners | none | `.blog-post-illustration`, card images |
| `.pegs` | The peg mark: slot, pin, slot | none; decorative, always `aria-hidden` | new |
| `.sheet-table` in `.table-scroll` | A ruled table that scrolls inside its own frame | the frame is focusable | `.table-wrap`, `.report-table` |
| `.cmd` | A command with a copy button; wraps on phones | hover, copied | `CopyCommand` |
| `.code-block` | Code with a named bar and a copy button | hover, copied | bare `pre` |
| `.tabs` with `role="tab"` | Labels on a ruled line; the current one is inked in | hover, selected, focus | `.mcp-tab`, `.report-tab-btn`, simulator tabs |
| `.seg` | A segmented control for two or three choices | hover, pressed | `aria-pressed` button groups |
| `.fold` | A question that opens to its answer, on `details` | open, closed | `CraftFaq`, disclosure blocks |
| `.field`, `.input`, `.field-hint`, `.field-error` | Labelled form controls, 48px tall | focus, invalid, disabled | inputs in the labs and the archive |
| `.meter` | How much of something, inked along a ruled track; tones `pink`, `ink` | none | progress and comparison bars |
| `.kv` | Key and value pairs in a ruled list | none | definition blocks |
| `.callout` | A note laid on the sheet; tones `plain`, `blush` | none | `.wip-banner`, decommission notice, asides |
| `.state`, `.skeleton`, `.loading-pegs` | Empty, loading and error states | `data-kind="error"` | partial or missing today |
| `.toast` | One line of feedback that leaves by itself | none | craft toast |

**From `css/chrome.css`**

| Part | What it is | States | Production counterpart |
|---|---|---|---|
| `.pegbar`, `.pegbar-strip`, `.eco-peg` | Sticky header: the three pegs, then the navigation. At 700px and below, and on any touch screen, the peg strip is 2.75rem tall and scrolls away, and the navigation row stays | hover, focus, current site | `.site-header`, which scrolls away |
| `.brand`, `.nav-links`, `.nav-github` | Mark, four items, GitHub | hover underline in blue; `aria-current="page"` in bold with a pink underline | `SiteHeader` |
| `.lt-switch` | "Show the work" | `aria-pressed`, hover | new |
| `.nav-menu` | The menu at 1040px and below, on `details` | open; closes on navigation | `.mobile-nav`, which appears at 700px and does not close itself |
| `.skip` | Skip link | on focus | `.skip-link` |
| `.colophon` | Footer: three groups of links on ink | hover | `SiteFooter` |
| `.live-stage`, `.milim-sprite`, `.milim-live-canvas`, `.milim-poke`, `.milim-hero-bubble`, `.sprite-caption` | The hero Milim's surroundings; selectors are the production ones | live, dormant, hidden, reduced motion | the matching rules in `app/globals.css` |
| `.gaia-web-pet*`, `.milim-fly-clone`, `.fly-layer*` | The companion and the hand-off; selectors are the production ones | docked, dragging, resizing, hidden for the hero, landing | `components/MilimPet/milim-pet.css` |

**From `css/read.css`**, scoped under `.legacy` in the prototype

| Part | What it is | Production counterpart |
|---|---|---|
| `.blog-post-head`, `.report-head` | Heading area: the title first, then the deck; title block at right from 900px | same class names |
| `.read-block`, `.read-tblock` | The title block on a post: date, byline, category, reading time, share | `p.blog-post-meta` and the floating share bar |
| `.report-meta`, `.report-links`, `.chip` | The report's own facts, set as a title block; links; stamps, which print the key alone like every other | same class names |
| `.chip-scope` | A scope that narrows a claim, such as "Arc I", printed beside the key so that the key never says more than the page does | part of the chip's text |
| `.blog-post-illustration`, `.blog-post-rule` | The plate; a one-line note under it | same class names |
| `.report-body`, `.blog-post-body` | The reading column: 42rem of prose; figures, tables and code may use the full column | same class names |
| `.read-rail`, `.read-toc`, `.read-receipts`, `.read-slip`, `.read-tethers` | The margin rail: sections, receipts, and the lines that tie them | new; generalises the guide's contents list |
| `a.cites-ledger` | A link to a ledger entry prints that entry's status key where there is no rail | new |
| `.scroll-cue` | "Scroll sideways", above a table or chart that is wider than its frame | new |
| `.fig-stats`, `.fig-card` | Statistic strips and chart cards | same class names |
| `.video-facade` | A still that becomes a player when pressed | the YouTube `iframe` |
| `.read-signed`, `.sig-card`, `.sig-review` | The signature: who made it and who checked it | new |
| `.read-stack`, `.read-turn` | Newer and older post | the single "Back to Blog" link |

**From `css/sheets.css`**, used by more than one page: `.sheet`, `.sheet-pad`, `.sheet-head`, `.sheet-head-side`, `.anno`, `.post-card`, `.post-plate`, `.line` with `.line-rungs` and `.line-bands` (the seven rungs, on home and MCP), and the emphasis colours `.hot-blue`, `.hot-violet`, `.hot-gold`.

### 4.2 What happens to each production component

The inventory lists 44 component files (`working/inventory-routes.md`, section 1.12). Every one appears once here.

| Treatment | Components |
|---|---|
| **Keep the file unedited; replace only the CSS around it (3)** | `MilimLive`, `HeroMilimBridge`, `MilimPet` |
| **Keep as it is (1)** | `GoogleAnalytics` |
| **Keep the behaviour; migrate colours, labels and typed glyphs (17)** | `ReviewLoopHook`, `TiredBossMeme`, `CopyPrompt`, `CopyPage`, `GuideHeroLadder`, `GuideQuickNav`, `GuideMathFigures`, `StackRow`, `OrchestrationFieldCards`, `OrchestrationMotionHook`, `OrchestrationInteractiveDiagrams`, `PlaybookContinuity`, `PlaybookWalkthrough`, `ReportCharts`, `ContextCompactionBenchClient` (also opens on the web view), `PostShareBar` (also moves into the title block), `CopyCommand` (becomes `.cmd`) |
| **Rebuild the view over the same logic (18)** | `SiteChrome`, `FieldManual`, `RegistryHandoff`, `BlogPostCard`, `BlogArchive`, `ClaimIndexClient`, `LabThumb`, `ContextDietAnalyzer`, `ContextDietEvidence`, `LabLeaderboard`, `CraftCanvas`, `CraftChromeBar`, `OnboardingModal`, `AboutModal`, `ContributorCollection`, `CraftTooltip`, `CraftFaq`, `SupabaseConsole` |
| **Replace with something smaller (4)** | `ClaimIndexFigures` (keep the door-cost figure, drop the stale tally), `InfoTip` and `PrivacyNote` (their text is now on the page), `TrafficCounter` (a real count or none) |
| **Not mounted today; delete with its CSS (1)** | `MilimDragon` |

The labs' logic lives in `lib/context-diet/*` and `lib/craft/*` and its server routes. The prototype carries copies of that logic only because it has no build step for it. Production imports the originals and does not port the copies.

## 5. Page specifications

Each entry gives the order of the page as the prototype has it. "Copy" names the file whose words ship. Counts, dates, statuses and links are always read from data.

These apply to every page and are not repeated: header, footer, companion, `id="main"` on `<main>`, one `h1`, a working skip link, no sideways scroll from 360 to 1600px, no console errors, and the existing page metadata kept unless a change is stated.

### 5.1 Home, `/`

**Purpose.** Show that this lab's claims come with receipts, and lead to the ledger.

**Structure**

1. Hero: `h1` "Evidence beats vibes.", a lede of three claims, each one a link and each tied to the receipt that proves it, two buttons ("Open the ledger" to `/research`, "Read the blog"), Milim, a title block that names the sheet and counts the lab, three receipt slips, three plain facts along the foot.
2. `#blog`: the three newest posts, the first set large.
3. `#ledger`, on the check field: verified entries in full; everything else under "Still on the bench".
4. `#labs`, on blush: two labs with small drawn loops, and the button that holds the drawings still.
5. `#skills`: one ruled row per skill.
6. `#field-manual`, on the method field: the concept map with two switches, and the two manuals.
7. `#system`: the loop in four steps, beside three stacked sheets.
8. `#skill-heaven-hell`, on the Heaven field: the seven-rung line in four bands, then what cannot yet be claimed.
9. `#skill-tree`, on night: the "take root" scene, with a very small Milim sitting at the roots.
10. `#directives`, on pink: Milim's house rules, without numbers.

No label sits above a title on this page. Types, dates and stamps follow the title in ledger rows, lab entries, field manual tickets, the stacked sheets and post cards.

**Copy.** `prototype/views/home.html`; the four field manual captions are in `prototype/js/views/home.js`.

**Data**

| Slot | Source |
|---|---|
| Title block | Sheet: Home. On the ledger: `researchEntries.length`. `VRF`: entries with that status, printed "4 verified". On the blog: `blogPosts.length`. Source: Public |
| Receipts | Three fixed bindings (`RECEIPTS` in `prototype/js/views/home.js`): "measure what they can really do" to the parallel-scouting benchmark; "publish how we measured it" to the compaction benchmark; "pin a receipt to every claim" to the claim index, shown with the HH benchmark's stamp. If a bound entry leaves the ledger, the next unused `VRF` entry takes its place |
| Latest posts | `blogPosts.slice(0, 3)`: `image`, `title`, `description`, `date`, `category`, and the compact byline built from the author record (`compactByline` in `prototype/js/lib.js`) |
| Ledger tally | Count per status in the order `VRF REV ACT WIP PRP PLN DEP`; each row prints the key, then the count and word, as in "VRF: 4 verified"; statuses with none are omitted |
| Verified list | `type`, `title`, `description`, `action`, `href` |
| On the bench | `shortName` or `title`, status stamp, `type` |
| Skills | `displayName`, `status`, `blurb`, `installCmd`, `repoUrl`; the Skill Tree link only when the data gives one; `surface` when present |

**States and interaction.** The switch, the tethers, the field manual, the hero hand-off and the hold button are in section 6. Touching a band on the line enlarges its rungs. Touching a step in the loop lifts its sheet. Both are decoration and carry no information.

**The Skill Tree scene.** Where the browser supports scroll timelines, the picture shows the crown as the scene arrives and has reached the roots by the time it fills the screen, so the small Milim is in view at rest. Without scroll timelines, or under reduced motion, it shows the roots. While the scene is on screen the companion says nothing (section 6.8).

**On short windows.** From 961px wide and up to 880px tall, which is an ordinary laptop's browser window, the hero tightens so that nothing overlaps. The rules are in `prototype/css/sheets.css`.

| Part | Change |
|---|---|
| Title block | Moves up to the top of the hero |
| Receipt slips | Compact: title and stamp on one line, link below, entry type hidden |
| Milim's speech bubble | Stands beside her head instead of above it |

**At phone width.** Below 960px the hero is one column: copy, Milim, the title block, then the slips on one vertical blue line in place of tethers. The menu replaces the navigation at 1040px. Posts stack at 900 and 560px, skills at 620px, and the bands go to two columns at 860px and one at 520px while the seven rungs stay in one row. Below 900px the Skill Tree picture is brought closer, at 150% of the width and aligned right, so the small Milim is larger and clear of the companion.

**Acceptance**

- [ ] The hero and the nine sections after it are present in this order, the nine with these ids: `blog`, `ledger`, `labs`, `skills`, `field-manual`, `system`, `skill-heaven-hell`, `skill-tree`, `directives`.
- [ ] Adding an entry to `researchEntries` changes every count on the page without another edit.
- [ ] Three tethers join the three claims to the three slips at 1440px, and none cross. Each claim's link opens the page that proves it.
- [ ] From 1024 by 700 to 1920 by 950, and down to 1200 by 610, no slip, title block, speech bubble, headline or button covers another.
- [ ] With the switch off, the hero is the same bright sheet without its working layer.
- [ ] At rest in the Skill Tree scene, the small Milim at the roots is visible at 1440 and 390px, and no speech bubble covers the scene.
- [ ] No rung shows a number, nothing is called gated or locked, and the entropy curve is not drawn.
- [ ] The two buttons go to `/research` and `/blog`.
- [ ] The hold button stops every looping drawing on the page, and the choice is remembered (section 6.10).

### 5.2 About, `/about`

**Purpose.** Say what the three names are, how they fit, and which one a visitor wants.

**Structure.** (1) The statement, beside three stacked sheets, one for each name. (2) Four questions, each answered by a name. (3) Three rooms, each on its own field: Skill Tree on night; Research on paper, with the laboratory painting as a square plate; Skill Heaven on violet wash. (4) The loop, drawn and listed. (5) "Which one do you want right now?", a table of six tasks on the check field, with one sentence that decodes the stamps. (6) `#people`: Milim, Nova and the founder. (7) `#changed`: dated entries for people who learned Gaia earlier; the entry for 2026-08-11 holds the three-names poster as a smaller plate. (8) A close on pink.

**Copy.** `prototype/views/about.html`.

**Data.** State stamps come from `statusText`: `ACT` for the Tree and Research, `WIP` for Skill Heaven. The table prints the keys, and the sentence under it ("ACT is active, WIP experimental.") is built from the same words by `stampKey`. People come from `content/authors/nova.json` and `marcus.json`: role, organisation, `identity.public_disclosure`, `links.github`, and the reviewer's responsibilities.

**At phone width.** Columns collapse at 960px. The task table turns into stacked entries at 760px. People go from three columns to two at 960px and one at 620px.

**Acceptance**

- [ ] No state word on the page is typed; all come from `statusText`.
- [ ] The page opens on the stacked sheets, and the poster appears once, in the change log.
- [ ] Nova is labelled an AI research agent beside the name, not only in body text.
- [ ] Milim is labelled the mascot, and Lucy is named once as Skill Heaven's guide, with no Lucy artwork outside the poster.
- [ ] Every row of the task table works at 390px without sideways scroll.

### 5.3 Research ledger, `/research`

**Purpose.** List everything the lab is studying, with its true state.

**Structure.** (1) Heading, with the ledger counted in a title block. (2) Two rows of filters: status and type. (3) A live count, with a "Clear" button once a filter is on. (4) Pinned entries as a yellow note; Nova's carries the avatar, the compact byline and the stamp. (5) One group per status, headed by its stamp and a count in words ("4 verified studies"); verified entries are set larger. (6) "How to read a stamp" on the check field, with the key to the stamps as one sentence built from `statusText`, and links to the claim index, the blog and the house rules.

**Copy.** `prototype/views/research.html` and the empty-state text in `prototype/js/views/research.js`.

**Data.** All fields of `researchEntries`. An entry is pinned when `type` starts with `PINNED · `. Groups run `VRF REV ACT WIP PRP PLN`; a status not in that list is appended, so an entry marked `DEP` is grouped without a code change. The closing sentence uses a fixed list of six keys, so `DEP` must be added there. Two pages without entries of their own, the claim index and the demo, hang under the HH benchmark entry from a small constant (`CHILDREN`). An entry that leads outside `/research` says where it goes.

**At phone width.** At 1000px the stamp moves above its rows. At 860px each filter is one row that scrolls sideways and the tally lies on its side. At 680px entries are one column.

**Acceptance**

- [ ] Each filter chip shows how many entries it would leave, given the other filter.
- [ ] A combination with no result names both filters and offers to keep either.
- [ ] The claim index and the demo are reachable from here.
- [ ] A new `type` or `status` in the data appears in the groups and the filters without a change to the page.
- [ ] Status filters print the word; stamps print the key.

### 5.4 Claim index, `/research/hh-benchmark/claims`

**Purpose.** Let anyone follow a published Arc I number to its record, or to the place where it stops.

**Structure.** (1) Report heading. (2) "Follow any number home" beside the door-cost figure. (3) The check sheet: total and gaps in the heading, three families with counts, a map with one mark per claim, then search and filters. (4) The ledger, sections A to D: claim, tether with its stamp, record. (5) Status vocabulary, evidence classes, and what the index does not settle.

**Copy.** New headings and labels are in `prototype/js/views/hooks/claims.js`. Claims, records and statuses are the cells of `content/reports/hh-benchmark/claim-index.md`, unedited.

**Data.** The prototype parses the rendered tables. Production parses the markdown at build time into rows (`id`, `claim`, `where`, `record`, `status`, `section`) and renders them on the server; only search and filters need the client. The families and counting rule are in section 6.5.

**At phone width.** Below 1000px each row stacks and the tether stands upright between claim and record.

**Acceptance**

- [ ] On the content of 2026-12-25 the page shows 29 claims: 14 traced, 11 gaps, 4 other, in sections of 6, 8, 8 and 7.
- [ ] No count is typed in a component. The chart that says 22 rows is gone.
- [ ] `#claim-a1` and every other row address opens at that row, and clears filters that would hide it.
- [ ] The claims gate and the lexicon gate pass.

### 5.5 Nova's evaluations, `/research/nova-skill-evaluations`

**Purpose.** A growing log of single-skill tests, clearly signed by an AI researcher.

**Structure.** (1) Report heading with a title block: how many evaluations, and the latest date. (2) A masthead on the method field: Nova's avatar, role, AI stamp, disclosure, and the review slip. (3) The bench log, newest first: number, question, scope, any follow-up, date, status. (4) One sheet per evaluation, with its title block and sections in the margin. (5) The signature.

**Copy.** Frame text in `prototype/js/views/hooks/nova.js`. The evaluations are the markdown files under `content/reports/nova-skill-evaluations/`.

**Data.** Number and question come from each report's heading ("001 · ..."). Date, status and scope come from its bold line ("Nova / December 7, 2026 · Experimental · ..."). A report that does not follow the pattern keeps its heading and line as written. In production, parse this at build time.

**Interaction.** Every evaluation has a "Back to the log" link. The section being read is marked in the margin.

**At phone width.** Below 1000px the title block sits under the heading and the section list is hidden. At 720px the masthead is one column.

**Acceptance**

- [ ] A third report in the same format joins the log with no layout change.
- [ ] `#cost-workflow-coverage` still works.
- [ ] Each status word and scope line, for example "Tool behavior, not agent lift", is visible in the log and on the sheet.
- [ ] This page never builds the shared margin rail (section 6.2).

### 5.6 Reports

**Purpose.** Publish a finding, a plan or a method with its evidence.

**Routes.** Plain reports: `ci-churn`, `cost`, `agent-role-intelligence`, `parallel-scouting`, `hh-benchmark`, `hh-benchmark/demo`. The compaction report brings its own tabs.

**Structure.** (1) Heading area. The title comes first at every width, then the deck; whatever else a page adds to its head follows them: the kind of document, the report's own facts as a title block, links. (2) An optional block before the body: charts (`ci-churn`), the example run (`cost`), the video (`hh-benchmark`). (3) The body, with the margin rail. (4) The signature, when the page credits an author. (5) The closing sentence and a "Back" button.

**Compaction report.** It opens on the web view, with the PDF one press away. Below that: four numbers, three tabs, a jump list that rides in the margin from 1120px, then the report.

**Copy.** Report prose is unchanged. Labels typed in capitals are set in sentence case. Line breaks typed by hand into report and article titles are removed from the source, because the new face breaks and balances its own lines.

**Data.** Markdown in `content/reports/**`; headings and facts are in each `page.tsx`.

**Delivery fixes in `prototype/js/views/hooks/reports.js`, to be made in source**

- Dollar prices that were read as mathematics are restored, and HTML comments no longer print.
- A PROPOSED stamp is not painted in the verified colour.
- Wide tables hold their first column and fade at the edge. The "Scroll sideways" line above them is the shared `.scroll-cue`, which posts and the other reading pages use too.
- Figures drawn in text are captioned as figures.
- The external chart in `parallel-scouting` is redrawn for paper and moved beside the table it draws.

**At phone width.** The kind of document, the title block and the links drop under the deck at 900px, the rail disappears at 1120px, tables scroll in their frames, and statistic strips go to two columns at 860px.

**Acceptance**

- [ ] The words, numbers and tables of each report match the current page, checked by comparing extracted text.
- [ ] Every table and diagram can be scrolled by keyboard where it overflows.
- [ ] The compaction report shows readable text first, and its PDF is not requested until someone asks for it. (In the prototype the live component still mounts on the PDF, and the browser cancels that request.) Its view buttons carry `aria-pressed`, and its tabs respond to arrow keys.
- [ ] `parallel-scouting` has a way back to `/research`.

### 5.7 The two field manuals

**Routes.** `/research/orchestration-guide` and `/research/agent-playbook`. Their page styling is in `prototype/css/views/guide.css` and `playbook.css`.

**Purpose.** Teach a method (how many agents a job needs) and offer a memory (rules written once).

**Structure of the guide.** (1) A yellow status strip. (2) Heading beside the five-rung ladder, with jump links. (3) Four laws, set as ruled pages. (4) The architecture simulator. (5) The bar that copies the guide or a prompt for an agent. (6) The specification, with its contents list and, after three of its headings, the interactive diagrams. (7) Foot.

**Structure of the Playbook.** (1) Heading beside the "every fresh session" figure. (2) Contents. (3) Why. (4) Three layers beside the repository map. (5) The path that reads. (6) The path that installs, with consent. (7) Profiles. (8) What it refuses to do. (9) The companion guide and the source.

**Copy.** `content/reports/orchestration-guide/guide.md`, `components/*` and `app/research/agent-playbook/page.tsx`. No words change except capitals to sentence case in five labels (`hooks/guide.js`).

**Interaction.** All existing behaviour stays: scenario tabs, timeline scrubber, gate toggles, step tabs, duration tabs, copy prompts, the preview drawer, the session toggle and the walkthrough. Auto-playing pieces keep their pause buttons.

**At phone width.** The guide's contents become one bar under the header that names the current section and opens a list; the Playbook's become one scrolling strip. The guide's tables turn into one card per row at 720px, with "Show more". The simulator uses its own phone drawing.

**Acceptance**

- [ ] `lib/orchestration-guide.test.ts`, `lib/rehype-guide-figures.test.ts` and `lib/rehype-table-labels.test.ts` pass without being edited.
- [ ] `#memory`, `#skills` and `#profile` on the Playbook, and every heading address on the guide, still work.
- [ ] No label sits above its heading.
- [ ] Neither page sends more JavaScript or server-rendered markup than today (issue #327).

### 5.8 Blog archive, `/blog`

**Purpose.** Find a post among 25 and growing.

**Structure.** (1) Heading that says who writes, with a title block: posts, latest date, categories. (2) Search, sort, layout, category chips. (3) A live count and "Clear filters". (4) Results as a grid or a list; the newest post is set large only when nothing is filtered, newest is first and the layout is grid.

**Copy.** `prototype/views/blog.html` and the empty states in `prototype/js/views/blog.js`.

**Data.** `blogPosts`: `title`, `description`, `category`, `tags`, `date`, `readTime`, `author`, `image`, `href`. Categories and their counts are derived. The byline on a card is the compact form, built from the author record.

**At phone width.** The grid goes to two columns at 1000px and one at 620px. Categories become one row that scrolls sideways at 860px.

**Acceptance**

- [ ] Every post is reachable through its own category.
- [ ] Search, category, sort and layout survive a visit to a post and back, and Back returns to the same scroll position with focus on the card.
- [ ] A card without an image holds its place in both layouts.
- [ ] The first four images load eagerly and the rest lazily.

### 5.9 Blog post

**Purpose.** Read one argument, know who made it, and reach its evidence.

**Structure.** (1) Heading area: title, optional subtitle, deck; title block with date, byline, category, reading time and share buttons. (2) The plate. (3) The body. (4) The margin rail from 1120px. (5) The signature. (6) Newer and older post. (7) The post's own closing link.

**Copy.** The post is unchanged. Frame text is in `prototype/js/views/read.js`.

**Data.** `data/blog.ts` for category, reading time and neighbours; the page for title, deck and date; the author records for the byline and signature.

**Byline rules**

| Credited on the live page | Title block prints |
|---|---|
| Nova | "Written by" Nova, Head Researcher, Gaia Research, with the chip "AI research agent"; "Editorial review" Marcus Tiongson, Founder |
| Nova, then the founder | The same, with the founder in a "With" row |
| The founder, then Nova | "Written by" the founder; "With" Nova and the chip |
| The founder | "Written by" the founder |

The order of names is the live page's, in the title block and in the signature. Wherever Nova is named as an author, the disclosure stands beside the name. Reports follow the same rule: the compaction and parallel-scouting reports print the "AI research agent" chip in their Authors row, and `agent-role-intelligence` already says "AI Head Researcher". The review row, and the review slip in the signature, print only when Nova is the sole or lead author. On today's posts that is 19 of the 20 that credit Nova; the exception is `parallel-cheap-scouting-frontier`, where the founder leads.

**Figures.** 22 posts hold 56 inline drawings. Section 7.4 has the migration rules. `hooks/posts-a.js` and `hooks/posts-b.js` move specific labels that collided; those edits belong in the source SVG. A drawing with a phone version keeps both; one without scrolls inside its frame.

**Break marks.** The slot, pin, slot mark stands for a break in long reading. A break placed directly before a heading is dropped, because the heading draws its own rule.

**At phone width.** One column: title, subtitle, deck, plate, title block, body, so the art is on the first screen. Citations carry an inline status key in place of the rail.

**Acceptance**

- [ ] Every post that credits Nova shows "AI research agent" in the first screen at 1440px, and in the title block at 390px.
- [ ] The words of each post match the current page.
- [ ] No request goes to YouTube before the reader presses play.
- [ ] All `h2` headings have addresses, and the section list matches them.
- [ ] Every figure label is at least 11px as rendered, or the figure scrolls.

### 5.10 Labs index, `/labs`

**Purpose.** Get someone to try a lab, and be clear about what a lab result is worth.

**Structure.** (1) On blush: heading, a button that holds the drawings still, and the two public labs, each with a drawn loop, what you will have after two minutes, and one button. (2) How the labs work, beside "A lab result is not a benchmark". (3) The internal Supabase Hub, set apart in a dashed frame.

**Copy.** `prototype/views/labs.html`.

**Interaction.** The hold button is the same control as the one on the home page, with one remembered choice for both (section 6.10).

**Data.** The labels "Live · Game", "Beta · Tool" and "Dev · Dashboard" and the Lab 001 numbers (49,687 and 29,040 characters, 41.6%) are typed in the prototype. Production reads the numbers from `content/reports/context-diet-lab-001/*.json`.

**Acceptance**

- [ ] The hold button stops both drawings, reports its state and is remembered; it is absent under reduced motion.
- [ ] The page says exactly what each lab sends to the server.
- [ ] The Lab 001 numbers are not typed.

### 5.11 Context Diet, `/labs/context-diet`

**Purpose.** Weigh a context file and see how much could go.

**Structure.** (1) The bench: input at left (tabs "Paste a file" and "Get it from GitHub"), readout at right. (2) After a result: the heaviest sections; always: the skill that does the work, and the leaderboard in a fold. (3) Where 41.6% comes from, on the check field. (4) Two modes side by side, on the method field.

**Copy.** `prototype/views/labs-context-diet.html` and the strings in `prototype/js/views/labs-context-diet.js`, including friendlier versions of six error messages (`GH_SAYS`).

**Data.** `lib/context-diet/{analyze,project,target,cost}.ts`, the three Lab 001 JSON files, `GET /api/context-diet/github`, `GET /api/context-diet/leaderboard`.

**States**

| Part | States |
|---|---|
| Readout | at rest; result; input cut at 200,000 characters |
| GitHub | empty; bad link; looking; file list; fetching; failed; no recognised files |
| Leaderboard | loading; empty; error with a retry; rows |
| Trim control | 0 to 100%, starts at 42%; within the measured 41.6%; at 42%; above it; at 80% or more; clamped |

At 42% the guidance reads as a good place to start, not as a warning: 42 is 41.6 rounded.

**Interaction.** Pressing "Weigh it" moves focus to the result and sends `milim:page-event` with the topic `context-diet:analyzed`. The companion starts docked.

**At phone width.** Input above readout from 980px; evidence and modes stack at 860px; the strategy table becomes stacked entries at 760px.

**Acceptance**

- [ ] Pasted text produces no network request.
- [ ] A leaderboard failure never reads as "no submissions".
- [ ] The first result does not open on a warning.
- [ ] The `lib/context-diet` tests pass unedited.

### 5.12 Infinite Skill Craft, `/labs/infinite-skill-craft`

**Purpose.** Play: fuse two skills and find the real ones.

**Structure.** (1) The table: inventory, the Forge bar, the canvas as a sheet of paper, the canvas controls. (2) Three dialogs: "How to play", credits, builders. None opens by itself: a visitor arrives on the board, and what the live welcome dialog says is behind "How to play". (3) Below the game, open on the page: whether a fusion is a real skill, and five words people mix up.

**Copy.** `prototype/views/labs-infinite-skill-craft.html` and the tooltips and toasts in its script. The attribution to Neal Agarwal and the takedown promise are kept and must stay.

**Data.** `lib/craft/*`, `data/craft/*.json`, `POST .../api/fuse`, `GET .../api/stats`. No registry count is typed.

**Interaction**

| Input | Result |
|---|---|
| Press an inventory piece | Drops it on the canvas |
| Drag one piece onto another | Fuses them |
| Tap a piece (movement of 6px or less) | Opens its details |
| Arrow keys on a piece | Moves it 12px; 36px with Shift |
| Enter or Space | Selects it, two at most |
| I | Opens its details |
| Delete or Backspace | Removes it |
| Escape | Closes details, then the menu, then the expanded inventory |
| Reset | Asks again; the second press must come within 4 seconds |

After each fusion the page sends `isc:fused` with the same payload as today. Dialogs are native `dialog` elements.

**At phone width.** At 820px the inventory becomes a tray above the canvas that can expand, and lab and canvas controls share one menu. The table fills the height below the header. On phones shorter than 660px the lab block gives way, so the two starting pieces have room.

**Acceptance**

- [ ] The game opens on the board, with no dialog in front of it.
- [ ] Progress saved before the redesign survives: the four `gaia.craft.*` keys keep their names (section 6.9).
- [ ] The fusion count shows a server number above zero or no number. The invented 4,200 is gone.
- [ ] A piece's details open from the keyboard.
- [ ] A failed fusion says so, keeps both pieces and can be retried.

### 5.13 Supabase Hub, `/labs/supabase`

**Purpose.** Let maintainers see whether the database answers, what is in it and who may read it.

**Structure.** (1) Name, stamp "Internal dev tool", the health check and its row of readings, the raw JSON. (2) Six schemas in a table; choosing one opens its columns, policies, SQL and a snippet. (3) Two commands.

**Copy.** `prototype/views/labs-supabase.html`; schema facts come unedited from `SupabaseConsole.tsx`.

**Data.** `GET /labs/supabase/api/health`.

**States.** Not checked, checking, online, degraded, offline, and no answer. "No answer" means the route itself failed and says nothing about the database. The prototype rests at "Not checked" until the button is pressed; the live page checks on load. Production follows the prototype, which also saves a Worker request per visit.

**At phone width.** Tables become stacked entries at 760px, long code shows 200px with "Show all lines", and choosing a schema scrolls to its details.

**Acceptance**

- [ ] A failed health route is never reported as an offline database.
- [ ] Each command copies exactly what it shows.
- [ ] The preview menu and all synthetic samples are absent.

### 5.14 MCP, `/mcp`

**Purpose.** Tell users of the old package what replaced it, and let newcomers try summoning.

**Structure.** (1) On the Heaven field: the move, one install command, the migration guide, and a "Change of address" card. (2) What changed, as one table. (3) Install, in three tabs: plugin, launchers, your own client. (4) What a summon does: three stacked layers, three steps, then the seven-rung line. (5) Two exits.

**Copy.** `prototype/views/mcp.html`. Its install facts are the live page's, carried over unchanged. Four of them disagree with the `gaia-skill-heaven` checkout. They are recorded in section 10.2 and deferred, so engineering ships them as they are and does not correct them on its own initiative.

**Data.** None today. Page title and description move from selling the old package to announcing the move.

**Interaction.** Tabs respond to arrows, Home and End. "I don't use Claude Code" opens the launchers tab.

**At phone width.** The comparison table becomes one block per question at 760px, and all three tabs stay in view at 480px.

**Acceptance**

- [ ] Every command on the page matches the live page, unless the founder has scheduled the correction in section 10.2.
- [ ] The page can be a server component except for the tabs and copy buttons.
- [ ] Nothing presents stamp-gated routing as running, and no rung carries a count.

### 5.15 Not found

**Purpose.** Get a lost visitor back to work. Production has no such page.

**Structure.** The peg mark, "No sheet on these pegs.", the address asked for, one sentence, and four links: ledger, blog, labs, home. The design is `prototype/views/unbuilt.html`, with styles under `.nf` in `css/views/system.css`.

**Implementation.** Add `app/not-found.tsx`. The address needs `usePathname`, so only that line is a client component.

**Acceptance**

- [ ] An unknown address returns status 404 with header, footer and these four links.
- [ ] `/blog/skills-api-adoption` shows it until that draft is published or removed.

### 5.16 Error

**Purpose.** Admit that a page broke and offer a way on.

**Structure.** A `.state` panel: "This report didn't load.", one sentence, "Try again", a link to the ledger, and a link home. The design is the last section of `prototype/views/research.html`.

**Implementation.** It replaces `app/research/error.tsx`, which has no header, footer or `id="main"`. "Try again" calls `reset()`. Add `app/error.tsx` with the same panel; its wording must drop "report", and that sentence is not written yet.

**Acceptance**

- [ ] The panel announces itself with `role="alert"` and focus lands on its heading.
- [ ] Header and footer are present.

## 6. Interaction specifications

The prototype prefixes its storage keys and one event with `gaia-proto` or `proto`. Production drops that prefix. Section 6.9 lists the production names.

### 6.1 "Show the work"

| | |
|---|---|
| Control | `button.lt-switch` with `aria-pressed`. Accessible name "Show the work" at every width; below 420px the words are visually hidden and stay in the name. |
| Default | On. |
| State | `data-light="on"` or `"off"` on `<html>`, saved in `localStorage` as `on` or `off`. If storage fails, the choice lasts for the page. |
| Signal | A window event with `detail.on`, so drawn lines can redraw. |
| Speed | `.anno` fades over `--d-2` (280ms). |

**What it hides**

| Page | Off |
|---|---|
| Any | Everything with `.anno`: opacity 0, `visibility: hidden`, no pointer events |
| Home | The title block, the three slips, the tethers, the pencil lines under the three claims and the frame guide. The sheet, Milim and the words stay exactly as they are; the three claims are still links, and their lines return on hover and focus. At 960px and below the hidden parts give up their space. |
| Posts and reports | The receipts block, the tethers, and the inline status key on ledger citations. The section list stays. |
| Claim index | The lines and dots of every tether. Stamps, notes, claims and records stay, set as a plain list. |
| Infinite Skill Craft | The lab title block. |

**Rule.** Nothing needed to read or act may live only in the working layer. Before adding `.anno`, check that every link and fact in it exists elsewhere.

**First paint.** The server always sends `data-light="on"`. A small inline script in `<head>` sets `off` from storage before the body paints, and `<html>` carries `suppressHydrationWarning`.

### 6.2 The margin rail

- Built on posts and plain reports when the page has three or more `h2` headings, or cites at least one ledger entry. Shown from 1120px.
- Never built on the guide, the Playbook, the compaction report, the claim index or Nova's evaluations, which bring their own contents.
- Column 17.5rem, sticky 1rem below the header (`calc(var(--bar-stuck) + 1rem)`), scrolling on its own when taller than the window less 8rem.
- **Sections:** every second-level heading in reading order. Addresses are the heading in lower case, accents and punctuation removed, spaces to hyphens, cut at 80 characters, with `-2` added on a clash.
- **Current section:** the last heading to enter the band between 18% and 30% of the window height carries `aria-current="location"`.
- **Receipts:** every link in the body whose path, without hash or trailing slash, equals the `href` of a ledger entry. One slip per entry, in reading order: stamp, `shortName` or `title`, `action`.

### 6.3 Tethers

Both kinds are one SVG laid over the content with `aria-hidden="true"` and no pointer events. Stroke is `--blue`, 1.5px.

**Home hero.** Claim 1 ties to slip 1, 2 to 2, 3 to 3. The bindings are in section 5.1.

| | |
|---|---|
| Start | 10px right of the end of the claim's line, at 56% of the line's height |
| End | 3px left of the slip, 28px below its top, or half its height if that is less |
| Route | Level from the start to a turning point, then a curve into the slip. The turning point is 230px before the end, but at least 24px after the start. The curve's control points sit half way along the remaining distance. |
| Dots | Radius 3.5px at both ends |
| Drawing | `tether-draw`, 1.1s after 0.25s, once |
| Redraw | When the hero changes size, and after fonts load |
| Hidden | At 960px and below, and when the switch is off |

**In articles.** A tether appears only while its citation is on screen: top more than 96px below the window's top, bottom at least 24px above its foot. If an entry is cited several times, the first visible citation is used.

| | |
|---|---|
| Start | 1px right of and 3px under the end of the link, continuing its underline |
| Route | Level to 10px past the reading column, then a curve to the slip. Control points at half the gap, and at least 18px. |
| End | 3px left of the slip, 22px below its top, or half its height if less; one dot, radius 3px |
| Slip | Gains a 1.5px blue outline while tethered |
| Redraw | On scroll, resize and the switch, at most once per frame |
| Hidden | Below 1120px, and when the switch is off |

### 6.4 Pegs, navigation and filters

**Pegs.** Order: Skill Tree, Research, Skill Heaven. The outer two open in a new tab; Research is a link home with `aria-current="true"`. Their one-line roles ("the record", "the lab", "the runtime") hide at 720px. With a mouse on a window wider than 700px the strip is 30px tall. At 700px and below, and on any touch screen (`pointer: coarse`), it is 2.75rem tall, so each peg is a full-height target, and it scrolls away with the page while the navigation row stays (`top: -2.75rem`).

**Navigation.** The current item is the first path segment. The header is sticky. With a mouse on a wide window it is 92px tall; on touch it is 106px at rest and 62px once the strip has gone. `--bar` and `--bar-stuck` hold those heights (section 3.1): read them for anything that fills the first screen or sticks under the header, and never type a height. Section addresses clear the header with a scroll margin of 6.5rem.

**Filters**

| | Blog archive | Research ledger |
|---|---|---|
| Filters | Search; one category | One status; one type |
| Other controls | Sort by newest or oldest; grid or list | none |
| Matching | Every word typed must start a word in the title, description, category, author name or role, or tags. A match on a tag alone prints "Tagged ...". Matches are marked in yellow. | Exact |
| Speed | 120ms after the last key | At once |
| Counts on chips | Posts matching the search in that category | Entries left if this chip were chosen, given the other filter |
| Empty chips | Dashed outline, still pressable | the same |
| Pressing a pressed chip | Stays pressed | Lets go |
| State kept | `sessionStorage`, for the tab's life | `sessionStorage` |
| Announcement | The count, in a polite live region, only when its text changes: "All 25 posts, newest first", "3 of 25 posts, newest first" | "All 11 studies", "4 of 11 studies" |
| Clearing | Focus goes to the search box | Focus goes to the chip row that changed |

Read stored state in an effect after the page loads. Do not use `useSearchParams` for it: that would make the page wait for the client.

### 6.5 The claim ledger

**Families and statuses.** Each row's status cell is matched from its start, in this order.

| Family | Statuses |
|---|---|
| Traced to a record | `RECORD`, `RUN RECORD`, `cited by path` |
| Declared gap | `‡ UNCOMMITTED`, `NOT COMMITTED`, `NOT PROBED`, `SOFTENED` |
| Another program, or no figure | `OUT OF SCOPE`, `clean`, `unchanged by KC9`, and any status not listed |

Text after the status word becomes a note. A traced row whose note also contains `‡` or "unbacked" is traced in part: it stays in the first family, and its open part gets a dashed line of its own. On 2026-12-25 those rows are A3 and C6.

**Counts.** Every number is counted from the rows at build time: the total, each family, each status and each section. Nothing is typed.

**Filters.** Status chips and section chips can be combined: any of the chosen statuses, and any of the chosen sections, and every word of the search somewhere in the row. A section with no match hides, and its count reads "2 of 8 claims". The announcement waits 180ms while typing. Escape clears the search. Filters are not saved.

**Addresses.** Rows are `#claim-` plus the lower-case id. A bold claim id inside a row or the closing section links to that row. Arriving at a row marks it for 1.8 seconds, or 2.4 under reduced motion.

### 6.6 Video, commands and recordings

**YouTube.** Nine posts carry a player. The frame's address is held back, so nothing is requested from the host before a press. Until then the page shows a button with the video's title and the line "Plays from YouTube. Nothing loads from there until you press play." Pressing it inserts the original `iframe` with `autoplay=1` and moves focus to it. The benchmark's own video keeps `preload="none"` and its poster.

**Copy.** The label changes to "Copied" on pink for 1.8 seconds, then returns. If the clipboard refuses, it reads "Select and copy". Success and failure are both announced to a screen reader, through one polite status region in the prototype's shell. Production may use that, or keep the `role="status"` line its own copy components have, but every copy button must announce. A button always copies exactly the text beside it, without the `$` prompt.

**Recordings.** Every looping GIF has a Pause button, and starts paused under reduced motion.

### 6.7 The field manual

Two switches, both on at rest, place a marker in one of four quadrants and change the caption, which is a polite live region. When 55% of the map scrolls into view it rewinds and plays once: method at 0.9s, memory at 2.1s, "Replay" at 2.7s. It does not play if the reader has touched a switch or prefers reduced motion.

### 6.8 Milim

**Hero.** `MilimLive` with its live props: tooltips on, caption "Milim · Chief Capability Scout". `HeroMilimBridge` mounts after `.live-stage` exists. The orbit rings, sparks and reflection are hidden.

**Companion.** The behaviour below is the shell's. Her component is not edited, apart from the one repair to `lib/pet-sprite.js` in section 10.1.

| Rule | Detail |
|---|---|
| Docked at start, tools and game | `/labs/context-diet`, `/labs/infinite-skill-craft`, `/labs/supabase`, at every width |
| Docked at start, full-width reading | `/research/hh-benchmark/claims`, `/research/orchestration-guide`, `/research/agent-playbook`, `/research/context-compaction-phase-2`, at every width |
| Docked at start, phones | At 700px and below, on every page except home |
| Out at start | Everywhere else. She overlaps the right edge of wide pages, and the founder has accepted that. |
| How | The shell presses her own minimise button once she exists, and records that it did |
| Coming back | On a page where she should be out, she is restored only if the shell docked her, including after a reload |
| Reader's choice | A real press on her own controls, by mouse, finger or keyboard, ends the shell's management, and the choice lasts across pages and reloads |
| Called out where she would be docked | She stays out on every later page until the reader tucks her away |
| Tucked away by hand | She stays tucked away on every page until the reader calls her out |
| Called out where she would be out anyway | The next docked page still docks her, and leaving it brings her back |
| Mouse on the docked portrait | A press that moves 6px or less brings her out; a longer one drags her. In the prototype the shell does this. In production it belongs in her own code (section 10.1). |
| First bubble | Hidden at every screen size until the page has scrolled 160px |
| Skill Tree scene | No bubble while the scene on the home page is on screen (`html[data-quiet="true"]`) |
| Docked portrait | 4rem round. On phones 3.25rem, pinned to the bottom right corner. |

What never changes: her artwork, animations and lines; dragging; arrow keys (8px, 24px with Shift); resizing from 0.35 to 1.15; her accessible name; her saved position; her reactions to `isc:fused` and `milim:page-event`; and that only one Milim is active at a time on home.

In production, write the shell as a small client component beside `MilimPet` in the root layout, driven by `usePathname`.

### 6.9 Storage keys and events

| Production name | Prototype name | Holds |
|---|---|---|
| `gaia:light` (local) | `gaia-proto:light` | `on` or `off` |
| `gaia:still` (local) | `gaia-proto:still` | `1` while the looping drawings are held |
| `gaia:pet-auto-docked` (local) | `gaia-proto:pet-auto-docked` | `1` while the shell has docked her |
| `gaia:pet-called-out` (local) | `gaia-proto:pet-called-out` | `1` while the reader has called her out where she would be docked |
| `gaia:blog` (session) | `gaia-proto:blog` | search, category, sort, layout |
| `gaia:research` (session) | `gaia-proto:research` | status, type |
| `milim-pet:v1` (local) | the same | position, minimised, scale. Existing key; do not rename. |
| `gaia.craft.cards.v1`, `gaia.craft.curses.v1`, `gaia.craft.canvas.v1`, `gaia.craft.builders.v1` (local) | `gaia-proto:isc:*` | The game. **Existing keys: do not rename, or players lose their progress.** |
| `isc-onboarded` (local) | none | The live game's mark that the welcome dialog was seen. Nothing needs it once that dialog stops opening by itself. |
| `gaia:light-change` (window event) | `proto:light` | `detail.on` |
| `isc:fused`, `milim:page-event`, `milim:*` (window events) | the same | Unchanged |

### 6.10 Motion

One easing, `cubic-bezier(0.16, 1, 0.3, 1)`, and four lengths: 160ms for colour and press, 280ms for small moves, 560ms for large fills, and 220ms for a stamp.

| Authored move | Where | Length |
|---|---|---|
| A sheet settles: up 10px, from 40% opacity | Heading of a post or report; its plate 60ms later | 500ms; 600ms |
| A stamp presses: scale down onto the page | `/mcp` "Moved"; Supabase status; a landed fusion; the review-loop simulator | `--d-stamp`, 220ms, in every place. The "New" label on a landed fusion presses at the same speed, holds, and is gone after 1.7s. |
| A tether draws | Home hero | 1.1s |

Also: the Skill Tree picture pans from crown to roots with the scroll where the browser supports `animation-timeline: view()`, over the range `entry 5%` to `cover 46%`. Elsewhere it rests on the roots.

**Holding the drawings still.** The small looping drawings (two labs and two on the Heaven line at home, two on `/labs`) run until someone presses "Hold the drawings still". The button reports its state, its label changes to "Let the drawings move", and the choice is remembered in `gaia:still`. One choice governs both pages, and the button is absent under reduced motion.

**Reduced motion.** All animations and transitions drop to 1ms and one iteration; smooth scrolling is off; the live character and the flying clone are not shown; the poster stands in; the field manual and simulators rest in their resolved state. Content never waits for motion to appear.

## 7. Implementing it in the production app

### 7.1 Which files change

| Production file | Change |
|---|---|
| `app/globals.css` (2,001 lines) | Replaced by the token, base, chrome, sheet and reading stylesheets. Carry nothing over by default. About 1,100 lines are unused "paper mode", and other blocks are dead (`working/inventory-routes.md`, section 1.2). `prototype/.build/legacy.css` shows which old rules still hold a component together. |
| `app/research/orchestration-guide/guide.css` (756), `app/research/agent-playbook/playbook.css` (1,487) | Replaced by `css/views/guide.css` and `playbook.css`, merged with the layout rules those pages still take from the old files. |
| `app/labs/infinite-skill-craft/craft.css` (1,150), `craft-chrome.css` (1,449) | Replaced by `css/views/labs-infinite-skill-craft.css`. |
| `components/field-manual.css` (660) | Replaced by section 3 of `css/sheets.css`. |
| `components/MilimPet/milim-pet.css` (331) | Replaced by the companion rules in `css/chrome.css`. |
| Inline `<style>` blocks in `app/page.tsx`, `app/about/page.tsx`, `app/mcp/page.tsx`, `ReviewLoopHook`, `OrchestrationFieldCards`, `OrchestrationInteractiveDiagrams`, `OrchestrationMotionHook` | Removed; their replacements are in the view stylesheets. |
| `app/layout.tsx` | Gains the header, footer, companion shell and first-paint script. Every page stops importing `SiteHeader` and `SiteFooter`. Keep `GoogleAnalytics` and all metadata. |
| `components/SiteChrome.tsx` | Rebuilt from `prototype/index.html`. Only the current-item mark, the switch and the phone menu need the client. |
| `app/page.tsx`, `app/about/page.tsx`, `app/blog/page.tsx`, `app/research/page.tsx`, `app/labs/**/page.tsx`, `app/mcp/**` | Rebuilt from the matching view. |
| 25 post pages and 10 report pages | Rebuilt on two templates (7.2). |
| `app/not-found.tsx`, `app/error.tsx` | New. |
| `next.config.mjs` | Unchanged. Keep the five redirects. |

**Keep the class names** `.report-page`, `.report-head`, `.report-sub`, `.report-meta`, `.report-links`, `.report-body`, `.report-foot`, `.blog-post-*`, `.chip` and `.sr-only`. `read.css` styles them, and pull requests #342 and #357 are written against them. Drop the `.legacy` prefix, which exists only to contain the prototype. Without it several rules lose one class of weight, so compare each page after removing it.

### 7.2 Two templates in place of 35 copied pages

Each of the 25 posts and 10 of the 11 reports hand-copies the same shell. The Playbook has its own. Extract:

- **`ArticleFrame`**: metadata helper, structured data, heading area, title block, plate, body slot, rail, signature, newer and older post, closing link.
- **`ReportFrame`**: heading area, facts, links, optional lead block, body slot, rail or own contents, signature, closing line.

`prototype/js/views/read.js` is the specification for both. It works by editing the finished page in the browser. Production does the same work on the server, so nothing shifts after load:

| What `read.js` does in the browser | How production does it |
|---|---|
| Section list and heading addresses | A build-time heading pass over the markdown |
| Finds citations of ledger entries | The markdown `a` renderer, compared with `researchEntries` |
| Frames code with a bar and a copy button | The `pre` renderer; the button is a client component |
| Frames tables for scrolling | The `table` renderer |
| Replaces YouTube frames | A `VideoFacade` client component |
| Draws icons for typed arrows | The arrow is removed from the source and an icon is used |
| Reads who is credited from the byline text | An explicit list of authors, in order, passed by the page |
| Moves the share buttons | `PostShareBar` rendered inside the title block |
| Tethers and the current section | Client code, about the size of the prototype's |

**One trap.** `lib/blog/currency-safe-remark-plugins.test.ts` imports three pages and walks their element tree to find `<Markdown>`. Pass `<Markdown>` to the template as `children`. If the template creates it internally, that test fails.

### 7.3 Static pages stay static

All 36 posts and research pages export `dynamic = "force-static"`. The other nine pages (home, About, both indexes, the four labs pages and `/mcp`) do not, and no request-time API was found in them, so Next should prerender them too. No build was run for this document: record the build's route table before the first change and compare it after every step.

- Issue #327 reports Workers exceeding resource limits when page and prefetch requests arrive together. Do not add request-time rendering, and do not add server-rendered weight to the guide.
- The new frame adds internal links to every page (rail, neighbours, footer). Measure prefetch traffic, and set `prefetch={false}` on those links unless the measurement shows it is harmless.
- Nothing under `app/`, `components/` or `lib/` may read the filesystem at request time. Markdown stays imported as text.

### 7.4 Moving the figures

There are 56 inline drawings in 22 posts and two on `agent-role-intelligence`. Seven more files carry coloured drawings or panels: `OrchestrationMotionHook`, `ContextCompactionBenchClient`, `ReviewLoopHook`, `OrchestrationInteractiveDiagrams`, `OrchestrationFieldCards`, `PlaybookWalkthrough` and `TiredBossMeme`. One external file, `public/assets/orchestrator-reading-cost-tradeoff.svg`, is used on a post and a report and must be redrawn once for both. `prototype/tools/legacy.mjs` lists the transforms in order. In source, they become these steps for each file:

1. Replace every typed colour with a property, following section 3.4. SVG attributes accept `var()` only through `style` or CSS, so move `fill` and `stroke` there.
2. Apply the text tones to every `<text>`, `<tspan>` and `color`.
3. Delete `text-transform: uppercase`, positive `letter-spacing`, `text-shadow`, `box-shadow`, `backdrop-filter`, and `filter` values that blur or drop a shadow. Labels written in capitals as text stay as their authors wrote them.
4. Give arrowhead markers and gradients ids that do not contain a colour, and make every id unique on its page.
5. Port the label moves from `hooks/posts-a.js`, `hooks/posts-b.js` and `hooks/reports.js` into the drawing itself.
6. Remove a drawing's own background panel. The figure frame provides it.
7. Compare with the prototype at 1440 and 390px. No number, axis, mark or word may change.

Text drawn with box characters needs a system monospace face, because M PLUS 1 Code lacks them (`pre.is-diagram`).

### 7.5 Fonts

Eighteen files in `prototype/fonts/`, 297 KB in all, each family in a `latin` and a `latin-ext` subset. All use `font-display: swap`.

| Family | Files | Weights declared |
|---|---|---|
| Dela Gothic One | `dela-gothic-one-400-*` | 400 |
| Zen Kaku Gothic New | `zen-kaku-gothic-new-{400,500,700,900}-*` | 400, 500, 700, 900 |
| Literata | `literata-*`, `literata-italic-*`, variable | 400 and 600, upright and italic |
| Klee One | `klee-one-600-*` | 600 |
| M PLUS 1 Code | `m-plus-1-code-*`, variable | 400, 500 |

- They must be self-hosted. Remove the Google Fonts `@import` from `app/globals.css`. Use `next/font/local`, or copy the files to `public/fonts/` with the declarations.
- Bold code does not exist: `font-synthesis` is off and the heaviest declared weight is 500. The `/mcp`, Playbook, guide and labs stylesheets ask for 700 on code in places. Either add 700 or do not ask for it.
- The families are under the SIL Open Font License. Its text must travel with the files: copy the five licence files in `prototype/fonts/licenses/`.

**Mathematics.** `app/layout.tsx` loads the KaTeX 0.18.4 stylesheet, while `rehype-katex` renders with its own copy, 0.16.47, whose class names differ. The prototype loads both. Production should resolve to one version. `components/GuideMathFigures.tsx` also imports `katex` directly, so check the guide's equations after the change.

### 7.6 Icons

Sixteen symbols in `prototype/index.html`: `arrow`, `out`, `down`, `back`, `copy`, `check`, `search`, `grid`, `list`, `close`, `plus`, `layers`, `link`, `play`, `clock`, `share`. They are 24 by 24, stroke 1.9, round caps and joins, coloured by `currentColor`. Make one `Icon` component. The game adds seven of its own (`isc-star`, `flask`, `spark`, `hex`, `lock`, `broom`, `help`). No typed arrow, tick or triangle remains in a component. Emoji stay only where they are game content or part of a publication.

### 7.7 Gates

| Gate | Will the redesign trip it? |
|---|---|
| `scripts/lexicon/check-lexicon.ts` | It scans `app/page.tsx`, `app/about/**`, `app/research/hh-benchmark/**` and `content/reports/hh-benchmark/**`. The prototype's home and About copy was run through it: one finding, the section id `skill-heaven-hell`. Keep the `lexicon-allow` comment on the line before it, as today. **Keep home copy in `app/page.tsx`.** Moved into `components/`, it would leave the gate's reach. |
| `scripts/hell-heaven-bench/check-claims.ts` | No, if the benchmark markdown is untouched. It cannot see numbers in JSX, so no benchmark figure may be typed there. |
| `lib/blog/currency-safe-remark-plugins.test.ts` | Yes, if a template hides `<Markdown>` (7.2), or imports something the test does not stub. |
| `lib/mcp/tooltips-coverage.test.ts` | No route moves, so no. It asserts two addresses that do not exist, `/reports/ci-churn` and `/research/skill-evals`; removing those maps needs a deliberate edit to the test. |
| `lib/orchestration-guide.test.ts` | Only if `guide.md`, `GuideQuickNav` or the two prompts in `CopyPage` change. Do not move those files. |
| `lib/rehype-guide-figures.test.ts`, `lib/rehype-table-labels.test.ts` | No, if both plugins stay in the pipeline. |
| `lib/milim-rive/asset.test.ts` | Only when the character is exported again to remove the dark fringe. Update through `scripts/milim/sync-rive.mjs`. |
| `lib/mcp/acceptance.test.ts` | No. It tests the published package over the network. |
| `lib/arbor-evidence-loop.test.ts`, `lib/craft/*`, `lib/context-diet/*`, route tests | No. They test logic. |
| `npm run lint` | Type check, and no filesystem use. |
| `scripts/visual-audit.mjs` | In CI it covers `/blog`, one post, and posts that changed, at 390 and 1280px. The campaign must run it on all 45 routes at 360, 390, 768, 1024, 1280, 1440 and 1600px. |

No existing test pins the new wording, so a green suite does not prove a page is right. The acceptance lists in section 5 do that.

### 7.8 What must not ship

| Prototype-only | Where |
|---|---|
| Footer line "Design prototype for founder review ..." | `index.html`. The production line is not written yet (section 12). |
| Page title, description and `claude:search` tag of the prototype | `index.html` |
| `#system` specimen | Not a public page |
| "Prototype" note, the button that deals basic skills, the simulated discovery ledger, and the "needs the live forge" notice | Infinite Skill Craft |
| "No live count here" | Infinite Skill Craft. Show the real count, or omit the row. |
| "Preview a state" menus, sample rows and synthetic readings | Context Diet, Supabase Hub |
| `gaia-proto:research-error` | `/research` |
| Hash routing, `prototype/tools/shims/` and `data-path` on links | The whole prototype |
| The exported copy and the tool that writes it | `prototype/.export/`, `prototype/tools/export.mjs` |

## 8. Assets

### 8.1 Used as they are

The live character file, its poster and runtime; the companion's sprite sheet; `three-names.png`; `north-star-live-lab-plate-v01.webp`, now a plate in About's Research room; `milim-take-root-final.webp`; `context-diet-hero.webp`; `context-diet-token-compression-motif.webp`; the 25 editorial thumbnails; the six rank medallions; and the Nova avatar exports. `assets/brand/exports/nova-avatar/` is not under `public/`, so the 256 and 512px WebP files must be imported or copied. `three-names.webp` (336 KB) should be served in place of the PNG (2.3 MB), as the live page already does.

### 8.2 Asset tasks

| Task | Why | What the prototype does meanwhile |
|---|---|---|
| Recut the slime logo | `gaia-slime-logo-transparent.png` is not a cutout: 73.7% of its pixels are semi-transparent near-black, and it shows as a grey square on paper. There is no vector version. | Uses the opaque `gaia-slime-logo.png` as a black tile with rounded corners |
| Remove the dark fringe from the hero Milim | The rig's source layers carry black residue around the hair. Dark pages hid it. The fix belongs in the private `milim` repository; then run `sync-rive.mjs`. | Shows it |
| Correct the hoodie print | It should read "DRAGONOID No. 1" | Shows it |
| Redraw the three-names poster | "CAPABILITY LAYEM", two corrupted letters, "capabilities who ground ai skills", and Milim with magenta eyes | Shows it once, as a smaller plate in About's change log |
| Approve the Nova avatar | The asset ledger says `candidate`, and no written visual specification exists. | Uses it on About, `/research`, Nova's page and every Nova signature |
| Default social image | Home, `/research`, `/labs`, two labs, `/mcp` and most reports have none. The existing `research-og` art shows an off-model Milim. | None |
| About's social image | It is the three-names poster | None |
| Baker Milim thumbnail | Issue #302: off the scale rule | Shows it |
| Record new files in the asset ledger | The character file, sprite sheet and transparent logo are not in it | None |

### 8.3 Policy for any new art

From `CLAUDE.md`: prefer `image-gen-2.6` (`gpt-image-2.6`); fall back to `nano-banana-2` or `gemini-3-pro-image` when it is unavailable; never use `nano-banana` v1. Confirm the active model before generating, and ask if it cannot be confirmed. Record the model in the ledger's `credit` field. Experiments go to `assets/workbench/` first; reviewed files move to `assets/generated/` or `assets/brand/`, then the ledger sync and check scripts run. Pull request #363 would narrow the list of models. It is a draft and is not in force.

## 9. Pending work that this design must accommodate

State on 2026-12-25, from `working/inventory-prs.md`. **None of this is shipped.** Any of it may merge during the campaign, so check again before each merge.

| Item | What it changes | How the design absorbs it |
|---|---|---|
| #374, ready, awaiting the founder | Adds the status `DEP` "DEPRECATED" and gives it to Gaia MCP | `.stamp[data-s="dep"]` exists. `/research` appends unknown statuses. The home tally already ends with `DEP`. The key sentence at the foot of `/research` needs `DEP` added (5.3). Until this merges, the entry prints `ACT`, as the data has it. |
| #383, ready, awaiting the founder | Skill Tree links appear only when a skill has a `treeId`; new link formats; some builders lose their link | Skill rows take one, two or three links. Builder cards must hold without one. Read `treeUrl()`; never build an address from a slug. |
| #342, draft, "Do not merge yet" | Gaia Reach: a `PAPER` type, the first `REV` entry, a paged paper reader, a 35-row claim ledger with four statuses of its own, and a post with no image | Stamps, types and image-less cards are ready. The claim ledger part fits, but its families need a second map. The reader needs `ReportFrame` at full width, without the rail. The pink `VRF` stamp must not mark "31 of 35 claims verified" while the entry is in review. |
| #357, draft | A third evaluation on Nova's page | The bench log takes any number of dated reports (5.5) |
| #349, draft, release hold | Arbor I campaign report, no route | Nothing. Do not build a page, a ledger row or a figure from it. |
| #364, #365, #366, #373 | Nova's benchmark receipts, under review | Nothing. Do not show them as results. |
| #355, automated | Registry data for the game, updated daily | Counts come from data |
| #384 | The pull request that carries this prototype | None |
| #381, #379, #363 and lab documents (#375, #377, #382) | Documents only | None. #381 records that any merge to `main` deploys at once and does not wait for `website-ci`. |
| #209 | An animation of Lucy in place of the home Skill Heaven section | The section is self-contained on its own field. The line and its bands are the still state; an animation could take the place of the two small drift drawings. No Lucy art is used now. |
| #244 | What replaces the Gaia MCP entry | Open. The entry stays in the data. |
| #319 | Two distinct actions for the Playbook on the home page | The home page now has one Playbook button and GitHub. The two paths are on the Playbook page. Confirm that this satisfies the issue. |
| #50 | A manifesto and an email subscription on About | Not designed |
| #337, #275, #220 and other content ideas | More posts and entries | Lists grow without layout change |

## 10. Defects, and who may touch them

Built from `working/FINDINGS.md`. They fall into two groups with different rules.

- **Section 10.1: behaviour, markup and styling.** Either the redesign already fixes them or the campaign does.
- **Section 10.2: contradictions and drift in data and published content.** The founder's instruction of 2026-12-26 is not to fix old data first. These are recorded for later. They are not part of the first engineering campaign, and engineering does not correct them on its own initiative. The new pages show each of them as the data has it.

### 10.1 Behaviour, markup and styling

**Redesign**: gone once the design is implemented as specified. **Campaign**: engineering must fix it.

| | Defect | Who |
|---|---|---|
| [ ] | Archive filters miss most posts, and search matches almost anything | Redesign |
| [ ] | Context Diet opens on a warning; a failed leaderboard reads as empty | Redesign |
| [ ] | The game invents a fusion count of about 4,200 | Redesign |
| [ ] | Labs copy says nothing leaves your machine; the game sends skill names, and the GitHub scan sends the address | Redesign |
| [ ] | Supabase Hub copies a longer command than it shows, and misreports its own failure | Redesign |
| [ ] | The home page prints "HELL · GATED", against RATIFICATION N13(5) | Redesign, once the founder confirms (section 12) |
| [ ] | Claim index: the typed chart and tallies around the tables disagree with them | Redesign: the page counts its tables, and the tables are untouched |
| [ ] | `agent-role-intelligence`: a PROPOSED status in the verified colour | Redesign |
| [ ] | The compaction report opens on a PDF | Redesign |
| [ ] | `/labs` and the benchmark demo have no links to them; there is no not-found page | Redesign |
| [ ] | The compaction report's view buttons have no `aria-pressed` | Campaign; the prototype did not change this |
| [ ] | Compaction report: "Abstract" and all eight receipts links lead nowhere; seven headings share the id `sec-results` | Campaign |
| [ ] | Orchestration Guide: the id `copy-harness-prompts` appears twice; the four pre-flight chips are toggles without `aria-pressed`; the contents bar on tablets may never stick (not verified) | Campaign |
| [ ] | Tabs without arrow keys: the review simulator, the compaction report and the guide's three diagrams | Campaign |
| [ ] | `hh-benchmark`: three relative links lead nowhere; an HTML comment prints as text | Campaign |
| [ ] | Markup that prints as typed: `$K$` on `parallel-scouting`, backticks on `cost`, `\$` in the code block of `orchestrator-tax-cold-cache`, `**` in a figure of `context-compaction-curve` | Campaign |
| [ ] | Drawing faults: an undefined arrow marker on `parallel-scouting`; a missing arrowhead and a label cut short on `daily-agent-radar-2026-07-24`; a badge over the "Zone 2" label on `dont-make-the-model-think-harder` | Campaign; no number, mark or word changes |
| [ ] | Some figure labels render at 8 to 11px on a phone | Campaign, following 5.9 |
| [ ] | Two KaTeX versions | Campaign |
| [ ] | The benchmark's video has no caption track, and the compaction report's figures have no accessible names | Campaign |
| [ ] | On the live site, clicking the docked companion with a mouse does not bring her out. Her drag handler captures the pointer, so the click never reaches the button. A tap and the keyboard both work. Found in Chromium; other browsers not tested | Campaign: in `lib/pet-sprite.js`, treat a press of 6px or less on the docked portrait as a restore, and keep dragging for a longer one. The prototype's shell already applies this rule from outside. It is the one change to her code that this design needs, because she now starts docked on seven pages |
| [ ] | Two companion route maps point at pages that do not exist | Campaign, with a test edit |
| [ ] | The sitemap lists 21 of 45 pages | Campaign |
| [ ] | Typed glyphs stand in for icons inside live components, including "Copied ✓" | Campaign, following 7.6 |
| [ ] | Page titles repeat "Gaia Research" on three pages | Campaign |

### 10.2 Data and published content: recorded, deferred

No one is assigned and nothing is scheduled. When the founder takes one up, it goes to the author of the page or the owner of the data.

**The one to read first.** Figure 2 of `/blog/daily-agent-radar-2026-07-24` draws a larger gain than it prints. Against the chart's own gridlines, ALFWorld goes from about 58% to 97%, while the printed figures are 83.6% and 95.5%. All six tasks are affected (`working/FINDINGS.md` has the measurements). The prototype shows the chart as published, in new colours.

| Where | What is recorded |
|---|---|
| `/mcp` | The step that adds the marketplace is missing (`/plugin marketplace add gaia-research/gaia-skill-heaven`) |
| `/mcp` | It prints `/summon`; in Claude Code it is typed `/skill-heaven:summon` |
| `/mcp` | It says five launchers and lists five; there are six, with `agy-zero` |
| `/mcp` | It prints a server path that no longer exists; the file is now `plugins/skill-heaven/mcp/skill-summon.mjs` |
| `data/mcp.ts` and the ledger | Gaia MCP is marked active, and `/mcp` says the package is decommissioned. Pull request #374 would change the ledger entry. Until it merges, every page shows `ACT` |
| About and `/mcp` | One calls Skill Heaven a prototype, the other says the plugin is released. The stamp the new About prints is question 2 in section 12 |
| HH benchmark | Labelled verified while its text says "Not yet executed" in places |
| Ledger | The six status words have no published definitions |
| Claim index | "NOT COMMITTED", "clean", "cited by path" and "unchanged by KC9" are never defined |
| `cost`, `ci-churn` | They say "Install it with the Gaia CLI" above an `npx` command, and `cost` links to the Skill Tree for a skill marked as not in it |
| About | Its revision date, 2026-07-29, is older than its newest dated entry |
| Compaction report | Figure 1's caption disagrees with its data; Figure 2's label disagrees with its caption |
| `ci-churn` | Charted costs sum to $5.50 against a stated $3.60 to 4.00; Figure 5 disagrees with the chart |
| `parallel-scouting` | An axis tick is off scale, and costs are a tenth of the table's |
| `agent-role-intelligence` | The figure's formula omits "integration" |
| Orchestration Guide | The simulator shows two costs at once, $1.75 and about $2.40; a band labelled as over 60 minutes is drawn from 60 minutes of data |
| `context-compaction-phase-2` | The post's title says 37 sessions; `data/blog.ts` and the related-post card say 48 |
| `context-compaction-curve` | Three labelled values sit away from where the chart draws them |
| `economics-of-agentic-work` | The 4x and 5x bars are about three times too long beside the 100x bar |
| `context-ablation`, `rumination-index` | A figure label ends mid-phrase; a labelled peak sits above its curve |
| Nova's evaluation 001 | It says the original result "remains below in the ledger", but that ledger is a linked folder on GitHub |
| Archive and posts | Four posts and the index disagree about the author, and three about the title |
| Categories | "Architecture" and "Agent Architecture" look like one category |
| `skills-api-adoption` | A finished post with no page |
| Companion's lines | They describe the retired server on `/mcp`, and cite figures no page supports |

## 11. Order of work and definition of done

### 11.1 Order

The campaign lands on one integration branch and reaches `main` in one reviewed merge, because a half-changed site would mix two designs. Merging deploys at once, so note the live Worker version first.

1. **Baseline.** Record the build's route table, the size of each page's script, and screenshots of all 45 routes. Extract the text of every post and report for later comparison. Settle the founder's answers that block copy (section 12).
2. **Foundation.** Fonts, tokens with the additions in 3.5, base, icons, header, footer, the switch, the companion shell. Move the chrome into the root layout.
3. **Templates.** `ArticleFrame` and `ReportFrame`, proven on one post by Nova, one by the founder, one co-written, and one plain report. The currency test passes here.
4. **Pages.** The remaining posts and reports on the templates. Then home, About, both indexes, `/labs`, `/mcp`, not found and error. Then the three labs. Then the claim index, Nova's log, the compaction report and the two manuals.
5. **Figures.** Post by post, then the components. Each compared by eye with the prototype.
6. **Clean up.** Delete the old stylesheets, the unused component and the dead CSS. Complete the sitemap. Fix every item marked "Campaign" in section 10.1. Leave section 10.2 alone.
7. **Verification.** Everything below, on the integration branch, before the founder's review.

### 11.2 Definition of done

**Fidelity**

- [ ] Every route matches the prototype at 1440 and 390px, with the switch on and off. Any difference is listed and approved.
- [ ] Every checklist in section 5 passes.
- [ ] The words, numbers, tables and links of all 25 posts and 11 research pages match the baseline. The only differences are the delivery fixes named in section 5 and the markup repairs in section 10.1.
- [ ] No item in section 10.2 has been changed, unless the founder has scheduled it. The ledger, the archive and `/mcp` print what the data and the live pages say, including `ACT` for Gaia MCP.
- [ ] No colour, font or easing is typed outside the token file, apart from game and publication content.

**Accessibility**

- [ ] Text contrast is at least 4.5:1, and 3:1 for large text and control outlines. Measure links on `--paper-under` and on the washes in particular.
- [ ] Focus is visible everywhere: 3px, in blue on light fields, ink on yellow and pink, gold on night and ink.
- [ ] Touch targets are at least 44 by 44px.
- [ ] No page scrolls sideways at any width from 360 to 1600px.
- [ ] Every page works by keyboard alone, and under reduced motion.
- [ ] Anything that moves for more than five seconds can be stopped, and the choice to hold the drawings is remembered.

**Engineering**

- [ ] `npm run lint`, `npm run test`, `npm run build:next` and `npm run build` pass, as do the lexicon and claims gates.
- [ ] `scripts/visual-audit.mjs` passes on all 45 routes at the seven widths in 7.7.
- [ ] No page moved from static to dynamic. The guide sends no more server-rendered weight than before.
- [ ] The five redirects, all listed section addresses, page metadata, structured data and analytics still work. The addresses are listed in `working/inventory-routes.md`, sections 1.9 and 3.5.
- [ ] No request leaves for Google Fonts, and none for YouTube before a press.
- [ ] Nothing in 7.8 is present.

**Characters**

- [ ] Milim: live character, poke, lines and hand-off work; reduced motion shows the poster.
- [ ] The companion: every row in 6.8 holds, including after a reload, and after a reader docks her or calls her out by hand with a mouse, a finger or the keyboard.
- [ ] Nova: disclosed as an AI research agent in the title block of every post that credits Nova, on About, and on the evaluations page. The review line follows the rules in 5.9.

## 12. Decisions that are the founder's

Most consequential first. Where the prototype already shows an answer, that answer stands if the founder agrees; rows 11, 13 and 16 have none to show. Three matters are settled and no longer asked: stamps print the short key alone, the companion may overlap wide pages, and old data is not corrected first.

| # | Question | What the prototype does now |
|---|---|---|
| 1 | Did you review every post that will now say so? Eleven of the twenty live posts that credit Nova carry no AI disclosure. The new byline adds it to all twenty, and prints your editorial review wherever Nova is the sole or lead author. | The review line is on 19 posts, against eight on the live site. On the other 11 it is a new public statement about you. |
| 2 | Is Skill Heaven a prototype, experimental or released? | About stamps it `WIP`, experimental. `/mcp` keeps the live wording. |
| 3 | The live home page says "HELL · GATED", but RATIFICATION N13(5) says nothing on the line refuses. Drop it? | Dropped. About defines the same label in its source but never prints it. |
| 4 | May "MCP" and "Ledger" leave the navigation, and what replaces the Gaia MCP entry (issue #244)? | Both have left. The entry stays in the ledger as the data has it. |
| 5 | Is "Open the ledger" the home page's main action, in place of "Read the blog"? | Yes; the blog is second. |
| 6 | Must the poster, the logo cutout and the hero's dark fringe be repaired before launch, and by whom? | All three are shown as they are. |
| 7 | May Nova's avatar appear on author surfaces? Its status in the asset ledger is `candidate`. | It appears on About, `/research`, Nova's page and every Nova signature. |
| 8 | Should About have "Who is in the lab", with one line naming Lucy as Skill Heaven's guide? | Yes. |
| 9 | May the claim index's typed tally be replaced by one counted from its tables? | Replaced. The tables are unedited. |
| 10 | Should Supabase Hub stay public and indexed? | Public, described as an internal tool. |
| 11 | Is consent needed before Google Analytics loads? | Not addressed. The live site asks for none. |
| 12 | `assets/brand/BRAND.md` section 7.4 allows the full-colour mark on dark backgrounds only. Amend it for a light site? | The mark sits on its own dark tile. |
| 13 | What does the last line of the footer say in production? | A prototype notice. Nothing is proposed. |
| 14 | Should the reviewer's name still link to your LinkedIn, as on seven live posts? | No link. |
| 15 | Does the home page's single Playbook button satisfy issue #319, which asked for two? | One button, plus GitHub. |
| 16 | Should the Impeccable update stay in the same pull request as this campaign? | Not a design matter. |
