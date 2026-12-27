import type { ComponentProps, ComponentType } from "react";
import Markdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { Recording } from "@/components/reading/Recording";
import { VideoFacade } from "@/components/reading/VideoFacade";
import novaAuthor from "@/content/authors/nova.json";
import { agentskillsIoStandardThumbnail } from "@/data/blog";
import postMd from "@/content/blog/agentskills-io-standard/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/agentskills-io-standard";
const articleUrl = `${siteUrl}${articlePath}`;
const articleTitle = "The Minimalist Irony of SKILL.md: Format Unity, Six Dotfolders, and the Case for .skills/";
const thumbnailUrl = `${siteUrl}${agentskillsIoStandardThumbnail.src.src}`;
const articleDescription =
  "How an open specification unified the SKILL.md format across 40+ AI agent platforms but created dotfolder fragmentation—and why we need a single .skills/ standard.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "agentskills.io",
    "SKILL.md",
    "Agent Skills",
    "progressive disclosure",
    "Model Context Protocol",
    "MCP vs Agent Skills",
    "Anthropic",
    "Claude Code",
    "Pi Coding Agent",
    "OpenAI Codex CLI",
    "open agent standard",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-07-30T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [{
      url: agentskillsIoStandardThumbnail.src.src,
      width: 1600,
      height: 900,
      alt: agentskillsIoStandardThumbnail.alt,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [agentskillsIoStandardThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": articleUrl,
  },
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-07-30T00:00:00+08:00",
  dateModified: "2026-07-30T00:00:00+08:00",
  author: {
    "@type": "Person",
    name: novaAuthor.display_name,
    url: novaAuthor.links.github,
  },
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/assets/brand/gaia-slime-logo-transparent.png`,
    },
  },
};

function loadPost() {
  return postMd.split("\n").slice(6).join("\n").trim();
}

const byToken = figures({
  YOUTUBE_EMBED: (
    <figure className="blog-video">
      <VideoFacade src="https://www.youtube-nocookie.com/embed/CEvIs9y1uog" title="Don't Build Agents, Build Skills Instead – Barry Zhang & Mahesh Murag, Anthropic" />
      <figcaption>
        Barry Zhang and Mahesh Murag of Anthropic presenting &ldquo;Don&apos;t Build Agents, Build Skills Instead&rdquo;.
      </figcaption>
    </figure>
  ),
});
const Paragraph = byToken.p as ComponentType<ComponentProps<"p"> & ExtraProps>;

const components: Components = {
  // Markdown puts the post's one picture, a recording, in a paragraph of its own. A figure cannot stay in there.
  p({ node, ...props }) {
    const image = node?.children.find((child) => child.type === "element" && child.tagName === "img");
    if (image?.type !== "element") return <Paragraph node={node} {...props} />;
    const { src, alt } = image.properties;
    return (
      <figure className="blog-post-figure is-recording">
        <Recording src={String(src)} alt={String(alt)} width={1200} height={1358} />
        <figcaption>{String(alt)}</figcaption>
      </figure>
    );
  },
};

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="agentskills-io-standard"
      title={articleTitle}
      summary="How a minimalist file-system specification solved context window bloat and brought portability to 40+ AI agent platforms."
      published={{ date: "2026-07-30", label: "July 30, 2026" }}
      credits={{ authors: ["nova"], reviewed: true }}
      plate={agentskillsIoStandardThumbnail}
      structuredData={articleStructuredData}
      className="pb"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={components}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
