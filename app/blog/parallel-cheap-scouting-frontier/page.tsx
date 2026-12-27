import Link from "next/link";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { OrchestratorTradeoff } from "@/components/reading/OrchestratorTradeoff";
import novaAuthor from "@/content/authors/nova.json";
import marcusAuthor from "@/content/authors/marcus.json";
import CopyCommand from "@/components/CopyCommand";
import { GoIcon } from "@/components/Icon";
import { mathWithPricesRemarkPlugins } from "@/lib/blog/currency-safe-remark-plugins";
import { parallelCheapScoutingThumbnail } from "@/data/blog";
import postMd from "@/content/blog/parallel-cheap-scouting-frontier/post.md";
import { ChartScroll } from "./ChartScroll";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/parallel-cheap-scouting-frontier";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${parallelCheapScoutingThumbnail.src.src}`;
const articleDescription =
  "Why four parallel cheap models (gemini-3.5-flash-lite) outperform a single expensive model (gemini-3.7-flash) in codebase localization and scouting: empirical Pareto frontier across 360 benchmark runs.";

export const metadata = {
  title: "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One",
  description: articleDescription,
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One",
    description: articleDescription,
    publishedTime: "2026-08-22T00:00:00+08:00",
    authors: [marcusAuthor.display_name, novaAuthor.display_name],
    images: [
      {
        url: parallelCheapScoutingThumbnail.src.src,
        width: 1600,
        height: 900,
        alt: parallelCheapScoutingThumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One",
    description: articleDescription,
    images: [parallelCheapScoutingThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One",
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-22T00:00:00+08:00",
  author: [
    {
      "@type": "Person",
      name: marcusAuthor.display_name,
      url: marcusAuthor.links.github,
    },
    {
      "@type": "Person",
      name: novaAuthor.display_name,
      url: novaAuthor.links.github,
    },
  ],
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
  },
};

const f2Ticks = [["0.5", 360], ["0.6", 300], ["0.7", 240], ["0.8", 180], ["0.9", 120], ["1.0", 60]] as const;
const costTicks = [["$0.000", 80], ["$0.006", 245], ["$0.012", 410], ["$0.018", 575], ["$0.024", 740]] as const;

const legend = [
  { text: "Arch A: Single Flash 3.7", fill: "var(--blue)" },
  { text: "Arch B: Single Lite 3.5", fill: "var(--fig-rule-strong)" },
  { text: "Arch C: Parallel Lite (K=3..6)", fill: "var(--pink)" },
  { text: "Arch D: Cascaded Funnel", fill: "var(--ink)" },
];

function ParetoChart() {
  return (
    <div className="scout-chart">
      <h3>Pareto Frontier: Execution Cost vs. Quality (F2 Score)</h3>
      <p>360 runs across 9 tasks. The pink dashed line represents the non-dominated Pareto Frontier.</p>
      <ChartScroll openAtEnd>
        <svg viewBox="0 34 800 446" role="img" aria-label="Total cost per task run against F2 score for the four scouting architectures">
          <path d="M 80 60 V 420 H 740" fill="none" stroke="var(--ink-3)" strokeWidth="2" />
          <g fill="var(--ink-2)" fontSize="11.5">
            {f2Ticks.map(([label, y]) => (
              <g key={label}>
                <line x1="80" y1={y} x2="740" y2={y} stroke="var(--rule)" strokeDasharray="3,3" />
                <text x="68" y={y + 4} textAnchor="end">{label}</text>
              </g>
            ))}
            {costTicks.map(([label, x]) => <text key={label} x={x} y="440" textAnchor="middle">{label}</text>)}
          </g>
          <text x="410" y="468" fill="var(--ink-2)" fontSize="12" textAnchor="middle">Total Cost (USD / Task Run)</text>
          <text x="25" y="240" fill="var(--ink-2)" fontSize="12" textAnchor="middle" transform="rotate(-90 25 240)">Quality (F2 Score)</text>

          <path d="M 563 208 L 580 78 L 671 73 L 712 66" fill="none" stroke="var(--pink)" strokeWidth="2.5" strokeDasharray="4,4" />

          {/* Points off the frontier are smaller and fainter. */}
          <g fill="var(--pink)" stroke="var(--fig-rule-strong)" opacity="0.5">
            <circle cx="634" cy="110" r="5" />
            <circle cx="708" cy="104" r="5" />
          </g>
          <g stroke="var(--ink)" strokeWidth="2">
            <circle cx="563" cy="208" r="7" fill="var(--fig-rule-strong)" />
            <circle cx="580" cy="78" r="7" fill="var(--blue)" />
            <circle cx="671" cy="73" r="7" fill="var(--pink)" />
            <circle cx="712" cy="66" r="7" fill="var(--ink)" />
          </g>
          <g fontSize="11.5">
            <text x="548" y="212" fill="var(--ink-2)" textAnchor="end" fontWeight="bold">B (K=1)</text>
            <text x="566" y="80" fill="var(--fig-blue-deep)" textAnchor="end" fontWeight="bold">A (K=1)</text>
            <text x="664" y="58" fill="var(--pink-deep)" textAnchor="middle" fontWeight="bold">C (K=4)</text>
            <text x="724" y="62" fill="var(--ink)" fontWeight="bold">D (K=4)</text>
          </g>
          <g fontSize="11.5" fill="var(--pink-deep)" textAnchor="middle">
            <text x="634" y="130">C (K=3)</text>
            <text x="716" y="124">C (K=5,6)</text>
          </g>

          <g transform="translate(100, 80)">
            <rect width="230" height="95" rx="6" fill="var(--paper-under)" stroke="var(--fig-rule-strong)" />
            {legend.map(({ text, fill }, i) => (
              <g key={text}>
                <circle cx="15" cy={18 + i * 20} r="5" fill={fill} />
                <text x="28" y={22 + i * 20} fill="var(--ink-2)" fontSize="11.5">{text}</text>
              </g>
            ))}
          </g>
        </svg>
      </ChartScroll>
    </div>
  );
}

function ReadingCostChart() {
  return (
    <div className="scout-chart">
      <h3>Orchestrator Reading Overhead &amp; Context Compression</h3>
      <p>Comparison of raw scout concatenation vs. deterministic top-3 RRF bounding and cascaded verifier filtering.</p>
      <ChartScroll><OrchestratorTradeoff variant="post" /></ChartScroll>
    </div>
  );
}

const receipts = [
  {
    title: "Methodology & Plan",
    text: "Full research design, model cards, tasks, and hypotheses in Issue #174.",
    href: "/research/parallel-scouting",
    link: "Read the research receipt",
  },
  {
    title: "Ledger Dataset",
    text: "360 validated runs with token accounting, wall-clock latencies, and ground truth.",
    href: "https://github.com/gaia-research/gaia-research/blob/main/scripts/scout-bench/data/ledger.jsonl",
    link: "Inspect ledger.jsonl",
  },
  {
    title: "Follow-Up Issue #178",
    text: "Orchestrator ingestion benchmarks across Haiku, Sonnet, and GPT Luna explorer tiers.",
    href: "https://github.com/gaia-research/gaia-research/issues/178",
    link: "Follow Issue #178",
  },
];

function Receipts() {
  return (
    <section className="report-directives section-shell" aria-labelledby="receipts-title">
      <header className="report-directives-intro">
        <h2 id="receipts-title">The receipt is in the repo.</h2>
        <p>Every number in this post is backed by a committed JSONL ledger record.</p>
      </header>
      <div className="report-directives-grid">
        {receipts.map(({ title, text, href, link }) => (
          <article key={title} className="directive-card">
            <h3>{title}</h3>
            <p>{text}</p>
            {href.startsWith("/")
              ? <Link href={href} className="directive-link">{link} <GoIcon href={href} /></Link>
              : <a href={href} target="_blank" rel="noreferrer" className="directive-link">{link} <GoIcon href={href} /></a>}
          </article>
        ))}
      </div>
    </section>
  );
}

function loadPost() {
  const parts = postMd.split("\n---\n");
  if (parts.length > 1) {
    return parts.slice(1).join("\n---\n").trim();
  }
  return postMd.split("\n").slice(6).join("\n").trim();
}

export default function ParallelScoutingBlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="parallel-cheap-scouting-frontier"
      title="The $0.003 Scout Fleet: Why Four Parallel Cheap Models Beat One Expensive One"
      summary="When an agent localizes code, one standard model looks where it's told. Four ultra-cheap models look everywhere. Empirical findings and the Pareto frontier across 360 benchmark runs in Issue #174."
      published={{ date: "2026-08-22", label: "August 22, 2026" }}
      credits={{ authors: ["marcus", "nova"] }}
      plate={parallelCheapScoutingThumbnail}
      structuredData={articleStructuredData}
      className="pb"
      after={<Receipts />}
      foot={null}
    >
      <Markdown remarkPlugins={mathWithPricesRemarkPlugins} rehypePlugins={[rehypeKatex]}>{body}</Markdown>
      <ParetoChart />
      <ReadingCostChart />
      <div className="scout-install">
        <h3>Install Scout Fleet in your harness today</h3>
        <p>
          Add 2x, 4x, or cascaded funnel parallel scouting with zero-token RRF deduplication directly to Claude Code, Cursor, Windsurf, or pi:
        </p>
        <CopyCommand command="npx skills install gaia-research/skill-scout-fleet" />
      </div>
    </ArticleFrame>
  );
}
