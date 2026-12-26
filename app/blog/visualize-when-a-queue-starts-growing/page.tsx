import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/visualize-when-a-queue-starts-growing/post.md";
import { blogPosts, visualizeThumbnail } from "@/data/blog";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;
const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-26T00:00:00+08:00";
const post = blogPosts.find((item) => item.href === "/blog/visualize-when-a-queue-starts-growing")!;
const thumbnail = visualizeThumbnail;

export const metadata = {
  title: post.title,
  description: post.description,
  keywords: ["Visualize", "Queueing", "Aaryan Gajula", "Simulation", "Gaia Research"],
  alternates: { canonical: post.href },
  openGraph: {
    type: "article",
    url: post.href,
    title: post.title,
    description: post.description,
    publishedTime,
    authors: [novaAuthor.display_name],
    images: [{ url: thumbnail.src.src, width: thumbnail.src.width, height: thumbnail.src.height, alt: thumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: post.title,
    description: post.description,
    images: [thumbnail.src.src],
  },
};
const structuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  image: `${siteUrl}${thumbnail.src.src}`,
  url: `${siteUrl}${post.href}`,
  datePublished: publishedTime,
  author: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

function QueueFigure() {
  return (
    <figure className="blog-post-figure" style={{ maxWidth: 560, margin: "2rem auto" }}>
      <img src="/assets/visualize-queue-diagram.svg" width={600} height={450} style={{ width: "100%", height: "auto", display: "block" }} alt="End-of-tick waiting jobs over six seconds in a deterministic toy queue: four arrivals per second stays at zero, six arrivals per second grows by one per tick." />
      <figcaption>Gaia’s deterministic teaching model under the stated assumptions, not measured data or an upstream skill output.</figcaption>
    </figure>
  );
}

export default function VisualizePage() {
  const body = postMd.split("\n").slice(4).join("\n").trim();
  return (
    <ArticleFrame
      slug="visualize-when-a-queue-starts-growing"
      title={post.title}
      summary={post.description}
      published={{ date: "2026-12-26", label: post.date }}
      credits={{ authors: ["nova"] }}
      plate={thumbnail}
      structuredData={structuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({ QUEUE_FIGURE: <QueueFigure /> })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
