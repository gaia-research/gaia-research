import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import novaAuthor from "@/content/authors/nova.json";
import { capabilityAmplificationThumbnail } from "@/data/blog";
import postMd from "@/content/blog/capability-amplification/post.md";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/capability-amplification";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${capabilityAmplificationThumbnail.src.src}`;
const articleTitle = "Capability Amplification: When Better Scaffolding Beats a Bigger Model";
const articleDescription =
  "Structured agent scaffolding can buy task-level reliability more cheaply than buying a larger model. Why procedural skills are an economic instrument rather than prompt debt.";
const publishedTime = "2026-10-05T00:00:00+08:00";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: ["capability amplification", "agent scaffolding", "procedural skills", "token economics", "Gaia Research"],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime,
    authors: [novaAuthor.display_name],
    images: [{ url: capabilityAmplificationThumbnail.src.src, width: 1600, height: 900, alt: capabilityAmplificationThumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [capabilityAmplificationThumbnail.src.src],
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
  author: { "@type": "Person", name: novaAuthor.display_name, url: novaAuthor.links.github },
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

function loadPost() {
  // Strip the title and byline; the header below renders them.
  return postMd.split("\n").slice(4).join("\n").trim();
}

function SvgScaffoldingTaxonomy() {
  const buckets = [
    {
      name: "Governance-critical",
      color: "var(--tx-pink)",
      role: "Protect authority and irreversible actions.",
      scale: "Stronger model? No: intelligence is not authority.",
      rule: "KEEP human approvals and hard boundaries.",
    },
    {
      name: "Reliability-critical",
      color: "var(--tx-blue)",
      role: "Encode task invariants and required ordering.",
      scale: "Stronger model? Not if the task still needs it.",
      rule: "KEEP checks that make execution correct.",
    },
    {
      name: "Cost-amplifying",
      color: "var(--tx-amber)",
      role: "Help a cheaper worker finish reliably.",
      scale: "Stronger model? Maybe, but compare total cost.",
      rule: "MEASURE cost per verified completion.",
    },
    {
      name: "Legacy ceremony",
      color: "var(--ink-2)",
      role: "Add process without useful protection or lift.",
      scale: "Stronger model? Neither model benefits.",
      rule: "DELETE when it buys none of the above.",
    },
  ];
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="scaffold-title scaffold-desc" fontSize={18}>
        <title id="scaffold-title">The Four Scaffolding Buckets</title>
        <desc id="scaffold-desc">
          Governance protects authority; reliability encodes task invariants; cost-amplifying structure helps cheaper workers; legacy
          ceremony adds no benefit. Stronger models do not remove authorization or task requirements. Measure economic scaffolds and delete
          useless ceremony.
        </desc>
        <text x="24" y="36" fill="var(--ink)" fontSize={25} fontWeight="bold">
          The Four Scaffolding Buckets
        </text>
        <text x="24" y="62" fill="var(--ink-2)">
          Role → model-scale test → decision
        </text>
        {buckets.map((bucket, index) => (
          <g key={bucket.name} transform={`translate(24 ${88 + index * 90})`}>
            {index > 0 ? <line x1="0" x2="552" y1="-24" y2="-24" stroke="var(--rule)" /> : null}
            <text fill={bucket.color} fontSize={21} fontWeight="bold">
              {bucket.name}
            </text>
            <text y="23" fill="var(--ink)">
              {bucket.role}
            </text>
            <text y="42" fill="var(--ink-2)">
              {bucket.scale}
            </text>
            <text y="60" fill={bucket.color}>
              {bucket.rule}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        Figure 1. Classify a scaffold by what it buys, not by its length. Authority and task invariants survive model upgrades; economic
        scaffolds must earn their total cost.
      </figcaption>
    </ScrollFrame>
  );
}

function SvgCapabilityRoutingTradeoff() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="routing-title routing-desc" fontSize={18}>
        <title id="routing-title">Inference Cost vs Task Reliability: What the Literature Measures</title>
        <desc id="routing-desc">
          Three separate evaluations, not a shared cost-quality frontier. AgentRouter reports 72 percent cost reduction and 97.3 percent
          retained frontier-only quality. Sub-Goal Distillation reports a 16.7 percentage-point ScienceWorld improvement over action-only
          imitation learning. METR classifies 51 percent of reviewed consequential GPT-4o mistakes as spurious, not true capability limits.
        </desc>
        <text x="24" y="35" fill="var(--ink)" fontSize={24} fontWeight="bold">
          Inference Cost vs Task Reliability
        </text>
        <text x="24" y="62" fill="var(--ink-2)" fontSize="18">
          What the literature measures
        </text>
        <line x1="24" x2="576" y1="80" y2="80" stroke="var(--rule)" />
        <g transform="translate(24 110)">
          <text fill="var(--tx-pink)" fontSize={21} fontWeight="bold">
            AgentRouter · heterogeneous routing
          </text>
          <text y="34" fill="var(--ink)" fontSize={27} fontWeight="bold">
            72% cost cut / 97.3% quality retained
          </text>
          <text y="60" fill="var(--ink-2)" fontSize="18">
            Relative to frontier-only execution on its benchmark.
          </text>
        </g>
        <line x1="24" x2="576" y1="190" y2="190" stroke="var(--rule)" />
        <g transform="translate(24 220)">
          <text fill="var(--tx-amber)" fontSize={21} fontWeight="bold">
            Sub-Goal Distillation · planning structure
          </text>
          <text y="34" fill="var(--ink)" fontSize={29} fontWeight="bold">
            +16.7 percentage points
          </text>
          <text y="60" fill="var(--ink-2)" fontSize="18">
            ScienceWorld vs action-only imitation learning.
          </text>
        </g>
        <line x1="24" x2="576" y1="300" y2="300" stroke="var(--rule)" />
        <g transform="translate(24 330)">
          <text fill="var(--tx-blue)" fontSize={21} fontWeight="bold">
            METR · GPT-4o autonomy evaluation
          </text>
          <text y="34" fill="var(--ink)" fontSize={29} fontWeight="bold">
            51% spurious mistakes
          </text>
          <text y="60" fill="var(--ink-2)" fontSize="18">
            Share of consequential mistakes reviewed, not tasks.
          </text>
        </g>
        <text x="24" y="429" fill="var(--ink-2)" fontSize={17}>
          Separate evaluations. No shared leaderboard or cost curve.
        </text>
      </svg>
      <figcaption>
        Figure 2. External literature findings, not Gaia benchmark results. Routing measures cost and retained quality; distillation
        measures performance lift; METR diagnoses mistakes. These quantities cannot be plotted as one comparable frontier.
      </figcaption>
    </ScrollFrame>
  );
}

export default function CapabilityAmplificationPage() {
  return (
    <ArticleFrame
      slug="capability-amplification"
      title={articleTitle}
      summary={articleDescription}
      published={{ date: "2026-10-05", label: "October 5, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={capabilityAmplificationThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          SCAFFOLDING_TAXONOMY: <SvgScaffoldingTaxonomy />,
          CAPABILITY_ROUTING_TRADE_OFF: <SvgCapabilityRoutingTradeoff />,
        })}
      >
        {loadPost()}
      </Markdown>
    </ArticleFrame>
  );
}
