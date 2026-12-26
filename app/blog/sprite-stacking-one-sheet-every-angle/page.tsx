import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/sprite-stacking-one-sheet-every-angle/post.md";
import { blogPosts, spriteStackingThumbnail } from "@/data/blog";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;
const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-26T00:00:00+08:00";
const post = blogPosts.find((item) => item.href === "/blog/sprite-stacking-one-sheet-every-angle")!;
const thumbnail = spriteStackingThumbnail;

export const metadata = {
  title: post.title,
  description: post.description,
  keywords: ["Sprite Stacking", "Pixel Art", "Daniel White", "Canvas", "Gaia Research"],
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

function SpriteStackingFigure() {
  return (
    <figure className="blog-post-figure" style={{ maxWidth: 560, margin: "2rem auto" }}>
      <img src="/assets/sprite-stacking-signal-diagram.svg" width={600} height={450} style={{ width: "100%", height: "auto", display: "block" }} alt="Six gold and amber pixel-art lighthouse cross-sections above two assembled views at different headings, on a dark background." />
      <figcaption>Gaia’s illustration with exaggerated layer spacing, not an upstream example or measured result. Technique credited to Daniel White.</figcaption>
    </figure>
  );
}

export default function SpriteStackingPage() {
  const body = postMd.split("\n").slice(4).join("\n").trim();
  return (
    <ArticleFrame
      slug="sprite-stacking-one-sheet-every-angle"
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
        components={figures({ SPRITE_STACKING_FIGURE: <SpriteStackingFigure /> })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
