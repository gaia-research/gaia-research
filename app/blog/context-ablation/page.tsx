import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { VideoFacade } from "@/components/reading/VideoFacade";
import marcusAuthor from "@/content/authors/marcus.json";
import { contextAblationEditorialThumbnail } from "@/data/blog";
import postMd from "@/content/blog/context-ablation/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/context-ablation";
const articleUrl = `${siteUrl}${articlePath}`;
const articleTitle = "Context Ablation: Press Delete Without Losing the Experiment";
const thumbnailUrl = `${siteUrl}${contextAblationEditorialThumbnail.src.src}`;
const articleDescription =
  "Context ablation is a controlled way to test whether an agent still needs a context block: checkpoint the original, remove one unit, run paired evaluations, and accept only an exact reversible candidate.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "context ablation",
    "context engineering",
    "Claude Code",
    "agent context",
    "CLAUDE.md",
    "Context Diet",
    "AI evaluation",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-08-07T00:00:00+08:00",
    authors: [marcusAuthor.display_name],
    images: [{
      url: contextAblationEditorialThumbnail.src.src,
      width: 1600,
      height: 900,
      alt: contextAblationEditorialThumbnail.alt,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [contextAblationEditorialThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-07T00:00:00+08:00",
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
  // Strip H1 title & subtitle since the page header renders them.
  return postMd.split("\n").slice(4).join("\n").trim();
}

function AblationLoopFigure() {
  const top = [
    { x: 20, label: "CHECKPOINT", sub: "exact bytes" },
    { x: 204, label: "INVENTORY", sub: "protect units" },
    { x: 388, label: "BASELINE", sub: "fresh routes" },
    { x: 572, label: "STAGE", sub: "live file stays" },
  ];
  const bottom = [
    { x: 112, label: "PAIRED EVAL", sub: "same cases" },
    { x: 296, label: "REVIEW", sub: "pass / fail /" },
    { x: 480, label: "ACCEPT", sub: "trial + SHA" },
  ];

  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <figcaption>Context ablation keeps mutation behind an evidence gate</figcaption>
      <svg viewBox="0 0 760 380" role="img" aria-labelledby="ablation-loop-title ablation-loop-desc">
        <title id="ablation-loop-title">Reversible context ablation loop</title>
        <desc id="ablation-loop-desc">
          A flow from exact checkpoint to protected inventory, fresh baselines, and a staged candidate.
          The candidate goes through paired evaluation and review before hash-authorized acceptance or rollback.
        </desc>

        {top.map((step, index) => (
          <g key={step.label}>
            <rect x={step.x} y="42" width="168" height="72" rx="10" fill="var(--paper-under)" stroke={index === 3 ? "var(--pink)" : "var(--fig-rule-strong)"} />
            <text x={step.x + 16} y="70" fill={index === 3 ? "var(--pink-deep)" : "var(--fig-blue-deep)"} fontSize="12" fontWeight="700">{step.label}</text>
            <text x={step.x + 16} y="94" fill="var(--ink-2)" fontSize="14">{step.sub}</text>
            {index < top.length - 1 && (
              <path d={`M ${step.x + 174} 78 H ${step.x + 184}`} stroke="var(--ink-3)" strokeWidth="2" />
            )}
          </g>
        ))}

        <path d="M 656 122 V 164 H 196 V 194" fill="none" stroke="var(--pink)" strokeWidth="2" strokeDasharray="5 4" />
        <text x="664" y="151" fill="var(--pink-deep)" fontSize="11">candidate only</text>

        {bottom.map((step, index) => (
          <g key={step.label}>
            <rect x={step.x} y="194" width="168" height="72" rx="10" fill="var(--paper-under)" stroke={index === 2 ? "var(--pink)" : "var(--fig-rule-strong)"} />
            <text x={step.x + 16} y="222" fill={index === 2 ? "var(--pink-deep)" : "var(--fig-blue-deep)"} fontSize="12" fontWeight="700">{step.label}</text>
            <text x={step.x + 16} y="246" fill="var(--ink-2)" fontSize="14">{step.sub}</text>
            {index < bottom.length - 1 && (
              <path d={`M ${step.x + 174} 230 H ${step.x + 184}`} stroke="var(--ink-3)" strokeWidth="2" />
            )}
          </g>
        ))}

        <path d="M 564 274 V 310 H 200 V 328" fill="none" stroke="var(--fig-amber)" strokeWidth="2" strokeDasharray="5 4" />
        <text x="572" y="300" fill="var(--fig-amber-deep)" fontSize="11">reject / rollback</text>
        <rect x="112" y="328" width="176" height="34" rx="8" fill="color-mix(in oklch, var(--fig-amber) 8%, transparent)" stroke="var(--fig-amber)" />
        <text x="200" y="350" fill="var(--fig-amber-deep)" fontSize="12" textAnchor="middle">RESTORE REVISION</text>
        <text x="510" y="350" fill="var(--ink-2)" fontSize="12" fontStyle="italic" textAnchor="middle">the live file changes last</text>
      </svg>
      <p className="blog-svg-note">One unit by default. Higher concurrency is an explicit trade-off: faster trials, weaker attribution.</p>
    </ScrollFrame>
  );
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="context-ablation"
      title={articleTitle}
      summary="A deletion is not an experiment until the original, the test, and the decision are all reviewable."
      published={{ date: "2026-08-07", label: "August 7, 2026" }}
      credits={{ authors: ["marcus"] }}
      plate={contextAblationEditorialThumbnail}
      structuredData={articleStructuredData}
      className="pb"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          ABLATION_LOOP: <AblationLoopFigure />,
          YOUTUBE_EMBED: (
            <figure className="blog-video">
              <VideoFacade src="https://www.youtube-nocookie.com/embed/qyPCVqFUyDo?start=361" title="Boris Cherny: We Cut 80% of Claude Code's Prompt — ablation at 06:01" />
              <figcaption>Source talk by Boris Cherny, Y Combinator. The player starts at 06:01.</figcaption>
            </figure>
          ),
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
