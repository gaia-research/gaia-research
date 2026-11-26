import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import PostShareBar from "@/components/PostShareBar";
import postMd from "@/content/blog/gaia-reach-bm25f/post.md";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/gaia-reach-bm25f";
const articleTitle = "Does a GPU Make Skill Search Faster? Mostly No, and Here Is Where It Does";
const articleDescription =
  "A tuned CPU against one, two and three GPUs for BM25F skill retrieval. The CPU wins small batches and busy concurrent services; three GPUs win one clear scenario. Every number is in a verified ledger.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-11-26T00:00:00+08:00",
    authors: ["Marcus Rafael B. Tiongson"],
  },
  twitter: { card: "summary", title: articleTitle, description: articleDescription },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  url: `${siteUrl}${articlePath}`,
  datePublished: "2026-11-26T00:00:00+08:00",
  author: [{ "@type": "Person", name: "Marcus Rafael B. Tiongson" }],
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

export default function GaiaReachBlogPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="blog-post-page">
        <PostShareBar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        <header className="blog-post-head">
          <p className="blog-post-meta">
            <time dateTime="2026-11-26">November 26, 2026</time> · Marcus Rafael B. Tiongson, Gaia
            Research · Parallel computing
          </p>
          <h1>{articleTitle}</h1>
          <p className="blog-post-summary">{articleDescription}</p>
        </header>

        <article className="blog-post-body report-body">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) =>
                href?.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} target="_blank" rel="noreferrer">{children}</a>,
            }}
          >
            {postMd}
          </Markdown>
        </article>

        <aside className="blog-post-research-cta" aria-label="Read the full research record">
          <span className="blog-post-research-cta-eyebrow">For the advanced reader</span>
          <p className="blog-post-research-cta-lede">
            The research page carries the design, the results, the limits and the full manuscript;
            the ledger carries the wording, source and status of every number.
          </p>
          <Link className="blog-post-research-cta-link" href="/research/gaia-reach-bm25f">
            Read the research page <span aria-hidden="true">&rarr;</span>
          </Link>
        </aside>

        <footer className="blog-post-foot">
          <Link href="/blog">Back to Blog <span aria-hidden="true">→</span></Link>
        </footer>
      </main>
      <SiteFooter />
    </>
  );
}
