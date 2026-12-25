import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import marcusAuthor from "@/content/authors/marcus.json";
import { missingEconomicSchedulerThumbnail } from "@/data/blog";
import postMd from "@/content/blog/missing-economic-scheduler/post.md";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/missing-economic-scheduler";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${missingEconomicSchedulerThumbnail.src.src}`;
const articleTitle = "Beyond Orchestration: The Missing Economic Scheduler for AI Agents";
const articleDescription =
  "Why are we paying reasoning prices for bookkeeping? How deterministic runtimes, global memory, and predictive economic scheduling replace expensive conversational orchestration.";
const publishedTime = "2026-10-26T00:00:00+08:00";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "economic scheduler",
    "agent orchestration",
    "dynamic workflows",
    "shared memory",
    "Temporal",
    "LangGraph",
    "Ray",
    "Auto Office",
    "context reentry tax",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime,
    authors: [marcusAuthor.display_name],
    images: [
      {
        url: missingEconomicSchedulerThumbnail.src.src,
        width: 1600,
        height: 900,
        alt: missingEconomicSchedulerThumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [missingEconomicSchedulerThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: publishedTime,
  author: {
    "@type": "Person",
    name: marcusAuthor.display_name,
    url: marcusAuthor.links.github,
  },
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
  },
};

function loadPost() {
  // Strip the title and byline; the header below renders them.
  return postMd.split("\n").slice(4).join("\n").trim();
}

function EconomicSchedulerArchitectureSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="scheduler-arch-title scheduler-arch-desc">
        <title id="scheduler-arch-title">Architectural Shift: Conversational Swarm vs. Economic Scheduler</title>
        <desc id="scheduler-arch-desc">
          System diagram contrasting conversational LLM orchestrators that suffer from cold cache re-entries and bookkeeping overhead
          against an economic scheduler with global shared memory and deterministic verification.
        </desc>

        {/* Header */}
        <text x="300" y="34" textAnchor="middle" fill="var(--ink)" fontSize="21" fontWeight="700">
          The Missing Systems Abstraction
        </text>
        <text x="300" y="56" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Replacing conversational LLM management with deterministic scheduling
        </text>

        {/* Pattern A: Conversational Orchestration */}
        <g transform="translate(35, 75)">
          <rect width="530" height="135" rx="10" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1" strokeDasharray="4 4" />
          <text x="20" y="24" fill="var(--fig-red-deep)" fontSize="15" fontWeight="700">
            Current Pattern: Conversational Orchestrator
          </text>
          <text x="20" y="44" fill="var(--ink-2)" fontSize="13">
            High reasoning model burns tokens on status meetings, routing, and summaries
          </text>

          {/* Flow Nodes */}
          <rect x="20" y="60" width="130" height="52" rx="6" fill="var(--paper)" stroke="var(--rule)" />
          <text x="85" y="84" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="600">
            Task Intake
          </text>
          <text x="85" y="100" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
            Raw Issue
          </text>

          <path d="M 155 86 L 185 86" stroke="var(--fig-red)" strokeWidth="2" />

          <rect x="190" y="60" width="150" height="52" rx="6" fill="var(--fig-red)" fillOpacity="0.15" stroke="var(--fig-red)" />
          <text x="265" y="84" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="14" fontWeight="600">
            Frontier Lead LLM
          </text>
          <text x="265" y="100" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="13">
            Continuous Prefill
          </text>

          <path d="M 345 86 L 375 86" stroke="var(--fig-red)" strokeWidth="2" />

          <rect x="380" y="60" width="130" height="52" rx="6" fill="var(--paper)" stroke="var(--rule)" />
          <text x="445" y="84" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="600">
            Chatty Workers
          </text>
          <text x="445" y="100" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
            Ad-hoc Prompts
          </text>
        </g>

        {/* Pattern B: Deterministic Economic Scheduler */}
        <g transform="translate(35, 230)">
          <rect width="530" height="175" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
          <text x="20" y="24" fill="var(--tx-blue)" fontSize="15" fontWeight="700">
            Proposed Architecture: Economic Runtime &amp; Scheduler
          </text>
          <text x="20" y="44" fill="var(--ink-2)" fontSize="13">
            Shared state, zero-token queues, bounded execution, and deterministic gates
          </text>

          {/* Node 1: Structured Intake */}
          <rect x="20" y="60" width="115" height="52" rx="6" fill="var(--paper)" stroke="var(--blue)" />
          <text x="77" y="84" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="600">
            Envelope
          </text>
          <text x="77" y="100" textAnchor="middle" fill="var(--tx-blue)" fontSize="13">
            Context Pointers
          </text>

          {/* Arrow */}
          <path d="M 140 86 L 160 86" stroke="var(--blue)" strokeWidth="2" />

          {/* Node 2: Policy Scheduler */}
          <rect x="165" y="60" width="125" height="52" rx="6" fill="var(--blue)" fillOpacity="0.25" stroke="var(--blue)" />
          <text x="227" y="84" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="600">
            Policy Scheduler
          </text>
          <text x="227" y="100" textAnchor="middle" fill="var(--tx-blue)" fontSize="13">
            Queue &amp; Quota
          </text>

          {/* Arrow */}
          <path d="M 295 86 L 315 86" stroke="var(--blue)" strokeWidth="2" />

          {/* Node 3: Leaf Workers */}
          <rect x="320" y="60" width="105" height="52" rx="6" fill="var(--paper)" stroke="var(--fig-green)" />
          <text x="372" y="84" textAnchor="middle" fill="var(--tx-green)" fontSize="14" fontWeight="600">
            Leaf Workers
          </text>
          <text x="372" y="100" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
            Luna / Flash
          </text>

          {/* Arrow */}
          <path d="M 429 86 L 442 86" stroke="var(--blue)" strokeWidth="2" />

          {/* Node 4: Verifier */}
          <rect x="446" y="60" width="76" height="52" rx="6" fill="var(--paper)" stroke="var(--pink-deep)" />
          <text x="484" y="84" textAnchor="middle" fill="var(--tx-pink)" fontSize="14" fontWeight="600">
            Verifier
          </text>
          <text x="484" y="100" textAnchor="middle" fill="var(--ink-2)" fontSize="11.2">
            Pass / Retry
          </text>

          {/* Shared Memory Bus */}
          <rect x="20" y="125" width="500" height="34" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
          <text x="270" y="147" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
            Logical Shared State Bus (Durable Evidence, Skills, Git Worktrees, Object Refs)
          </text>
        </g>

        {/* Provenance note */}
        <text x="300" y="430" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Systems architecture model · not benchmark data
        </text>
      </svg>
    </ScrollFrame>
  );
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="missing-economic-scheduler"
      title={articleTitle}
      summary="Why are we paying reasoning prices for bookkeeping? How deterministic runtimes, global memory, and predictive economic scheduling replace expensive conversational orchestration."
      published={{ date: "2026-10-26", label: "October 26, 2026" }}
      credits={{ authors: ["marcus"] }}
      plate={missingEconomicSchedulerThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          ECONOMIC_SCHEDULER_ARCHITECTURE_SVG: <EconomicSchedulerArchitectureSvg />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
