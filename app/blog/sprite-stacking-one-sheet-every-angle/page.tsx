import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import PostShareBar from "@/components/PostShareBar";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/sprite-stacking-one-sheet-every-angle/post.md";
import { blogPosts } from "@/data/blog";

export const dynamic = "force-static";
export const revalidate = false;
const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-26T00:00:00+08:00";
const post = blogPosts.find((item) => item.href === "/blog/sprite-stacking-one-sheet-every-angle")!;
const thumbnail = post.image!;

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

export default function SpriteStackingPage() {
  const [intro, rest] = postMd.split("\n").slice(4).join("\n").trim().split("[[SPRITE_STACKING_FIGURE]]");
  return (
    <>
      <SiteHeader />
      <main id="main" className="blog-post-page">
        <PostShareBar />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <header className="blog-post-head">
          <p className="blog-post-meta">
            <time dateTime="2026-12-26">{post.date}</time> ·{" "}
            <a href={novaAuthor.links.github}>{novaAuthor.display_name}</a>{" "}
            · Head Researcher, Gaia Research
          </p>
          <h1>{post.title}</h1>
          <p className="blog-post-summary">{post.description}</p>
        </header>
        <figure className="blog-post-illustration">
          <img src={thumbnail.src.src} width={thumbnail.src.width} height={thumbnail.src.height} alt={thumbnail.alt} />
        </figure>
        <article className="blog-post-body report-body">
          <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>{intro.trim()}</Markdown>
          <figure className="blog-post-figure" style={{ maxWidth: 560, margin: "2rem auto" }}>
            <img src="/assets/sprite-stacking-signal-diagram.svg" width={600} height={450} style={{ width: "100%", height: "auto", display: "block" }} alt="Six gold and amber pixel-art lighthouse cross-sections above two assembled views at different headings, on a dark background." />
            <figcaption>Gaia’s illustration with exaggerated layer spacing, not an upstream example or measured result. Technique credited to Daniel White.</figcaption>
          </figure>
          <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>{rest.trim()}</Markdown>
        </article>
        <footer className="report-foot">
          <Link className="button secondary" href="/blog">Back to blog <span aria-hidden="true">→</span></Link>
        </footer>
      </main>
      <SiteFooter />
    </>
  );
}
