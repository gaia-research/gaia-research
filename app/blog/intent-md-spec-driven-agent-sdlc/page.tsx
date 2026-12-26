import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import { intentMdSpecDrivenThumbnail } from "@/data/blog";
import postMd from "@/content/blog/intent-md-spec-driven-agent-sdlc/post.md";
import { BottleneckShiftSvg, ArtifactPipelineSvg, GovernanceMatrixSvg } from "./figures";
import { CompactTable } from "../CompactTable";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/intent-md-spec-driven-agent-sdlc";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${intentMdSpecDrivenThumbnail.src.src}`;
const articleTitle = "INTENT.md: Harness or Process Theater?";
const articleDescription =
  "When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of Anthropic's AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "INTENT.md",
    "Spec-Driven Development",
    "Claude Code",
    "AI-Native SDLC",
    "Agent Harnesses",
    "spec.md",
    "plan.md",
    "Agent Architecture",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-08-25T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [
      {
        url: intentMdSpecDrivenThumbnail.src.src,
        width: 1600,
        height: 900,
        alt: intentMdSpecDrivenThumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [intentMdSpecDrivenThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-25T00:00:00+08:00",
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
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function IntentMdBlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="intent-md-spec-driven-agent-sdlc"
      title="INTENT.md: Harness or Process Theater?"
      summary={
        <>
          When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of
          Anthropic&apos;s AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop.
        </>
      }
      published={{ date: "2026-08-25", label: "August 25, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={intentMdSpecDrivenThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          ...figures({
            FIGURE_BOTTLENECK_SHIFT: <BottleneckShiftSvg />,
            FIGURE_ARTIFACT_PIPELINE: <ArtifactPipelineSvg />,
            FIGURE_GOVERNANCE_MATRIX: <GovernanceMatrixSvg />,
          }),
          table: CompactTable,
        }}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
