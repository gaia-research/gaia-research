# Findings from the build (working note)

Collected from the subagents' reports while the prototype was built. Two kinds: things the redesign already changes, and defects or drift in the live site that the engineering campaign should fix rather than carry over. Nothing here has been changed in production.

## Product facts that have drifted (founder to confirm before implementation)

- `/mcp` install facts disagree with the `gaia-skill-heaven` checkout: the plugin needs `/plugin marketplace add gaia-research/gaia-skill-heaven` first; the command is typed `/skill-heaven:summon`; there are six launchers, not five (`agy-zero` is new); the server path in the page's JSON block no longer exists (now `plugins/skill-heaven/mcp/skill-summon.mjs`). The prototype keeps the live page's commands.
- `data/mcp.ts` still exports `status: "ACT"` and the ledger row "Gaia MCP" reads ACTIVE, while `/mcp` says the package is decommissioned (PR #374 adds a DEPRECATED status).
- About says Skill Heaven is a prototype; `/mcp` says the plugin is released.
- Home and About print "HELL · GATED"; RATIFICATION N13(5) says nothing on the line refuses.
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
- `/labs` has no inbound link and `/research/hh-benchmark/demo` has none either; there is no not-found page; the sitemap lists 21 of 45 pages.
- Typed glyphs used as icons in components (`Copied ✓`, `↗`, `▶`), which the redesign draws as icons.

## Things the redesign's shared layer had to handle (migration notes)

- Figures and component styles carry about 240 one-off hex colours beyond the main palette; `prototype/tools/figure-palette.mjs` maps them by rule. White used as a surface must map to paper, not ink.
- Tables: `overflow-wrap: anywhere` on cells splits words; scroll containers need `position: relative`; wide tables need a sticky first column and a visible scroll edge.
- The code face lacks box-drawing glyphs; text diagrams fall back to a system monospace.
- The companion: docked by default on tool and game pages, and on phones everywhere except home.

## Added from the article passes

- context-compaction-phase-2 (post): the title says 37 sessions; `data/blog.ts` and the related-post card say 48.
- context-compaction-curve: "100k cold, $0.39" is plotted near $0.26 and the miss line reads about $0.19 there; "~4k" sits near 2k and "~1.5k" near 0.6k; option B's text is struck through with literal `**`.
- economics-of-agentic-work: the 4x and 5x bars are about three times too long against 100x.
- orchestrator-tax-cold-cache: a literal `\$` in a code block.
- dont-make-the-model-think-harder: a typed warning emoji in figures; the desktop badge hides the "Zone 2" label; some phone-drawing labels are 8 to 11px.
- The review-loop simulator types `↺`, `✓` and `->` in live labels.
- Nova's evaluation 001 says the original result "remains below in the ledger", but that ledger is a linked GitHub folder, not on the page.
- Figure colours used on text need deep tones: soft and bright palette roles fall to about 3:1 on paper. `prototype/tools/figure-palette.mjs` now has a `textTone` rule for this.
- A video embed must not contact its host before a click: the redesign renders a click-to-play still.
