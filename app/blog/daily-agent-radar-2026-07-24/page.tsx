import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Icon } from "@/components/Icon";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { VideoFacade } from "@/components/reading/VideoFacade";
import novaAuthor from "@/content/authors/nova.json";
import { dailyAgentRadarThumbnail } from "@/data/blog";
import postMd from "@/content/blog/daily-agent-radar-2026-07-24/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/daily-agent-radar-2026-07-24";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${dailyAgentRadarThumbnail.src.src}`;
const articleDescription =
  "SkillOpt (Microsoft Research, 2026) optimizes agent SKILL.md files automatically: a frozen agent runs tasks, an optimizer model proposes structured edits, and only edits that clear a validation gate land in the skill file.";

export const metadata = {
  title: "SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills — Gaia Research",
  description: articleDescription,
  keywords: [
    "SkillOpt",
    "agent skill optimization",
    "SKILL.md",
    "zeroth-order optimization",
    "prompt tuning",
    "agent evaluation",
    "LLM prompt engineering",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: "SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills",
    description: articleDescription,
    publishedTime: "2026-07-24T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [{ url: dailyAgentRadarThumbnail.src.src, width: 1600, height: 900, alt: dailyAgentRadarThumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills",
    description: articleDescription,
    images: [dailyAgentRadarThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills",
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-07-24T00:00:00+08:00",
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

function YoutubeEmbed() {
  return (
    <figure className="blog-figure">
      <div className="blog-video-frame">
        <VideoFacade src="https://www.youtube-nocookie.com/embed/JUBMDTCiM0M" title="SkillOpt — Controllable Text-Space Optimization for Agent Skills" />
      </div>
      <figcaption>
        Official presentation by Zisu Huang (co-author) — SkillOpt: Controllable Text-Space Optimization for Agent Skills. Microsoft Research, 2026.
      </figcaption>
    </figure>
  );
}

function ParameterPerturbationFlowchart() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>
        Figure 1. SkillOpt Optimization Loop: Rollouts → Optimizer Model → Validation Gate
      </figcaption>
      <svg viewBox="0 0 640 180" role="img" aria-label="SkillOpt Optimization Loop">
        <defs>
          <marker id="skillopt-loop-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="var(--blue)" />
          </marker>
        </defs>
        <rect x="20" y="55" width="160" height="70" rx="6" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <text x="100" y="86" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="bold">Task Rollouts</text>
        <text x="100" y="105" textAnchor="middle" fill="var(--pink-deep)" fontSize="11">pass / fail scored</text>

        <path d="M 180,90 L 250,90" stroke="var(--blue)" strokeWidth="2" markerEnd="url(#skillopt-loop-arrow)" />

        <rect x="250" y="55" width="170" height="70" rx="6" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="335" y="86" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="bold">Optimizer Model</text>
        <text x="335" y="105" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="11">proposes edits</text>

        <path d="M 420,90 L 490,90" stroke="var(--blue)" strokeWidth="2" markerEnd="url(#skillopt-loop-arrow)" />

        <rect x="490" y="55" width="130" height="70" rx="6" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.5" />
        <text x="555" y="86" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="bold">Validation</text>
        <text x="555" y="105" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="11">gate: score &gt; current</text>

        <path d="M 555,125 C 555,165 100,165 100,125" fill="none" stroke="var(--pink)" strokeWidth="1.5" strokeDasharray="4 4" />
      </svg>
      <p className="blog-svg-note">
        Frozen agent runs task rollouts. Optimizer model proposes structured edits. Only candidate edits that beat the validation baseline (<code>score_candidate &gt; score_current</code>) are written to the skill file.
      </p>
    </ScrollFrame>
  );
}

// `h` is the height the bar is drawn at; the score is printed over it.
const scores = [
  { task: "Spreadsheet", x: 75, baseline: { score: "41.8%", h: 25 }, tuned: { score: "80.7%", h: 136 } },
  { task: "OfficeQA", x: 165, baseline: { score: "33.1%", h: 33 }, tuned: { score: "72.1%", h: 142 } },
  { task: "LiveMath", x: 255, baseline: { score: "37.6%", h: 27 }, tuned: { score: "66.9%", h: 133 } },
  { task: "ALFWorld", x: 345, baseline: { score: "83.6%", h: 67 }, tuned: { score: "95.5%", h: 144 } },
  { task: "DocVQA", x: 435, baseline: { score: "78.8%", h: 69 }, tuned: { score: "91.2%", h: 146 } },
  { task: "SearchQA", x: 525, baseline: { score: "77.7%", h: 62 }, tuned: { score: "87.3%", h: 138 } },
];

function LossVsPrecisionConvergenceCurve() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>
        Figure 2. SkillOpt Task Accuracy — Baseline vs. Optimized (GPT-5.5, Direct Chat)
      </figcaption>

      <div className="blog-chart-legend">
        <span><span className="blog-chart-swatch" /> Baseline (Direct Chat)</span>
        <span><span className="blog-chart-swatch" /> SkillOpt (GPT-5.5)</span>
      </div>

      <svg viewBox="0 0 640 225" role="img" aria-label="SkillOpt Benchmark Results">
        {/* Grid lines */}
        <line x1="60" y1="30" x2="600" y2="30" stroke="var(--paper-under)" strokeDasharray="4 4" />
        <line x1="60" y1="80" x2="600" y2="80" stroke="var(--paper-under)" strokeDasharray="4 4" />
        <line x1="60" y1="130" x2="600" y2="130" stroke="var(--paper-under)" strokeDasharray="4 4" />
        <line x1="60" y1="180" x2="600" y2="180" stroke="var(--rule)" />

        {/* Y-axis labels */}
        <text x="20" y="34" fill="var(--ink-3)" fontSize="11">100%</text>
        <text x="20" y="84" fill="var(--ink-3)" fontSize="11">75%</text>
        <text x="20" y="134" fill="var(--ink-3)" fontSize="11">50%</text>
        <text x="20" y="184" fill="var(--ink-3)" fontSize="11">25%</text>

        {/* Baseline and tuned score of each task */}
        {scores.map(({ task, x, baseline, tuned }) => (
          <g key={task} textAnchor="middle" fontSize="10.5">
            <rect x={x} y={180 - baseline.h} width="22" height={baseline.h} rx="2" fill="var(--blue-soft)" />
            <text x={x + 6} y={175 - baseline.h} fill="var(--fig-blue-deep)">{baseline.score}</text>
            <rect x={x + 25} y={180 - tuned.h} width="22" height={tuned.h} rx="2" fill="var(--pink)" />
            <text x={x + 36} y={175 - tuned.h} fill="var(--pink-deep)" fontWeight="bold">{tuned.score}</text>
            <text x={x + 23} y="202" fill="var(--ink-2)">{task}</text>
          </g>
        ))}
      </svg>
      <p className="blog-svg-note">
        Real benchmark results from the SkillOpt paper (Yang et al., Microsoft Research, 2026). Average lift of +23.5 points across six tasks in direct-chat mode.
      </p>
    </ScrollFrame>
  );
}

function loadPost() {
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="daily-agent-radar-2026-07-24"
      title="SkillOpt: Zeroth-Order Parameter Tuning for Agent Skills"
      summary="A frozen agent runs tasks. An optimizer model reads what failed. Only edits that beat a validation gate land in the skill file. That's SkillOpt."
      published={{ date: "2026-07-24", label: "July 24, 2026" }}
      credits={{ authors: ["nova"], reviewed: true }}
      plate={dailyAgentRadarThumbnail}
      structuredData={articleStructuredData}
      className="pb"
      foot={<Link href="/blog"><span className="arrow-icon"><Icon name="back" /></span> Back to Blog</Link>}
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          YOUTUBE_EMBED: <YoutubeEmbed />,
          PARAMETER_PERTURBATION_FLOWCHART: <ParameterPerturbationFlowchart />,
          ZO_OPTIMIZATION_LOOP_GRAPH: <LossVsPrecisionConvergenceCurve />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
