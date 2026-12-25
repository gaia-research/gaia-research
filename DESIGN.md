---
name: Gaia Research
description: The Light Table. Published work on backlit sheets, with the receipts showing through.
colors:
  paper: "oklch(0.985 0.004 250)"
  paper-under: "oklch(0.955 0.009 250)"
  ink: "oklch(0.23 0.022 300)"
  ink-2: "oklch(0.42 0.026 290)"
  ink-3: "oklch(0.50 0.03 282)"
  rule: "oklch(0.86 0.028 250)"
  pink: "oklch(0.67 0.22 355)"
  pink-deep: "oklch(0.50 0.20 356)"
  pink-wash: "oklch(0.945 0.036 352)"
  blue: "oklch(0.55 0.19 256)"
  blue-ink: "oklch(0.50 0.19 256)"
  blue-soft: "oklch(0.80 0.085 248)"
  blue-wash: "oklch(0.955 0.024 244)"
  yellow: "oklch(0.905 0.158 98)"
  yellow-edge: "oklch(0.80 0.15 92)"
  night: "oklch(0.155 0.028 285)"
  night-ink: "oklch(0.955 0.012 95)"
  night-ink-2: "oklch(0.80 0.02 95)"
  gold: "oklch(0.82 0.135 86)"
  violet: "oklch(0.56 0.19 300)"
  violet-wash: "oklch(0.948 0.034 302)"
  fig-green: "oklch(0.52 0.13 155)"
  fig-green-soft: "oklch(0.80 0.11 155)"
  fig-green-wash: "oklch(0.945 0.045 155)"
  fig-red: "oklch(0.56 0.21 28)"
  fig-red-soft: "oklch(0.78 0.11 25)"
  fig-red-wash: "oklch(0.945 0.035 25)"
  fig-amber: "oklch(0.66 0.145 72)"
  fig-violet-soft: "oklch(0.80 0.09 300)"
  fig-rule-strong: "oklch(0.74 0.032 255)"
typography:
  display-1:
    fontFamily: "Dela Gothic One, Arial Black, sans-serif"
    fontSize: "clamp(2.6rem, 6.3vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  display-2:
    fontFamily: "Dela Gothic One, Arial Black, sans-serif"
    fontSize: "clamp(2.05rem, 4.3vw, 3.9rem)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.012em"
  display-3:
    fontFamily: "Dela Gothic One, Arial Black, sans-serif"
    fontSize: "clamp(1.55rem, 2.7vw, 2.5rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 900
    lineHeight: 1.22
    letterSpacing: "-0.005em"
  lede:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "clamp(1.0625rem, 1.5vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.58
  body:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.68
  form:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.35
  note:
    fontFamily: "Klee One, Zen Kaku Gothic New, cursive"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.4
  code:
    fontFamily: "M PLUS 1 Code, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  chip: "5px"
  sheet: "8px"
  frame: "16px"
  pill: "999px"
spacing:
  gutter: "clamp(1.125rem, 4.2vw, 3.75rem)"
  band: "clamp(4rem, 9vw, 8rem)"
  page: "82.5rem"
components:
  button-primary:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
  button-primary-hover:
    backgroundColor: "oklch(0.72 0.2 355)"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
  stamp-verified:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
  stamp-active:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.chip}"
  stamp-review:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
  slip:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    rounded: "2px"
    padding: "0.85rem 1rem 0.95rem"
  title-block:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "3px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "0.65rem 0.9rem"
  command-strip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.code}"
    rounded: "{rounded.chip}"
---

# Design System: Gaia Research

## Overview

**Creative North Star: "The Light Table"**

The site is the lab's light table, made from the materials of hand-drawn animation. Pages are sheets of backlit paper registered on a peg bar. Milim is a cel laid over the sheet. Receipts are slips tethered to the claims they support, and the "Show the work" switch in the header shows or hides that working layer.

It replaces the dark research console the site shipped before, and it also avoids the cream-and-serif look of a conventional lab page. The page is bright because its readers are at a desk in daylight.

The system is built as a prototype in `docs/design/platinum-renaissance-2026-12/prototype/`. `docs/design/platinum-renaissance-2026-12/prototype/css/tokens.css` holds the tokens, the stylesheets beside it hold the parts, and the prototype view at `#system` shows both. Production (`app/globals.css`) has not been migrated.

**Key Characteristics:**
- Near-white paper, near-black ink and 1.5px ink lines.
- Three working colours taken from Milim, each with its own job.
- Whole regions printed on one colour, not tinted cards.
- Heavy gothic titles over a calm reading serif.
- Metadata in ruled title blocks, status in stamps, proof in slips.

## Colors

Colours come from Milim's colour model, the paper she is drawn on, or a sibling product's room.

### Primary
- **Milim Pink** (`pink`): the lab's voice, the primary action, VERIFIED, and the current page. As text it is for display sizes only (3.2:1 on paper). `pink-deep` carries small pink text.

### Secondary
- **Pencil Blue** (`blue`): tethers, construction, focus rings, ACTIVE. `blue-ink` carries links and small text.

### Tertiary
- **Check Yellow** (`yellow`): the check sheet, receipts, notes, IN REVIEW, and the hover or "on" state of small controls.

### Neutral
- **Animation Paper** (`paper`, `paper-under`): the ground, and the sheet beneath it.
- **Hoodie Ink** (`ink`, `ink-2`, `ink-3`): text, secondary text, and labels. `rule` is the light printed line.

### Sibling rooms and figures
- **Night** and **Tree Gold** (`night`, `gold`) belong to the Skill Tree. **Heaven Violet** (`violet`, `violet-wash`) belongs to Skill Heaven.
- `fig-*` colours show outcomes and warnings inside charts and diagrams only. Article figures may also use violet as a data colour.

### Named Rules
**The Field Rule.** A coloured region uses one of eight field classes: `field-paper`, `field-method` (blue wash), `field-check` (yellow), `field-milim` (pink), `field-blush` (pink wash), `field-heaven` (violet wash), `field-night` and `field-ink`. Text inside takes the field's own `--fg`, `--fg-2`, `--fg-3`, `--line` and `--link`, never a neutral grey.

**The Sibling Rule.** Gold and violet name the sibling product they belong to: its room, its peg, its sheet. The lab's own actions do not wear them.

## Typography

**Display:** Dela Gothic One. **Form:** Zen Kaku Gothic New. **Reading:** Literata. **Note:** Klee One. **Code:** M PLUS 1 Code. All are self-hosted under the SIL Open Font License.

### Hierarchy
- **Display 1, 2, 3** (400): the opening claim, the heading of a sheet, a section inside it. Reading pages use Display for the title and for `h2`.
- **Title** (900): the name of a note, a row or a notice.
- **Lede and Body** (400): the serif, for anything read slowly. Articles set it at 1.0938rem on a 1.72 line in a 42rem column.
- **Form and Label** (400 to 900): controls, tables, captions and metadata.
- **Note** (600): a short pencil aside.
- **Code** (400 to 500): commands, identifiers and measured values.

### Named Rules
**The Sentence Case Rule.** Headings, labels and buttons are in sentence case. The exception is the status stamp, which prints the short key from `statusText` in `data/research.ts`, for example "VRF".

## Layout

A page is a stack of full-width sheets. Each holds a shell of up to 82.5rem inside a fluid gutter, with a fluid band of space above and below. A sheet heading sits left, with its title block and onward link at the right.

Reading pages are 67rem wide, with the title block beside the heading and, from 1120px, a 17.5rem margin rail for sections and cited receipts. At 1040px the navigation folds into a Menu button. At 960px the hero becomes one column, at 900px most paired columns do, and at 820px the sheet heading stacks. Wide tables scroll inside `.table-scroll`, not the page.

## Elevation & Depth

Depth means one sheet lies on another. Regions are flat and separated by colour or an ink line.

### Shadow Vocabulary
- **Slip** (`0 9px 14px -8px oklch(0.35 0.06 285 / 0.34), 0 2px 3px oklch(0.35 0.06 285 / 0.10)`): receipts and notes.
- **Sheet** (`0 22px 30px -18px oklch(0.35 0.06 285 / 0.30), 0 3px 6px oklch(0.35 0.06 285 / 0.08)`): stacked sheets.
- **Cel** (`drop-shadow(0 20px 14px oklch(0.30 0.07 290 / 0.22))`): the hero Milim.

### Motion
Moves use exponential ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`) at 160, 280 or 560ms. A sheet settles onto the pegs and a tether draws once. Small pencil tests on the home and labs pages loop, and a "Hold the drawings still" control stops them. Under `prefers-reduced-motion`, animations and transitions drop to 1ms and run once.

## Shapes

Lines are 1.5px ink for frames and 1px `rule` inside them. Paper things are nearly square (2 to 3px), controls and stamps are 5px, framed figures and sheets 8px, and buttons are pills. The recurring marks are the peg mark (slot, pin, slot) and the two corner brackets that register a plate.

## Components

### Buttons
Ink line, flat paint, at least 3rem tall. Pink is the primary; the others are outlined or ink. On `field-milim` the primary turns ink, and on `field-night` it turns gold. Hover shifts the paint and leans the arrow, active drops 1px, disabled is 45% opacity, and focus is a 3px ring offset 3px (blue; ink on yellow and pink; gold on night and ink).

### Links
`.link` is a 1.5px underline that darkens on hover. `.go` adds an arrow, forward for internal links and diagonal for external ones.

### Status stamps
A bordered chip that prints the short key alone, for example "VRF". The word it stands for is the tooltip and the spoken name, and the counted title block on a ledger page spells it out once ("VRF: 4 verified"). A scope that narrows the claim, such as "Arc I", is printed beside the stamp. Verified is pink, active blue, in review yellow, experimental blue wash, proposed outlined, planned dashed.

### Title block
A ruled two-column list (`.tblock`) for dates, bylines, counts and status. It takes the colours of the field under it.

### Receipt slip and callout
Yellow notes with the slip shadow. A slip links to evidence. A callout holds a warning or aside and has `plain` and `blush` variants.

### Plate
A painted image with corner brackets. A post without art shows the peg mark.

### Tables, commands and forms
Tables are ruled rows with tabular figures. Command strips and code blocks carry a copy button that turns pink when it has worked. Inputs have a visible label, a 1.5px ink border and a written error. The selected tab or segment is filled with ink.

### Navigation
The ink strip at the top is the peg bar. Its three pegs are the ecosystem switch: Skill Tree (gold), Research (pink, the centre pin) and Skill Heaven (violet). Below it are the wordmark, the page links and the switch.

### Show the work
The switch toggles the `.anno` layer: tethers, receipts and counts. With it off, every page is the same bright sheet without that layer.

### The two Milims
The hero character and the page companion are the production components, unedited; only their surroundings are styled. The companion starts docked as a round portrait on tool and game pages, and on phones everywhere except the home page, so it does not cover a control. A visitor's own choice to tuck it away or bring it out is kept.

## Do's and Don'ts

### Do:
- **Do** give each task one primary button. A sheet that offers two labs gives one to each.
- **Do** put section metadata in a title block beside the heading, or in the running copy.
- **Do** print a status as its short key alone, never key and word together, and keep the word in the tooltip and the spoken name. Colour is never the only carrier.
- **Do** keep anything needed to read or act out of the `.anno` layer.
- **Do** keep small text at 4.5:1 or better by using `pink-deep`, `blue-ink` and the field's own text colours.
- **Do** draw icons from the one symbol set in `docs/design/platinum-renaissance-2026-12/prototype/index.html`: 24 by 24, 1.9 stroke, round caps.

### Don't:
- **Don't** place a small label above a sheet heading.
- **Don't** use the code face as decoration. It is for commands, identifiers and measured values.
- **Don't** use gradient text, glass, or hard offset shadows.
- **Don't** put a decorative grid or stripe pattern behind a page.
- **Don't** set display type above 6rem, or round a card beyond 16px.
- **Don't** redraw, recolour or rewrite Milim to fit a page.
