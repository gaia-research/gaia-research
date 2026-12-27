# Findings from the build (working note)

Collected from the subagents' reports while the prototype was built. Two kinds: things the redesign already changes, and defects or drift in the live site. Nothing here has been changed in production.

**Data and published text are not to be corrected as part of this work.** The founder's instruction on 2026-12-26 was "Dont fix old data first". The two sections on product facts and content are therefore a record for later. Only the section on the live site's behaviour is input for the engineering campaign.

**Read this one first.** `/blog/daily-agent-radar-2026-07-24`, Figure 2, is a published chart whose drawing overstates its result. Measured against its own gridlines (100% at y=30, 25% at y=180):

| Task | Baseline, printed | Baseline, drawn | SkillOpt, printed | SkillOpt, drawn |
|---|---|---|---|---|
| Spreadsheet | 41.8% | about 38% | 80.7% | about 93% |
| OfficeQA | 33.1% | about 42% | 72.1% | about 96% |
| LiveMath | 37.6% | about 38% | 66.9% | about 92% |
| ALFWorld | 83.6% | about 58% | 95.5% | about 97% |
| DocVQA | 78.8% | about 60% | 91.2% | about 98% |
| SearchQA | 77.7% | about 56% | 87.3% | about 94% |

The printed gain on ALFWorld is 12 points and the drawn gain is about 39. The prototype shows the chart as published, in new colours.

## Product facts that have drifted (founder to confirm before implementation)

- `/mcp` install facts disagree with the `gaia-skill-heaven` checkout: the plugin needs `/plugin marketplace add gaia-research/gaia-skill-heaven` first; the command is typed `/skill-heaven:summon`; there are six launchers, not five (`agy-zero` is new); the server path in the page's JSON block no longer exists (now `plugins/skill-heaven/mcp/skill-summon.mjs`). The prototype keeps the live page's commands.
- `data/mcp.ts` still exports `status: "ACT"` and the ledger row "Gaia MCP" reads ACTIVE, while `/mcp` says the package is decommissioned (PR #374 adds a DEPRECATED status).
- About says Skill Heaven is a prototype; `/mcp` says the plugin is released.
- The home page prints "HELL · GATED"; RATIFICATION N13(5) says nothing on the line refuses. About defines the same label (`app/about/page.tsx:54`) but never renders it.
- The labs index says "nothing leaves your machine". Infinite Skill Craft posts each pair of skill names to the server, and Context Diet's GitHub scan sends the URL. The new copy says what is sent.
- hh-benchmark is labelled "Arc I verified" while its body says "Not yet executed" in places.
- The six ledger status words have no published definitions.

## Content that contradicts itself (authors to fix; the prototype leaves published work alone)

- Claim index: the toolbar says 13 RECORD, 9 ‡ and 7 other; the tables hold 10, 8 and 11. Section A's badge says 4 RECORD (3 actual); section D's says 3 cited by path (2 actual). The status chart says 22 rows; there are 29. NOT COMMITTED, "clean", "cited by path" and "unchanged by KC9" are used but never defined. The prototype computes its tally from the tables and hides the stale chart.
- Compaction report: all eight receipts jump links and "Abstract" do nothing (no heading carries those ids; seven headings share the id `sec-results`). Figure 1's caption says 150k to 272k minimises spend, but 500k ($1.70) and Disabled ($1.60) are cheaper than 272k ($2.09), and the band is drawn past 272k. Figure 2 labels 22.4x on the 272k tier while the caption ties it to 50k to 400k.
- ci-churn: charted costs sum to $5.50 against a stated ~$3.60 to 4.00; Figure 5 gives Wave 1 three rounds, the chart two.
- parallel-scouting: the figure's last x tick ($0.0050) is off scale; its costs are a tenth of the table's Opus 5 row; its arrow marker is undefined; a literal `$K$` shows in the sub-line (the page needs the currency-safe remark plugins).
- agent-role-intelligence: a VERIFIED chip class on a PROPOSED status; the figure's cost formula omits "integration".
- hh-benchmark: three relative links resolve to nothing (`../../../founder/RATIFICATION.md`, `../../docs/skill-heaven/r1-stamp-rubric.md`, `../../docs/skill-heaven/r1-seed-set.md`); a `<!-- lexicon-allow -->` comment leaks as text.
- cost: literal backticks in JSX.
- Blog: 25 routed posts, not 26 (`content/blog/skills-api-adoption/post.md` has no route); "Architecture" (1 post) and "Agent Architecture" (10) look like one category; four posts disagree with the index about who wrote them.

## Defects in the live site's behaviour

- Math: `app/layout.tsx` loads the KaTeX 0.18.4 stylesheet, but `rehype-katex` renders with its own KaTeX 0.16.47, whose class names differ, so markdown math is mis-styled. The prototype loads both stylesheets; production should align the versions.
- Blog archive: two of five category buttons return nothing, 18 posts are reachable only through "All", and the search matches almost anything.
- Context Diet: the slider defaults to 42%, above the measured 41.6% recommendation, so every first result warns; a leaderboard API failure reads as "No submissions yet".
- Infinite Skill Craft: the traffic counter falls back to an invented ~4,200 when the API is unreachable.
- Supabase Hub: the "Validate Submission Schemas" button copies a longer command than it shows; when the health route itself fails the page reports the database as offline with a missing key, although nothing was learned.
- Compaction report: opens on a PDF in an iframe instead of the report; the view toggle has no `aria-pressed`.
- Mini Milim's speech-bubble lines for `/mcp` still describe the old package; two of her route maps point at routes that do not exist.
- The live companion, once tucked away, cannot be brought back with a mouse: `onPointerDown` in `lib/pet-sprite.js` captures the pointer for every press, so the click never reaches the portrait's button. A tap and the keyboard work. The prototype's shell works around it; `HANDOFF.md` section 10.1 has the repair for her own code.
- `/labs` has no inbound link and `/research/hh-benchmark/demo` has none either; there is no not-found page; the sitemap lists 21 of 45 pages.
- Typed glyphs used as icons. The redesign draws the static ones; those inside live components, game pieces and published text (`Copied ✓`, `⧉`, `○`, `⚠`, `✗`, `❌`, `↺`, `->`) remain for engineering.
- Orchestration Guide: `id="copy-harness-prompts"` appears twice (`page.tsx:195`, `CopyPage.tsx:140`); the four pre-flight chips are toggles without `aria-pressed` (`OrchestrationInteractiveDiagrams.tsx:372` to `:398`); the tablet contents bar is sticky inside a wrapper of its own height, so it probably never sticks.

## Things the redesign's shared layer had to handle (migration notes)

- Figures and component styles carry about 240 one-off hex colours beyond the main palette; `prototype/tools/figure-palette.mjs` maps them by rule. White used as a surface must map to paper, not ink.
- Tables: `overflow-wrap: anywhere` on cells splits words; scroll containers need `position: relative`; wide tables need a sticky first column and a visible scroll edge.
- The code face lacks box-drawing glyphs; text diagrams fall back to a system monospace.
- The companion: docked by default on the tool and game pages, on four full-width reading pages, and on phones everywhere except home.

## Added from the article passes

- context-compaction-phase-2 (post): the title says 37 sessions; `data/blog.ts` and the related-post card say 48.
- context-compaction-curve: "100k cold, $0.39" is plotted near $0.26 and the miss line reads about $0.19 there; "~4k" sits near 2k and "~1.5k" near 0.6k; option B's text is struck through with literal `**`.
- economics-of-agentic-work: against the 100x bar (480 wide), the 4x and 5x bars (60 and 75) are about three times too long, which understates the saving. The 65x bar is right.
- orchestrator-tax-cold-cache: a literal `\$` in the code block at `post.md:40` and `:41`. The escape is needed in prose and tables, not inside a code fence.
- daily-agent-radar-2026-07-24, Figure 1: a missing arrowhead, and "gate: score > cur" is cut short.
- context-ablation: a figure label ends at "pass / fail /" (`page.tsx:92`).
- rumination-index: the "Peak Task Efficiency" dot sits about 32 units above its curve (`page.tsx:403` and `:406`).
- Orchestration Guide: the simulator shows two costs at once ($1.75 for the step, ~$2.40+ for the scenario); the band labelled "> 60m · Multi-Hour Epic (90m)" is drawn from 60 minutes of data.
- 11 of the 20 posts that credit Nova never say Nova is an AI. `IDENTITY.md` lists them.
- dont-make-the-model-think-harder: a typed warning emoji in figures; the desktop badge hides the "Zone 2" label; some phone-drawing labels are 8 to 11px.
- The review-loop simulator types `↺`, `✓` and `->` in live labels.
- Nova's evaluation 001 says the original result "remains below in the ledger", but that ledger is a linked GitHub folder, not on the page.
- Figure colours used on text need deep tones: soft and bright palette roles fall to about 3:1 on paper. `prototype/tools/figure-palette.mjs` now has a `textTone` rule for this.
- A video embed must not contact its host before a click: the redesign renders a click-to-play still.
