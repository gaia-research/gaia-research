# Decisions log (working note)

What the lead decided after the first drafts of `COVERAGE.md`, `IDENTITY.md` and `HANDOFF.md` were written, in the order the decisions were made. The three documents must agree with this list and with the prototype as it stands.

## From the documentation passes

1. **Fonts.** `css/fonts.css` carried stray text that stopped four faces loading. Removed. The OFL texts for the five families are in `prototype/fonts/licenses/`.
2. **Small blue text.** `--blue` (oklch 0.55) measures 4.1 to 4.4:1 on the washes. A new token, `--blue-ink` (oklch 0.50 0.19 256), carries links and small text everywhere (5:1 or better on every wash); `--blue` stays for lines, tethers, fills and focus rings. `.field-paper` and the default link colour use `--blue-ink`.
3. **Looping drawings.** A "Hold the drawings still" control on the home page (and the existing one on `/labs`) pauses every looping drawing. The choice is remembered (`gaia-proto:still`).
4. **Touch targets.** On phones the peg strip is 2.75rem tall and scrolls away with the page (the header sticks at `top: -2.75rem`), so the pegs are full-height targets and only the nav row stays. Report links and the skip link are 2.75rem.
5. **Copy buttons** announce success or failure through the shell's polite status region.
6. **Stamp press** has one length: `--d-stamp: 220ms`.
7. **Unused tokens** `--peg` and `--z-plate` are removed.
8. **Bylines.** Where a post credits both Nova and the founder, the title block keeps the order of names the live page gives. The editorial-review row and the review slip at the foot print only when Nova is the lead or sole author.
9. **Companion docking persists correctly.** The shell remembers that it did the docking (`gaia-proto:pet-auto-docked`), so a reload on another page brings her back; a visitor who tucks her away or brings her out by hand is left alone.
10. **Internal links are real hash links** (`href="#research"`), with the production path kept in `data-path` and used for routing, so "open in new tab" and "copy link" work on a static host.
11. **Video embeds** never contact their host before a click: the build moves the frame's address to `data-video-src` and the reading view renders a click-to-play still.
12. **Figure colours on text** take the deep tone of their family (`textTone` in `tools/figure-palette.mjs`). White used as a surface maps to paper. Near-black navies map to paper. Marker ids named after a colour follow that colour.
13. **Math.** The prototype loads the KaTeX stylesheet that matches `rehype-katex` (0.16) as well as the one the site loads (0.18). Production should align the versions.

## From the finish review (disposition: fix)

14. **"Show the work" off, on the home page.** No dark scene. Off means the same bright sheet without the working layer (tethers, receipts, counted title block, frame guides), on every page.
15. **The laboratory painting** (`north-star-live-lab-plate-v01.webp`) moves from the home hero's off state to the Research room on About, as a plate.
16. **The three-names poster** leaves the top of About. About opens on the stacked sheets. The poster is kept as a smaller plate inside the change-log entry dated 2026-08-11.
17. **Hero tethers** bind each phrase to a receipt that proves it, and each phrase is a link: "measure what they can really do" to the parallel-scouting benchmark; "publish how we measured it" to the compaction report's methodology; "pin a receipt to every claim" to the claim index (shown with the Hell Heaven benchmark's stamp). The hero's title block names the sheet.
18. **Companion placement.** She starts docked on tools and the game, on the full-width reading pages (claim index, both field manuals, the compaction report), and on phones everywhere except home. Her first speech bubble waits for the first scroll at every screen size. On phones the docked portrait is pinned to the bottom right corner.
19. **Gaia MCP's status.** Superseded by decision 28: the prototype shows the entry as the data has it.
20. **Labels above titles** are moved below their titles on the home page (ledger rows, lab entries, field-manual tickets, stacked sheets) and on post cards (home and archive). The house rules lose their numbers.
21. **Infinite Skill Craft** opens on the board. The welcome content is behind "How to play".
22. **Break marks.** In long reading, a break mark placed just before a heading is dropped (the heading draws its own rule). The slot-pin-slot mark stays for breaks with no heading.
23. **Pink on the blush field** uses `--pink-deep` for the headline word on `/labs`.

## From the QA sweep

24. **Back** returns the reader to where they were on the previous sheet; a link opens the next sheet at its top.
25. **On phones a post shows its plate before its title block**, so the art is on the first screen.
26. **Wide tables and charts** on narrow screens carry a "Scroll sideways" cue (shared, in the reading view), in addition to the fuller treatment on the six plain reports.

## From the founder, 2026-12-26

27. **Stamps print one part.** The founder: the "VRF VERIFIED" stutter is real; keep one, as a shortcut. A stamp prints the short key alone (`VRF`). The word is its tooltip and its spoken name. The counted title blocks on the home page and the ledger read "VRF: 4 verified", which decodes the keys once per page; About's table and the ledger's closing band carry the key as one sentence, generated from `statusText`. Chips typed in production pages follow the same rule in the reading view; a scope that narrows a claim ("Arc I") stays visible beside the key.
28. **Old data is not corrected now.** The founder: do not fix old data first. The prototype shows every record as the data has it, so the Gaia MCP ledger entry is `ACT` again although the page it opens says the package is decommissioned. Everything in `FINDINGS.md` under contradictions, drift and data is deferred: recorded, not scheduled, and not part of the engineering campaign's first pass.
29. **The companion's overlap** on wide pages is accepted as it is.

## Last changes before the freeze

30. **The Skill Tree scene** on the home page. The scroll pan now shows the crown as the scene arrives and the roots by the time it fills the screen, so the very small Milim at the roots is in view at rest. Below 900px the art is brought closer (150% wide, aligned right), which makes her larger and keeps her clear of the companion. While the scene is on screen the companion's speech bubble stays hidden (`html[data-quiet="true"]`). Browsers without scroll timelines, and reduced motion, show the roots.
31. **One compact byline.** The home page's post cards and the blog archive print the same canonical compact byline from the author records (`compactByline` in `js/lib.js`), not the raw `author` string.
32. **Page titles** for the claim index and the demo write-up are set in the router ("Claim index", "The three-minute demo").
33. **The hero on short windows.** From 961px wide and up to 880px tall (a laptop's browser window, or the prototype seen in a viewer), the title block moves up, the three slips become compact (title and stamp on one line, link below), and Milim's speech bubble stands beside her head. Measured from 1024 by 700 to 1920 by 950 and down to 1200 by 610: nothing overlaps.
34. **Report heads.** Whatever a page adds to its head follows the title, at every width. Line breaks typed by hand into article and report titles are dropped, because the new face breaks and balances its own lines.
35. **The exported copy** differs from the prototype in six small ways, listed at the top of `prototype/tools/export.mjs` (views are inlined, PDFs point at the live site, the compaction report opens on its web view, video stills open YouTube in a new tab, and the character's file travels as text). None of them is a design decision, and none is for production.
36. **The docked companion answers a mouse.** Her drag handler captures the pointer, so a mouse click on the docked portrait never reached its button; the live site has the same fault. A press that moves 6px or less now brings her out, and a longer one still drags her. The visitor's choice also lasts: called out on a page that docks her, she stays out on later pages and after a reload until tucked away, and tucked away by hand she stays tucked away. The shell does this (`js/app.js`); her own code is unedited. Measured with a mouse, a tap and the keyboard.
37. **Nova's disclosure in report heads.** Where a report's Authors row names Nova without saying Nova is an AI, the "AI research agent" chip follows the name, as in every post. Two reports needed it: compaction and parallel scouting. In the signature, the lead author's card comes first.

## Not changed, and why

- The Hell Heaven benchmark's header says "Arc I verified" while its body says "Not yet executed". Published content: logged in `FINDINGS.md`.
- Typed glyphs inside the Orchestration Guide's live controls, emoji on game pieces (game data) and in one published contents list. Logged for the engineering pass or the authors.
- The standing companion overlaps the right edge of full-width content at 1440 on Persuade pages (blog lead, labs). The founder has said this is fine.
- Long reports past their first screen were described by the reviewer as "reskinned more than redesigned". The frame, tables, figures and instruments are redesigned; the structure of each published report is its author's.

## Corrections to earlier working notes

- "HELL · GATED" is printed on the live home page only. About defines the label and never renders it.
- Eleven of the twenty live posts that credit Nova carry no AI disclosure (not ten).
- The research ledger, Nova's bench log, the specimen and the not-found sheet are built.
- `surface-brief.md` predates the founder's content instruction and the ecosystem pegs: its headline, action order and "copy is not rewritten" line are superseded by `prototype/README.md`.
38. **Faults the handoff had listed against the prototype itself are fixed, not handed over.** One hold button and one remembered choice serve the home page and `/labs`, and it is absent under reduced motion. Every copy button announces its result (`copyFrom` in `js/lib.js`). Every stamp press uses `--d-stamp`. The last links set in `--blue` moved to `--blue-ink`. The game's `h1` comes first in the source. About's colours no longer reach other pages.
39. **The header's height is a token.** On touch screens wider than 700px the pegs are full-height targets too, so the header has two heights at rest and two once the page has moved. `--bar` and `--bar-stuck` (`css/chrome.css`) carry them. The contents bars on the two field manuals used to stop 30px below the header on a phone, with the text showing through the gap; they now sit against it. The game's table ends exactly at the bottom of the window.
40. **Small screens and hover.** On phones shorter than 660px the game drops its lab block so the two starting pieces have room. A plain button on pink lightens under the pointer instead of darkening, which keeps its label at 6.4:1.
