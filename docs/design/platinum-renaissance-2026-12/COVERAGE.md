# Coverage: what the live site offers, and where it is in the redesign

This document lets you check, route by route, that the substance and capabilities of the live site are still present. "Preserved" means the facts, findings, links and functions are there; the wording outside published work is deliberately rewritten.

The live site has 45 page routes: 4 core pages, 25 blog posts, 11 research pages, 4 labs pages (the index and three labs) and `/mcp`. It has 44 component files. The counts come from `working/inventory-routes.md`.

Open any route in the prototype at `http://localhost:4173/#<hash>`. The hash is the production path with slashes turned into dashes, and `home` stands for `/`.

**How this was checked.** All 45 routes were opened in the finished prototype on 2026-12-25, at 1440 by 900 and at 390 by 844. All 45 rendered at both sizes, with one visible main heading, no script errors, no failed requests, no sideways scroll and no request to another host. The prototype is frozen, so this document describes what you will see. Everything ran in Chromium; other browsers, real phones and screen readers were not tested.

## What needs your attention

These are the places where something is missing, moved or shown with a known fault. Faults in data and published content are deferred on your instruction of 2026-12-26 and listed in `HANDOFF.md`, section 10.2.

| Item | Detail |
|---|---|
| Home field manual is shorter | The A to E ladder tabs and the three-door tabs are gone from the home page. The ladder is on `/research/orchestration-guide` and the doors are on `/research/agent-playbook`. The home page's three deep links to the Playbook's `#memory`, `#skills` and `#profile` sections are gone too; the sections still exist. |
| Gaia MCP is stamped `ACT` | The home page and `/research` print the status in `data/research.ts`, while `/mcp` says the package is deprecated. The prototype shows the data as it is. The correction is deferred; pull request #374 holds one. |
| Founder's LinkedIn link | Seven live posts link the reviewer's name to LinkedIn. The new byline prints the name without a link. |
| Archive and post disagree | The archive reads `data/blog.ts`; the post reads its own page. Three titles and four author credits therefore still differ, as they do on the live site. Deferred. |
| Companion lines | Milim's companion still describes the retired MCP server on `/mcp`, because her production lines are unedited. Deferred. |
| Companion, by mouse | On the live site, clicking the docked companion with a mouse does not bring her out. The prototype corrects this from outside her code. Production needs the same rule inside it (`HANDOFF.md`, section 10.1), because she now starts docked on seven pages. |
| Analytics and page metadata | The prototype does not carry Google Analytics or page metadata such as canonical tags. Production must keep them. |

## 1. Routes

"Native view" means a page written for the redesign. "Production page in the reading frame" means the live page component, bundled from its source file by `prototype/tools/build.mjs` and placed inside the new frame by `prototype/js/views/read.js`. Its prose is not edited. Colours, label styling and public file addresses are changed as it is bundled.

Every route is **built**: the page exists, renders at both sizes and can be used.

### Core pages

| Path | What it is | Rendered as | Hash | State | What changed in delivery |
|---|---|---|---|---|---|
| `/` | Home | Native view | `home` | Built | The argument is re-ordered: claim, latest posts, ledger, labs, skills, manuals, then the three names. Each phrase in the opening sentence links to the receipt that proves it. Section 5 lists every move. |
| `/about` | The three names, and which one to use | Native view | `about` | Built | Opens on the statement beside three stacked sheets. Each name has its own full-width room, and the laboratory painting hangs in Research's. The three-names poster moves to the change log. A "Who is in the lab" section is new. |
| `/blog` | Archive of 25 posts | Native view | `blog` | Built | Filters use the seven real categories with counts. The byline and reading time are shown. |
| `/research` | Index of 11 ledger entries | Native view | `research` | Built | Entries are grouped by status, with status and type filters. Nova's evaluations are pinned as a signed note. The claim index and the demo are now linked. |

### Blog posts

Every post gets the same frame: the title first, with no hand-typed line breaks; a title block with date, byline, category and reading time; share buttons in that block instead of floating; a list of sections; links to the ledger entries the post cites; copy buttons on code; a signature; and links to the newer and older post. Videos load from YouTube only after the reader presses play. On a phone the picture comes before the title block.

All 25 use the production page in the reading frame. All 25 are built. The last column names what is specific to each post.

| Path | What it is | Hash | What changed in delivery |
|---|---|---|---|
| `/blog/what-a-chatgpt-dot-can-do` | What Can a ChatGPT Dot Actually Do? | `blog-what-a-chatgpt-dot-can-do` | The sample prompt now has a copy button. |
| `/blog/the-right-to-ship` | The Right to Ship | `blog-the-right-to-ship` | The review-loop simulator and the pausable GIF are kept and restyled. |
| `/blog/economics-of-agentic-work` | The Economics of Agentic Work | `blog-economics-of-agentic-work` | One figure recoloured; video loads on request. |
| `/blog/missing-economic-scheduler` | Beyond Orchestration: The Missing Economic Scheduler | `blog-missing-economic-scheduler` | A box that stuck out of its panel in the diagram is pulled in. |
| `/blog/cheapest-agent-not-cheapest-outcome` | The Cheapest Agent Isn't Always the Cheapest Outcome | `blog-cheapest-agent-not-cheapest-outcome` | Two boxes that overlapped in a figure are separated. The link to the full report is kept. |
| `/blog/if-everything-can-be-recreated` | If Everything Can Be Recreated, Who Gets Remembered? | `blog-if-everything-can-be-recreated` | One figure recoloured. |
| `/blog/capability-amplification` | Capability Amplification | `blog-capability-amplification` | Two figures recoloured; the section list covers its 11 main sections. |
| `/blog/reflex-agents-and-classifiers` | The Return of the Simple Reflex Agent | `blog-reflex-agents-and-classifiers` | Two figures recoloured; video loads on request. |
| `/blog/orchestrator-tax-cold-cache` | Why Your Multi-Agent Setup Can Cost More | `blog-orchestrator-tax-cold-cache` | The guide link and related posts are kept. The post gains older and newer links, where the live page has no footer link. |
| `/blog/context-compaction-phase-2` | We Ran 37 Agent Sessions | `blog-context-compaction-phase-2` | The panel leading to the full research record is kept, with three figures and five tables. |
| `/blog/context-compaction-curve` | The Context Compaction Curve | `blog-context-compaction-curve` | The wide chart's legend no longer prints across its axis titles. |
| `/blog/dont-make-the-model-think-harder` | Don't Make the Model Think Harder Than the Problem | `blog-dont-make-the-model-think-harder` | All eight figures are kept in both desktop and phone drawings. |
| `/blog/intent-md-spec-driven-agent-sdlc` | INTENT.md: Harness or Process Theater? | `blog-intent-md-spec-driven-agent-sdlc` | Three figures recoloured, one of them with a phone version. |
| `/blog/arbor-evidence-loop` | Arbor Opens Its Evidence Loop for Review | `blog-arbor-evidence-loop` | Figure captions that were wider than their circles now sit beneath them. |
| `/blog/parallel-cheap-scouting-frontier` | The $0.003 Scout Fleet | `blog-parallel-cheap-scouting-frontier` | Chart labels no longer collide; prices that rendered as mathematics are restored; the install command is kept. |
| `/blog/skill-evaluator-vs-skillopt` | Evaluator vs. SkillOpt | `blog-skill-evaluator-vs-skillopt` | Seven figures kept; labels that ran into each other are re-spaced. |
| `/blog/agent-plugins-skill-landscape` | Agent Plugins | `blog-agent-plugins-skill-landscape` | Three drawings that had no figure around them now have one. |
| `/blog/context-ablation` | Context Ablation | `blog-context-ablation` | One figure recoloured; video loads on request. |
| `/blog/constrained-autonomy` | Constrained Autonomy | `blog-constrained-autonomy` | Labels in the second figure are moved clear of its curve. |
| `/blog/rumination-index` | Opus 5 vs. Fable 5: Rumination | `blog-rumination-index` | Four figures kept, with crowded labels and boxes re-spaced. |
| `/blog/agentskills-io-standard` | The Minimalist Irony of SKILL.md | `blog-agentskills-io-standard` | The looping GIF gains a pause button. |
| `/blog/yggdrasil-ii` | Yggdrasil II | `blog-yggdrasil-ii` | The section list moves to the margin on wide screens; the rank ladder is kept. |
| `/blog/claude-5-system-prompt-shrink` | Claude 5: Why a Smarter Model Wanted a Shorter Prompt | `blog-claude-5-system-prompt-shrink` | Three figures kept; one label is given its own line. |
| `/blog/daily-agent-radar-2026-07-24` | SkillOpt: Zeroth-Order Parameter Tuning | `blog-daily-agent-radar-2026-07-24` | The bar chart's two series are re-inked. |
| `/blog/skill-evals` | Don't Ship Skills Without Evals | `blog-skill-evals` | No figures; code and video get the shared treatment. |

As a check on completeness, the prototype's posts contain the 27 tables, 42 fenced code blocks and 9 videos that the inventory counts.

### Research

All 11 use the production page in the reading frame. Every report head puts the title first at every width.

| Path | What it is | Hash | State | What changed in delivery |
|---|---|---|---|---|
| `/research/agent-playbook` | Portable working rules for agents | `research-agent-playbook` | Built | Set as ruled sheets with a contents strip on phones. The walkthrough, session toggle and copyable prompts are present. |
| `/research/agent-role-intelligence` | Source-audited study of capability floors | `research-agent-role-intelligence` | Built | All 13 tables scroll in their own frames. The PROPOSED stamp is no longer painted in the verified colour. |
| `/research/ci-churn` | Postmortem of Epic #780 | `research-ci-churn` | Built | Charts recoloured; figures drawn in text get captions. |
| `/research/context-compaction-phase-2` | Compaction benchmark, 37 sessions | `research-context-compaction-phase-2` | Built | Opens on readable text. The PDF is one press away, reversing the live order. |
| `/research/cost` | Plan to study self-reported agent cost | `research-cost` | Built | The example run is set as one labelled figure. |
| `/research/hh-benchmark` | Hell Heaven Benchmark method | `research-hh-benchmark` | Built | Video, replay and claim index links kept; section list added. |
| `/research/hh-benchmark/claims` | Every public Arc I number and its record | `research-hh-benchmark-claims` | Built | 29 rows are set as a searchable ledger, each claim joined to its record. |
| `/research/hh-benchmark/demo` | Write-up of the three-minute demo | `research-hh-benchmark-demo` | Built | Section list and table frames added. It is now reachable from `/research`. |
| `/research/nova-skill-evaluations` | Nova's evaluations of single skills | `research-nova-skill-evaluations` | Built | Set as Nova's bench log: author masthead, dated entries, one sheet per evaluation. |
| `/research/orchestration-guide` | The A to E coordination guide | `research-orchestration-guide` | Built | Every simulator, diagram, figure and copy button is kept and restyled. |
| `/research/parallel-scouting` | Scout fan-out benchmark, 360 runs | `research-parallel-scouting` | Built | Figure 1 is redrawn for paper and moved beside the table it draws. The reproduction commands gain a copy button. |

### Labs

| Path | What it is | Rendered as | Hash | State | What changed in delivery |
|---|---|---|---|---|---|
| `/labs` | Index of three labs | Native view | `labs` | Built | Two public labs lead and the internal tool is set apart. A note explains that a lab result is not a benchmark. |
| `/labs/context-diet` | Context file analyzer | Native view | `labs-context-diet` | Built | The tool comes first. Paste and GitHub are tabs, and the result appears beside the input. |
| `/labs/infinite-skill-craft` | Skill fusion game | Native view | `labs-infinite-skill-craft` | Built | The page opens on the board, with no welcome dialog in front of it. The FAQ is open text below it. |
| `/labs/supabase` | Internal database console | Native view | `labs-supabase` | Built | Health first, then schemas, then commands. The page says plainly that it is an internal tool. |

### MCP

| Path | What it is | Rendered as | Hash | State | What changed in delivery |
|---|---|---|---|---|---|
| `/mcp` | Notice that Gaia MCP moved into the Skill Heaven plugin | Native view | `mcp` | Built | Opens with the move and the replacement command. The old and new products are compared in one table. |

## 2. Capabilities

"Works" means the control was operated in the prototype during this check. "Present" means it was found on the page but not operated.

| Capability | On the live site | In the prototype | Status and gaps |
|---|---|---|---|
| Blog search | `/blog` | `blog` | Works. A term must now start a word, so short searches no longer match almost everything. |
| Category filter, sort, grid or list | `/blog` | `blog` | Present. Choices last for the browser session, and Back returns to the same place in the list. |
| Research filters | None | `research` | Works. New: filter by status and type. |
| Copy link and share | 24 posts | The same 24 posts, in the title block | Copy works. `constrained-autonomy` has no share buttons, as on the live site. |
| Copy a command | Home, `/mcp`, Context Diet, two reports, one post | Same places | Present. `/mcp` gains copy buttons for the PowerShell command, the client configuration and `/summon`. |
| Copy code blocks | None on posts | Posts and reports | Works. New. |
| Copy guide prompts and full guide | Orchestration Guide | Same page | Works for the full guide. |
| Copy Playbook prompts | Agent Playbook | Same page | Works. |
| Field manual concept map | Home | `home` | Works: two switches, live caption, replay and one-time intro. |
| Field manual ladder and door tabs | Home | Not on `home` | Moved. The guide holds the ladder and the Playbook holds the doors. |
| Architecture simulator | Orchestration Guide | Same page | Present, with its timeline slider. |
| Decision flow, delegation loop, cache horizons | Orchestration Guide | Same page | Decision flow works; all three are present. |
| Guide navigation and ladder links | Orchestration Guide | Same page | Present. |
| Phone table folding ("Show more") | Orchestration Guide | Same page | Bundled. Tables fold on a narrow window; not verified on a real phone. |
| Playbook session toggle and walkthrough | Agent Playbook | Same page | Present. |
| Review-loop simulator | `the-right-to-ship` | Same post | Works. |
| GIF pause | `the-right-to-ship` | Same post, and `agentskills-io-standard` | Present on both; the second is new. |
| Videos | Nine posts and the HH benchmark | Same pages | Works. YouTube is contacted only after pressing play. |
| PDF or web view, report tabs, download | Compaction report | Same page | Works. The web view opens first. |
| Claim index | Accordions with expand and collapse all | Open ledger with search, status and section filters | Rebuilt. Rows are always open, so the two buttons are gone. |
| `/mcp` install tabs | `/mcp` | `mcp` | Works, now with arrow keys. |
| Context Diet: paste and analyze | `/labs/context-diet` | Same page | Works in the browser, with the trim slider, model rates and heaviest sections. |
| Context Diet: GitHub scan | `/labs/context-diet` | Same page | **Needs a server.** The prototype says it cannot reach it and offers sample rows labelled as synthetic. |
| Context Diet: leaderboard | `/labs/context-diet` | Same page | **Needs a server.** Shows "not reachable", with a prototype-only control to preview the other states. |
| Context Diet: submit to leaderboard | Endpoint exists, no form | No form | Same gap as the live site. |
| Craft: spawn, drag, select, fuse | `/labs/infinite-skill-craft` | Same page | Selecting and fusing works. Dragging was not operated in this check. |
| Craft: new AI-made fusions | Server and model | Same page | **Needs a server.** The page answers 270 pairs by itself and says when a pair needs the live forge. |
| Craft: item details | Pointer only | Pointer, or the I key | Works from the keyboard, which is new. |
| Craft: builders, curses, inventory search, reset, credits, welcome | Same lab | Same page | Present. The welcome text is now behind "How to play" and never opens by itself. |
| Craft: global fusion count | Shows 4,200 when the server has no figure | "No live count here" | The invented number is gone. |
| Supabase health check | `/labs/supabase` | Same page | **Needs a server.** Reads "Not checked", with labelled sample states. |
| Supabase schemas and copy buttons | `/labs/supabase` | Same page | Present: six schemas, SQL, snippets and two commands. |
| Page companion | Every page | Every page | Works by mouse, touch and keyboard. She starts docked on the three tool and game pages, four full-width reading pages, and phones everywhere except home. If a visitor calls her out or tucks her away, she stays that way. `IDENTITY.md` covers her in detail. |
| Hero Milim and hand-off | Home | `home` | Works. |
| "Show the work" switch | None | Every page | Works. New: hides or shows the receipts and annotation layer. The sheet stays bright either way. |
| Hold the drawings still | None | `home` and `labs` | Works. New. One control and one remembered choice for both pages; absent under reduced motion. |
| Copy confirmation for screen readers | Some copy buttons | All but three copy buttons | Works. Three new buttons change their label without announcing it: the prompt in `what-a-chatgpt-dot-can-do`, the example run on `/research/cost` and the commands on `/research/parallel-scouting`. |

## 3. Components

| Fate | Count |
|---|---|
| Production component, bundled from unedited source | 20 |
| Bundled, but hidden behind a replacement | 2 |
| Re-implemented natively | 15 |
| Superseded by a new part | 5 |
| Not in the prototype; production must keep it | 1 |
| Not used on the live site | 1 |
| **Total** | **44** |

"Bundled and restyled" means the source file is unedited, while the build changes its colours and label styling.

| Component | What it does | Fate |
|---|---|---|
| `SiteChrome.tsx` | Header, menu and footer | Superseded by the shell in `prototype/index.html` |
| `GoogleAnalytics.tsx` | Analytics tag | Not in the prototype; production must keep it |
| `MilimPet/MilimPet.tsx` | Page companion | Bundled; environment restyled |
| `MilimLive.tsx` | Hero character | Bundled; environment restyled |
| `HeroMilimBridge.tsx` | Hero to companion hand-off | Bundled |
| `FieldManual.tsx` | Concept map and two tickets | Re-implemented in `home`, without the two tab sets |
| `RegistryHandoff.tsx` | "Take root" Skill Tree band | Re-implemented in `home` |
| `BlogPostCard.tsx` | Post card | Re-implemented in `js/parts.js` and `js/views/blog.js` |
| `BlogArchive.tsx` | Archive controls | Re-implemented in `js/views/blog.js` |
| `PostShareBar.tsx` | Copy link and share | Bundled and restyled; moved into the title block |
| `ReviewLoopHook.tsx` | Review-loop simulator | Bundled and restyled |
| `TiredBossMeme.tsx` | Pausable GIF | Bundled and restyled |
| `CopyCommand.tsx` | Command with copy button | Bundled in posts and reports; native views use the new `.cmd` part |
| `CopyPrompt.tsx` | Prompt card | Bundled and restyled |
| `CopyPage.tsx` | Guide copy bar and preview | Bundled and restyled |
| `GuideHeroLadder.tsx` | A to E hero ladder | Bundled and restyled |
| `GuideQuickNav.tsx` | Guide contents | Bundled and restyled |
| `GuideMathFigures.tsx` | Cost and cache figures | Bundled and restyled |
| `StackRow.tsx` | Folding table rows on phones | Bundled and restyled |
| `OrchestrationFieldCards.tsx` | Four rule cards | Bundled and restyled |
| `OrchestrationMotionHook.tsx` | Architecture simulator | Bundled and restyled |
| `OrchestrationInteractiveDiagrams.tsx` | Three guide diagrams | Bundled and restyled |
| `PlaybookContinuity.tsx` | Fresh agent toggle | Bundled |
| `PlaybookWalkthrough.tsx` | Doors and layers stepper | Bundled |
| `ReportCharts.tsx` | CI churn statistics and charts | Bundled and restyled |
| `ClaimIndexFigures.tsx` | Two claim figures | Hidden. The door-cost figure is reused; the stale tally is replaced by one counted from the rows |
| `ClaimIndexClient.tsx` | Claim accordions | Hidden. The new ledger reads its rows |
| `ContextCompactionBenchClient.tsx` | Compaction report views | Bundled and restyled; opens on the web view |
| `labs/LabThumb.tsx` | Animated lab thumbnails | Superseded by new drawn loops |
| `labs/ContextDietAnalyzer.tsx` | Analyzer | Re-implemented |
| `labs/ContextDietEvidence.tsx` | Benchmark charts | Re-implemented |
| `labs/LabLeaderboard.tsx` | Leaderboard | Re-implemented |
| `labs/InfoTip.tsx` | Question-mark tooltip | Superseded by text on the page |
| `labs/PrivacyNote.tsx` | Privacy strip | Superseded by text beside each input |
| `labs/craft/CraftCanvas.tsx` | The game | Re-implemented |
| `labs/craft/CraftChromeBar.tsx` | Lab toolbar | Re-implemented |
| `labs/craft/TrafficCounter.tsx` | Global fusion count | Superseded by an honest empty state |
| `labs/craft/OnboardingModal.tsx` | Welcome dialog | Re-implemented as the "How to play" dialog |
| `labs/craft/AboutModal.tsx` | Credits and Neal Agarwal attribution | Re-implemented; attribution and takedown promise kept |
| `labs/craft/ContributorCollection.tsx` | Builders collection | Re-implemented |
| `labs/craft/CraftTooltip.tsx` | Tooltip | Re-implemented |
| `labs/craft/CraftFaq.tsx` | FAQ | Re-implemented as open text |
| `labs/craft/MilimDragon.tsx` | CSS dragon | Not used on the live site |
| `labs/supabase/SupabaseConsole.tsx` | Diagnostics and schemas | Re-implemented |

### Stand-ins that exist only in the prototype

These make the production code run without its server. None of them ships.

| Stand-in | What it replaces |
|---|---|
| `prototype/tools/shims/next-image.tsx`, `next-link.tsx`, `next-navigation.ts`, `next-script.tsx` | The Next.js image, link, navigation and script modules |
| `prototype/tools/shims/site-chrome.tsx` | The header and footer that production pages import, so they are not printed twice |
| `prototype/tools/shims/rive-webgl2.ts` | The export format of the character's animation runtime |
| Hash routing, with the production path in `data-path` | Real addresses. The five redirects are not reproduced |
| Relative public addresses | Addresses from the site root |
| Sample rows and "Preview a state" controls | Server answers on Context Diet and Supabase Hub, labelled as synthetic |
| The prototype note, the button that deals skills and the simulated discovery ledger | The live forge in Infinite Skill Craft |
| Storage keys that begin `gaia-proto:` | The production key names in `HANDOFF.md`, section 6.9 |
| `#system` | Nothing. It is a specimen of every part |
| `prototype/tools/export.mjs` and `.export/` | Nothing. They write a copy for static hosting that differs in six small ways that are not design decisions |

## 4. Surfaces that are not pages

The prototype changes none of these in production.

| Surface | What the redesign assumes |
|---|---|
| `GET /api/context-diet/github` | Unchanged. The analyzer needs it. |
| `GET` and `POST /api/context-diet/leaderboard` | Unchanged. The table needs `GET`; `POST` still has no form. |
| `GET /api/version` | Unchanged. It has no caller on the site. |
| `POST /labs/infinite-skill-craft/api/fuse` | Unchanged. Pairs outside the known recipes need it. |
| `GET /labs/infinite-skill-craft/api/stats` | Unchanged, but a zero or a failure must show as no figure. |
| `GET /labs/supabase/api/health` | Unchanged. Whether it should stay public is an open question. |
| Five redirects in `next.config.mjs` | Must be kept. The prototype's router does not reproduce them. |
| `/sitemap.xml` | Unchanged. It lists 21 of 45 pages and needs completing. |
| `/robots.txt` | Unchanged. It allows everything, including the Supabase Hub. |
| Page metadata | Not designed here. The prototype sets page titles only. |
| Research error page | Redesigned with navigation. Preview it by setting `sessionStorage['gaia-proto:research-error']` to `1` and reloading `#research`. |
| Not-found page | **New.** Production has none. Any unknown hash shows the design. |
| Design specimen | Prototype only, at `#system`. It is not a proposed public page. |

## 5. Changes to information architecture

### Navigation and footer

| Item | Live site | Redesign |
|---|---|---|
| Primary navigation | About, Labs, Research, Blog, MCP, Ledger, Skill Tree, GitHub | Research, Blog, Labs, About, GitHub |
| Labs | Opens the home page section | Opens the `/labs` page |
| Ledger | Opens the home page section | Leaves the navigation. Reached from Research, which is the full ledger, and from the home page's main button |
| MCP | In the navigation and footer | Leaves the navigation. Reached from the footer ("Gaia MCP has moved"), the home page's Skill Heaven section and the ledger |
| Skill Tree | Last navigation item | In the strip above the navigation on every page, and in the footer |
| Skill Heaven | In neither | In the same strip and in the footer |
| Footer | About, Research, Blog, MCP, GitHub | Adds Labs, Skill Tree, Skill Heaven and House rules |
| Header behaviour | Scrolls away; no current-page mark | Stays in view and marks the current section. On phones the peg strip scrolls away and the navigation row stays |

Issue #244 leaves the future of the Gaia MCP card to you. Removing MCP from the navigation is likewise a proposal.

### Home page order

| Live position | Live section | Redesign position | What happened |
|---|---|---|---|
| 1 | Hero | 1 | New headline and copy. Three phrases in the opening sentence are links, each tied to a yellow receipt: the parallel-scouting benchmark, the compaction benchmark and the claim index. The main button is now "Open the ledger"; "Read the blog" is second. |
| 1 | Laboratory status rail | 1 | Replaced by a title block with counts taken from the site's data. "Labs live 02" is dropped. |
| 2 | Three latest posts | 2 | Same place. Cards show title, description, date, category and one compact byline. |
| 7 | Ledger | 3 | Moved up. Verified entries keep their notes. The other seven show title, type and stamp; their notes are on `/research`. |
| 6 | Labs and games | 4 | Moved up, with a link to `/labs` and a button that holds the drawings still. |
| 5 | Installable skills | 5 | Same six skills, set as rows. |
| 3 | Field manual | 6 | Moved down and shortened. The tabs now live on the guide and the Playbook. |
| None | One system, three names | 7 | New on the home page. A short form of the loop explained on `/about`. |
| 4 | Skill Heaven and Skill Hell | 8 | Moved down. The two cards become one line of seven rungs. "Gated" is removed, following `founder/RATIFICATION.md` N13. |
| 8 | "Take root" Skill Tree scene | 9 | Kept, as the night scene. The picture comes to rest on the roots, where a very small Milim sits. |
| 9 | Directives | 10 | Kept as house rules. The rules lose their numbers, and the button now opens the ledger instead of the Skill Tree. |

The section addresses `#blog`, `#field-manual`, `#skill-heaven-hell`, `#skills`, `#labs`, `#ledger`, `#skill-tree` and `#directives` all still exist.

### Other pages

| Page | Change |
|---|---|
| `/about` | The poster no longer opens the page: three stacked sheets do, and the poster sits in the change log. "What is Gaia?" becomes "Four questions, kept apart". The loop, chooser table and dated changes are kept. "Who is in the lab" is new. |
| `/research` | Array order becomes grouping by status. The claim index and demo gain their first links from an index. |
| `/labs/infinite-skill-craft` | Opens on the board instead of a welcome dialog. |
| `/labs/context-diet` | The top banner is gone. Version, source link and the two modes are kept further down the page. |
| `/mcp` | The two comparison cards become one table. The seven-rung line is added. |

## 6. Defects the redesign should not inherit

This summarises section 3 of the inventory. "Resolved" means resolved in the prototype; production still has the defect. "Deferred" means a matter of data or published content that you have asked to leave for now: the prototype shows it as it is, and it is not part of the first engineering campaign.

### Routing and structure

| Ref | Defect | In the prototype |
|---|---|---|
| A1 | A finished draft post, `skills-api-adoption`, has no page | Deferred |
| A2 | `/labs` has no links to it | Resolved |
| A3 | Internal Supabase tool is public | Open; the page now says so clearly |
| A4 | Claim index and demo are missing from the research index | Resolved |
| A5 | Sitemap lists 21 of 45 pages | Open |
| A6 | No not-found page; the error page has no navigation | Resolved as designs; no loading page is designed |
| A7 | Three broken links in the HH methodology | Open; they are still broken in the prototype |
| A8 | Companion maps two addresses that do not exist | Open |
| A9 | Three public files are linked from nowhere | Open |
| A10 | Header repeated by every page; thin footer; no current-page mark | Resolved |
| A11 | Back links missing or misnamed | Partly. Posts gain older and newer links; the parallel-scouting report still has no back link |
| A12 | External-link arrow used on same-tab links | Partly. Fixed on Context Diet; production pages keep the source's marks |

### Content and data

| Ref | Defect | In the prototype |
|---|---|---|
| B1 | `/mcp` contradicts its title, ledger row and companion lines | Partly. The page and its title are clear; the ledger row, the companion's lines and four install facts are deferred |
| B2 | `data/mcp.ts` is rendered nowhere | Deferred |
| B3 | Skill Heaven's state differs by page | Partly. About uses the standard stamp, `WIP`; the wording elsewhere is deferred, and which word is right is question 2 in `HANDOFF.md`, section 12 |
| B4 | Archive and posts disagree on titles, authors and descriptions | Deferred |
| B5 | Nine byline formats | Resolved for posts. Report headers keep their own author lines, now with the AI disclosure beside Nova's name |
| B6 | Archive filters miss most posts | Resolved |
| B7 | Claim tallies are typed by hand and stale | Resolved: the page counts its own tables, which are unedited |
| B8 | A PROPOSED stamp in the verified colour | Resolved |
| B9 | Wrong install wording and an unsupported Skill Tree link on two reports | Deferred |
| B10 | Literal `$K$` in a report deck | Resolved |
| B11 | Invented fusion count of 4,200 | Resolved |
| B12 | Companion lines cite figures no page supports | Deferred |
| B13 | Context Diet has stale image text, three state labels and no submission form | Open |
| B14 | About's revision stamp is older than its newest entry, and the copy names a repository | Deferred |
| B15 | Page title suffix printed twice on three pages | Not covered; the prototype sets its own titles. Production fixes it |
| B16 | Several figures are maintained twice | Open |

### Design system

| Ref | Defect | In the prototype |
|---|---|---|
| C1 | No shared page template | Resolved in principle: one reading frame serves all 36 articles and reports |
| C2 | Style variables used but never defined | Open in source |
| C3 | Figures hard-code a dark palette | Resolved at build time. The rules are in `prototype/tools/figure-palette.mjs` |
| C4 | About 1,100 lines of dead CSS, and classes with no CSS | Open in source |
| C5 | Several table, footer, heading and breakpoint systems | Partly |
| C6 | Fonts load from Google; thumbnails do not load lazily | Resolved: fonts are local and archive images below the first four load lazily |
| C7 | Whole page designs in inline styles | Resolved for native views |
| C8 | Lost spacing on `/mcp` and lost blue on About | Resolved. Research is now pink on About, not blue |

### Accessibility and interaction

| Ref | Defect | In the prototype |
|---|---|---|
| D1 | Tabs without arrow keys or proper wiring | Partly. Fixed on `/mcp`; the simulator, compaction tabs and guide diagrams are unchanged |
| D2 | Craft details open by pointer only | Resolved |
| D3 | Compaction report opens on a PDF; some jump links go nowhere | Partly. Opens on text; the Abstract link still has no target |
| D4 | Repeated element ids | Partly. Fixed on the agent-plugins post; other pages not verified |
| D5 | HH video has no caption track; compaction figures have no accessible names; one GIF cannot pause | Partly. Only the GIF is fixed |
| D6 | Heading order and missing heading links | Resolved on `/mcp`, `/labs` and posts |
| D7 | Two floating overlays on posts | Resolved: share buttons sit in the title block and the companion can be docked |
| D8 | No consent for analytics, YouTube or Google Fonts | Partly. YouTube waits for a click and fonts are local; analytics consent is open |
