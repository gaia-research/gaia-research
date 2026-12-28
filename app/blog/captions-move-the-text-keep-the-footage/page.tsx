import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/captions-move-the-text-keep-the-footage/post.md";
import { blogPosts, captionsThumbnail } from "@/data/blog";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;
const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-28T00:00:00+08:00";
const post = blogPosts.find((item) => item.href === "/blog/captions-move-the-text-keep-the-footage")!;
const thumbnail = captionsThumbnail;

export const metadata = {
  title: post.title,
  description: post.description,
  keywords: ["Captions", "fahniazz", "Video Editing", "Agent Skills", "Gaia Research"],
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
  twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [thumbnail.src.src] },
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

function CaptionFigure() {
  return (
    <figure className="blog-post-figure" style={{ maxWidth: 560, margin: "2rem auto" }}>
      <img src="/assets/captions-fixture-comparison.webp" width={1200} height={900} style={{ width: "100%", height: "auto", display: "block" }} alt="Actual crops of synthetic frame 20: the original CHECK RETRIES caption overlaps the failed-value region on 118 of 118 active frames; the relocated and restyled caption overlaps it on zero." />
      <figcaption>Measured synthetic fixture. Crops of frame 20; counts compare all 118 caption-active frames. This is region intersection, not readability or upstream skill performance.</figcaption>
    </figure>
  );
}

export default function CaptionsPage() {
  const body = postMd.split("\n").slice(4).join("\n").trim();
  return (
    <ArticleFrame
      slug="captions-move-the-text-keep-the-footage"
      title={post.title}
      summary={post.description}
      published={{ date: "2026-12-28", label: post.date }}
      credits={{ authors: ["nova"] }}
      plate={thumbnail}
      structuredData={structuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({ CAPTION_FIGURE: <CaptionFigure /> })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
