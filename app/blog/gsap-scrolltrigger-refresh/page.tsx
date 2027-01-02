import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/gsap-scrolltrigger-refresh/post.md";
import { blogPosts, scrollTriggerThumbnail } from "@/data/blog";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;
const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2027-01-01T00:00:00+08:00";
const post = blogPosts.find((item) => item.href === "/blog/gsap-scrolltrigger-refresh")!;
const thumbnail = scrollTriggerThumbnail;

export const metadata = {
  title: post.title,
  description: post.description,
  keywords: ["GSAP", "ScrollTrigger", "GreenSock", "Scroll Animation", "Agent Skills", "Gaia Research"],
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

function ScrollRefreshFigure() {
  return (
    <figure className="blog-post-figure" style={{ maxWidth: 560, margin: "2rem auto" }}>
      <img src="/assets/scrolltrigger-refresh/figure.png" width={1200} height={900} style={{ width: "100%", height: "auto", display: "block" }} alt="Measured translation against scroll offset from the new section top. At offset zero, the stale trigger has translated 144 CSS pixels while the refreshed trigger has translated zero. Both reach 240 pixels." />
      <figcaption>Measured browser fixture with 240 CSS pixels inserted above the original section. The stale curve begins ahead of the refreshed curve; both end at the same position.</figcaption>
    </figure>
  );
}

export default function ScrollTriggerRefreshPage() {
  const body = postMd.split("\n").slice(4).join("\n").trim();
  return (
    <ArticleFrame
      slug="gsap-scrolltrigger-refresh"
      title={post.title}
      summary={post.description}
      published={{ date: "2027-01-01", label: post.date }}
      credits={{ authors: ["nova"] }}
      plate={thumbnail}
      structuredData={structuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({ SCROLL_REFRESH_FIGURE: <ScrollRefreshFigure /> })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
