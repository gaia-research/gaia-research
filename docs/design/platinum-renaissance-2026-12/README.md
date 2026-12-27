# Gaia Research, reimagined: The Light Table

This is the design submission for the founder's Platinum Stamp. It proposes a new design for the whole site and gives you a working prototype of every page. Nothing in the production app has changed, and nothing here is deployed.

## Open it

A hosted copy that needs no setup came to you with this submission; it is private to your account. To run it yourself:

```bash
npm ci                                   # at the repository root, once
cd docs/design/platinum-renaissance-2026-12/prototype
node tools/build.mjs && node tools/serve.mjs     # http://localhost:4173
```

Five minutes is enough to judge the idea:

1. **Home.** Three phrases in the opening sentence run on blue lines to three yellow receipts. Follow one.
2. **"Show the work"** in the header. Off, the same sheet is left without its working layer.
3. **The claim index** (from the third receipt). Every public number is tied to its record, and a gap is drawn as a gap.
4. **Nova's Skill Evaluations**, then any blog post. Look at who signs, and how.
5. **Labs.** Fuse two skills, or paste a long context file and weigh it.
6. **The Skill Tree scene** near the foot of the home page. Someone small is sitting at the roots.

## What you asked for, and where it is

| You asked for | It is here |
|---|---|
| A reviewable, high-fidelity prototype | [`prototype/`](prototype/): all 45 page routes, plus a not-found page and a specimen of every part at `#system` |
| Desktop and mobile evidence | [`screens/desktop/`](screens/desktop/), [`screens/phone/`](screens/phone/) |
| The concept and why | This page |
| Reinitialised design documentation | [`DESIGN.md`](../../../DESIGN.md), [`PRODUCT.md`](../../../PRODUCT.md) and `.impeccable/design.json`. The old document is archived in [`docs/design/archived/`](../archived/) |
| Coverage inventory | [`COVERAGE.md`](COVERAGE.md) |
| Milim, Mini Milim and Nova keep their identities | [`IDENTITY.md`](IDENTITY.md), with images in [`screens/identity/`](screens/identity/) |
| Implementation handoff | [`HANDOFF.md`](HANDOFF.md) |

## The idea

Gaia's promise is that it shows its work. Hand-drawn animation has a physical system for exactly that. Drawings are made on thin paper, held in register by three pegs, and laid over a light table so every layer underneath can be seen. Notes are pinned to the drawing they correct. A check sheet travels with the scene, and nothing leaves until it is stamped.

So the site is the lab's light table. It suits Gaia for four reasons:

- **Milim belongs there.** She is a drawing, and this is where drawings live. She stands on the page as a finished cel, not as a sticker on a dashboard.
- **Evidence becomes something you can see.** A claim runs on a blue pencil line to its receipt. Where there is no receipt, the line is dashed and stops short.
- **The three names need no diagram.** The peg bar at the top of every page has three pegs: the Skill Tree is the record, Research is the lab, Skill Heaven is the runtime.
- **The colours already existed.** Pink is the lab's voice and its main action. Blue is the pencil line. Yellow is the check sheet and its receipts. Ink is the black of her hoodie. Gold and violet belong to the Skill Tree and Skill Heaven; the one other use is violet as a data colour in published charts.

It deliberately leaves the dark neon console the site ships today, and it also avoids the cream paper and thin serif of a conventional lab page.

The direction came out of Impeccable's own process. I listed seven directions grounded in what Gaia is, and the skill assigned this one. I kept it because it was the only one of the seven in which the mascot, the evidence and the three names are all part of the same object. You asked for one direction rather than a choice, so the others were not built.

## What changed for a visitor

You asked for the core of the content to stay while the wording, structure and delivery are redesigned.

| Today | Proposed |
|---|---|
| Home opens with "Pushing the limits of agent capability" and sends people to the blog | "Evidence beats vibes." The main action opens the ledger, and the opening sentence is tied to three receipts |
| The home ledger is one flat table of eleven rows | Verified studies first, with room to read; work in progress beside them |
| Skill Heaven is explained through two poles, one of them labelled gated | One line of seven rungs, with a plain note on what is not yet measured |
| `/research` is a flat list | A ledger grouped by stamp, with working filters, and the claim index and demo filed under their benchmark |
| The claim index is dense tables inside folding panels | Each claim tied to its record, with a count computed from the tables |
| The compaction report opens on a PDF in a frame | It opens on the report; the PDF is one press away |
| Blog filters return nothing for two of five categories | Filters are built from the data, with a live count |
| Nine byline formats, and 11 of the 20 posts that credit Nova never say Nova is an AI | One byline: Nova, Head Researcher, AI research agent, with the editorial review named |
| `/mcp` opens with a warning banner above a sales headline | "Gaia MCP has moved into Skill Heaven", the date, and the one command to run |
| "Labs" in the navigation scrolls to a home section and nothing links to the labs index; the site has no not-found page of its own | "Labs" opens the index, and a lost visitor gets four ways out |

The text, tables and data of published posts and reports are as their authors wrote them. What changed is the frame around them and how the figures are drawn. Four changes go further than that:

- **Who wrote it.** One byline replaces the nine formats, and two reports gain the words "AI research agent" beside Nova's name.
- **The claim index.** A chart whose counts no longer match the tables below it is replaced by a count taken from those tables.
- **The parallel scouting report.** Its first chart is redrawn for light paper, with the same marks, and sits beside the table it draws.
- **Misprints.** Dollar prices that the live site prints as mathematics read as prices again, and hidden editing notes no longer show.

## How it was checked

- **Every route** was loaded at 1440 by 900 and 390 by 844. None had a script error, a missing file or sideways scrolling.
- **An independent review** with Impeccable's finish reviewer returned "fix" with eight findings. Six were acted on in full. One was about statuses that contradict each other, which is old data you asked to leave for now. One was about typed symbols: those in static text are now drawn icons, and those inside live components, game pieces and published text are listed for engineering. [`working/DECISIONS-LOG.md`](working/DECISIONS-LOG.md) records each decision.
- **Keyboard order, visible focus, reduced motion and text contrast** were checked on the main pages.
- **Not checked:** Safari, Firefox, real phones and screen readers. Everything above ran in Chromium.

## What I would still improve

- **Long reports lose the idea after the first screen.** The frame, tables, figures and instruments are redesigned, but the shape of a long report is still its author's. The Orchestration Guide shows it most.
- **Three pieces of art hold the page back.** The three-names poster has misspelt lettering painted into it, Milim's hero drawing has a dark fringe that a bright page makes visible, and the lab painting still belongs to the old dark world. None could be fixed without new artwork.
- **Small lettering in some figures.** On a phone, nine posts have some figure labels under 11 pixels. The smallest is 8.3, a tag in "Don't make the model think harder".
- **One-off values in the stylesheets.** Impeccable's automatic detector still reports 194 items. All but five are sizes, colours and corner radii that `DESIGN.md` doesn't declare. They don't show as faults on the page, but engineering should bring them onto the scale.

## What needs you

The open decisions are in [section 12 of the handoff](HANDOFF.md), most consequential first. Where the prototype already shows an answer, it is given beside the question.

If you award Platinum, `HANDOFF.md` governs a single engineering campaign. Until then no production work starts.
