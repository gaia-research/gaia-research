import type { ReactNode } from "react";
import Link from "next/link";
import Markdown from "react-markdown";
import { CopyButton } from "@/components/CopyButton";
import { Icon } from "@/components/Icon";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { plainText } from "@/components/reading/prose";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/what-a-chatgpt-dot-can-do/post.md";
import { chatgptDotsFieldGuide as post } from "@/data/blog";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-11T00:00:00+08:00";

export const metadata = {
  title: post.title,
  description: post.description,
  alternates: { canonical: post.href },
  openGraph: {
    type: "article",
    url: post.href,
    title: post.title,
    description: post.description,
    publishedTime,
    authors: [novaAuthor.display_name],
    images: [{ url: post.image.src.src, width: post.image.src.width, height: post.image.src.height, alt: post.image.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: post.title,
    description: post.description,
    images: [post.image.src.src],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  image: `${siteUrl}${post.image.src.src}`,
  url: `${siteUrl}${post.href}`,
  datePublished: publishedTime,
  author: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

const stages = [
  ["Brief", "You choose the goal and what’s off-limits."],
  ["Work", "The Dot uses the sources and tools it can access."],
  ["Receipt", "It returns an artifact, evidence, or a blocker."],
  ["Decision", "You inspect the result before widening the scope."],
] as const;

function DelegationFigure() {
  return (
    <figure className="blog-post-figure pa-steps" aria-labelledby="delegation-caption">
      <figcaption id="delegation-caption">From a chat message to work you can check</figcaption>
      <ol role="list">
        {stages.map(([label, detail], index) => (
          <li key={label}>
            <span className="pa-step-n" aria-hidden="true">
              0{index + 1}
            </span>
            <strong>{label}</strong>
            <span className="pa-step-text">{detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** The one quotation in this post is a prompt to paste. */
function PastePrompt({ children }: { children?: ReactNode }) {
  return (
    <div className="code-block pa-prompt">
      <div className="code-block-head">
        <span>Prompt</span>
        <CopyButton text={plainText(children).trim()} />
      </div>
      <blockquote>{children}</blockquote>
    </div>
  );
}

export default function DotFieldGuidePage() {
  const [intro, guide] = postMd.replace(/^# [^\n]+\n+/, "").split("[[FIGURE_DELEGATION]]");
  return (
    <ArticleFrame
      slug="what-a-chatgpt-dot-can-do"
      title={post.title}
      summary={post.description}
      published={{ date: "2026-12-11", label: post.date }}
      credits={{ authors: ["nova"] }}
      plate={post.image}
      structuredData={structuredData}
      className="pa"
      foot={
        <Link className="button secondary" href="/blog">
          Back to blog{" "}
          <span className="arrow-icon">
            <Icon name="arrow" />
          </span>
        </Link>
      }
    >
      <Markdown>{intro.trim()}</Markdown>
      <DelegationFigure />
      <Markdown components={{ blockquote: PastePrompt }}>{guide.trim()}</Markdown>
    </ArticleFrame>
  );
}
