import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/emil-design-engineering-popover-origin/post.md";
import { blogPosts, emilDesignEngThumbnail } from "@/data/blog";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;
const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-31T00:00:00+08:00";
const post = blogPosts.find((item) => item.href === "/blog/emil-design-engineering-popover-origin")!;
const thumbnail = emilDesignEngThumbnail;

export const metadata = {
  title: post.title,
  description: post.description,
  keywords: ["Emil Kowalski", "CSS transform-origin", "Popover Animation", "Agent Skills", "Gaia Research"],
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

function GeometryFigure() {
  return (
    <figure className="blog-post-figure" style={{ maxWidth: 760, margin: "2rem auto" }}>
      <img src="/assets/emil-geometry/geometry-figure.svg" width={1200} height={700} style={{ width: "100%", height: "auto", display: "block" }} alt="Calculated geometry of two popover scales. A centered origin displaces the top-edge attachment by 9.6 pixels horizontally and 8 vertically; an origin at the attachment keeps it fixed." />
      <figcaption>Calculated geometry for the 240 × 160 CSS-pixel rectangle at scale 0.9. The marker displacement is a geometric measurement, not a usability score.</figcaption>
    </figure>
  );
}

export default function EmilDesignEngineeringPage() {
  const body = postMd.split("\n").slice(4).join("\n").trim();
  return (
    <ArticleFrame
      slug="emil-design-engineering-popover-origin"
      title={post.title}
      summary={post.description}
      published={{ date: "2026-12-31", label: post.date }}
      credits={{ authors: ["nova"] }}
      plate={thumbnail}
      structuredData={structuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({ GEOMETRY_FIGURE: <GeometryFigure /> })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
