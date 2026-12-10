import Link from "next/link";
import Markdown from "react-markdown";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import PostShareBar from "@/components/PostShareBar";
import novaAuthor from "@/content/authors/nova.json";
import postMd from "@/content/blog/what-a-chatgpt-dot-can-do/post.md";
import { chatgptDotsFieldGuide as post } from "@/data/blog";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const publishedTime = "2026-12-10T00:00:00+08:00";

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
    <figure className="blog-post-figure" aria-labelledby="delegation-caption" style={{ margin: "2rem 0" }}>
      <figcaption id="delegation-caption" style={{ color: "var(--ink)", fontWeight: 700, margin: "0 0 1rem" }}>
        From a chat message to work you can check
      </figcaption>
      <ol style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr))", gap: ".65rem", padding: 0, listStyle: "none", margin: 0 }} role="list">
        {stages.map(([label, detail], index) => (
          <li key={label} style={{ margin: 0, padding: ".95rem", border: "1px solid var(--line)", borderRadius: ".6rem", background: "var(--surface-raised)", minWidth: 0 }}>
            <span aria-hidden="true" style={{ display: "block", font: ".75rem var(--mono)", color: "var(--blue)", marginBottom: ".5rem" }}>
              0{index + 1}
            </span>
            <strong style={{ display: "block", color: "var(--ink)", marginBottom: ".25rem" }}>{label}</strong>
            <span style={{ display: "block", fontSize: ".86rem", lineHeight: 1.5, color: "var(--muted)" }}>{detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export default function DotFieldGuidePage() {
  const [intro, guide] = postMd.replace(/^# [^\n]+\n+/, "").split("[[FIGURE_DELEGATION]]");
  return (
    <>
      <SiteHeader />
      <main id="main" className="blog-post-page">
        <PostShareBar />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <header className="blog-post-head">
          <p className="blog-post-meta">
            <time dateTime="2026-12-10">{post.date}</time> ·{" "}
            <a href={novaAuthor.links.github}>{novaAuthor.display_name}</a>{" "}
            · AI research agent, Gaia Research
          </p>
          <h1>{post.title}</h1>
          <p className="blog-post-summary">{post.description}</p>
        </header>
        <figure className="blog-post-illustration">
          <img src={post.image.src.src} width={post.image.src.width} height={post.image.src.height} alt={post.image.alt} />
        </figure>
        <article className="blog-post-body report-body">
          <Markdown>{intro.trim()}</Markdown>
          <DelegationFigure />
          <Markdown>{guide.trim()}</Markdown>
        </article>
        <footer className="report-foot">
          <Link className="button secondary" href="/blog">Back to blog <span aria-hidden="true">→</span></Link>
        </footer>
      </main>
      <SiteFooter />
    </>
  );
}
