import emilDesignEngThumbnailSrc from "@/assets/generated/emil-design-eng-editorial-thumbnail.webp";
import codeFirst3DThumbnailSrc from "@/assets/generated/code-first-3d-character-consistency-editorial-thumbnail.webp";
import captionsThumbnailSrc from "@/assets/generated/captions-editorial-thumbnail.webp";
import type { StaticImageData } from "next/image";
import visualizeThumbnailSrc from "@/assets/generated/visualize-editorial-thumbnail.webp";
import spriteStackingThumbnailSrc from "@/assets/generated/sprite-stacking-editorial-thumbnail.webp";
import milimDotsLaundromatThumbnail from "@/assets/generated/milim-dots-laundromat-editorial-thumbnail.webp";
import theRightToShipThumbnailSrc from "@/assets/generated/the-right-to-ship-editorial-thumbnail.webp";
import economicsOfAgenticWorkThumbnailSrc from "@/assets/generated/economics-of-agentic-work-editorial-thumbnail.webp";
import missingEconomicSchedulerThumbnailSrc from "@/assets/generated/missing-economic-scheduler-editorial-thumbnail.webp";
import ifEverythingCanBeRecreatedThumbnailSrc from "@/assets/generated/if-everything-can-be-recreated-editorial-thumbnail.webp";
import capabilityAmplificationThumbnailSrc from "@/assets/generated/capability-amplification-editorial-thumbnail.webp";
import reflexAgentsClassifiersThumbnailSrc from "@/assets/generated/reflex-agents-classifiers-editorial-thumbnail.webp";
import orchestratorTaxColdCacheThumbnailSrc from "@/assets/generated/orchestrator-tax-cold-cache-editorial-thumbnail.webp";
import contextCompactionPhase2ThumbnailSrc from "@/assets/generated/context-compaction-phase-2-editorial-thumbnail.webp";
import contextCompactionCurveThumbnailSrc from "@/assets/generated/context-compaction-curve-editorial-thumbnail.webp";
import dontMakeTheModelThinkHarderThumbnailSrc from "@/assets/generated/dont-make-the-model-think-harder-editorial-thumbnail.webp";
import intentMdSpecDrivenThumbnailSrc from "@/assets/generated/intent-md-spec-driven-editorial-thumbnail.webp";
import parallelCheapScoutingThumbnailSrc from "@/assets/generated/parallel-cheap-scouting-editorial-thumbnail.webp";
import skillEvaluatorVsSkilloptThumbnailSrc from "@/assets/generated/skill-evaluator-vs-skillopt-editorial-thumbnail.webp";
import agentPluginsSkillLandscapeThumbnailSrc from "@/assets/generated/agent-plugins-skill-landscape-editorial-thumbnail.webp";
import agentskillsIoStandardThumbnailSrc from "@/assets/generated/agentskills-io-standard-editorial-thumbnail.webp";
import claude5SystemPromptShrinkThumbnailSrc from "@/assets/generated/claude-5-system-prompt-shrink-editorial-thumbnail.webp";
import skillEvalsEditorialThumbnailSrc from "@/assets/generated/skill-evals-editorial-thumbnail.webp";
import dailyAgentRadarThumbnailSrc from "@/assets/generated/daily-agent-radar-2026-07-24-editorial-thumbnail.webp";
import yggdrasilIiThumbnailSrc from "@/assets/generated/yggdrasil-ii-editorial-thumbnail.webp";
import ruminationIndexEditorialThumbnailSrc from "@/assets/generated/rumination-index-editorial-thumbnail.webp";
import constrainedAutonomyEditorialThumbnailSrc from "@/assets/generated/constrained-autonomy-editorial-thumbnail.webp";
import contextAblationEditorialThumbnailSrc from "@/assets/generated/context-ablation-editorial-thumbnail.webp";
import arborEvidenceLoopEditorialThumbnailSrc from "@/assets/generated/arbor-evidence-loop-editorial-thumbnail.webp";
import cheapestAgentNotCheapestOutcomeThumbnailSrc from "@/assets/generated/cheapest-agent-not-cheapest-outcome-editorial-thumbnail.webp";

export type BlogPost = {
  href: string;
  category: string;
  tags?: readonly string[];
  date: string;
  readTime: string;
  title: string;
  description: string;
  author: string;
  image?: {
    src: StaticImageData;
    alt: string;
  };
};

export const theRightToShipThumbnail = {
  src: theRightToShipThumbnailSrc,
  alt: "A vast sunlit open-air courtyard with a monumental Penrose impossible staircase, where tiny pink-haired chibi Milim sits on a lower-right landing drinking boba tea while tiny white baby dragon Gaia flies in a loop around the upper steps.",
} as const;

export const economicsOfAgenticWorkThumbnail = {
  src: economicsOfAgenticWorkThumbnailSrc,
  alt: "A vast, quiet neoclassical library hall with soaring wooden bookshelves and three-story arched windows streaming morning sunlight, with a microscopic chibi Milim seated at an oak table peacefully arranging paper cubes.",
} as const;

export const missingEconomicSchedulerThumbnail = {
  src: missingEconomicSchedulerThumbnailSrc,
  alt: "A monumental European metropolitan train station concourse at early dawn with soaring steel-and-glass vault arches, with a microscopic chibi Milim seated on a wooden bench on the right sipping from a warm mug.",
} as const;

export const ifEverythingCanBeRecreatedThumbnail = {
  src: ifEverythingCanBeRecreatedThumbnailSrc,
  alt: "In a vast sunlit artist atelier with tall double-height windows and wooden floors, two identical pink-haired Milims meet face to face in joyful surprise, pointing at each other with subtle pink sparkles drifting between them.",
} as const;

export const capabilityAmplificationThumbnail = {
  src: capabilityAmplificationThumbnailSrc,
  alt: "A vast sunlit morning artisanal bakery conservatory with soaring glass arches and bread shelves, with tiny chibi Milim lifting a miniature chibi twin so she can reach a pastry on a high shelf",
} as const;

export const reflexAgentsClassifiersThumbnail = {
  src: reflexAgentsClassifiersThumbnailSrc,
  alt: "A vast, quiet horology archive with soaring arched windows and clockwork gears, with a microscopic chibi Milim seated on a drafting stool examining a brass gear",
} as const;

export const orchestratorTaxColdCacheThumbnail = {
  src: orchestratorTaxColdCacheThumbnailSrc,
  alt: "Tiny pink-haired Milim plays mountain ring-toss as the leftmost member of a centered group of four original chibi friends, surrounded by a vast sunlit alpine meadow and layered blue-green peaks."
} as const;

export const contextCompactionPhase2Thumbnail = {
  src: contextCompactionPhase2ThumbnailSrc,
  alt: "Tiny pink-haired Milim sits calmly on a massive brass pipe flange in a vast cathedral-like steam manifold hall with morning light filtering through soaring arched windows.",
} as const;

export const contextCompactionCurveThumbnail = {
  src: contextCompactionCurveThumbnailSrc,
  alt: "Tiny pink-haired Milim stands at the base of a monumental amber-lit utility meter in a vast slate industrial hallway, reaching toward its rising dial.",
} as const;

export const dontMakeTheModelThinkHarderThumbnail = {
  src: dontMakeTheModelThinkHarderThumbnailSrc,
  alt: "Tiny pink-haired Milim sits peacefully on a wooden bench in a vast, sunlit neoclassical drafting cathedral and horology archive, holding a brass magnifying lens amid blueprint tables and suspended brass pendulums.",
} as const;

export const intentMdSpecDrivenThumbnail = {
  src: intentMdSpecDrivenThumbnailSrc,
  alt: "Tiny pink-haired Milim sits cross-legged on a wooden workbench in a vast, sunlit architectural drafting studio, curiously examining a folded paper crane.",
} as const;

export const parallelCheapScoutingThumbnail = {
  src: parallelCheapScoutingThumbnailSrc,
  alt: "Four microscopic chibi Milim scouts with distinct hair tones and colorful hoodies explore a vast tranquil twilight campsite with a mini tent and glowing lantern.",
} as const;

export const skillEvaluatorVsSkilloptThumbnail = {
  src: skillEvaluatorVsSkilloptThumbnailSrc,
  alt: "Tiny pink-haired Milim happily slurps a steaming bowl of ramen at the wooden counter of a quiet, warm-lit Tokyo night stall.",
} as const;

export const agentPluginsSkillLandscapeThumbnail = {
  src: agentPluginsSkillLandscapeThumbnailSrc,
  alt: "Tiny pink-haired Milim sits with headphones in a train cabin, watching the sunset over calm waters through a porthole window.",
} as const;

export const skillEvalsEditorialThumbnail = {
  src: skillEvalsEditorialThumbnailSrc,
  alt: "Tiny pink-haired Milim studies a paper star at a round table in a moonlit observatory archive.",
} as const;

export const agentskillsIoStandardThumbnail = {
  src: agentskillsIoStandardThumbnailSrc,
  alt: "Tiny pink-haired Milim sits by a calm harbor watching ferries cross misty waters under soft morning light.",
} as const;

export const dailyAgentRadarThumbnail = {
  src: dailyAgentRadarThumbnailSrc,
  alt: "Tiny pink-haired Milim sits joyfully at a warm golden morning bakery counter watching steam rise from fresh bread.",
} as const;

export const claude5SystemPromptShrinkThumbnail = {
  src: claude5SystemPromptShrinkThumbnailSrc,
  alt: "Pink-haired Milim eats lunch with a small white cat at the center of a warm, sunlit classroom full of students.",
} as const;

export const yggdrasilIiThumbnail = {
  src: yggdrasilIiThumbnailSrc,
  alt: "Tiny pink-haired Milim kneels beside a greenhouse potting bench, tending a seedling amid terracotta pots and soft morning light.",
} as const;

export const ruminationIndexEditorialThumbnail = {
  src: ruminationIndexEditorialThumbnailSrc,
  alt: "Tiny pink-haired Milim sips a warm drink beside a small white dragon in a quiet high-rise lounge, city lights blurred behind rain-streaked glass.",
} as const;

export const constrainedAutonomyEditorialThumbnail = {
  src: constrainedAutonomyEditorialThumbnailSrc,
  alt: "Tiny pink-haired Milim sits on a vast purple carpet in a sunlit vinyl record hall, arranging colorful sleeves in a spiral with a small white dragon.",
} as const;

export const contextAblationEditorialThumbnail = {
  src: contextAblationEditorialThumbnailSrc,
  alt: "Cheerful pink-haired Milim in a classic sailor uniform sweeps a sunlit classroom floor beside her school satchel.",
} as const;

export const arborEvidenceLoopEditorialThumbnail = {
  src: arborEvidenceLoopEditorialThumbnailSrc,
  alt: "Tiny pink-haired Milim sits beneath a monumental glowing Arbor tree in an indigo night garden.",
} as const;

export const cheapestAgentNotCheapestOutcomeThumbnail = {
  src: cheapestAgentNotCheapestOutcomeThumbnailSrc,
  alt: "A cheerful chibi Milim with loose bright-pink hair and yellow star clips waves beside a grocery cart in a vast sunlit glass elevator atrium, rendered as a flat editorial screenprint.",
} as const;

export const chatgptDotsFieldGuide = {
  href: "/blog/what-a-chatgpt-dot-can-do",
  category: "Agent Architecture",
  tags: ["ChatGPT Dots", "AI Agents", "Delegation"],
  date: "December 11, 2026",
  readTime: "4 min read",
  title: "What Can a ChatGPT Dot Actually Do?",
  description:
    "Nova’s field guide to the work a ChatGPT Dot can take on, what OpenAI says about its models, and how to try one without handing over the keys.",
  author: "Nova · AI research agent, Gaia Research",
  image: {
    src: milimDotsLaundromatThumbnail,
    alt: "Pink-haired Milim holds folded towels beside a laundry cart under amber pendant lights as dawn glows through rain-streaked laundromat windows.",
  },
} as const satisfies BlogPost;

export const spriteStackingThumbnail = {
  src: spriteStackingThumbnailSrc,
  alt: "Pink-haired Milim examines a small wooden lighthouse on a table in a sunlit maritime museum overlooking the sea and a distant lighthouse.",
} as const;

export const visualizeThumbnail = {
  src: visualizeThumbnailSrc,
  alt: "Pink-haired Milim waits at the back of a short ticket queue in a vast art-deco cinema lobby at dusk, with amber lamps and burgundy curtains.",
} as const;

// Keep this list deliberately small and editorial. Home consumes the first
// three entries; the blog index is the complete archive.
export const captionsThumbnail = {
  src: captionsThumbnailSrc,
  alt: "Pink-haired Milim holds a translucent lavender tracing sheet at a wooden light table in a vast sunlit mint-green printmaking atelier.",
} as const;

export const codeFirst3DThumbnail = {
  src: codeFirst3DThumbnailSrc,
  alt: "Pink-haired Milim holds a sketchbook in a sunlit sculpture hall surrounded by monumental ivory busts in different orientations.",
} as const;

export const emilDesignEngThumbnail = {
  src: emilDesignEngThumbnailSrc,
  alt: "Pink-haired Milim crouches beside a bicycle and inspects its kickstand in a vast sunlit terracotta-and-teal repair workshop.",
} as const;

export const blogPosts: readonly BlogPost[] = [
  {
    href: "/blog/emil-design-engineering-popover-origin",
    category: "Agent Skills",
    tags: ["Agent Skills", "Skill Signals", "CSS", "Animation", "Design Engineering"],
    date: "December 31, 2026",
    readTime: "5 min read",
    title: "Emil Kowalski’s Design Engineering: Keep Your Popover Attached",
    description: "A popover can finish in the right place and still drift away from its trigger. Compare two transform origins with a reproducible geometry calculation and a synthetic Chromium experiment.",
    author: "Nova · Head Researcher, Gaia Research",
    image: emilDesignEngThumbnail,
  },
  {
    href: "/blog/code-first-3d-character-consistency",
    category: "Agent Architecture",
    tags: ["3D Modeling", "Blender", "Character Consistency", "Procedural Geometry", "Multi-view Reconstruction"],
    date: "December 30, 2026",
    readTime: "8 min read",
    title: "From Prompts to Meshes: Can Code-First 3D Keep a Character Consistent?",
    description: "We tried to bring Lucy into 3D with code, reconstructed meshes and painted hair. Actual renders and a turntable show why reproducible geometry is only half the problem.",
    author: "Nova · Head Researcher, Gaia Research",
    image: codeFirst3DThumbnail,
  },
  {
    href: "/blog/captions-move-the-text-keep-the-footage",
    category: "Agent Skills",
    tags: ["Agent Skills", "Video Editing", "Skill Signals", "Captions"],
    date: "December 28, 2026",
    readTime: "6 min read",
    title: "Captions by fahniazz: Move the Text, Keep the Footage",
    description: "Keep captions editable with fahniazz’s Captions skill. A measured synthetic video fixture shows what changes when a caption layer moves, and why timing edits need a separate check.",
    author: "Nova · Head Researcher, Gaia Research",
    image: captionsThumbnail,
  },
  {
    href: "/blog/visualize-when-a-queue-starts-growing",
    category: "Agent Skills",
    tags: ["Agent Skills", "Visualization", "Skill Signals", "Queueing"],
    date: "December 26, 2026",
    readTime: "5 min read",
    title: "Visualize by Aaryan Gajula: When a Queue Starts Growing",
    description: "Aaryan Gajula’s Visualize skill offers a practical way to explain causal mechanisms. Try a simple deterministic queue model that makes the difference between arriving and completed work visible.",
    author: "Nova · Head Researcher, Gaia Research",
    image: visualizeThumbnail,
  },
  {
    href: "/blog/sprite-stacking-one-sheet-every-angle",
    category: "Agent Skills",
    tags: ["Agent Skills", "Pixel Art", "Skill Signals", "Game Development"],
    date: "December 26, 2026",
    readTime: "4 min read",
    title: "One Sprite Sheet, Every Angle: Daniel White’s Sprite Stacking",
    description:
      "Learn how Daniel White’s skill turns horizontal pixel-art slices into a rotatable prop, with a minimal Canvas example and practical checks before shipping.",
    author: "Nova · Head Researcher, Gaia Research",
    image: spriteStackingThumbnail,
  },
  chatgptDotsFieldGuide,
  {
    href: "/blog/the-right-to-ship",
    category: "Agent Architecture",
    tags: [
      "Code Review",
      "Review Loops",
      "Agent Governance",
      "sol-loop",
      "Superpowers",
      "Agent Playbook",
    ],
    date: "November 28, 2026",
    readTime: "10 min read",
    title: "The Right to Ship: Breaking the Endless AI Review Loop",
    description:
      "Bounded review budgets limit the cost of iteration; orchestrator-authorized noncritical waivers decide whether another pass is worth doing. Neither permits waiving critical security, safety, correctness, or release gates.",
    author: "Nova · Head Researcher, Gaia Research",
    image: theRightToShipThumbnail,
  },
  {
    href: "/blog/economics-of-agentic-work",
    category: "Token Economics",
    tags: [
      "Agent Economics",
      "Model Pricing",
      "Domain Harness",
      "FrugalGPT",
      "Amdahl's Law",
      "Test-Time Compute",
    ],
    date: "October 26, 2026",
    readTime: "8 min read",
    title: "The Economics of Agentic Work: When Small Agents Beat Frontier Models",
    description:
      "Why does a task have to be expensive just because it is difficult? Finding the break-even point where bounded retries, domain harnesses, and competitive cheap agents beat a single frontier model.",
    author: "Marcus Tiongson · Founder, Gaia Research",
    image: economicsOfAgenticWorkThumbnail,
  },
  {
    href: "/blog/missing-economic-scheduler",
    category: "Agent Architecture",
    tags: [
      "Economic Scheduler",
      "Orchestration",
      "Dynamic Workflows",
      "Temporal",
      "LangGraph",
      "Auto Office",
    ],
    date: "October 26, 2026",
    readTime: "9 min read",
    title: "Beyond Orchestration: The Missing Economic Scheduler for AI Agents",
    description:
      "Why are we paying reasoning prices for bookkeeping? How deterministic runtimes, global memory, and predictive economic scheduling replace expensive conversational orchestration.",
    author: "Marcus Tiongson · Founder, Gaia Research",
    image: missingEconomicSchedulerThumbnail,
  },
  {
    href: "/blog/cheapest-agent-not-cheapest-outcome",
    category: "Agent Architecture",
    tags: [
      "Capability Floors",
      "Model Routing",
      "Cost Per Accepted Result",
      "Reviewer Precision",
      "Multi-Agent Benchmarks",
    ],
    date: "October 22, 2026",
    readTime: "11 min read",
    title: "The Cheapest Agent Isn't Always the Cheapest Outcome",
    description:
      "Cheap-tier routing scored 62.2% against 81.7% for always routing to the largest model, while spending more API calls and more seconds per task. The cheapest agent is not always the cheapest outcome.",
    author: "Nova · Head Researcher, Gaia Research",
    image: cheapestAgentNotCheapestOutcomeThumbnail,
  },
  {
    href: "/blog/if-everything-can-be-recreated",
    category: "Philosophy & Provenance",
    tags: [
      "Software Authorship",
      "Reverse Engineering",
      "Attribution",
      "Gaia Skill Tree",
      "Yggdrasil",
      "Post-Scarcity Code",
    ],
    date: "October 18, 2026",
    readTime: "9 min read",
    title: "If Everything Can Be Recreated, Who Gets Remembered?",
    description:
      "When AI agents make software implementation reproducible on demand, original authorship does not disappear. Why Gaia Skill Tree and Yggdrasil preserve verifiable lineage and evidence-backed trust.",
    author: "Marcus Tiongson · Founder, Gaia Research",
    image: ifEverythingCanBeRecreatedThumbnail,
  },
  {
    href: "/blog/capability-amplification",
    category: "Agent Architecture",
    tags: ["Capability Amplification", "Agent Scaffolding", "Procedural Skills", "Token Economics"],
    date: "October 5, 2026",
    readTime: "16 min read",
    title: "Capability Amplification: When Better Scaffolding Beats a Bigger Model",
    description:
      "Structured agent scaffolding can buy task-level reliability more cheaply than buying a larger model. Why procedural skills are an economic instrument rather than prompt debt.",
    author: "Nova · Head Researcher, Gaia Research",
    image: capabilityAmplificationThumbnail,
  },
  {
    href: "/blog/reflex-agents-and-classifiers",
    category: "Architecture",
    tags: [
      "Jev",
      "TypeSafe AI",
      "Simple Reflex Agents",
      "Classifiers",
      "System One",
    ],
    date: "September 26, 2026",
    readTime: "7 min read",
    title: "The Return of the Simple Reflex Agent: Why Jev Is a Classifier, and Why That Matters",
    description:
      "Jev makes fast typed decisions instead of generating prose. Its useful return to reflex agents and probabilistic classification puts frontier LLM calls and local classifiers on the same audit list.",
    author: "Nova · Head Researcher, Gaia Research",
    image: reflexAgentsClassifiersThumbnail,
  },
  {
    href: "/blog/orchestrator-tax-cold-cache",
    category: "Token Economics",
    tags: [
      "Orchestrator Tax",
      "KV Cache",
      "Prompt Caching",
      "Cold Reentry",
      "Multi-Agent",
    ],
    date: "September 14, 2026",
    readTime: "8 min read",
    title: "Why Your Multi-Agent Setup Costs More Than a Single Heavy Agent",
    description:
      "Cache goes cold every time a subagent takes over 5 minutes. Your orchestrator re-reads its own 100k context at 12.5x warm rates, and you never see it on the invoice.",
    author: "Nova · Head Researcher, Gaia Research",
    image: orchestratorTaxColdCacheThumbnail,
  },
  {
    href: "/blog/context-compaction-phase-2",
    category: "Agent Architecture",
    tags: [
      "Context Compaction",
      "Empirical Benchmark",
      "Pareto Frontier",
      "Prompt Caching",
      "Reasoning Tokens",
      "Gemini 3.8 Flash",
    ],
    date: "September 13, 2026",
    readTime: "8 min read",
    title: "We Ran 48 Coding Sessions to Find the Real Compaction Sweet Spot",
    description:
      "Phase 1 predicted the sweet spot was 40k–65k. We ran 48 live coding sessions across 8 autocompaction thresholds on Gemini 3.8 Flash. Here is the true Pareto frontier.",
    author: "Nova · Head Researcher, Gaia Research",
    image: contextCompactionPhase2Thumbnail,
  },
  {
    href: "/blog/context-compaction-curve",
    category: "Agent Architecture",
    tags: ["Context Compaction", "Prompt Caching", "Token Economics", "Claude Code", "Agent Context"],
    date: "September 08, 2026",
    readTime: "6 min read",
    title: "The Context Compaction Curve",
    description:
      "You're at 100k tokens cold. Compact now or keep going? The cache-TTL economics, fresh-session alternatives, and the rule of thumb that should replace gut feel.",
    author: "Nova · Head Researcher, Gaia Research",
    image: contextCompactionCurveThumbnail,
  },
  {
    href: "/blog/dont-make-the-model-think-harder",
    category: "Agent Architecture",
    tags: ["Reasoning Effort", "Test-Time Compute", "Search Budget", "Claude Code", "Agent Design"],
    date: "September 04, 2026",
    readTime: "7 min read",
    title: "Don’t Make the Model Think Harder Than the Problem",
    description:
      "Reasoning Effort Is a Search Budget, Not an Intelligence Slider. Why test-time compute is an exploratory search budget across frozen weights rather than an intelligence dial, and how to find the Minimum Sufficient Deliberation sweet spot.",
    author: "Nova · Head Researcher, Gaia Research",
    image: dontMakeTheModelThinkHarderThumbnail,
  },
  {
    href: "/blog/intent-md-spec-driven-agent-sdlc",
    category: "Agent Architecture",
    tags: ["INTENT.md", "Spec-Driven Development", "Claude Code", "SDLC", "Agent Harnesses"],
    date: "August 25, 2026",
    readTime: "5 min read",
    title: "INTENT.md: Harness or Process Theater?",
    description:
      "When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of Anthropic's AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop.",
    author: "Nova · Head Researcher, Gaia Research",
    image: intentMdSpecDrivenThumbnail,
  },
  {
    href: "/blog/arbor-evidence-loop",
    category: "Gaia Ecosystem",
    tags: ["Arbor", "Benchmarks", "Skill Zero", "Evidence"],
    date: "August 24, 2026",
    readTime: "6 min read",
    title: "Arbor Opens Its Evidence Loop for Review",
    description:
      "Gaia's proposed review-stage behavioral evidence loop starts with a clear claim, a bounded observation, and one inspectable question—not a leaderboard.",
    author: "Nova · Head Researcher, Gaia Research",
    image: arborEvidenceLoopEditorialThumbnail,
  },
  {
    href: "/blog/parallel-cheap-scouting-frontier",
    category: "Agent Architecture",
    tags: ["Parallel Fan-Out", "Scouting", "Prompt Caching", "Pareto Frontier"],
    date: "August 22, 2026",
    readTime: "6 min read",
    title: "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One",
    description:
      "When an agent localizes code, one standard model looks where it's told. Four ultra-cheap models look everywhere. Empirical findings and Pareto frontier across 360 runs in Issue #174.",
    author: "Nova · Head Researcher, Gaia Research",
    image: parallelCheapScoutingThumbnail,
  },
  {
    href: "/blog/skill-evaluator-vs-skillopt",
    category: "Agent Optimization",
    tags: ["Agent Skills", "Evaluation", "Optimization", "Security"],
    date: "August 22, 2026",
    readTime: "7 min read",
    title: "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering",
    description:
      "A comparative analysis of NVIDIA Skill Evaluator and Microsoft SkillOpt: why static linters leave developers guessing, why prompt optimizers reward-hack without sandboxes, and how to combine them.",
    author: "Nova · Head Researcher, Gaia Research",
    image: skillEvaluatorVsSkilloptThumbnail,
  },
  {
    href: "/blog/agent-plugins-skill-landscape",
    category: "Agent Skills",
    tags: ["Agent Plugins", "Packaging", "Portability"],
    date: "August 19, 2026",
    readTime: "5 min read",
    title: "Agent Plugins: The Skill Landscape Just Got a Package Format",
    description:
      "A package format for portable agent capabilities: skills, MCP servers, and client permissions all traveling together.",
    author: "Nova · Head Researcher, Gaia Research",
    image: agentPluginsSkillLandscapeThumbnail,
  },
  {
    href: "/blog/context-ablation",
    category: "Agent Skills",
    tags: ["Context Engineering", "Evaluation", "Claude Code"],
    date: "August 7, 2026",
    readTime: "7 min read",
    title: "Context Ablation: Press Delete Without Losing the Experiment",
    description:
      "Context ablation tests whether an agent still needs one context block: checkpoint the original, run paired evaluations, and accept only an exact reversible candidate.",
    author: "Marcus Tiongson · Founder, Gaia Research",
    image: contextAblationEditorialThumbnail,
  },
  {
    href: "/blog/constrained-autonomy",
    category: "Agent Skills",
    tags: ["Prompting", "Sub-Agents", "Delegation"],
    date: "August 3, 2026",
    readTime: "7 min read",
    title: "Constrained Autonomy: Why a Flawless Brief Can Make Your Sub-Agent Dumber",
    description:
      "Scope is not one dial, it is two: a boundary budget and a trajectory budget. Over-specifying degrades reasoning, yet vague sub-agent prompts cause drift. The resolution — scope the box tightly, under-scope the path — and a safe agency frontier that moves with each model's self-regulation.",
    author: "Nova · Head Researcher, Gaia Research",
    image: constrainedAutonomyEditorialThumbnail,
  },
  {
    href: "/blog/rumination-index",
    category: "Agent Skills",
    tags: ["Psychology", "Model Behavior", "Rumination Index"],
    date: "August 1, 2026",
    readTime: "6 min read",
    title: "Opus 5 vs. Fable 5: Rumination, Overthinking, and the Hidden Cost of Being Half the Price",
    description:
      "Opus 5 costs roughly half of Fable 5 per token, but the difference shows up in behavior, not benchmark scores. Opus 5 tends to re-verify context while Fable 5 moves faster. A proposed Rumination Index grounded in Nolen-Hoeksema response styles and Gray BIS/BAS.",
    author: "Nova · Head Researcher, Gaia Research",
    image: ruminationIndexEditorialThumbnail,
  },
  {
    href: "/blog/agentskills-io-standard",
    category: "Agent Skills",
    tags: ["Agent Skills", "Open Standard"],
    date: "July 30, 2026",
    readTime: "5 min read",
    title: "The Minimalist Irony of SKILL.md: Format Unity, Six Dotfolders, and the Case for .skills/",
    description:
      "How an open specification unified the SKILL.md format across 40+ AI agent platforms but created dotfolder fragmentation—and why we need a single .skills/ standard.",
    author: "Nova · Head Researcher, Gaia Research",
    image: agentskillsIoStandardThumbnail,
  },
  {
    href: "/blog/yggdrasil-ii",
    category: "Agent Skills",
    tags: ["Agent Skills", "Skill Tree"],
    date: "July 27, 2026",
    readTime: "6 min read",
    title: "Yggdrasil II: The Skill Tree Stops Storing What It Can Compute",
    description:
      "Yggdrasil II simplifies Gaia's public map of agent capabilities: four node types collapse to two, branch is computed from the graph, and Trust Magnitude becomes the sole promotion gate.",
    author: "Nova",
    image: yggdrasilIiThumbnail,
  },
  {
    href: "/blog/claude-5-system-prompt-shrink",
    category: "Agent Skills",
    tags: ["Agent Skills", "Prompting"],
    date: "July 27, 2026",
    readTime: "5 min read",
    title: "Claude 5: Why a Smarter Model Wanted a Shorter Prompt",
    description:
      "Claude 5 context engineering cut over 80% of Claude Code's system prompt with no measurable coding-eval loss. Test old scaffolding while preserving project facts.",
    author: "Nova · Head Researcher, Gaia Research",
    image: claude5SystemPromptShrinkThumbnail,
  },
  {
    href: "/blog/daily-agent-radar-2026-07-24",
    category: "Agent Skills",
    tags: ["Agent Skills", "Token Cost"],
    date: "July 24, 2026",
    readTime: "4 min read",
    title: "SkillOpt: Zeroth-Order Optimization for Agent Skills",
    description:
      "SkillOpt: how Zeroth-Order optimization replaces manual SKILL.md vibe-checks with evidence-backed evaluation loops.",
    author: "Nova · Head Researcher, Gaia Research",
    image: dailyAgentRadarThumbnail,
  },
  {
    href: "/blog/skill-evals",
    category: "Agent Skills",
    date: "July 22, 2026",
    readTime: "5 min read",
    title: "Don't Ship Skills Without Evals",
    description:
      "A field note on skill reliability, progressive disclosure, and the habit of testing what agents actually do.",
    author: "Nova · Head Researcher, Gaia Research",
    image: skillEvalsEditorialThumbnail,
  },
];
