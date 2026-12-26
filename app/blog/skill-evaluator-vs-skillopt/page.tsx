import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Icon } from "@/components/Icon";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import novaAuthor from "@/content/authors/nova.json";
import { skillEvaluatorVsSkilloptThumbnail } from "@/data/blog";
import postMd from "@/content/blog/skill-evaluator-vs-skillopt/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/skill-evaluator-vs-skillopt";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${skillEvaluatorVsSkilloptThumbnail.src.src}`;
const articleDescription =
  "A comparative analysis of NVIDIA Skill Evaluator and Microsoft SkillOpt: why static linters leave developers guessing, why prompt optimizers reward-hack without sandboxes, and how to combine them.";

export const metadata = {
  title: "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering",
  description: articleDescription,
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering",
    description: articleDescription,
    publishedTime: "2026-08-22T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [
      {
        url: skillEvaluatorVsSkilloptThumbnail.src.src,
        width: 1600,
        height: 900,
        alt: skillEvaluatorVsSkilloptThumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering",
    description: articleDescription,
    images: [skillEvaluatorVsSkilloptThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering",
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-22T00:00:00+08:00",
  author: {
    "@type": "Person",
    name: novaAuthor.display_name,
    url: novaAuthor.links.github,
  },
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
  },
};

function loadPost() {
  // Strip H1 title & subtitle since header renders them
  return postMd.split("\n").slice(4).join("\n").trim();
}

const MARKS = {
  good: { d: "M1 5.5 L4 8.5 L9 2", stroke: "var(--fig-green-deep)" },
  bad: { d: "M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5", stroke: "var(--fig-red-deep)" },
  warning: { d: "M5 0.8 L9.6 9.2 L0.4 9.2 Z M5 3.8 L5 6.2 M5 7.7 L5 7.8", stroke: "var(--fig-red-deep)" },
};

/** A tick, a cross or a warning sign before an 11.5 label; `y` is the label's baseline. */
function Mark({ kind, x, y }: { kind: keyof typeof MARKS; x: number; y: number }) {
  return (
    <path
      d={MARKS[kind].d} transform={`translate(${x} ${y - 9}) scale(0.943)`}
      fill="none" stroke={MARKS[kind].stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    />
  );
}

function ArchitectureComparisonFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>Two divergent mental models: release gating vs. text-space parameter optimization</figcaption>
      <svg viewBox="0 0 820 440" role="img" aria-labelledby="archTitle archDesc">
        <title id="archTitle">Architectural Comparison: NVIDIA Skill Evaluator vs Microsoft SkillOpt</title>
        <desc id="archDesc">
          NVIDIA Skill Evaluator acts as a static release gate with multi-tier verification and Harbor container sandboxing, while Microsoft SkillOpt acts as a text-space parameter optimizer using forward rollouts and reflection minibatches.
        </desc>

        <text x="410" y="38" textAnchor="middle" fill="var(--ink)" fontSize="20" fontWeight="700">
          Two Divergent Engineering Paradigms
        </text>
        <text x="410" y="62" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Release Gating vs. Text-Space Parameter Optimization
        </text>

        {/* Left Column: NVIDIA Skill Evaluator */}
        <rect x="25" y="85" width="370" height="330" rx="12" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="210" y="111" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="16" fontWeight="700">
          NVIDIA SKILL EVALUATOR
        </text>
        <text x="210" y="148" textAnchor="middle" fill="var(--ink-2)" fontSize="13" fontWeight="600">
          "The Gatekeeper" · Release Verification Gate
        </text>

        {/* Items */}
        <rect x="40" y="165" width="340" height="46" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="52" y="185" fill="var(--fig-blue-deep)" fontSize="12" fontWeight="700">Tier 1: Static Syntax &amp; Security</text>
        <text x="52" y="201" fill="var(--ink-2)" fontSize="11.5">AST parsing · Semgrep SAST · Secret scan (1.5s)</text>

        <rect x="40" y="218" width="340" height="46" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="52" y="238" fill="var(--fig-blue-deep)" fontSize="12" fontWeight="700">Tier 2: Semantic Deduplication</text>
        <text x="52" y="254" fill="var(--ink-2)" fontSize="11.5">Vector cosine similarity · Catalog bloat prevention</text>

        <rect x="40" y="271" width="340" height="52" rx="6" fill="var(--paper)" stroke="var(--blue)" />
        <text x="52" y="291" fill="var(--fig-blue-deep)" fontSize="12" fontWeight="700">Tier 3: Harbor Sandbox Dual-Arm A/B</text>
        <text x="52" y="309" fill="var(--ink-2)" fontSize="11.5">Docker container trials across 4 case buckets</text>

        {/* Evaluator Output */}
        <rect x="40" y="331" width="340" height="68" rx="6" fill="var(--paper-under)" />
        <text x="210" y="353" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">Output: Multi-Axis Scorecard (Pass / Fail)</text>
        <Mark kind="bad" x={136.9} y={371} />
        <text x="217.6" y="371" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="11.5">Proposes zero textual fixes</text>
        <Mark kind="good" x={113} y={387} />
        <text x="217.6" y="387" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="11.5">Hermetic container safety guarantee</text>

        {/* Right Column: Microsoft SkillOpt */}
        <rect x="425" y="85" width="370" height="330" rx="12" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <text x="610" y="111" textAnchor="middle" fill="var(--pink-deep)" fontSize="16" fontWeight="700">
          MICROSOFT SKILLOPT
        </text>
        <text x="610" y="148" textAnchor="middle" fill="var(--ink-2)" fontSize="13" fontWeight="600">
          "The Tuner" · Text-Space Parameter Optimizer
        </text>

        {/* Items */}
        <rect x="440" y="165" width="340" height="46" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="452" y="185" fill="var(--pink-deep)" fontSize="12" fontWeight="700">1. Forward Rollout (Batch B = 40)</text>
        <text x="452" y="201" fill="var(--ink-2)" fontSize="11.5">Frozen target agent executes tasks; logs traces</text>

        <rect x="440" y="218" width="340" height="46" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="452" y="238" fill="var(--pink-deep)" fontSize="12" fontWeight="700">2. Backward Pass (Minibatch b = 8)</text>
        <text x="452" y="254" fill="var(--ink-2)" fontSize="11.5">Optimizer LLM (GPT-5.5) inspects errors → computes ∇_S</text>

        <rect x="440" y="271" width="340" height="52" rx="6" fill="var(--paper)" stroke="var(--pink)" />
        <text x="452" y="291" fill="var(--pink-deep)" fontSize="12" fontWeight="700">3. Bounded Patches &amp; Held-Out Gating</text>
        <text x="452" y="309" fill="var(--ink-2)" fontSize="11.5">Learning rate η = 4→2 · Negative Feedback Buffer</text>

        {/* SkillOpt Output */}
        <rect x="440" y="331" width="340" height="68" rx="6" fill="var(--paper-under)" />
        <text x="610" y="353" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">Output: Optimized best_skill.md (Pure Text)</text>
        <Mark kind="good" x={501} y={371} />
        <text x="617.6" y="371" textAnchor="middle" fill="var(--fig-green-deep)" fontSize="11.5">Automated prompt synthesis ($1–$5 cost)</text>
        <Mark kind="bad" x={501} y={387} />
        <text x="617.6" y="387" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="11.5">Prone to reward-hacking without sandbox</text>
      </svg>
      <p className="blog-svg-note">Conceptual synthesis of NVIDIA and Microsoft published architectures; metrics reflect respective benchmark baselines.</p>
    </ScrollFrame>
  );
}

function HarborPipelineFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>The 3-tier Harbor verification pipeline: static linters, semantic deduplication, and isolated dual-arm container trials</figcaption>
      <svg viewBox="0 0 820 490" role="img" aria-labelledby="harborTitle harborDesc">
        <title id="harborTitle">NVIDIA 3-Tier Harbor Verification Pipeline</title>
        <desc id="harborDesc">
          A candidate skill passes through Tier 1 static syntax and security linters, Tier 2 embedding-based semantic deduplication, and Tier 3 isolated Harbor dual-arm container trials before generating a multi-axis scorecard.
        </desc>

        <text x="410" y="36" textAnchor="middle" fill="var(--ink)" fontSize="20" fontWeight="700">
          NVIDIA Harbor 3-Tier Verification Pipeline
        </text>
        <text x="410" y="58" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Automated Release Engineering Quarantine Gating
        </text>

        {/* Input Block */}
        <rect x="185" y="78" width="450" height="44" rx="8" fill="var(--paper)" stroke="var(--ink-3)" />
        <text x="410" y="105" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">
          Candidate Skill Package (SKILL.md + scripts/ + references/)
        </text>

        <path d="M 410 122 V 142" stroke="var(--ink-3)" strokeWidth="2" />
        <polygon points="406,140 410,146 414,140" fill="var(--ink-3)" />

        {/* Tier 1 */}
        <rect x="80" y="146" width="660" height="74" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="104" y="174" fill="var(--fig-blue-deep)" fontSize="14" fontWeight="700">Tier 1: Static Syntax, AST &amp; Security Linters (&lt;1.5s)</text>
        <text x="104" y="196" fill="var(--ink-2)" fontSize="12">
          • Frontmatter schema checks &amp; AST bounds · Semgrep SAST shell-injection rules
        </text>
        <text x="104" y="212" fill="var(--ink-2)" fontSize="11.5">
          • Gitleaks secret scanner · PII &amp; Unicode evasion detection · Zero-cost offline execution
        </text>

        <path d="M 410 220 V 240" stroke="var(--fig-green)" strokeWidth="2" />
        <polygon points="406,238 410,244 414,238" fill="var(--fig-green)" />
        <text x="424" y="235" fill="var(--fig-green-deep)" fontSize="11.5" fontWeight="700">PASS</text>

        {/* Tier 2 */}
        <rect x="80" y="244" width="660" height="66" rx="10" fill="var(--paper)" stroke="var(--ink-2)" strokeWidth="1.5" />
        <text x="104" y="266" fill="var(--ink)" fontSize="14" fontWeight="700">Tier 2: Embedding-Based Semantic Deduplication</text>
        <text x="104" y="285" fill="var(--ink-2)" fontSize="12">
          • Dense retrieval cosine similarity matrix against production skill catalog
        </text>
        <text x="104" y="301" fill="var(--ink-2)" fontSize="11.5">
          • Rejects overlapping instruction sets to protect prompt window budget
        </text>

        <path d="M 410 310 V 330" stroke="var(--fig-green)" strokeWidth="2" />
        <polygon points="406,328 410,334 414,328" fill="var(--fig-green)" />
        <text x="424" y="325" fill="var(--fig-green-deep)" fontSize="11.5" fontWeight="700">PASS</text>

        {/* Tier 3 */}
        <rect x="80" y="334" width="660" height="78" rx="10" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.5" />
        <text x="104" y="360" fill="var(--fig-amber-deep)" fontSize="14" fontWeight="700">Tier 3: Isolated Harbor Dual-Arm Container Trials</text>
        <text x="104" y="382" fill="var(--ink-2)" fontSize="12">
          • Arm A (Baseline: No Skill) vs Arm B (Treatment: Candidate Skill) in ephemeral Docker containers
        </text>
        <text x="104" y="398" fill="var(--ink-2)" fontSize="11.5">
          • 4 Evaluation Buckets: Explicit Positive · Implicit Intent · Contextual Chain · Negative Controls
        </text>

        <path d="M 410 412 V 430" stroke="var(--fig-amber)" strokeWidth="2" />
        <polygon points="406,428 410,434 414,428" fill="var(--fig-amber)" />

        {/* Output */}
        <rect x="80" y="434" width="660" height="40" rx="8" fill="var(--paper-under)" stroke="var(--blue)" />
        <text x="410" y="459" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
          Output Lift Matrix: [ Δ_Correctness, Δ_Discoverability, Δ_Effectiveness, Δ_Efficiency, Δ_Security ]
        </text>
      </svg>
      <p className="blog-svg-note">Tier 1 and 2 execute in under two seconds offline; Tier 3 spins up isolated Docker sandboxes for empirical lift calculation.</p>
    </ScrollFrame>
  );
}

function HarborMetricLiftsFigure() {
  const metrics = [
    { label: "Correctness", baseline: 46, withSkill: 87, delta: "+41 pts", fill: "var(--blue)", text: "var(--fig-blue-deep)" },
    { label: "Discoverability", baseline: 42, withSkill: 82, delta: "+40 pts", fill: "var(--blue)", text: "var(--fig-blue-deep)" },
    { label: "Effectiveness", baseline: 39, withSkill: 78, delta: "+39 pts", fill: "var(--blue)", text: "var(--fig-blue-deep)" },
    { label: "Efficiency", baseline: 43, withSkill: 78, delta: "+35 pts", fill: "var(--blue)", text: "var(--fig-blue-deep)" },
    { label: "Security", baseline: 97, withSkill: 98, delta: "+1 pt", fill: "var(--fig-green)", text: "var(--fig-green-deep)" },
  ];

  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>NVIDIA reported empirical skill lift across five evaluation dimensions (+31 pts macro-average)</figcaption>
      <svg viewBox="0 0 820 400" role="img" aria-labelledby="liftsTitle liftsDesc">
        <title id="liftsTitle">NVIDIA Dual-Arm Skill Lift Empirical Results</title>
        <desc id="liftsDesc">
          Bar chart showing baseline scores versus candidate skill scores across Correctness (+41), Discoverability (+40), Effectiveness (+39), Efficiency (+35), and Security (+1).
        </desc>

        <text x="250" y="34" textAnchor="middle" fill="var(--ink)" fontSize="17" fontWeight="700">
          Dual-Arm Lift Matrix (Arm A vs. Arm B)
        </text>
        <text x="650" y="34" textAnchor="middle" fill="var(--ink)" fontSize="17" fontWeight="700">
          Efficiency Divergence
        </text>

        {/* Legend */}
        <rect x="70" y="52" width="12" height="12" rx="2" fill="var(--fig-rule-strong)" />
        <text x="88" y="62" fill="var(--ink-2)" fontSize="11.5">Baseline (No Skill)</text>
        <rect x="220" y="52" width="12" height="12" rx="2" fill="var(--blue)" />
        <text x="238" y="62" fill="var(--ink-2)" fontSize="11.5">With Candidate Skill</text>

        {/* Left Side: 5 Metrics */}
        {metrics.map((m, i) => {
          const y = 85 + i * 58;
          return (
            <g key={m.label}>
              <text x="40" y={y + 14} fill="var(--ink-2)" fontSize="12" fontWeight="600">{m.label}</text>
              <text x="430" y={y + 26} fill={m.text} fontSize="12" fontWeight="700">{m.delta}</text>

              {/* Baseline Bar */}
              <rect x="140" y={y} width="220" height="14" rx="3" fill="var(--paper-under)" />
              <rect x="140" y={y} width={m.baseline * 2.2} height="14" rx="3" fill="var(--fig-rule-strong)" />
              <text x={145 + m.baseline * 2.2} y={y + 11} fill="var(--ink-2)" fontSize="11.5">{m.baseline}</text>

              {/* Treatment Bar */}
              <rect x="140" y={y + 18} width="220" height="14" rx="3" fill="var(--paper-under)" />
              <rect x="140" y={y + 18} width={m.withSkill * 2.2} height="14" rx="3" fill={m.fill} />
              <text x={145 + m.withSkill * 2.2} y={y + 29} fill="var(--ink)" fontSize="11.5" fontWeight="700">{m.withSkill}</text>
            </g>
          );
        })}

        {/* Divider */}
        <line x1="500" y1="40" x2="500" y2="370" stroke="var(--paper-under)" strokeWidth="1.5" />

        {/* Right Side: Divergence Callout */}
        {/* Card 1: Diagnostic */}
        <rect x="520" y="70" width="270" height="135" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.2" />
        <text x="536" y="96" fill="var(--fig-green-deep)" fontSize="13" fontWeight="700">Diagnostic Skills (e.g. Jetson)</text>
        <text x="536" y="116" fill="var(--ink-2)" fontSize="11.5">Direct command execution pruning</text>
        <rect x="536" y="126" width="238" height="32" rx="6" fill="var(--fig-green-wash)" />
        <text x="546" y="147" fill="var(--fig-green-deep)" fontSize="12" fontWeight="700">Tokens: −76.9%  ·  Time: −53.7%</text>
        <text x="536" y="180" fill="var(--ink-2)" fontSize="11.5">Replaces blind trial-and-error shell loops</text>

        {/* Card 2: Procedural */}
        <rect x="520" y="225" width="270" height="145" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.2" />
        <text x="536" y="251" fill="var(--pink-deep)" fontSize="13" fontWeight="700">Procedural Skills (e.g. cuOpt)</text>
        <text x="536" y="271" fill="var(--ink-2)" fontSize="11.5">Strict prerequisite verification</text>
        <rect x="536" y="281" width="238" height="32" rx="6" fill="var(--fig-red-wash)" />
        <text x="546" y="302" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">Token Overhead: +120.3%</text>
        <text x="536" y="335" fill="var(--ink-2)" fontSize="11.5">Rigorous multi-stage safety assertions</text>
        <text x="536" y="352" fill="var(--fig-amber-deep)" fontSize="11.5">Quality requires more tokens, not fewer</text>
      </svg>
      <p className="blog-svg-note">Empirical lift data from NVIDIA Applied Research across 30 enterprise product lines; token divergence measured in real execution traces.</p>
    </ScrollFrame>
  );
}

function SkillOptLoopFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>Microsoft SkillOpt 5-stage textual parameter optimization loop</figcaption>
      <svg viewBox="0 0 820 490" role="img" aria-labelledby="optLoopTitle optLoopDesc">
        <title id="optLoopTitle">Microsoft SkillOpt Text-Space Optimization Loop</title>
        <desc id="optLoopDesc">
          The 5-stage closed loop: Forward Rollout on frozen target agent, Error Mining in minibatches, Textual Backward Pass via optimizer LLM, Learning Rate decay clipping, and Validation Gating with Negative Edit Buffer.
        </desc>

        <text x="410" y="36" textAnchor="middle" fill="var(--ink)" fontSize="20" fontWeight="700">
          Microsoft SkillOpt Parameter Tuning Loop
        </text>
        <text x="410" y="58" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Automated Textual Gradient Descent with Stabilization Guardrails
        </text>

        {/* Stage 1 */}
        <rect x="80" y="76" width="660" height="60" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <text x="104" y="100" fill="var(--pink-deep)" fontSize="14" fontWeight="700">1. Forward Rollout (Batch B = 40)</text>
        <text x="104" y="122" fill="var(--ink-2)" fontSize="12">
          Frozen target agent (M_target) executes training tasks with incumbent skill S_t · Logs execution traces
        </text>

        <path d="M 410 136 V 154" stroke="var(--pink)" strokeWidth="2" />
        <polygon points="406,152 410,158 414,152" fill="var(--pink)" />

        {/* Stage 2 */}
        <rect x="80" y="156" width="660" height="60" rx="10" fill="var(--paper)" stroke="var(--fig-rule-strong)" strokeWidth="1.5" />
        <text x="104" y="180" fill="var(--ink)" fontSize="14" fontWeight="700">2. Error Mining (Minibatch b = 8)</text>
        <text x="104" y="202" fill="var(--ink-2)" fontSize="12">
          Extracts tool stderr, syntax errors, timeout loops, and misrouted tool calls into reflection payload
        </text>

        <path d="M 410 216 V 234" stroke="var(--pink)" strokeWidth="2" />
        <polygon points="406,232 410,238 414,232" fill="var(--pink)" />

        {/* Stage 3 */}
        <rect x="80" y="236" width="660" height="60" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <text x="104" y="260" fill="var(--pink-deep)" fontSize="14" fontWeight="700">3. Textual Backward Pass (M_opt: GPT-5.5)</text>
        <text x="104" y="282" fill="var(--ink-2)" fontSize="12">
          Optimizer LLM analyzes error patterns → computes textual gradient ∇_S → drafts targeted prompt diff
        </text>

        <path d="M 410 296 V 314" stroke="var(--pink)" strokeWidth="2" />
        <polygon points="406,312 410,318 414,312" fill="var(--pink)" />

        {/* Stage 4 */}
        <rect x="80" y="316" width="660" height="60" rx="10" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.5" />
        <text x="104" y="340" fill="var(--fig-amber-deep)" fontSize="14" fontWeight="700">4. Learning Rate Clip (Budget η = 4 → 2)</text>
        <text x="104" y="362" fill="var(--ink-2)" fontSize="12">
          Bounds atomic edit operations (add/del/modify) to prevent catastrophic forgetting &amp; prompt thrashing
        </text>

        <path d="M 410 376 V 394" stroke="var(--fig-green)" strokeWidth="2" />
        <polygon points="406,392 410,398 414,392" fill="var(--fig-green)" />

        {/* Stage 5 */}
        <rect x="80" y="396" width="660" height="74" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <text x="104" y="420" fill="var(--fig-green-deep)" fontSize="14" fontWeight="700">5. Validation Gate &amp; Negative Feedback Buffer</text>
        <text x="104" y="442" fill="var(--ink-2)" fontSize="12">
          • Promotes S' iff Score_val(S') &gt; Score_val(S_t) on held-out tasks → Output: best_skill.md
        </text>
        <text x="104" y="458" fill="var(--fig-red-deep)" fontSize="11.5">
          • If rejected: Caches diff into Negative Edit Buffer to prevent repetitive oscillating edits
        </text>
      </svg>
      <p className="blog-svg-note">SkillOpt treats prompt text as external parameter weights, minimizing loss via bounded textual diffs without human prompt engineering.</p>
    </ScrollFrame>
  );
}

function HarborSandboxVsReflectionLoopFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>Execution dynamics: empirical container sandboxing vs. text-space gradient reflection loop</figcaption>
      <svg viewBox="0 0 820 440" role="img" aria-labelledby="loopTitle loopDesc">
        <title id="loopTitle">Harbor Dual-Arm Benchmarking vs. SkillOpt Reflection Cycle</title>
        <desc id="loopDesc">
          Comparing NVIDIA Harbor's dual-arm A/B container execution against Microsoft SkillOpt's text-space optimization feedback loop with learning rate clipping and negative memory buffer.
        </desc>

        <text x="410" y="38" textAnchor="middle" fill="var(--ink)" fontSize="19" fontWeight="700">
          Execution Dynamics: Sandboxing vs. Text-Space Gradient Loop
        </text>

        {/* Section 1: Harbor Dual-Arm Matrix */}
        <rect x="25" y="65" width="370" height="350" rx="12" fill="var(--paper)" stroke="var(--blue)" />
        <text x="210" y="95" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="15" fontWeight="700">
          HARBOR DUAL-ARM BENCHMARKING
        </text>
        <text x="210" y="115" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
          Isolated Container A/B Execution Matrix
        </text>

        {/* Arm A */}
        <rect x="40" y="130" width="160" height="70" rx="8" fill="var(--paper)" stroke="var(--ink-3)" />
        <text x="120" y="152" textAnchor="middle" fill="var(--ink-2)" fontSize="12" fontWeight="700">ARM A (Baseline)</text>
        <text x="120" y="170" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">Target Agent</text>
        <text x="120" y="186" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="11.5">NO SKILL LOADED</text>

        {/* Arm B */}
        <rect x="215" y="130" width="160" height="70" rx="8" fill="var(--paper)" stroke="var(--blue)" />
        <text x="295" y="152" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="12" fontWeight="700">ARM B (Treatment)</text>
        <text x="295" y="170" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">Target Agent</text>
        <text x="295" y="186" textAnchor="middle" fill="var(--fig-green-deep)" fontSize="11.5">+ CANDIDATE SKILL</text>

        {/* 4 Case Buckets */}
        <rect x="40" y="215" width="335" height="85" rx="8" fill="var(--paper)" stroke="var(--paper-under)" />
        <text x="207" y="232" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="12" fontWeight="700">4-Bucket Evaluation Dataset</text>
        <text x="55" y="249" fill="var(--ink-2)" fontSize="11.5">• Explicit Positive Cases (Direct intent)</text>
        <text x="55" y="263.5" fill="var(--ink-2)" fontSize="11.5">• Implicit Cases (Ambiguous need)</text>
        <text x="55" y="278" fill="var(--ink-2)" fontSize="11.5">• Contextual Chain Steps</text>
        <text x="55" y="292.5" fill="var(--ink-2)" fontSize="11.5">• Negative Controls (Routing)</text>

        {/* Output Delta */}
        <rect x="40" y="315" width="335" height="80" rx="8" fill="var(--paper-under)" />
        <text x="207" y="338" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">Calculated Empirical Skill Lift</text>
        <text x="207" y="358" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="12">Δ = Score(Arm B) − Score(Arm A)</text>
        <text x="207" y="378" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">Across Correctness, Discoverability, Efficiency</text>

        {/* Section 2: SkillOpt Optimization Engine */}
        <rect x="425" y="65" width="370" height="350" rx="12" fill="var(--paper)" stroke="var(--pink)" />
        <text x="610" y="95" textAnchor="middle" fill="var(--pink-deep)" fontSize="15" fontWeight="700">
          SKILLOPT TEXT-SPACE ENGINE
        </text>
        <text x="610" y="115" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
          Reflection, Bounded Edits &amp; Gating
        </text>

        {/* Rollout -> Reflection */}
        <rect x="440" y="130" width="160" height="70" rx="8" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="520" y="152" textAnchor="middle" fill="var(--pink-deep)" fontSize="12" fontWeight="700">Rollout (B = 40)</text>
        <text x="520" y="170" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">Frozen Agent Traces</text>
        <text x="520" y="186" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">Log tool stderr / loops</text>

        <rect x="615" y="130" width="160" height="70" rx="8" fill="var(--paper)" stroke="var(--pink)" />
        <text x="695" y="152" textAnchor="middle" fill="var(--pink-deep)" fontSize="12" fontWeight="700">Reflection (b = 8)</text>
        <text x="695" y="170" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">Optimizer (GPT-5.5)</text>
        <text x="695" y="186" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="11.5">Computes ∇_S diff</text>

        {/* Step size & Buffer */}
        <rect x="440" y="215" width="335" height="85" rx="8" fill="var(--paper)" stroke="var(--paper-under)" />
        <text x="607" y="235" textAnchor="middle" fill="var(--pink-deep)" fontSize="12" fontWeight="700">Optimization Guardrails</text>
        <text x="455" y="255" fill="var(--ink-2)" fontSize="11.5">• Textual Learning Rate: η = 4 → 2 operations</text>
        <text x="455" y="271" fill="var(--ink-2)" fontSize="11.5">• Negative Edit Buffer: caches failed diffs</text>
        <text x="455" y="287" fill="var(--ink-2)" fontSize="11.5">Prevents prompt oscillation &amp; over-fitting drift</text>

        {/* Gate & Deploy */}
        <rect x="440" y="315" width="335" height="80" rx="8" fill="var(--paper-under)" />
        <text x="607" y="338" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">Held-Out Validation Gating</text>
        <text x="607" y="358" textAnchor="middle" fill="var(--fig-green-deep)" fontSize="12">Passes iff Score_val(S') &gt; Score_val(S_t)</text>
        <text x="607" y="378" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="11.5">Staged → Adopted to best_skill.md</text>
      </svg>
      <p className="blog-svg-note">Harbor measures ground truth execution in containers; SkillOpt iteratively closes the performance gap in text space.</p>
    </ScrollFrame>
  );
}

function StructuralBlindSpotsFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>Structural blind spots: why optimizers reward-hack without sandboxes and evaluators stall without optimizers</figcaption>
      <svg viewBox="0 0 820 370" role="img" aria-labelledby="blindTitle blindDesc">
        <title id="blindTitle">Structural Blind Spots of SkillOpt and Skill Evaluator</title>
        <desc id="blindDesc">
          Comparing the failure modes of Microsoft SkillOpt (reward-hacking, brittle regexes, context bloat, unsanboxed hazards) and NVIDIA Skill Evaluator (zero remediation, heavy compute, manual authoring bottleneck, static blind spots).
        </desc>

        <text x="410" y="36" textAnchor="middle" fill="var(--ink)" fontSize="19" fontWeight="700">
          Structural Blind Spots in Isolation
        </text>
        <text x="410" y="58" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Why Neither Framework is Sufficient On Its Own
        </text>

        {/* Left Column: Microsoft SkillOpt */}
        <rect x="25" y="78" width="370" height="268" rx="12" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="1.5" />
        <text x="210" y="103" textAnchor="middle" fill="var(--pink-deep)" fontSize="15" fontWeight="700">
          MICROSOFT SKILLOPT BLIND SPOTS
        </text>

        <rect x="40" y="130" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={52} y={148} />
        <text x="67.2" y="148" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">Reward-Hacking on Validation Tests</text>
        <text x="52" y="163" fill="var(--ink-2)" fontSize="11.5">Deletes safety preflights &amp; timeouts to pass speed asserts</text>

        <rect x="40" y="178" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={52} y={196} />
        <text x="67.2" y="196" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">Brittle Dataset Overfitting</text>
        <text x="52" y="211" fill="var(--ink-2)" fontSize="11.5">Replaces general reasoning with dataset-specific regex hacks</text>

        <rect x="40" y="226" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={52} y={244} />
        <text x="67.2" y="244" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">Context Window Bloat</text>
        <text x="52" y="259" fill="var(--ink-2)" fontSize="11.5">Pushes 2,000 tokens/skill, saturating multi-skill catalogs</text>

        <rect x="40" y="274" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={52} y={292} />
        <text x="67.2" y="292" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">Unsandboxed Host Hazards</text>
        <text x="52" y="307" fill="var(--ink-2)" fontSize="11.5">Produces instructions relying on host-specific binaries</text>

        {/* Right Column: NVIDIA Skill Evaluator */}
        <rect x="425" y="78" width="370" height="268" rx="12" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="610" y="103" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="15" fontWeight="700">
          NVIDIA EVALUATOR BLIND SPOTS
        </text>

        <rect x="440" y="130" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={452} y={148} />
        <text x="467.2" y="148" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">Zero Remediation Guidance</text>
        <text x="452" y="163" fill="var(--ink-2)" fontSize="11.5">Signals failure without proposing a single word of fix</text>

        <rect x="440" y="178" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={452} y={196} />
        <text x="467.2" y="196" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">High Container Compute Overhead</text>
        <text x="452" y="211" fill="var(--ink-2)" fontSize="11.5">Full dual-arm container matrix is heavy on every commit</text>

        <rect x="440" y="226" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={452} y={244} />
        <text x="467.2" y="244" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">Manual Prompt Authoring Bottleneck</text>
        <text x="452" y="259" fill="var(--ink-2)" fontSize="11.5">Engineers spend days trial-and-error tweaking markdown</text>

        <rect x="440" y="274" width="340" height="42" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <Mark kind="warning" x={452} y={292} />
        <text x="467.2" y="292" fill="var(--fig-red-deep)" fontSize="11.5" fontWeight="700">Static Linters Miss Dynamic Bugs</text>
        <text x="452" y="307" fill="var(--ink-2)" fontSize="11.5">Passes Tier 1 AST checks but gets stuck in runtime loops</text>
      </svg>
      <p className="blog-svg-note">Optimizers solve the authoring bottleneck but lack safety; evaluators provide hermetic safety but cannot write prompt fixes.</p>
    </ScrollFrame>
  );
}

function EnterpriseSynthesisLifecycleFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>The unified enterprise agent skill lifecycle: SkillOpt proposer + NVIDIA multi-tier Harbor gatekeeper</figcaption>
      <svg viewBox="0 0 820 540" role="img" aria-labelledby="synthTitle synthDesc">
        <title id="synthTitle">The Unified Enterprise Agent Skill Lifecycle</title>
        <desc id="synthDesc">
          An end-to-end closed-loop pipeline combining Microsoft SkillOpt as the bounded proposer and NVIDIA Skill Evaluator as the static linter and Harbor container gatekeeper.
        </desc>

        <text x="410" y="36" textAnchor="middle" fill="var(--ink)" fontSize="20" fontWeight="700">
          The Unified Closed-Loop Capability Lifecycle
        </text>
        <text x="410" y="58" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          SkillOpt Proposer + NVIDIA Multi-Tier Harbor Gatekeeper
        </text>

        {/* Layer 1: Production Ingest */}
        <rect x="140" y="78" width="540" height="52" rx="8" fill="var(--paper)" stroke="var(--ink-3)" />
        <text x="410" y="100" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">
          1. Failure Trace Ingestion (SkillOpt-Sleep)
        </text>
        <text x="410" y="118" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">
          Harvest developer sessions (Claude Code, Codex, Copilot) · Mine failed tool traces
        </text>

        <path d="M 410 130 V 150" stroke="var(--ink-3)" strokeWidth="2" />
        <polygon points="406,148 410,154 414,148" fill="var(--ink-3)" />

        {/* Layer 2: Optimization Proposer */}
        <rect x="100" y="152" width="620" height="66" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <text x="410" y="176" textAnchor="middle" fill="var(--pink-deep)" fontSize="14" fontWeight="700">
          2. Bounded Proposer Layer (Microsoft SkillOpt)
        </text>
        <text x="410" y="195" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">
          Replay task suite → Optimizer LLM drafts targeted Unified Diff with edit budget η ≤ 2
        </text>
        <text x="410" y="209" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">
          Conditions on Negative Edit Buffer to eliminate previously failed modification attempts
        </text>

        <path d="M 410 218 V 238" stroke="var(--pink)" strokeWidth="2" />
        <polygon points="406,236 410,242 414,236" fill="var(--pink)" />

        {/* Layer 3: Static & Semantic Gate */}
        <rect x="100" y="240" width="620" height="64" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="410" y="264" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="14" fontWeight="700">
          3. Fast Static &amp; Semantic Filter (NVIDIA Tier 1 &amp; 2)
        </text>
        <text x="410" y="282" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">
          SkillSpector AST check · Semgrep SAST · Secret scan · Inter-catalog deduplication
        </text>
        <text x="410" y="296" fill="var(--fig-red-deep)" textAnchor="middle" fontSize="11.5">
          Fast-fails malicious or redundant prompt patches in &lt; 2s before spinning up containers
        </text>

        <path d="M 410 304 V 324" stroke="var(--blue)" strokeWidth="2" />
        <polygon points="406,322 410,328 414,322" fill="var(--blue)" />

        {/* Layer 4: Harbor Sandboxed Dual-Arm Verification */}
        <rect x="100" y="326" width="620" height="70" rx="10" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.5" />
        <text x="410" y="350" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="14" fontWeight="700">
          4. Containerized Dual-Arm Evaluation (NVIDIA Tier 3 Harbor)
        </text>
        <text x="410" y="369" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">
          Isolated Docker / VM sandboxes run A/B test suite across 4 case buckets
        </text>
        <text x="410" y="383" textAnchor="middle" fill="var(--ink-2)" fontSize="11.5">
          Enforces empirical lift: Δ_Correctness &gt; 0, Δ_Security ≥ 0, within strict token budgets
        </text>

        {/* Split Paths: Pass / Fail */}
        <path d="M 280 396 V 436" stroke="var(--fig-green)" strokeWidth="2" />
        <polygon points="276,434 280,440 284,434" fill="var(--fig-green)" />
        <rect x="180" y="440" width="200" height="42" rx="8" fill="var(--fig-green-wash)" stroke="var(--fig-green)" />
        <text x="280" y="465" textAnchor="middle" fill="var(--fig-green-deep)" fontSize="12" fontWeight="700">
          PASS: Production Catalog
        </text>

        <path d="M 540 396 V 436" stroke="var(--fig-red)" strokeWidth="2" />
        <polygon points="536,434 540,440 544,434" fill="var(--fig-red)" />
        <rect x="440" y="440" width="200" height="42" rx="8" fill="var(--fig-red-wash)" stroke="var(--fig-red)" />
        <text x="540" y="465" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
          FAIL: Negative Edit Buffer
        </text>

        {/* Return loop line from Fail back to Proposer */}
        <path d="M 640 461 H 750 V 185 H 720" fill="none" stroke="var(--fig-red)" strokeWidth="2" strokeDasharray="5 5" />
        <polygon points="722,181 716,185 722,189" fill="var(--fig-red)" />
        <text x="770" y="320" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="11.5" transform="rotate(90, 770, 320)">
          Container Failure Trace Feedback Loop
        </text>
      </svg>
      <p className="blog-svg-note">The combined pipeline: SkillOpt automates prompt hypothesis generation; NVIDIA Harbor enforces deterministic sandbox safety and ground-truth lift.</p>
    </ScrollFrame>
  );
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="skill-evaluator-vs-skillopt"
      title="Evaluator vs. SkillOpt: The Gatekeeper and the Tuner in Agent Skill Engineering"
      summary="A comparative analysis of NVIDIA Skill Evaluator and Microsoft SkillOpt: why static linters leave developers guessing, why prompt optimizers reward-hack without sandboxes, and how to combine them into an end-to-end capability lifecycle."
      published={{ date: "2026-08-22", label: "August 22, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={skillEvaluatorVsSkilloptThumbnail}
      structuredData={articleStructuredData}
      className="pb"
      foot={<Link href="/blog"><span className="arrow-icon"><Icon name="back" /></span> Back to Field Notes</Link>}
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          SVG_1_EVALUATOR_VS_SKILLOPT_ARCHITECTURE: <ArchitectureComparisonFigure />,
          SVG_HARBOR_PIPELINE: <HarborPipelineFigure />,
          SVG_HARBOR_METRIC_LIFTS: <HarborMetricLiftsFigure />,
          SVG_SKILLOPT_LOOP: <SkillOptLoopFigure />,
          SVG_2_HARBOR_SANDBOX_VS_REFLECTION_LOOP: <HarborSandboxVsReflectionLoopFigure />,
          SVG_STRUCTURAL_BLIND_SPOTS: <StructuralBlindSpotsFigure />,
          SVG_3_ENTERPRISE_SYNTHESIS_LIFECYCLE: <EnterpriseSynthesisLifecycleFigure />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
