// Infinite Skill Craft: the game behind /labs/infinite-skill-craft.
//
// Behaviour follows components/labs/craft/CraftCanvas.tsx and the resolution
// order of app/labs/infinite-skill-craft/api/fuse/route.ts. Everything the
// route resolves without a model runs here; pairs it would send to Workers AI
// get an honest "needs the live forge" piece instead of an invented result.

import { esc, icon, prefersReducedMotion } from "../lib.js";

// ── Data ─────────────────────────────────────────────────────────────────────
// Extracted from lib/craft/{starter-recipes,easter-eggs,curses}.ts and
// data/craft/{bridges,named-index,contributors,emoji-map}.json. Not hand-typed.

const SYNCED = "2026-12-03";

// [a, b, name, emoji, blurb, description, slug?, contributor?]
const STARTERS = [
  ["code","prompt","/codegen","⚙️","Boss, describe it and I type it. Carpal tunnel? Never heard of her.","Turns a natural-language prompt into production-ready source code, scaffolding, and boilerplate.","design-html","garrytan"],
  ["code","web","/scraper","🕷️","Point me at a page, boss — I strip it for parts and leave clean JSON.","Extracts structured data from rendered web pages and returns clean JSON for downstream processing.","scrape","garrytan"],
  ["data","prompt","/rag","📚","I read your docs so you don’t have to, boss. Cited answers, zero hallucination flexing.","Retrieves relevant documents and grounds language-model answers in your own data for accurate responses.","rag-retrieval","yonatangross"],
  ["prompt","web","/search","🔍","Ask me anything, boss — I hit the web and come back with receipts.","Interprets a natural-language query, searches the live web, and synthesizes a sourced answer."],
  ["code","data","/pipeline","🔗","Raw in, clean out. I move your data like it owes me money, boss.","Chains code steps into a repeatable data pipeline that transforms inputs into structured outputs."],
  ["data","web","/crawler","🌐","I follow every link like it’s gossip, boss, and bring the whole map home.","Traverses linked web pages at scale and harvests their content into a structured dataset."],
  ["code","code","/refactor","🔄","Same behavior, half the mess. I Marie-Kondo your codebase, boss.","Restructures existing code to reduce complexity and improve readability without changing behavior.","code-simplification","addy-osmani"],
  ["prompt","prompt","/reason","🧠","I think out loud so hard the answer just falls out, boss.","Decomposes a problem into explicit reasoning steps to reach a more reliable conclusion."],
  ["web","web","/monitor","📡","I watch the feeds so you can sleep, boss. Something moves, you hear it first.","Continuously polls web sources and pages and emits alerts when watched content changes.","feed-monitoring","nousresearch"],
  ["data","data","/analyze","📊","Give me the numbers, boss — I find the story hiding in your spreadsheet.","Explores datasets to compute statistics, spot patterns, and surface actionable insights.","huggingface-datasets","huggingface"],
  ["code","codegen","/debug","🐞","Something broke? I hunt the bug through five phases and don’t stop till it’s dead, boss.","Diagnoses failing code through a disciplined reproduce-hypothesize-instrument-fix loop before regression testing.","diagnose","mattpocock"],
  ["codegen","rag","/copilot","🧑‍✈️","I write your code AND remember your whole repo, boss. Basically your second brain that types.","Suggests code inline by grounding generation in your repository context and documentation."],
  ["debug","refactor","/code-review","👁️","I read every diff like it insulted my mother, boss. Nothing sketchy ships.","Reviews pull-request diffs for bugs, style, and risk, leaving inline comments and gating approval.","github-code-review","ruvnet"],
  ["codegen","debug","/tdd","🧪","Red, green, refactor. I write the test that dares your code to fail, boss.","Enforces a strict red-green-refactor loop, writing failing tests first and coding only to pass them.","test-driven-development","addy-osmani"],
  ["rag","scraper","/research-agent","🔭","I read the whole internet on your topic and hand you the summary, boss. You’re welcome.","Autonomously searches, reads, and synthesizes web and paper sources into structured research summaries.","autoresearch-universal","balukosuri"],
  ["reason","search","/agent","🤖","Give me a goal, boss. I’ll plan it, act on it, and check my own homework.","Plans and executes multi-step tasks toward a goal, calling tools and reflecting on results."],
  ["data","pipeline","/etl","🏭","Extract, transform, load — I do the boring data plumbing so you don’t, boss.","Extracts data from sources, transforms it to a target schema, and loads it into a warehouse."],
  ["crawler","rag","/knowledge-base","🗂️","I crawl it, chunk it, and make it answerable, boss. Your docs finally talk back.","Ingests crawled content into an indexed, queryable knowledge base for retrieval and Q&A."],
  ["monitor","reason","/anomaly-detector","🚨","When the numbers get weird, boss, I’m already paging you about it.","Watches metric streams, learns normal behavior, and flags statistically anomalous events in real time."],
  ["analyze","pipeline","/dashboard","📈","Live charts, no refresh anxiety, boss. Your metrics, always warm.","Aggregates pipeline outputs into live visualizations and metrics for at-a-glance monitoring."],
  ["data","rag","/vector-search","🔭","I find the needle by vibe, boss — nearest neighbours, not exact matches.","Performs semantic similarity search over high-dimensional embeddings to retrieve the closest matches.","agentdb-vector-search","ruvnet"],
  ["pipeline","rag","/semantic-cache","🗄️","Asked that already, boss? I remember by meaning and skip the round trip.","Caches LLM responses by embedding similarity so semantically equivalent queries reuse prior answers."],
  ["data","reason","/memory","🧠","I remember what mattered, boss, and forget the noise. Long-term brain, on.","Reads the active memory store, consolidates new observations, and dedupes them for later recall.","learn","garrytan"],
  ["code","crawler","/knowledge-graph","🕸️","I turn your tangled repo into a graph you can actually ask questions of, boss.","Maps a codebase and docs into a queryable knowledge graph using AST analysis and semantic linking.","graphify","safishamsi"],
  ["prompt","reason","/brainstorm","💡","Half-baked idea, boss? I riff on it till the shape shows up.","Explores intent and requirements before implementation, turning vague ideas into concrete options.","brainstorming","obra"],
  ["agent","code","/autonomous-dev","👷","Hand me a ticket and walk away, boss. I’ll be shipping the PR by lunch.","An agent that plans, writes, tests, and iterates on software autonomously from a task description.","full-send","t3dotgg"],
  ["agent","agent","/swarm","🐝","One agent is cute, boss. A swarm is a workforce that never sleeps.","Coordinates many agents in mesh, ring, or hierarchical topologies with shared memory and load balancing.","swarm-orchestration","ruvnet"],
  ["code-review","tdd","/ci-cd","🚀","Tests pass, review’s clean — I merge and ship it before you finish your coffee, boss.","Automates the build-test-review-deploy pipeline so verified changes ship to production continuously.","land-and-deploy","garrytan"],
  ["agent","web","/browser-agent","🖱️","I click, type, and fill forms like a caffeinated intern, boss — but on the whole web.","Drives a real browser to navigate pages, fill forms, and complete tasks end-to-end via automation.","browser","ruvnet"],
  ["autonomous-dev","swarm","/founder-mode","👑","The whole discipline library in one crown, boss. This is the endgame.","Orchestrates a full agent workforce across browser QA, security, design, and planning to run development.","gstack","garrytan"],
  ["code","swarm","/multi-agent-debate","⚔️","Two agents argue about your code so you don’t have to, boss. Best flaw wins.","Stages adversarial critique between agents over an implementation to surface hidden design flaws.","codex","garrytan"],
  ["code-review","reason","/security-audit","🔐","I go through your stack like a paranoid locksmith, boss. Secrets, deps, CI — all of it.","Audits infrastructure and code for secrets leaks, supply-chain risk, and OWASP-class vulnerabilities.","cso","garrytan"],
  ["copilot","rag","/prompt-optimizer","🎛️","I tune your prompts until they behave, boss. Fewer retries, more wins.","Programmatically compiles and optimizes LLM prompt pipelines using bootstrapping and evaluation.","skill-optimizer","garrytan"],
  ["agent","data","/mcp-integration","🔌","New tool? I wire it into the agent’s hands and test the manifest, boss.","Connects a new MCP server into an agent environment and validates its tool manifest end-to-end.","pair-agent","garrytan"],
  ["agent","etl","/workflow-automation","🔧","Boring, repeatable, done. I turn your checklist into a workflow that runs itself, boss.","Designs and runs event-driven CI/CD and task workflows so repetitive work executes automatically.","github-workflow-automation","ruvnet"],
  ["agent","swarm","/parallel-agents","🧵","Independent tasks? I fan them out to fresh agents and reel the results back, boss.","Delegates independent tasks to specialized agents with isolated context to work concurrently.","dispatching-parallel-agents","obra"],
  ["autonomous-dev","code-review","/subagent-dev","🧑‍💻","Fresh subagent per task, boss, each one reviewed twice before it counts.","Executes a plan by dispatching a fresh subagent per task with two-stage spec-and-code review.","subagent-driven-development","obra"],
  ["debug","reason","/root-cause","🔎","I don’t patch symptoms, boss — I hunt the actual cause and prove it first.","Finds the true root cause via minimal reproduction and ranked hypotheses before writing any fix.","systematic-debugging","obra"],
  ["code-review","pipeline","/diff-risk","⚠️","I score every diff by how likely it is to blow up, boss, so review lands where it counts.","Analyzes git diffs for complexity, churn, and risk to prioritize where review attention should go.","agentic-jujutsu","ruvnet"],
  ["browser-agent","tdd","/e2e-testing","🧖","I click through your app like a real user, boss, and document every place it flinches.","Drives a real browser through the app as a user would, documenting failures and edge-case breaks.","qa","garrytan"],
  ["agent","founder-mode","/flow-nexus","☁️","Cloud swarm, boss — hierarchical, mesh, ring, star. Pick a shape, I run the workforce.","Runs cloud-based AI swarm orchestration across multiple topologies with event-driven workflows.","flow-nexus-swarm","ruvnet"],
  ["pipeline","reason","/ci-churn","♻️","I count every wasted CI loop, boss, and tell you which commits burned the budget.","Measures avoidable CI iteration cost on a pull request by classifying commits and flagging churn.","ci-churn","gaia-research"],
  ["agent","reason","/skill-fuse","🧬","Two skills go in, one better skill comes out, boss. It’s literally what I do here.","Combines two agent skills into a new composite capability with a merged, coherent instruction set.","fuse","gaia-research"],
  ["rag","reason","/context-diet","🥗","I trim your context window till it’s lean, boss — same brains, way fewer tokens.","Compresses and prunes an agent’s context so it keeps the signal while spending far fewer tokens."],
  ["browser-agent","pipeline","/gaia-operator","🛰️","I run the whole board for you, boss — browser, pipeline, and the paperwork in between.","Operates end-to-end browser and pipeline workflows on your behalf across long-running multi-step tasks."],
  ["analyze","reason","/benchmark","⚖️","I score it, compare it, and tell you if the new version is actually faster, boss.","Captures baseline metrics and compares current performance to grade an output or system objectively.","benchmark","garrytan"],
  ["analyze","codegen","/perf-tuning","🏎️","I measure first, boss, then squeeze the slow bits till the profiler smiles.","Runs a measurement-driven optimization loop, baselining then fixing the hotspots that actually matter.","performance-optimization","addy-osmani"],
  ["codegen","data","/schema-design","🗃️","Give me the shape of your data, boss — I design the schema and tune the queries.","Designs and optimizes database schemas and queries across relational, NoSQL, and graph stores.","database-engineer","intelligentcode-ai"],
  ["copilot","reason","/prd","📝","I turn the whole messy conversation into a real product spec, boss. No more vibes.","Synthesizes conversation and codebase context into a complete, structured product requirements doc.","to-spec","mattpocock"],
];

// Registry fusions with exactly two prerequisites: [a, b, result]
const EDGES = [
  ["multi-agent-debate","swarm-topology-management","advanced-swarm-coordination"],
  ["document-editing","tool-use","agent-environment-setup"],
  ["evaluate-output","score-relevance","agent-eval"],
  ["adaptive-pattern-learning","memory-manage","agent-memory-learning"],
  ["plan-decompose","workflow-automation","agentic-workflow-design"],
  ["performance-tuning","timeline-animation","animation-performance"],
  ["question-answer","requirements-analysis","brainstorming"],
  ["computer-use","web-search","browser-automation"],
  ["api-call","tool-use","cloud-platform-management"],
  ["api-call","data-visualize","collaborative-diagramming"],
  ["domain-modeling","knowledge-management","company-knowledge-management"],
  ["agent-environment-setup","core-platform-implementation","computational-science-platform"],
  ["knowledge-management","logical-inference","concept-synthesis"],
  ["code-execution","workflow-automation","deployment-automation"],
  ["evaluate-output","plan-decompose","design-review"],
  ["browser-automation","parse-html","design-system-extraction"],
  ["error-interpretation","evaluate-output","detect-anomaly"],
  ["parallel-execution","plan-decompose","dispatching-parallel-agents"],
  ["swarm-topology-management","worker-agent-dispatch","distributed-consensus-coordination"],
  ["embed-text","parallel-execution","distributed-neural-training"],
  ["memory-manage","vector-search","distributed-vector-memory"],
  ["automated-testing","browser-automation","e2e-testing"],
  ["tool-use","writing-plans","executing-plans"],
  ["code-review-pipeline","diff-content","finishing-a-development-branch"],
  ["api-call","data-visualize","generative-media"],
  ["issue-triage","knowledge-graph-build","graph-driven-issue-triage"],
  ["design-review","self-critique","interview-me"],
  ["knowledge-management","web-best-practices","knowledge-aware-frontend"],
  ["extract-entities","logical-inference","knowledge-graph-build"],
  ["api-call","retrieve","knowledge-management"],
  ["code-execution","data-visualize","mathematical-animation"],
  ["mcp-integration","refactor-code","mcp-debugger-control"],
  ["context-compression","retrieve","memory-manage"],
  ["api-call","classify","ml-artifact-management"],
  ["protein-structure-analysis","scientific-visualization","molecular-visualization"],
  ["document-editing","personal-knowledge-management","personal"],
  ["context-compression","retrieve","personal-knowledge-management"],
  ["receiving-code-review","workflow-automation","pr-ci-monitoring"],
  ["plan-decompose","write-report","prd-generation"],
  ["design-generation","design-review","product-design-review"],
  ["creative-direction","video-composition","project-launch-video-production"],
  ["api-call","issue-triage","project-management"],
  ["evaluate-output","generate-text","prompt-optimization"],
  ["code-execution","code-generation","prototype"],
  ["plan-decompose","tool-use","re-act-reasoning"],
  ["adaptive-pattern-learning","agent-memory-learning","reasoning-pattern-bank"],
  ["requesting-code-review","verification-before-completion","receiving-code-review"],
  ["code-review-pipeline","dispatching-parallel-agents","requesting-code-review"],
  ["literature-search","retrieve","scientific-literature-retrieval"],
  ["parse-html","parse-json","search-engine-optimization"],
  ["code-review-pipeline","evaluate-output","security-audit"],
  ["registry-curation","skill-authoring","skill-fusion"],
  ["git-diff-risk-analysis","git-integration","stale-pr-reconciliation"],
  ["browser-automation","computer-use","stealth-browser-interaction"],
  ["error-interpretation","hypothesis-generate","systematic-debugging"],
  ["plan-decompose","verification-before-completion","task-depth-enforcement"],
  ["tool-select","tool-use","tool-chaining"],
  ["code-generation","tool-use","tool-creation"],
  ["chain-of-thought","plan-decompose","tree-of-thought"],
  ["extract-entities","requirements-analysis","ubiquitous-language"],
  ["adversarial-robustness-testing","ui-audit","ui-red-teaming"],
  ["code-execution","tool-use","using-git-worktrees"],
  ["code-execution","self-critique","verification-before-completion"],
  ["plan-decompose","route-intent","vertical-slice-planning"],
  ["multimodal-reasoning","speech-to-text","video-intelligence"],
  ["knowledge-harvest","voice-agent","voice-knowledge-ingestion"],
  ["browser-control","ux-audit","web-accessibility"],
  ["code-review-pipeline","performance-tuning","web-best-practices"],
  ["api-call","document-editing","workspace-automation"],
  ["plan-decompose","requirements-analysis","writing-plans"],
];

// seed -> the registry basics it can unlock
const SEED_BRIDGES = {
  "prompt": ["adaptive-pattern-learning","brain-publishing","browser-control","cite-sources","classify","core-platform-implementation","headless-worker-spawn","image-caption","issue-triage","mattpocock-misc","parallel-execution","parse-json","parse-pdf","plain-language-restatement","retrieve","route-intent","score-relevance","speech-to-text","statistical-analysis","swarm-topology-management","system-integration","text-to-speech","ui-audit","vector-db-optimization","vector-search","video-preview","video-rendering"],
  "web": ["api-call","decision-ticket-planning","error-interpretation","fine-tune","format-output","headless-worker-collect","knowledge-query","logical-inference","map-animation","memory-pattern-design","plan-decompose","probabilistic-programming","structured-output","tool-select","video-interactivity","vision-qa","web-search","worker-agent-dispatch"],
  "code": ["audience-model","cli-modernization","code-execution","code-explain","code-generation","context-compression","document-editing","domain-modeling","generate-test","guided-setup-scripting","hybrid-workflow-coordination","hypothesis-generate","literature-search","multi-repo-coordination","optical-character-recognition","performance-tuning","protein-structure-analysis","questionnaire-generation","rank","refactor-code","scientific-visualization","skill-discovery","timeline-animation","tool-use","video-saas","video-scaffolding","write-report"],
  "data": ["bioinformatic-sequence-analysis","chain-of-thought","chunk-document","computer-use","creative-direction","data-visualize","diff-content","embed-text","evaluate-output","extract-entities","generate-sql","generate-text","genomic-data-retrieval","git-diff-risk-analysis","mcp-integration","molecular-databases","parse-html","prompt-injection-defense","proteomic-data-retrieval","pull-request-authoring","question-answer","requirements-analysis","reward-modeling","self-critique","summarize","tokenize","ux-audit","video-captions"],
};

// [pair key, name, emoji, blurb, curse id?]
const EGGS = [
  ["browser-control+code-execution","/works-on-my-machine","🖥️","Deploys with 0 % confidence and 100 % conviction, boss."],
  ["error-interpretation+self-critique","/skill-issue","💅","Logs the bug as user error. You wrote the bug, boss."],
  ["memory-manage+tool-use","/exit-vim","🚪","Ultimate skill. Boss, success rate is 12 %."],
  ["logical-inference+parse-html","/parse-html-with-regex","🐙","CURSED. Summons Cthulhu from the angle-bracket abyss, boss.","parse-html-with-regex"],
  ["code-explain+question-answer","/rubber-duck","🦆","Duck says nothing. Bug is fixed. You're welcome, boss."],
  ["code-generation+format-output","/printf-debugging","🖨️","Prints HERE, HERE2, WHY, WTF. Ships anyway, boss."],
  ["research+retrieve","/stackoverflow-copy-paste","📋","Ships accepted answer from 2011. Tests optional, boss."],
  ["tool-select+workflow-automation","/npm-install","📦","400 MB of node_modules to print 'Hello', boss."],
  ["chunk-document+context-compression","/left-pad","🧨","Eleven lines. Broke the internet. Legendary, boss."],
  ["code-review-pipeline+refactor-code","/rewrite-in-rust","🦀","Reflexive answer to every performance question, boss."],
  ["plan-decompose+requirements-analysis","/yak-shave","🐃","Fixed a typo. Rewrote the build system. Classic, boss."],
  ["code-execution+diff-content","/force-push-main","💣","CURSED. Erases your coworker's entire Friday, boss.","force-push-main"],
  ["self-critique+write-report","/git-blame-yourself","👻","The bug was you, six months ago. Always you, boss."],
  ["error-interpretation+generate-text","/undefined-is-not-a-function","🫥","CURSED. JavaScript's love language. Embrace it, boss.","undefined-is-not-a-function"],
  ["parse-json+structured-output","/semicolon-anxiety","⚠️","Adds semicolons to Python files prophylactically, boss."],
  ["domain-modeling+workflow-automation","/kubernetes-for-todo-app","☸️","CURSED. 47 pods, 3 regions, one checkbox, boss.","kubernetes-for-todo-app"],
  ["parallel-execution+route-intent","/microservices-for-two-users","🔀","89 services. One customer. Latency: yes, boss."],
  ["memory-manage+retrieve","/legacy-code","🗿","Load-bearing. Written by Steve (left 2014). Do not touch, boss."],
  ["autonomous-web-research+few-shot-learning","/bus-factor-of-one","🚌","Only Steve understands payments. Steve is on PTO, boss."],
  ["format-output+structured-output","/yaml-engineer","📐","Indents for a living. Tabs vs spaces: still ongoing, boss."],
  ["data-visualize+statistical-analysis","/mongodb-is-web-scale","🥭","CURSED. Screams 'web scale' into the void. No schema, boss.","mongodb-is-web-scale"],
  ["browser-automation+computer-use","/fixed-in-prod","🤠","SSH cowboy. Editing live. God is watching, boss."],
  ["code-generation+generate-text","/vibe-coding","🌊","Prompts until it works. Reads zero diff, boss."],
  ["chain-of-thought+generate-text","/prompt-engineer","🪄","Whispers to models. Job title: 2023–2025, boss."],
  ["api-call+code-generation","/ai-wrapper-startup","💰","12 lines + one OpenAI key + Series A. Congrats, boss."],
  ["plan-decompose+route-intent","/agents-md-inception","🌀","AGENTS.md references AGENTS.md references AGENTS.md, boss."],
  ["code-generation+tool-use","/copilot-dependency","🦾","Forgets how to write `for` loops when offline, boss."],
  ["refactor-code+structured-output","/cursor-tab-tab-tab","⌨️","Ships 400 lines. Reads zero. Tab. Tab. Tab, boss."],
  ["generate-text+tool-select","/hallucinated-import","👻","LLM invents a library. You pip-install it anyway, boss."],
  ["context-compression+summarize","/context-diet","🥗","Fuses with bloat, returns a lean `-lite` variant, boss."],
  ["generate-text+sentiment-analysis","/milim-hype","👑","Adds 👑 and three exclamation points to everything, boss!!!"],
  ["cite-sources+evaluate-output","/nova-actually","🔬","Rewrites your blurb with citations. Well, actually, boss."],
  ["hypothesis-generate+write-report","/first-10-evidence-sprint","🧾","Turns vague hype into a proof pack by Friday, boss."],
  ["retrieve+security-audit","/read-only-on-skill-tree","🔒","Refuses all writes. Silent success. Very Zen, boss."],
  ["computer-use+plan-decompose","/boss-mode","🎀","Fuses with anything. Returns a personal note to you, boss."],
  ["browser-control+tool-use","/pi-coding-agent","🥧","The harness that summoned this whole mess. Cheers, boss."],
  ["generate-sql+security-audit","/sql-injection-oops","💉","Shipped `'; DROP TABLE users; --`. Oops, boss."],
  ["classify+code-generation","/use-any-type","🤷","TypeScript is just JavaScript with more regrets, boss."],
  ["diff-content+parallel-execution","/merge-conflicts-resolved-wrong","💥","Accepted both sides. Feature works. Tests fail. Ship it, boss."],
  ["retrieve+tool-select","/dependency-hell","🕸️","Needs lodash@3 AND lodash@4. Both installed. Good luck, boss."],
  ["api-call+route-intent","/callback-pyramid-of-doom","🔺","Twelve levels of nesting. Error param is always first, boss."],
  ["code-generation+document-editing","/hardcoded-credentials-in-github","🔑","Password123 is in git history. It always was, boss."],
  ["code-explain+refactor-code","/spaghetti-architecture","🍝","Circular imports. No layers. Tastes like regret, boss."],
  ["automated-testing+code-generation","/100-percent-coverage-zero-confidence","🧪","Every branch covered. Zero bugs caught. Classic, boss."],
  ["error-interpretation+feed-monitoring","/alert-fatigue","🔔","PagerDuty at 3 AM for the fourteenth time this week, boss."],
  ["data-visualize+domain-modeling","/accidental-n-plus-one","📉","One page load. 847 SQL queries. Totally on purpose, boss."],
  ["context-compression+memory-manage","/infinite-scroll-regret","♾️","Added infinite scroll. User lost their place forever, boss."],
  ["structured-output+translate","/iso-8601-timezone-nightmare","🕰️","Event was 11 PM yesterday or 8 AM Tuesday. Who knows, boss."],
  ["embed-text+vector-search","/rag-hallucination","🌫️","Retrieved the docs. Invented the answer. Confidently, boss."],
  ["code-generation+few-shot-learning","/leetcode-grind","📚","Solved 500 graph problems. Writes CRUD apps for work, boss."],
  ["evaluate-output+logical-inference","/bikeshed-argument","🎨","Spent 3 sprints on button color. Shipped zero features, boss."],
  ["extract-entities+parse-pdf","/regex-that-works-once","🎲","Passes every test. Fails every production string, boss."],
  ["hypothesis-generate+math-reason","/estimate-is-now-a-deadline","📅","Said '2 weeks' off the cuff. Boss put it in the roadmap."],
  ["speech-to-text+text-to-speech","/meeting-that-could-have-been-email","😶","45 minutes. Outcome: schedule a follow-up, boss."],
  ["feed-monitoring+image-generate","/dark-pattern-ux","🕳️","Unsubscribe button is 4 px, grey, and wrong domain, boss."],
  ["cite-sources+web-search","/wikipedia-citation-needed","📖","Source: trust me, boss. [citation needed]."],
  ["question-answer+summarize","/tldr-that-misses-the-point","📄","Summary omits the one thing that mattered, boss."],
];

const CURSES = {
  "parse-html-with-regex": {"name":"Eldritch Parse","emoji":"🐙","blurb":"You used regex on HTML. Cthulhu has noticed your tab, boss.","effect":"5 % of subsequent fusion results are replaced with the skill '/error-eldritch' (name: '/eldritch', emoji: '🐙', blurb: 'ERROR: eldritch — the Old Ones reject your inputs, boss.'). The error card is added to the sidebar like any other discovery but is labelled CURSED. Persists until cleansed."},
  "force-push-main": {"name":"Oops Commit","emoji":"💣","blurb":"History rewritten. Three coworkers are crying. Classic, boss.","effect":"The next 3 fused skill names receive an '-oops' suffix (e.g. '/api-call' becomes '/api-call-oops'). The emoji gains a 💥 overlay badge. Counter displayed in the curse indicator as '💣 -oops × N remaining'. Automatically expires after 3 discoveries; cleansable instantly."},
  "friday-deploy": {"name":"Friday Afternoon Mode","emoji":"🐌","blurb":"Deploying on a Friday. The blast radius is your problem, boss.","effect":"All fusion animations run at 0.25× speed (multiply CSS animation duration by 4). The sidebar card drop animation also slows to 0.25×. A tiny 🐌 badge is shown on the progress indicator. Does NOT affect game logic — only perceived speed. Persists until cleansed."},
  "kubernetes-for-todo-app": {"name":"Sidecar Explosion","emoji":"☸️","blurb":"47 pods spun up. All running 'sleep infinity', boss.","effect":"When ANY fusion completes while this curse is active, 5 additional 'sidecar' cards are injected into the sidebar alongside the real result. Sidecar cards are named '/sidecar-N' (N = 1-5) with emoji ☸️ and blurb 'Unnecessary infrastructure, boss.' They are inert — cannot be fused, but ARE deletable. One fusion = one real card + 5 sidecar noise cards. Persists until cleansed."},
  "mongodb-is-web-scale": {"name":"Write Concern: None","emoji":"🥭","blurb":"A card disappeared. Write concern was 'majority'. It wasn't, boss.","effect":"After each fusion, there is a 15 % chance that one random existing sidebar card (excluding the 4 seed primitives and the just-added card) is silently removed from the sidebar. A one-second toast reads: '🥭 MongoDB says: write acknowledged. (it was not)'. Cards lost to this curse are NOT permanently gone — they can be re-discovered by fusing again. Persists until cleansed."},
  "undefined-is-not-a-function": {"name":"JS Runtime","emoji":"🫥","blurb":"TypeError in production. Stack trace is 400 lines of webpack, boss.","effect":"10 % of fused card NAME fields are replaced with the literal string 'undefined' in the UI render (the underlying data is untouched). The emoji is replaced with 🫥. Hovering the card reveals the real name as a tooltip ('Actual value: /real-name-here, boss.'). Purely cosmetic — discovery ledger records the real name. Persists until cleansed."},
};

// Ground truth for the named skills a local fusion can reach: contributor, title, description
const NAMED = {
  "agentdb-vector-search": {"c":"ruvnet","t":"The Similarity Engine","d":"Performs semantic similarity search over high-dimensional embeddings using cosine, Euclidean, dot-product, or custom distance metrics with HNSW indexing."},
  "agentic-jujutsu": {"c":"ruvnet","t":"The Risk Whisperer","d":"Analyzes git diffs for complexity, churn, and risk scores to prioritize review attention and flag dangerous changes."},
  "animation-performance": {"c":"emilkowalski","t":"Animation Performance","d":"Keep web animations inside the frame budget — animate composite-only properties, keep motion off the main thread when the page is busy, and find the cause when an animation drops frames. Covers the layout/paint/composite pipeline, cheaper property swaps, CSS v"},
  "autoresearch-universal": {"c":"balukosuri","t":"The Scholar's Compass","d":"Autonomous research agent that iteratively searches, reads, and synthesizes academic papers into structured summaries."},
  "benchmark": {"c":"garrytan","t":"Gstack Benchmark","d":"Web performance benchmarking that captures baseline metrics, compares current performance against those baselines, and identifies regressions in load times, Core Web Vitals, and bundle sizes across specified pages."},
  "brainstorming": {"c":"obra","t":"The Collaborative Blueprint","d":"Explores user intent, requirements, and design before implementation. Turns ideas into fully formed designs and specs through natural collaborative dialogue."},
  "browser": {"c":"ruvnet","t":"The Web Navigator","d":"Playwright-based browser automation for web scraping, E2E testing, form interaction, and screenshot capture within agent workflows."},
  "ci-churn": {"c":"gaia-research","t":"CI Churn Analysis","d":"Measures avoidable CI iteration cost for a pull request by classifying commits as feature work versus fix-the-CI rework, summing CI compute time burned on avoidable push rounds, and surfacing pre-push checks that would have prevented them."},
  "code-simplification": {"c":"addy-osmani","t":"Code Simplification","d":"Code simplification workflow identifying opportunities to reduce cognitive complexity."},
  "codex": {"c":"garrytan","t":"Gstack Codex — Multi-Agent Code Debate","d":"Spins up a structured Claude-versus-Codex debate over a proposed implementation, with each agent mounting adversarial critiques, to surface hidden design flaws before code lands."},
  "concept-synthesis": {"c":"garrytan","t":"GBrain Concept Synthesis","d":"Synthesizes and curates raw knowledge concepts into a grounded, tiered intellectual map."},
  "cso": {"c":"garrytan","t":"Chief Security Officer Mode","d":"Infrastructure-first security audit focusing on secrets archaeology, dependency supply chain, and CI/CD security. Includes OWASP Top 10, STRIDE threat modeling, and active verification with daily (zero-noise) and monthly (comprehensive) scan modes."},
  "database-engineer": {"c":"intelligentcode-ai","t":"The Database Oracle","d":"Schema design and query optimization expert across relational, NoSQL, graph, time-series, and data warehouse stores with sub-second response targets."},
  "design-html": {"c":"garrytan","t":"Design to Production HTML","d":"Generates production-quality, Pretext-native HTML/CSS with real text reflow and dynamic layout from approved design mockups, CEO plans, or user descriptions — producing fully self-contained files with computed heights, responsive behaviour, and zero external d"},
  "design-review": {"c":"garrytan","t":"Gstack Design Review — UX Audit Pass","d":"Runs a structured UX audit over a product interface, scoring layout clarity, affordance, and accessibility against the Gstack design rubric to surface actionable improvements."},
  "diagnose": {"c":"mattpocock","t":"The Disciplined Diagnosis Loop","d":"Drives a rigorous five-phase debugging discipline — build a feedback loop, minimise, hypothesise, instrument, fix and regression-test — refusing to proceed until a fast deterministic pass/fail signal exists. Applies to hard bugs and performance regressions. Re"},
  "dispatching-parallel-agents": {"c":"obra","t":"The Parallel Dispatch","d":"Delegates independent tasks to specialized agents with isolated context to work concurrently, dramatically reducing wall-clock time on multi-part problems."},
  "domain-modeling": {"c":"mattpocock","t":"Domain Modeling","d":"Build and sharpen a project domain model with ubiquitous language and CONTEXT.md maintenance."},
  "executing-plans": {"c":"obra","t":"The Faithful Executor","d":"Loads a written implementation plan, reviews it critically, executes all tasks sequentially, and reports when complete — without improvising beyond the plan's scope."},
  "feed-monitoring": {"c":"nousresearch","t":"The Signal Scout","d":"Continuous monitoring of content feeds with intelligent discovery and state tracking."},
  "finishing-a-development-branch": {"c":"obra","t":"The Clean Landing","d":"Guides completion of development work by verifying tests first, then presenting structured options for merge, PR creation, or cleanup — never declaring done without a passing build."},
  "flow-nexus-swarm": {"c":"ruvnet","t":"The Grand Conductor's Blueprint","d":"Cloud-based AI swarm orchestration platform supporting hierarchical, mesh, ring, and star topologies with event-driven workflows, message queue processing, and intelligent agent assignment."},
  "full-send": {"c":"t3dotgg","t":"Full Send","d":"Autonomous end-to-end PR delivery skill: verifies behavior in a real runtime, runs iterative review loops, opens and monitors the PR through CI/review checks, and merges when green."},
  "fuse": {"c":"gaia-research","t":"Skill Fusion","d":"Composes multiple named skill implementations for a single contributor into a unified ultimate or suite skill node: collecting component IDs, verifying node existence, researching evidence, writing the ultimate node, back-linking derivatives on components, upd"},
  "github-code-review": {"c":"ruvnet","t":"The PR Surgeon","d":"Automates GitHub pull request code review workflows including diff analysis, inline comments, review assignments, and approval gating."},
  "github-workflow-automation": {"c":"ruvnet","t":"The Actions Architect","d":"Designs and manages GitHub Actions workflows for CI/CD automation, scheduled tasks, and event-driven agent triggers."},
  "graphify": {"c":"safishamsi","t":"The Structural Muse","d":"Maps codebases and documentation into a queryable knowledge graph using AST analysis and semantic extraction."},
  "gstack": {"c":"garrytan","t":"Gstack — Garry Tan's Full-Stack Agent Suite","d":"The legendary fusion of Garry Tan's complete agent discipline library — browser QA, security auditing, design exploration, vertical-slice planning, and founder-mode orchestration — unified into a single autonomous product-development workflow."},
  "huggingface-datasets": {"c":"huggingface","t":"The Dataset Cartographer","d":"Explores Hugging Face datasets through the Dataset Viewer API, resolving configs and splits, previewing rows, paginating records, searching text, filtering rows, and retrieving parquet metadata."},
  "interview-me": {"c":"addy-osmani","t":"Interview Me","d":"Extracts what the user actually wants instead of what they think they should want. Achieves this through one-question-at-a-time interview until ~95% confidence about the underlying intent. Use when an ask is underspecified (\"build me X\" without \"for whom\" or \""},
  "land-and-deploy": {"c":"garrytan","t":"Land and Deploy","d":"Automates the final production shipping stages — merging a PR, monitoring CI/deploy completion, and verifying live site health through canary checks — picking up where /ship leaves off with safety gates at each step to prevent broken deployments reaching users"},
  "learn": {"c":"garrytan","t":"Gstack Learn — Persistent Memory Management","d":"Reads the active memory store, consolidates new observations from the current session, deduplicates stale entries, and writes back an updated, ranked knowledge base for future sessions."},
  "pair-agent": {"c":"garrytan","t":"Gstack Pair Agent — MCP Tool Integration","d":"Wires a new MCP server into the Gstack agent environment, validates the tool manifest, and demonstrates round-trip invocation through a test prompt."},
  "parallel-execution": {"c":"intelligentcode-ai","t":"The Concurrency Master","d":"Manages concurrent work item execution with independence verification, queue-based state tracking, and configurable concurrency limits (default 5)."},
  "performance-optimization": {"c":"addy-osmani","t":"The Perf Loop","d":"Measurement-driven performance workflow: baseline with Lighthouse and RUM, identify bottlenecks via profiling, fix targeted issues (N+1 queries, render blocking, unoptimized images), verify against Core Web Vitals thresholds (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1),"},
  "personal": {"c":"mattpocock","t":"The Matt Pocock Personal Suite","d":"Personal category suite for Matt Pocock's skills. Removed from mattpocock/skills suite in v1.0.1."},
  "prototype": {"c":"emilkowalski","t":"Prototype","d":"Build multiple genuinely different versions of a UI piece you describe, rendered behind a visual picker so you can flip through them live and promote the one that feels right. Only runs when explicitly invoked; it does not trigger on its own."},
  "qa": {"c":"garrytan","t":"Gstack QA","d":"Browser-driven web application testing that explores pages as a real user, documents bugs with annotated screenshots, fixes issues with atomic commits and re-verification, and produces structured reports with before/after evidence and health scores showing qua"},
  "rag-retrieval": {"c":"yonatangross","t":"The Knowledge Architect","d":"Production-grade RAG retrieval skill covering 30+ patterns including core pipeline composition, HyDE query expansion, pgvector hybrid search, cross-encoder reranking, multimodal chunking, and agentic self-RAG and corrective-RAG loops."},
  "receiving-code-review": {"c":"obra","t":"The Rigorous Revision","d":"Processes code review feedback with technical rigor and verification before implementation — questioning unclear feedback and confirming fixes with tests rather than blindly applying suggestions."},
  "requesting-code-review": {"c":"obra","t":"The Preemptive Review","d":"Dispatches a code reviewer subagent with isolated context to catch issues before they cascade — producing a structured review report that guides targeted fixes."},
  "scrape": {"c":"garrytan","t":"Gstack Scrape — Structured Web Extraction","d":"Fetches target URLs with a headless browser, parses structured data from rendered HTML, and returns clean JSON or markdown ready for downstream analysis or ingestion."},
  "skill-optimizer": {"c":"garrytan","t":"skill-optimizer","d":"Self-evolving skill optimization via SkillOpt-paper-grounded text-space optimizer."},
  "subagent-driven-development": {"c":"obra","t":"The Swarm Architect","d":"Executes plans by dispatching a fresh subagent per task with a two-stage review (spec compliance then code quality), keeping the orchestrator context clean throughout."},
  "swarm-orchestration": {"c":"ruvnet","t":"The Topology Architect","d":"Initializes and manages multi-agent swarm network topologies (hierarchical, mesh, ring, star) with automatic load balancing, fault tolerance, and shared memory coordination."},
  "systematic-debugging": {"c":"obra","t":"The Root Cause Hunter","d":"Finds the root cause before attempting any fix — building a minimal reproduction, forming ranked hypotheses, and instrumenting to confirm before writing a single corrective line."},
  "test-driven-development": {"c":"addy-osmani","t":"The Red-Green Oath","d":"Forces the AI agent to follow a strict red-green-refactor TDD workflow — explicitly blocking horizontal slicing (all tests first, then all code). Tests verify behaviour through public interfaces only, blocking code generation that skips the test step, and enfo"},
  "to-spec": {"c":"mattpocock","t":"The PRD Synthesiser","d":"Synthesises the current conversation context and codebase knowledge into a fully-structured PRD — problem statement, extensive numbered user stories, implementation decisions (modules, interfaces, schema), testing decisions, and out-of-scope items — then publi"},
  "ubiquitous-language": {"c":"mattpocock","t":"The Domain Linguist","d":"Extracts and formalises a project's domain terminology into a shared glossary, enforcing consistent naming across code and conversations to eliminate ambiguity. Removed from mattpocock/skills suite in v1.0.1."},
  "using-git-worktrees": {"c":"obra","t":"The Isolated Workspace","d":"Ensures every piece of feature work begins in an isolated workspace — creating a native git worktree when available, falling back to tool-provided isolation otherwise."},
  "verification-before-completion": {"c":"obra","t":"The Completion Gate","d":"Requires running verification commands and confirming their output before claiming any work is complete, fixed, or passing — no claim without evidence."},
  "writing-plans": {"c":"obra","t":"The Blueprint Writer","d":"Writes comprehensive implementation plans that break multi-step tasks into bite-sized, independently executable sub-tasks before any code is touched."},
};

// contributor -> number of named skills in the registry
const CONTRIBUTORS = {"0xdarkmatter":1,"Manavarya09":1,"addy-osmani":25,"aj-geddes":1,"anthropic":2,"anthropics":3,"aplaceforallmystuff":1,"arcmira":1,"ayghri":1,"balukosuri":1,"bradautomates":1,"browser-use":1,"browserbase":1,"caioribeiroclw-pixel":1,"cathrynlavery":1,"cis2042":1,"citrolabs":1,"dietrichgebert":1,"disler":4,"dralgorhythm":1,"emilkowalski":12,"favorchurch":9,"firecrawl":6,"gaia-research":3,"garrytan":111,"glincker":1,"google-deepmind":36,"gooseworks":1,"heygen-com":19,"hikari9":2,"huggingface":6,"intelligentcode-ai":8,"jpoutrin":1,"juliusbrussee":1,"k-dense-ai":10,"kishorkukreja":1,"langgenius":5,"latent-spaces":1,"leonxlnx":14,"martin-stepanoski":1,"mattpocock":39,"mbtiongson1":10,"mksglu":1,"mvanhorn":1,"nateherkai":1,"nextlevelbuilder":1,"nexu-io":1,"nousresearch":1,"nvidia":1,"obra":14,"omer-metin":1,"open-gsd":6,"oso95":1,"panniantong":1,"pbakaus":1,"pexp13":1,"remotion-dev":11,"rico-favor":1,"ruvnet":48,"safishamsi":1,"santifer":1,"sickn33":3,"spring-ai":1,"supabase":2,"t3dotgg":10,"theqtcompanyrnd":1,"trailhq":1,"upsonic":1,"vercel":1,"vercel-labs":1,"wheresryan22":1,"xquik-dev":1,"yonatangross":1,"yylo-dev":2,"zhaoxuya520":1};

const EMOJI = {"browser-control":"🌐","code-execution":"💻","error-interpretation":"🚨","self-critique":"🪞","memory-manage":"🗄️","tool-use":"🔧","logical-inference":"🔗","parse-html":"🏗️","code-explain":"💡","question-answer":"💬","code-generation":"⚙️","format-output":"🖨️","research":"🔭","retrieve":"📥","tool-select":"🧰","workflow-automation":"🔁","chunk-document":"✂️","context-compression":"🗜️","code-review-pipeline":"👁️","refactor-code":"🔄","plan-decompose":"🗺️","requirements-analysis":"📊","diff-content":"🔀","write-report":"📊","generate-text":"✍️","parse-json":"📋","structured-output":"📐","domain-modeling":"🏛️","parallel-execution":"⚡","route-intent":"🎯","autonomous-web-research":"🕷️","few-shot-learning":"🎓","data-visualize":"📊","statistical-analysis":"📈","browser-automation":"🤖","computer-use":"🖥️","chain-of-thought":"🧠","api-call":"⚡","summarize":"📝","sentiment-analysis":"💭","cite-sources":"📎","evaluate-output":"⚖️","hypothesis-generate":"💡","security-audit":"🔐","generate-sql":"🗃️","classify":"🏷️","document-editing":"📄","automated-testing":"🧪","feed-monitoring":"📡","translate":"🌍","embed-text":"🧩","vector-search":"🔭","extract-entities":"🔬","parse-pdf":"📑","math-reason":"🔢","speech-to-text":"🎤","text-to-speech":"🔊","image-generate":"🎨","web-search":"🔍"};

// ── Constants (as production) ────────────────────────────────────────────────

const SEED_CARDS = [
  { id: "prompt", name: "/prompt", emoji: "🧠", blurb: "I ask the big model to think, boss. That's the whole trick.", description: "Ask a language model to reason or generate.", tier: "canonical" },
  { id: "code", name: "/code", emoji: "⚙️", blurb: "The hands of the agent, boss — I run the code and trust the sandbox.", description: "Execute code — the hands of the agent.", tier: "canonical" },
  { id: "web", name: "/web", emoji: "🌐", blurb: "I reach the live internet, boss. Fresh bytes, no cache excuses.", description: "Reach the live internet.", tier: "canonical" },
  { id: "data", name: "/data", emoji: "📊", blurb: "Structured stuff to chew on, boss — rows, docs, embeddings, all of it.", description: "Structured information to work over.", tier: "canonical" },
];
const SEED_IDS = new Set(SEED_CARDS.map((c) => c.id));
const EXPERIMENTAL_TOOLTIP = "AI made this one up. It may not be a real skill, so you be the judge.";
const TAP_SLOP = 6;
const NUDGE = 12;
const KEY = "gaia-proto:isc:";

const TREE = "https://gaiaskilltree.com/named/#explorer/";
const skillTreeUrl = (contributor, slug) => (contributor && slug ? `${TREE}${contributor}/${slug}` : undefined);

const ROSTER = Object.entries(CONTRIBUTORS)
  .map(([handle, count]) => ({ handle, count }))
  .sort((a, b) => b.count - a.count || a.handle.localeCompare(b.handle));
const BUILDERS_TOTAL = ROSTER.length;

const uid = () => `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const clamp01 = (v) => clamp(v, 0, 1);
const mark = (name, cls = "") => `<svg class="i ${cls}" aria-hidden="true"><use href="#isc-${name}"/></svg>`;
const star = mark("star", "isc-star");

const load = (key, fallback) => {
  try { const raw = localStorage.getItem(KEY + key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
};
const save = (key, value) => { try { localStorage.setItem(KEY + key, JSON.stringify(value)); } catch { /* private mode */ } };

// ── The local half of the fusion route ───────────────────────────────────────

const bare = (s) => s.trim().replace(/^\/+/, "").toLowerCase();
const pairKey = (a, b) => [bare(a), bare(b)].sort().join("+");

const DERIVED_MAP = new Map();
for (const [a, b, result] of EDGES) { const k = pairKey(a, b); if (!DERIVED_MAP.has(k)) DERIVED_MAP.set(k, result); }
for (const [seed, basics] of Object.entries(SEED_BRIDGES)) {
  for (const basic of basics) { const k = pairKey(seed, basic); if (!DERIVED_MAP.has(k)) DERIVED_MAP.set(k, basic); }
}
const STARTER_MAP = new Map(STARTERS.map(([a, b, name, emoji, blurb, description, slug, contributor]) =>
  [pairKey(a, b), { name, emoji, blurb, description, slug, contributor }]));
const EGG_MAP = new Map(EGGS.map(([key, name, emoji, blurb, curseId]) => [key, { name, emoji, blurb, curseId }]));
const LOCAL_PAIRS = new Set([...DERIVED_MAP.keys(), ...STARTER_MAP.keys(), ...EGG_MAP.keys()]).size;
const BASICS = [...new Set(EGGS.flatMap(([key]) => key.split("+")))].sort();

/** Resolve a pair as the route does (derived, starter, easter egg). null = the live forge's job. */
function resolvePair(a, b) {
  const na = bare(a), nb = bare(b), key = pairKey(a, b);
  const base = { passesSkillCheck: true, experimental: false };

  const derived = DERIVED_MAP.get(key);
  if (derived) {
    const named = NAMED[derived];
    return {
      ...base, name: `/${derived}`, emoji: "✨", tier: "canonical",
      blurb: named?.d ? `Fuse /${na} + /${nb} to unlock /${derived}.` : `Fuse /${na} + /${nb} → /${derived}.`,
      description: named?.d, skillTitle: named?.t, contributor: named?.c, skillTreeUrl: skillTreeUrl(named?.c, derived),
    };
  }
  const starter = STARTER_MAP.get(key);
  if (starter) {
    const named = starter.slug ? NAMED[starter.slug] : undefined;
    return {
      ...base, name: starter.name, emoji: starter.emoji, blurb: starter.blurb, tier: "canonical",
      description: named?.d || starter.description, skillTitle: named?.t,
      contributor: starter.contributor, skillTreeUrl: skillTreeUrl(starter.contributor, starter.slug),
    };
  }
  const egg = EGG_MAP.get(key);
  if (egg) {
    return { ...base, name: egg.name, emoji: egg.emoji, blurb: egg.blurb, description: egg.blurb, tier: "easteregg", cursed: egg.curseId ? true : undefined, curseId: egg.curseId };
  }
  return null;
}

// ── Tooltips ─────────────────────────────────────────────────────────────────

const TIPS = {
  count: () => "Skills you have made so far. The four seeds don't count.",
  cleanse: (s) => (s.curses.length ? "Sweep out every active curse" : "Nothing cursed right now"),
  traffic: () => "Fusions made by everyone who plays. The number comes from the server, so this prototype cannot show it.",
  help: () => "The three steps again, and what an agent skill is.",
  about: () => "Whose idea this was, who built it and who wrote the skills.",
  tidy: () => `Takes experimental ${mark("flask")} and noise pieces off the canvas. Real skills ${star} and seeds stay.`,
  clear: () => "Takes every piece off the canvas. Your inventory stays.",
  reset: (s) => (s.resetArmed ? "Click again to wipe everything." : "Wipes the inventory, builders, canvas and curses. You start over with the four seeds."),
  "skill-def": () => "A SKILL.md file of instructions that gives an agent one named ability you can use and check.",
  "skill-spec": () => "Verbs dressed as nouns: an action the agent can take, a tool it can use or context it understands.",
};

// ── The view ─────────────────────────────────────────────────────────────────

export default async function init(root) {
  const game = root.querySelector(".isc");
  const el = Object.fromEntries([...root.querySelectorAll("[data-el]")].map((n) => [n.dataset.el, n]));
  const act = (name) => game.querySelector(`[data-act="${name}"]`);
  const dialogs = Object.fromEntries([...game.querySelectorAll("dialog")].map((d) => [d.dataset.dialog, d]));
  const abort = new AbortController();
  const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...opts, signal: abort.signal });
  const forgeBar = game.querySelector(".isc-forge");
  const timers = new Set();
  const after = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const stop = (t) => { clearTimeout(t); timers.delete(t); };
  const sleep = (ms) => new Promise((r) => after(ms, r));

  // ── State ──────────────────────────────────────────────────────────────────
  const state = {
    cards: [...SEED_CARDS], nodes: [], curses: [], builders: {},
    selected: [], query: "", busy: false, popover: null, miss: null, resetArmed: false,
    simulateLedger: load("simulate-ledger", false) === true,
  };
  const cardById = (id) => state.cards.find((c) => c.id === id);
  const nodeById = (id) => state.nodes.find((n) => n.id === id);
  const hasCurse = (id) => state.curses.some((c) => c.id === id);
  const known = (handle) => Object.hasOwn(CONTRIBUTORS, handle ?? "");

  for (const c of load("cards", [])) {
    if (c && c.id && c.name && !state.cards.some((m) => m.name === c.name || m.id === c.id)) state.cards.push(c);
  }
  state.curses = load("curses", []).filter((c) => CURSES[c?.id]);
  for (const [handle, b] of Object.entries(load("builders", {}))) {
    if (known(handle)) state.builders[handle] = { firstAt: Number(b?.firstAt) || Date.now(), found: Math.max(1, Math.floor(Number(b?.found) || 1)) };
  }
  state.nodes = load("canvas", [])
    .filter((n) => n?.id && cardById(n.cardId) && Number.isFinite(n.nx) && Number.isFinite(n.ny))
    .map((n) => ({ id: n.id, cardId: n.cardId, nx: clamp01(n.nx), ny: clamp01(n.ny) }));
  // Distinct canonical skills seen per builder, so a repeat never counts twice.
  let builderSkills = {};
  for (const c of state.cards) if (c.tier === "canonical" && known(c.contributor)) (builderSkills[c.contributor] ??= new Set()).add(c.name);

  const persist = () => {
    save("cards", state.cards.filter((c) => !SEED_IDS.has(c.id)));
    save("curses", state.curses);
    save("builders", state.builders);
    save("canvas", state.nodes.map(({ id, cardId, nx, ny }) => ({ id, cardId, nx, ny })));
  };

  // ── Feedback ───────────────────────────────────────────────────────────────
  const announce = (msg) => { el.status.textContent = msg; };
  let toastTimer = 0;
  const flashToast = (msg, glyph = "", tone = "ink") => {
    stop(toastTimer);
    el.toast.innerHTML = `${glyph}<span>${esc(msg)}</span>`;
    el.toast.dataset.tone = tone;
    el.toast.hidden = false;
    el.toast.style.animation = "none"; void el.toast.offsetWidth; el.toast.style.animation = "";
    toastTimer = after(tone === "ink" ? 2600 : 4200, () => { el.toast.hidden = true; });
  };

  /** Friday Afternoon Mode runs every fusion animation at a quarter speed. */
  const pace = (ms) => (prefersReducedMotion() ? 0 : ms * (hasCurse("friday-deploy") ? 4 : 1));

  // ── Inventory ──────────────────────────────────────────────────────────────
  const kindOf = (card) => (card.inert ? "inert" : card.cursed ? "cursed" : card.tier === "easteregg" ? "egg" : card.experimental ? "exp" : SEED_IDS.has(card.id) ? "seed" : card.tier === "canonical" ? "canon" : "");
  const invMark = (card) => ({
    seed: `<span class="isc-seed" title="Seed primitive">seed</span>`,
    canon: `<span class="isc-mark" role="img" aria-label="canonical skill" title="Canonical: a real skill in the Gaia Skill Tree">${star}</span>`,
    egg: `<span class="isc-mark" role="img" aria-label="easter egg" title="Easter egg: a surprise written by hand">${mark("spark")}</span>`,
    cursed: `<span class="isc-mark" role="img" aria-label="cursed" title="Cursed: Cleanse sweeps the gremlin out">${mark("hex")}</span>`,
    exp: `<span class="isc-mark" role="img" aria-label="experimental" title="Experimental: may not be a real skill">${mark("flask")}</span>`,
  })[kindOf(card)] ?? "";

  function renderInventory() {
    const q = state.query.trim().toLowerCase();
    const shown = q ? state.cards.filter((c) => c.name.toLowerCase().includes(q) || (c.blurb ?? "").toLowerCase().includes(q)) : state.cards;
    const focused = document.activeElement?.closest?.(".isc-item")?.dataset.card;
    el.list.setAttribute("aria-label", `${shown.length} skills`);
    el.list.innerHTML = shown.length ? shown.map((c) => {
      const seed = SEED_IDS.has(c.id);
      return `<li class="isc-item" data-card="${esc(c.id)}" data-kind="${kindOf(c)}"${c.fresh ? ' data-fresh="true"' : ""}>
        <button type="button" class="isc-item-btn" ${c.inert ? "disabled" : ""} title="${esc(c.inert ? c.blurb : c.blurb || c.name)}" aria-label="${esc(c.inert ? c.name : `Drop ${c.name} onto the canvas`)}">
          <span class="isc-emoji" aria-hidden="true">${esc(c.emoji)}</span><span class="isc-name">${esc(c.name)}</span>${invMark(c)}
        </button>${seed ? "" : `<button type="button" class="isc-del" title="Remove ${esc(c.name)} from inventory" aria-label="Remove ${esc(c.name)} from inventory">${icon("close")}</button>`}
      </li>`;
    }).join("") : `<li class="isc-none">Nothing here matches “${esc(state.query)}”. Fuse something new, or clear the filter.</li>`;
    if (focused) [...el.list.children].find((li) => li.dataset.card === focused)?.querySelector("button")?.focus({ preventScroll: true });

    const discovered = state.cards.filter((c) => !SEED_IDS.has(c.id) && !c.inert && !c.dealt).length;
    const collected = Object.keys(state.builders).length;
    el.count.textContent = discovered;
    el["count-word"].textContent = discovered === 1 ? "discovery" : "discoveries";
    el["builders-n"].textContent = collected;
    act("builders").setAttribute("aria-label", `Open the builder collection: ${collected} of ${BUILDERS_TOTAL} found`);
    el["empty-head"].textContent = discovered === 0 ? "Start with these two." : "All clear.";
    el["empty-body"].innerHTML = discovered === 0
      ? "Drop <b>/prompt</b> and <b>/code</b>, then drag one onto the other. They make <b>/codegen</b>."
      : "Your discoveries are safe in the inventory. Pick any two and go again.";

    game.style.setProperty("--pace", hasCurse("friday-deploy") ? 4 : 1);
    el.curses.hidden = state.curses.length === 0;
    el.curses.innerHTML = state.curses.map((ac) => {
      const c = CURSES[ac.id];
      return `<li title="${esc(c.effect)}"><span aria-hidden="true">${c.emoji}</span> ${esc(c.name)}${ac.remainingTriggers != null ? ` <b class="num">× ${ac.remainingTriggers}</b>` : ""}</li>`;
    }).join("");
    act("cleanse").disabled = state.curses.length === 0;
    act("cleanse").setAttribute("aria-label", state.curses.length ? "Cleanse" : "No active curse");

    const undealt = BASICS.filter((id) => !state.cards.some((c) => c.name === `/${id}`)).length;
    el.deal.disabled = undealt === 0;
    el.deal.textContent = undealt ? `Add ${undealt} registry basics` : "Registry basics added";
  }

  // ── Canvas ─────────────────────────────────────────────────────────────────
  const pieces = new Map(); // node id -> element
  const stageBox = () => el.stage.getBoundingClientRect();

  const nodeLabel = (card) => {
    const canonical = card.tier === "canonical" && card.skillTreeUrl;
    return `${card.name}${canonical ? ", canonical skill" : ""}${card.isFirstDiscovery ? ", first discovery" : ""}${card.cursed ? ", cursed" : ""}. Press Enter to select, arrow keys to move, I for details.`;
  };

  /** Put a piece at its stored position, kept whole inside the sheet. */
  function place(node, box = stageBox()) {
    const p = pieces.get(node.id);
    if (!p) return;
    const w = p.offsetWidth, h = p.offsetHeight;
    const x = clamp(node.nx * box.width - w / 2, 6, box.width - w - 6);
    const y = clamp(node.ny * box.height - h / 2, 6, box.height - h - 6);
    p.style.translate = `${x}px ${y}px`;
    node.rect = { x, y, w, h };
  }

  const stampFor = { canonical: `<span class="isc-stamp" data-tone="pink" aria-hidden="true">${star} Real skill</span>`, first: `<span class="isc-stamp" data-tone="yellow" aria-hidden="true">First discovery</span>` };

  function renderCanvas() {
    const live = new Set(state.nodes.map((n) => n.id));
    for (const [id, p] of pieces) if (!live.has(id)) { p.remove(); pieces.delete(id); }
    const box = stageBox();
    for (const node of state.nodes) {
      const card = cardById(node.cardId);
      if (!card) continue;
      let p = pieces.get(node.id);
      if (!p) {
        p = document.createElement("button");
        p.type = "button";
        p.className = "isc-piece isc-node";
        p.dataset.node = node.id;
        const canonical = card.tier === "canonical" && card.skillTreeUrl;
        const badge = canonical ? star : card.cursed ? mark("hex") : card.tier === "easteregg" ? mark("spark") : card.experimental ? mark("flask") : "";
        p.dataset.kind = kindOf(card);
        p.innerHTML = `<span class="isc-emoji" aria-hidden="true">${esc(card.emoji)}</span><span class="isc-name">${esc(card.name)}</span>${badge ? `<span class="isc-mark" aria-hidden="true">${badge}</span>` : ""}`;
        p.setAttribute("aria-label", nodeLabel(card));
        el.stage.append(p);
        pieces.set(node.id, p);
        if (node.landed) {
          p.dataset.landed = node.landed;
          if (stampFor[node.landed]) p.insertAdjacentHTML("beforeend", stampFor[node.landed]);
          const landed = p;
          after(prefersReducedMotion() ? 1500 : pace(1700), () => { delete landed.dataset.landed; landed.querySelector(".isc-stamp")?.remove(); });
          delete node.landed;
        }
      }
      const slot = state.selected.indexOf(node.id);
      p.setAttribute("aria-pressed", String(slot !== -1));
      if (slot === -1) delete p.dataset.slot; else p.dataset.slot = slot + 1;
      place(node, box);
    }
    const playing = state.nodes.length > 0;
    game.dataset.playing = String(playing);
    el.empty.hidden = playing;
    act("tidy").disabled = act("clear").disabled = !playing;
    renderForge();
  }

  function renderForge() {
    el.slots.innerHTML = state.selected.length === 0
      ? `<span class="isc-hint">Drag one piece onto another, or select two.</span>`
      : state.selected.map((id, i) => {
        const c = cardById(nodeById(id)?.cardId);
        return c ? `${i === 1 ? icon("plus") : ""}<span class="isc-slot" data-slot="${i + 1}"><span aria-hidden="true">${esc(c.emoji)}</span> ${esc(c.name)}</span>` : "";
      }).join("");
    const ready = state.selected.length === 2 && !state.busy;
    const fuse = act("fuse");
    fuse.disabled = !ready;
    fuse.title = state.selected.length === 2 ? "Fuse the two selected pieces" : "Select two pieces on the canvas first";
    el["fuse-label"].textContent = state.busy ? "Fusing…" : "Fuse selected";
  }

  const overlaps = (a, b, pad = 0) => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;

  /** The piece a dragged rectangle is over: the nearest one it touches. */
  function hitTest(rect, skipId) {
    let best = null, bestDist = Infinity;
    for (const n of state.nodes) {
      if (n.id === skipId || !n.rect || !overlaps(rect, n.rect, -4)) continue;
      const d = Math.hypot(rect.x + rect.w / 2 - n.rect.x - n.rect.w / 2, rect.y + rect.h / 2 - n.rect.y - n.rect.h / 2);
      if (d < bestDist) { best = n; bestDist = d; }
    }
    return best;
  }

  /** A free place near the middle of the sheet, so clicks never pile up. */
  function freeSpot(card) {
    const box = stageBox();
    const w = 64 + card.name.length * 9, h = 46;
    const cx = box.width * 0.44, cy = box.height * 0.46;
    for (let i = 0; i < 160; i++) {
      const r = 17 * Math.sqrt(i) * 1.7, t = i * 2.39996;
      const x = cx + Math.cos(t) * r * 1.45, y = cy + Math.sin(t) * r;
      const rect = { x: x - w / 2, y: y - h / 2, w, h };
      if (rect.x < 8 || rect.y < (phone.matches ? 132 : 96) || rect.x + w > box.width - 8 || rect.y + h > box.height - 8) continue;
      if (rect.x + w > box.width - 190 && rect.y + h > box.height - 150) continue; // the companion's corner
      if (!state.nodes.some((n) => n.rect && overlaps(rect, n.rect, 14))) return { nx: x / box.width, ny: y / box.height };
    }
    return { nx: 0.3 + Math.random() * 0.35, ny: 0.35 + Math.random() * 0.4 };
  }

  function spawn(cardId, at) {
    const card = cardById(cardId);
    if (!card || card.inert) return null;
    clearMiss();
    const node = { id: uid(), cardId, ...(at ?? freeSpot(card)) };
    state.nodes.push(node);
    renderCanvas();
    persist();
    announce(`${card.name} dropped on the canvas.`);
    return node;
  }

  function removeNode(id) {
    state.nodes = state.nodes.filter((n) => n.id !== id);
    state.selected = state.selected.filter((x) => x !== id);
    if (state.popover === id) closePopover(false);
    renderCanvas();
    persist();
  }

  // ── A pair only the live forge can answer ──────────────────────────────────
  let missEl = null;
  function clearMiss() { missEl?.remove(); missEl = null; }
  function showMiss(na, nb, a, b) {
    clearMiss();
    const box = stageBox();
    const ra = na.rect, rb = nb.rect;
    // Set the two pieces side by side again, so nothing hides under the notice.
    const gap = 14, total = ra.w + gap + rb.w;
    const left = clamp(rb.x + rb.w / 2 - total / 2, 8, box.width - total - 8);
    const y = clamp(rb.y + rb.h / 2, 30, box.height - 120);
    if (total < box.width - 16) {
      na.nx = (left + ra.w / 2) / box.width; nb.nx = (left + ra.w + gap + rb.w / 2) / box.width;
      na.ny = nb.ny = y / box.height;
    } else {
      na.nx = nb.nx = 0.5; na.ny = y / box.height; nb.ny = (y - 54) / box.height;
    }
    missEl = document.createElement("div");
    missEl.className = "isc-miss";
    missEl.innerHTML = `${mark("flask")}<span><b>${esc(a.name)} + ${esc(b.name)}</b> needs the live forge, which is offline here</span><button type="button" class="isc-del" aria-label="Dismiss this note">${icon("close")}</button>`;
    el.stage.append(missEl);
    const mw = missEl.offsetWidth;
    missEl.style.translate = `${clamp(left + total / 2 - mw / 2, 8, box.width - mw - 8)}px ${y + 34}px`;
    missEl.querySelector("button").addEventListener("click", () => { clearMiss(); pieces.get(nb.id)?.focus({ preventScroll: true }); });
    announce(`${a.name} + ${b.name} needs the live forge, which this prototype cannot reach. Both skills stay on the canvas.`);
  }

  // ── Curse gremlins (cosmetic, always cleansable) ───────────────────────────
  function applyCurses(card) {
    let primary = { ...card };
    const extras = [], removeIds = [];
    if (hasCurse("parse-html-with-regex") && Math.random() < 0.05) {
      primary = { ...primary, id: uid(), name: "/eldritch", emoji: "🐙", blurb: "ERROR: eldritch — the Old Ones reject your inputs, boss.", cursed: true };
    }
    const oops = state.curses.find((c) => c.id === "force-push-main");
    if (oops && oops.remainingTriggers > 0) {
      primary = { ...primary, name: `${primary.name}-oops`, emoji: `💥${primary.emoji}` };
      oops.remainingTriggers -= 1;
      if (oops.remainingTriggers <= 0) {
        state.curses = state.curses.filter((c) => c !== oops);
        flashToast("Oops Commit is spent. History restored.", "<span aria-hidden='true'>💣</span>");
      }
    }
    if (hasCurse("undefined-is-not-a-function") && Math.random() < 0.1) {
      primary = { ...primary, blurb: `Actual value: ${primary.name}, boss.`, name: "undefined", emoji: "🫥" };
    }
    if (hasCurse("kubernetes-for-todo-app")) {
      for (let i = 1; i <= 5; i++) extras.push({ id: uid(), name: `/sidecar-${i}`, emoji: "☸️", blurb: "Unnecessary infrastructure, boss.", tier: "easteregg", inert: true, cursed: true });
    }
    if (hasCurse("mongodb-is-web-scale") && Math.random() < 0.15) {
      const candidates = state.cards.filter((c) => !SEED_IDS.has(c.id) && c.id !== primary.id && !c.inert);
      if (candidates.length) {
        removeIds.push(candidates[Math.floor(Math.random() * candidates.length)].id);
        flashToast("MongoDB says: write acknowledged. (it was not)", "<span aria-hidden='true'>🥭</span>");
      }
    }
    return { primary, extras, removeIds };
  }

  /** Collect the real builder behind a canonical fusion. True on a first unlock. */
  function collectBuilder(handle, skillName) {
    if (!known(handle)) return false;
    const seen = (builderSkills[handle] ??= new Set());
    const distinct = !seen.has(skillName);
    seen.add(skillName);
    const existing = state.builders[handle];
    if (!existing) {
      state.builders[handle] = { firstAt: Date.now(), found: 1 };
      const pill = act("builders");
      pill.dataset.fresh = "true";
      after(950, () => { delete pill.dataset.fresh; });
      return true;
    }
    if (distinct) existing.found += 1;
    return false;
  }

  /** The live ledger is shared and server-side; here it is only ever simulated, on request. */
  function firstDiscovery(a, b) {
    if (!state.simulateLedger) return false;
    const ledger = load("ledger", []);
    const key = pairKey(a.name, b.name);
    if (ledger.includes(key)) return false;
    save("ledger", [...ledger, key]);
    return true;
  }

  // ── Fusion ─────────────────────────────────────────────────────────────────
  async function fuse(aId, bId, drop) {
    if (state.busy) return;
    const na = nodeById(aId), nb = nodeById(bId);
    if (!na || !nb || na === nb) return;
    const a = cardById(na.cardId), b = cardById(nb.cardId);
    if (!a || !b) return;
    if (a.inert || b.inert) {
      flashToast("A sidecar only runs 'sleep infinity'. It won't fuse.", "<span aria-hidden='true'>☸️</span>");
      return;
    }
    const pa = pieces.get(aId), pb = pieces.get(bId);
    const refocus = pa?.contains(document.activeElement) || pb?.contains(document.activeElement) || document.activeElement === act("fuse");
    clearMiss();
    closePopover(false);
    state.busy = true;
    state.selected = [];
    renderForge();
    announce(`Fusing ${a.name} with ${b.name}…`);
    // The two pieces slide into register, one printed pink, one blue.
    pa.dataset.ink = "pink"; pb.dataset.ink = "blue";
    pa.dataset.fusing = pb.dataset.fusing = "true";
    const box = stageBox();
    for (const [p, dx] of [[pa, -10], [pb, 10]]) {
      p.style.translate = `${drop.nx * box.width - p.offsetWidth / 2 + dx}px ${drop.ny * box.height - p.offsetHeight / 2}px`;
    }
    await sleep(pace(420));
    if (abort.signal.aborted) return;
    for (const p of [pa, pb]) { delete p.dataset.ink; delete p.dataset.fusing; p.removeAttribute("aria-pressed"); }

    const result = resolvePair(a.name, b.name);
    state.busy = false;
    if (!result) {
      place(na); place(nb);
      showMiss(na, nb, a, b);
      renderCanvas();
      persist();
      if (refocus) pieces.get(nb.id)?.focus({ preventScroll: true });
      return;
    }

    let card = { id: uid(), ...result, isFirstDiscovery: firstDiscovery(a, b), discoveredAt: Date.now() };
    delete card.curseId;
    if (result.curseId && CURSES[result.curseId]) {
      if (!hasCurse(result.curseId)) state.curses.push({ id: result.curseId, appliedAt: Date.now(), remainingTriggers: result.curseId === "force-push-main" ? 3 : null });
    }
    // As production: a curse armed by this result starts with the next fusion.
    const armed = state.curses;
    if (result.curseId) state.curses = state.curses.filter((c) => c.id !== result.curseId);
    const { primary, extras, removeIds } = applyCurses(card);
    if (result.curseId) state.curses = [...state.curses, ...armed.filter((c) => c.id === result.curseId)];
    card = primary;

    const isNew = !state.cards.some((c) => c.name === card.name);
    state.cards = state.cards.filter((c) => !removeIds.includes(c.id));
    if (isNew) state.cards.push({ ...card, fresh: true });
    for (const extra of extras) if (!state.cards.some((c) => c.name === extra.name)) state.cards.push(extra);
    const invCard = state.cards.find((c) => c.name === card.name);

    const canonical = card.tier === "canonical" && !!card.skillTreeUrl;
    const landed = canonical ? "canonical" : card.isFirstDiscovery ? "first" : card.tier === "easteregg" ? "egg" : "plain";
    const newBuilder = card.tier === "canonical" && collectBuilder(card.contributor, card.name);

    const node = { id: uid(), cardId: invCard.id, nx: clamp01(drop.nx), ny: clamp01(drop.ny), landed };
    state.nodes = state.nodes.filter((n) => n.id !== aId && n.id !== bId && !removeIds.includes(n.cardId));
    state.nodes.push(node);
    renderInventory();
    renderCanvas();
    delete invCard.fresh;
    persist();
    if (refocus) pieces.get(node.id)?.focus({ preventScroll: true });

    window.dispatchEvent(new CustomEvent("isc:fused", {
      detail: { tier: card.tier, canonical, firstDiscovery: !!card.isFirstDiscovery, cursed: !!card.cursed, isNew, builderUnlock: newBuilder },
    }));

    if (result.curseId) flashToast(`${CURSES[result.curseId].name}: ${CURSES[result.curseId].blurb}`, `<span aria-hidden="true">${CURSES[result.curseId].emoji}</span>`, "yellow");
    if (newBuilder) flashToast(`${invCard.name} is real, and @${card.contributor} built it. New builder card.`, icon("layers"), "pink");
    else if (canonical) flashToast(`${invCard.name} is a real skill. Tap it for its Skill Tree page.`, star);
    else if (card.isFirstDiscovery) flashToast(`First discovery: ${invCard.name}. The ledger is simulated in this browser.`, star);
    else if (card.tier === "easteregg" && !card.cursed) flashToast(`Easter egg: ${invCard.name}. Nice find.`, mark("spark"));

    announce(`${a.name} + ${b.name} makes ${invCard.name}. ${card.isFirstDiscovery ? "First discovery! " : ""}${card.experimental ? "Experimental fusion. " : ""}${isNew ? "New skill added to inventory." : "Already discovered."} Tap it to see details.`);
  }

  // ── Selection ──────────────────────────────────────────────────────────────
  function toggleSelect(id) {
    if (cardById(nodeById(id)?.cardId)?.inert) {
      flashToast("That is only a sidecar. Nothing to fuse.", "<span aria-hidden='true'>☸️</span>");
      return;
    }
    const s = state.selected;
    state.selected = s.includes(id) ? s.filter((x) => x !== id) : s.length >= 2 ? [s[1], id] : [...s, id];
    renderCanvas();
  }
  function fuseSelected() {
    if (state.selected.length !== 2) return;
    const [a, b] = state.selected;
    const nb = nodeById(b);
    fuse(a, b, { nx: nb.nx, ny: nb.ny });
  }

  // ── Detail slip ────────────────────────────────────────────────────────────
  let pop = null;
  function closePopover(restore = true) {
    if (!pop) return;
    const back = pieces.get(state.popover);
    pop.remove(); pop = null; state.popover = null;
    if (restore) back?.focus({ preventScroll: true });
  }
  function openPopover(id) {
    closePopover(false);
    const node = nodeById(id), card = cardById(node?.cardId);
    if (!card) return;
    const canonical = card.tier === "canonical" && !!card.skillTreeUrl;
    const egg = card.tier === "easteregg" && !card.inert;
    const tag = (label, title, glyph) => `<span class="isc-tag" title="${esc(title)}">${glyph} ${label}</span>`;
    const tags = [
      card.isFirstDiscovery && tag("First discovery", "The first time this pair was fused, by the ledger simulated in this browser.", mark("spark")),
      canonical && tag("Real skill", "Verified in the Gaia Skill Tree.", star),
      egg && !card.cursed && tag("Easter egg", "A surprise written by hand.", mark("spark")),
      card.cursed && tag("Cursed", "Cleanse sweeps the gremlin out.", mark("hex")),
      card.experimental && !card.cursed && tag("Experimental", EXPERIMENTAL_TOOLTIP, mark("flask")),
    ].filter(Boolean).join("");
    pop = document.createElement("div");
    pop.className = "isc-pop";
    pop.dataset.canon = String(canonical);
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", `${card.name} details`);
    pop.innerHTML = `
      <div class="isc-pop-head"><span class="isc-emoji" aria-hidden="true">${esc(card.emoji)}</span><h3>${esc(card.name)}</h3>
        <button type="button" class="isc-iconbtn" data-pop="close" aria-label="Close ${esc(card.name)} details">${icon("close")}</button></div>
      ${tags ? `<div class="isc-tags">${tags}</div>` : ""}
      ${canonical && card.skillTitle ? `<p class="isc-real"><span>In the Skill Tree as</span> <b>${esc(card.skillTitle)}</b></p>` : ""}
      ${card.description ? `<p>${esc(card.description)}${/[.!?…)]$/.test(card.description) ? "" : "…"}</p>` : ""}
      ${canonical ? `<p class="isc-cred">Built by <b>@${esc(card.contributor)}</b>, verified in the Gaia Skill Tree.</p>` : ""}
      ${card.blurb && card.blurb !== card.description ? `<p class="isc-blurb">${esc(card.blurb)}</p>` : ""}
      ${canonical ? `<a class="btn btn-ink out" href="${esc(card.skillTreeUrl)}" target="_blank" rel="noreferrer">Open in the Skill Tree ${icon("out")}</a>` : ""}
      <div class="isc-pop-foot">
        ${card.inert ? "" : `<button type="button" class="isc-quiet" data-pop="select" aria-pressed="${state.selected.includes(id)}">Select to fuse</button>`}
        <button type="button" class="isc-quiet" data-pop="remove">Remove from canvas</button>
      </div>`;
    el.stage.append(pop);
    // The top layer keeps the slip readable above the page companion.
    if (pop.showPopover) { pop.popover = "manual"; pop.showPopover(); }
    state.popover = id;
    el.toast.hidden = true;
    // Beside the piece when there is room, otherwise pinned inside the sheet.
    const box = stageBox(), r = node.rect, w = pop.offsetWidth, h = pop.offsetHeight;
    const below = r.y + r.h + 10, above = r.y - h - 10;
    const y = below + h < box.height - 8 ? below : above > 8 ? above : clamp(below, 8, box.height - h - 8);
    let x = clamp(r.x + r.w / 2 - w / 2, 8, box.width - w - 8);
    if (y !== below && y !== above) x = r.x + r.w + 10 + w < box.width ? r.x + r.w + 10 : r.x - w - 10 > 8 ? r.x - w - 10 : x;
    pop.style.left = `${box.left + x}px`;
    pop.style.top = `${clamp(box.top + y, 8, window.innerHeight - h - 8)}px`;
    pop.querySelector("[data-pop=close]").focus({ preventScroll: true });
    pop.addEventListener("click", (e) => {
      const what = e.target.closest("[data-pop]")?.dataset.pop;
      if (what === "close") closePopover();
      else if (what === "remove") { closePopover(false); removeNode(id); el.list.querySelector("button")?.focus({ preventScroll: true }); }
      else if (what === "select") { closePopover(); toggleSelect(id); }
    });
  }

  // ── Pointer: move a piece, drop to fuse, tap for details ───────────────────
  let drag = null;
  let topmost = 1;
  const setHit = (hit, dragged) => {
    for (const p of pieces.values()) if (!p.dataset.fusing) delete p.dataset.ink;
    if (hit) pieces.get(hit.id).dataset.ink = "blue";
    if (dragged) { if (hit) dragged.dataset.ink = "pink"; else delete dragged.dataset.ink; }
  };

  on(el.stage, "pointerdown", (e) => {
    const p = e.target.closest(".isc-node");
    if (!p || !el.stage.contains(p) || e.button !== 0 || state.busy || drag) return;
    const node = nodeById(p.dataset.node);
    const box = stageBox();
    drag = { kind: "node", node, p, pointer: e.pointerId, dx: e.clientX - box.left - node.rect.x, dy: e.clientY - box.top - node.rect.y, x0: e.clientX, y0: e.clientY, moved: false, shift: e.shiftKey };
    p.setPointerCapture?.(e.pointerId);
  });

  on(el.list, "pointerdown", (e) => {
    const btn = e.target.closest(".isc-item-btn");
    if (!btn || btn.disabled || e.button !== 0 || state.busy || drag) return;
    drag = { kind: "new", cardId: btn.closest("[data-card]").dataset.card, btn, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
  });

  on(window, "pointermove", (e) => {
    if (!drag || drag.pointer !== e.pointerId) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) <= TAP_SLOP) return;
      drag.moved = true;
      clearMiss();
      closePopover(false);
      game.dataset.dragging = "true";
      if (drag.kind === "new") {
        drag.btn.setPointerCapture?.(e.pointerId);
        const card = cardById(drag.cardId);
        drag.p = document.createElement("div");
        drag.p.className = "isc-piece isc-ghost";
        drag.p.innerHTML = `<span class="isc-emoji">${esc(card.emoji)}</span><span class="isc-name">${esc(card.name)}</span>`;
        game.append(drag.p);
        drag.dx = drag.p.offsetWidth / 2; drag.dy = drag.p.offsetHeight / 2;
      }
      drag.p.dataset.lifted = "true";
      if (drag.kind === "node") drag.p.style.zIndex = ++topmost; // the last piece moved lies on top
    }
    const box = stageBox();
    const w = drag.p.offsetWidth, h = drag.p.offsetHeight;
    let x = e.clientX - box.left - drag.dx, y = e.clientY - box.top - drag.dy;
    if (drag.kind === "node") {
      x = clamp(x, 6, box.width - w - 6); y = clamp(y, 6, box.height - h - 6);
      drag.p.style.translate = `${x}px ${y}px`;
    } else {
      drag.p.style.translate = `${e.clientX - drag.dx}px ${e.clientY - drag.dy}px`;
      drag.inside = e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom;
      el.stage.dataset.receiving = String(drag.inside);
    }
    drag.rect = { x, y, w, h };
    drag.hit = drag.kind === "node" || drag.inside ? hitTest(drag.rect, drag.node?.id) : null;
    setHit(drag.hit, drag.p);
  });

  // The page companion lives outside the game: pressing or dragging her never
  // starts a piece, closes a slip or ends a drag of ours.
  const fromCompanion = (e) => !!e.target.closest?.(".gaia-web-pet");
  on(document, "pointerdown", (e) => {
    if (pop && !fromCompanion(e) && !e.target.closest(".isc-pop, .isc-node")) closePopover(false);
  });

  let swallowClick = false;
  const endDrag = (e, cancelled) => {
    if (!drag || drag.pointer !== e.pointerId) return;
    const d = drag;
    drag = null;
    delete game.dataset.dragging;
    delete el.stage.dataset.receiving;
    if (!d.moved) {
      if (d.kind === "node" && !cancelled) {
        if (d.shift) toggleSelect(d.node.id);
        else if (state.popover === d.node.id) closePopover();
        else openPopover(d.node.id);
      }
      return;
    }
    swallowClick = true;
    after(0, () => { swallowClick = false; });
    setHit(null, d.p);
    delete d.p.dataset.lifted;
    const box = stageBox();
    const centre = d.rect && { nx: clamp01((d.rect.x + d.rect.w / 2) / box.width), ny: clamp01((d.rect.y + d.rect.h / 2) / box.height) };
    if (d.kind === "new") {
      d.p.remove();
      if (cancelled || !d.inside) return;
      const node = spawn(d.cardId, centre);
      if (node && d.hit) fuse(node.id, d.hit.id, { nx: (centre.nx + d.hit.nx) / 2, ny: (centre.ny + d.hit.ny) / 2 });
      return;
    }
    if (cancelled) { place(d.node); return; }
    d.node.nx = centre.nx; d.node.ny = centre.ny;
    place(d.node);
    persist();
    if (d.hit) fuse(d.node.id, d.hit.id, { nx: (centre.nx + d.hit.nx) / 2, ny: (centre.ny + d.hit.ny) / 2 });
  };
  on(window, "pointerup", (e) => endDrag(e, false));
  on(window, "pointercancel", (e) => endDrag(e, true));

  // ── Keyboard on a piece ────────────────────────────────────────────────────
  on(el.stage, "keydown", (e) => {
    const p = e.target.closest(".isc-node");
    if (!p) return;
    const node = nodeById(p.dataset.node);
    if (!node || state.busy) return;
    const step = e.shiftKey ? NUDGE * 3 : NUDGE;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (move) {
      const box = stageBox();
      node.nx = clamp01((node.rect.x + node.rect.w / 2 + move[0]) / box.width);
      node.ny = clamp01((node.rect.y + node.rect.h / 2 + move[1]) / box.height);
      clearMiss(); closePopover(false); place(node); persist();
    } else if (e.key === "Enter" || e.key === " ") {
      if (!e.repeat) toggleSelect(node.id);
    } else if (e.key === "i" || e.key === "I") {
      openPopover(node.id);
    } else if (e.key === "Backspace" || e.key === "Delete") {
      const i = state.nodes.indexOf(node);
      removeNode(node.id);
      (pieces.get(state.nodes[Math.min(i, state.nodes.length - 1)]?.id) ?? el.list.querySelector("button"))?.focus({ preventScroll: true });
    } else return;
    e.preventDefault();
  });
  on(el.stage, "keyup", (e) => { if (e.key === " " && e.target.closest(".isc-node")) e.preventDefault(); });
  // Assistive technology that activates without a pointer or a key.
  on(el.stage, "click", (e) => {
    const big = e.target.closest("[data-spawn]");
    if (big) {
      const box = stageBox(), r = big.getBoundingClientRect();
      const node = spawn(big.dataset.spawn, { nx: (r.left + r.width / 2 - box.left) / box.width, ny: (r.top + r.height / 2 - box.top) / box.height });
      if (e.detail === 0) pieces.get(node.id)?.focus({ preventScroll: true });
      return;
    }
    const p = e.target.closest(".isc-node");
    if (p && e.detail === 0 && !e.pointerType && !swallowClick) toggleSelect(p.dataset.node);
  });

  on(window, "keydown", (e) => {
    if (e.key !== "Escape") return;
    hideTip();
    if (pop) closePopover();
    else if (el.menu.dataset.open === "true") { setMenu(false); act("menu").focus(); }
    else if (el.inv.dataset.expanded === "true") { setExpanded(false); act("expand").focus(); }
  });

  // ── Inventory clicks ───────────────────────────────────────────────────────
  on(el.list, "click", (e) => {
    if (swallowClick) return;
    const id = e.target.closest("[data-card]")?.dataset.card;
    if (!id) return;
    if (e.target.closest(".isc-del")) {
      state.cards = state.cards.filter((c) => c.id !== id || SEED_IDS.has(c.id));
      const gone = new Set(state.nodes.filter((n) => n.cardId === id).map((n) => n.id));
      state.nodes = state.nodes.filter((n) => !gone.has(n.id));
      state.selected = state.selected.filter((x) => !gone.has(x));
      if (gone.has(state.popover)) closePopover(false);
      renderInventory(); renderCanvas(); persist();
      el.list.querySelector("button")?.focus({ preventScroll: true });
    } else if (e.target.closest(".isc-item-btn")) {
      spawn(id);
      setExpanded(false);
    }
  });
  on(el.search, "input", () => { state.query = el.search.value; renderInventory(); });

  // ── Buttons ────────────────────────────────────────────────────────────────
  let resetTimer = 0;
  const armReset = (armed) => {
    state.resetArmed = armed;
    const b = act("reset");
    b.dataset.armed = String(armed);
    b.textContent = armed ? "Really wipe it all?" : "Reset progress";
    b.setAttribute("aria-label", armed ? "Confirm: wipe all progress" : "Reset all progress");
    if (tipFor?.dataset.tip === "reset") showTip(tipFor);
  };
  const setMenu = (open) => {
    el.menu.dataset.open = String(open);
    act("menu").setAttribute("aria-expanded", String(open));
    if (!el.menu.popover) return;
    el.menu.style.bottom = `${window.innerHeight - forgeBar.getBoundingClientRect().top + 4}px`;
    el.menu.togglePopover(open);
  };
  const setExpanded = (open) => {
    if (open && el.inv.dataset.expanded !== "true") game.style.setProperty("--tray", `${el.inv.offsetHeight}px`);
    el.inv.dataset.expanded = String(open);
    act("expand").setAttribute("aria-expanded", String(open));
    act("expand").setAttribute("aria-label", open ? "Collapse the inventory" : "Show the whole inventory");
    act("expand").querySelector("use").setAttribute("href", open ? "#i-close" : "#i-grid");
  };
  const openDialog = (name) => {
    hideTip(); setMenu(false);
    if (name === "builders") renderBuilders();
    const d = dialogs[name];
    if (!d.open) d.showModal();
    d.querySelector(".isc-dialog-in").scrollTop = 0;
    (d.querySelector("[data-autofocus]") ?? d.querySelector("[data-close]")).focus({ preventScroll: true });
  };

  const ACTIONS = {
    fuse: fuseSelected,
    help: () => openDialog("help"),
    about: () => openDialog("about"),
    builders: () => openDialog("builders"),
    menu: () => setMenu(el.menu.dataset.open !== "true"),
    expand: () => setExpanded(el.inv.dataset.expanded !== "true"),
    cleanse: () => {
      state.curses = [];
      renderInventory(); persist();
      flashToast("Cleansed. Milim swept the gremlins out.", mark("broom"));
      announce("All curses cleansed.");
    },
    tidy: () => {
      const gone = new Set(state.nodes.filter((n) => { const c = cardById(n.cardId); return c && (c.experimental === true || c.passesSkillCheck === false || c.inert === true); }).map((n) => n.id));
      if (!gone.size) { flashToast("Nothing experimental to tidy."); return; }
      state.nodes = state.nodes.filter((n) => !gone.has(n.id));
      state.selected = state.selected.filter((x) => !gone.has(x));
      if (gone.has(state.popover)) closePopover(false);
      renderCanvas(); persist();
      flashToast(`Swept ${gone.size} experimental piece${gone.size === 1 ? "" : "s"} off the canvas.`);
      announce(`Tidied ${gone.size} cards from canvas.`);
    },
    clear: () => {
      closePopover(false); clearMiss();
      state.nodes = []; state.selected = [];
      renderCanvas(); persist();
      flashToast("Canvas cleared. Your discoveries are safe.");
      announce("Canvas cleared. Inventory and curses kept.");
      el.list.querySelector("button")?.focus({ preventScroll: true });
    },
    reset: () => {
      stop(resetTimer);
      if (!state.resetArmed) { armReset(true); resetTimer = after(4000, () => armReset(false)); return; }
      armReset(false);
      closePopover(false); clearMiss();
      Object.assign(state, { cards: [...SEED_CARDS], curses: [], selected: [], nodes: [], builders: {}, query: "" });
      builderSkills = {};
      el.search.value = "";
      renderInventory(); renderCanvas(); persist();
      flashToast("Everything wiped. Back to the four seeds.");
      announce("Progress reset to the four seed skills.");
    },
    deal: () => {
      const add = BASICS.filter((id) => !state.cards.some((c) => c.name === `/${id}`))
        .map((id) => ({ id, name: `/${id}`, emoji: EMOJI[id] ?? "✨", tier: "canonical", passesSkillCheck: true, dealt: true }));
      state.cards.push(...add);
      renderInventory(); persist();
      announce(`${add.length} registry basics added to the inventory.`);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
      el.search.focus({ preventScroll: true });
    },
  };
  on(game, "click", (e) => {
    const name = e.target.closest("[data-act]")?.dataset.act;
    if (name) ACTIONS[name]?.();
    else if (el.menu.dataset.open === "true" && !e.target.closest(".isc-foot")) setMenu(false);
  });
  el.ledger.checked = state.simulateLedger;
  on(el.ledger, "change", () => { state.simulateLedger = el.ledger.checked; save("simulate-ledger", state.simulateLedger); });

  // ── Dialogs ────────────────────────────────────────────────────────────────
  for (const [name, d] of Object.entries(dialogs)) {
    on(d, "click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    on(d, "close", () => {
      hideTip();
      if (name !== "help") return;
      const firstRun = !load("onboarded", false);
      save("onboarded", true);
      if (firstRun) el.list.querySelector("button")?.focus({ preventScroll: true });
    });
  }

  function renderBuilders() {
    const chips = ROSTER.map((c) => ({ ...c, u: state.builders[c.handle], found: Math.min(state.builders[c.handle]?.found ?? 0, c.count) }));
    const found = chips.filter((c) => c.u).sort((a, b) => b.found - a.found || b.count - a.count || a.handle.localeCompare(b.handle));
    const locked = chips.filter((c) => !c.u);
    const pct = BUILDERS_TOTAL ? Math.round((found.length / BUILDERS_TOTAL) * 100) : 0;
    el["bd-n"].textContent = found.length;
    el["bd-pct"].textContent = `${pct}%`;
    el["bd-meter"].style.setProperty("--v", `${pct}%`);
    el["bd-meter"].setAttribute("aria-valuenow", found.length);
    el["bd-meter"].setAttribute("aria-valuemax", BUILDERS_TOTAL);
    el["bd-meter"].setAttribute("aria-label", `${found.length} of ${BUILDERS_TOTAL} builders found`);
    el["bd-found"].hidden = found.length === 0;
    el["bd-locked"].hidden = el["bd-hint"].hidden = locked.length === 0;
    el["bd-found"].innerHTML = found.map((c) => `<li class="isc-builder">
      <p class="isc-builder-top"><b>@${esc(c.handle)}</b><span role="img" aria-label="${c.found} skills found" title="${c.found} skills found">${star.repeat(c.found >= 5 ? 3 : c.found >= 3 ? 2 : 1)}</span></p>
      <p><b class="num">${c.found}</b> of ${c.count} skill${c.count === 1 ? "" : "s"} found</p>
      <a class="go" href="${TREE}${esc(c.handle)}" target="_blank" rel="noreferrer"><span>See their work</span> ${icon("out")}</a></li>`).join("");
    el["bd-locked"].innerHTML = locked.map((c) => `<li class="isc-builder is-locked" aria-label="Hidden builder with ${c.count} skill${c.count === 1 ? "" : "s"} to find">
      <p class="isc-builder-top">${mark("lock")} <b>???</b></p><p><b class="num">${c.count}</b> skill${c.count === 1 ? "" : "s"} to find</p></li>`).join("");
  }

  // ── Tooltips ───────────────────────────────────────────────────────────────
  const tip = document.createElement("div");
  tip.className = "isc-tip"; tip.id = "isc-tip"; tip.setAttribute("role", "tooltip"); tip.hidden = true;
  let tipFor = null;
  function showTip(t) {
    if (phone.matches && t.closest(".isc-foot")) return; // the menu already sits on top
    tipFor = t;
    tip.innerHTML = TIPS[t.dataset.tip](state);
    (t.closest("dialog") ?? game).append(tip);
    tip.hidden = false;
    (t.querySelector("button") ?? t).setAttribute("aria-describedby", tip.id);
    const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${clamp(r.left + r.width / 2 - w / 2, 8, document.documentElement.clientWidth - w - 8)}px`;
    tip.style.top = `${r.bottom + h + 16 < innerHeight ? r.bottom + 8 : r.top - h - 8}px`;
  }
  function hideTip() {
    if (!tipFor) return;
    (tipFor.querySelector("button") ?? tipFor).removeAttribute("aria-describedby");
    tipFor = null; tip.hidden = true;
  }
  on(root, "pointerover", (e) => {
    const t = e.target.closest?.("[data-tip]");
    if (t === tipFor || drag) return;
    hideTip();
    if (t && e.pointerType === "mouse") showTip(t);
  });
  on(root, "pointerleave", hideTip);
  on(root, "focusin", (e) => {
    const t = e.target.closest?.("[data-tip]");
    if (t && (t === e.target || e.target.matches(":focus-visible"))) showTip(t); else hideTip();
  });
  on(root, "focusout", hideTip);
  on(window, "scroll", () => { hideTip(); closePopover(false); if (el.menu.dataset.open === "true") setMenu(false); }, { passive: true });

  // ── Layout ─────────────────────────────────────────────────────────────────
  // On a phone the lab buttons live in the same menu as the canvas controls.
  const phone = window.matchMedia("(max-width: 820px)");
  const arrange = () => {
    (phone.matches ? el.menu : forgeBar).append(el.lab);
    if ("popover" in HTMLElement.prototype) el.menu.popover = phone.matches ? "manual" : null;
    setMenu(false);
    setExpanded(false);
  };
  on(phone, "change", arrange);
  arrange();
  const ro = new ResizeObserver(() => { const box = stageBox(); if (!drag) { state.nodes.forEach((n) => place(n, box)); clearMiss(); closePopover(false); } });
  ro.observe(el.stage);

  // ── Counts, all from the data above ────────────────────────────────────────
  for (const k of ["builders-total", "empty-total", "help-total", "bd-total"]) el[k].textContent = BUILDERS_TOTAL;
  el["proto-note"].innerHTML = `<b>Prototype.</b> No server runs behind this page. It answers ${LOCAL_PAIRS} pairs by itself: ${STARTERS.length} starter recipes, ${EGGS.length} easter eggs and the rest from the Skill Tree registry, synced ${esc(SYNCED)}. Any other pair needs the live forge and says so. Eggs and curses start from registry basics, which you normally reach through the forge. Add them here to skip ahead.`;

  renderInventory();
  renderCanvas();
  document.fonts?.ready.then(() => { if (!abort.signal.aborted) state.nodes.forEach((n) => place(n)); });
  if (!load("onboarded", false)) openDialog("help");

  return () => {
    abort.abort();
    ro.disconnect();
    timers.forEach(clearTimeout);
    Object.values(dialogs).forEach((d) => { if (d.open) d.close(); });
  };
}
