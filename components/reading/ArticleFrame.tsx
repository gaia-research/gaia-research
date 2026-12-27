import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import PostShareBar from "@/components/PostShareBar";
import { blogPosts as posts, type BlogPost } from "@/data/blog";
import { BylineRows, Signature, type Credits } from "./credits";
import { prepareBody } from "./prepare";
import { railFor, Sheet } from "./Sheet";

type Props = {
  slug: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** The deck under the title. */
  summary: ReactNode;
  /** `date` is the machine form and `label` what the page prints. */
  published: { date: string; label: string };
  credits: Credits;
  plate: NonNullable<BlogPost["image"]>;
  structuredData: object;
  /** Which stylesheet family the body belongs to. */
  className?: string;
  /** Between the plate and the body. */
  before?: ReactNode;
  /** Between the body and the signature. */
  after?: ReactNode;
  /** The post's own closing link. */
  foot?: ReactNode;
  children: ReactNode;
};

const backToBlog = <Link href="/blog">Back to Blog <span className="arrow-icon"><Icon name="arrow" /></span></Link>;

function Turn({ post, label }: { post?: BlogPost; label: string }) {
  if (!post) return <span className="read-turn is-empty" />;
  return (
    <Link className="read-turn" href={post.href} prefetch={false}>
      <span className="read-turn-label">{label}</span>
      <strong>{post.title}</strong>
      <span className="read-turn-meta">{post.date}</span>
    </Link>
  );
}

/** Every blog post: title block, plate, body with its margin rail, signature, and the sheets on either side. */
export function ArticleFrame({ slug, title, subtitle, summary, published, credits, plate, structuredData, className, before, after, foot = backToBlog, children }: Props) {
  const index = posts.findIndex((p) => p.href === `/blog/${slug}`);
  const post = posts[index];
  if (!post) throw new Error(`No entry in data/blog.ts for "${slug}"`);
  const body = prepareBody(children);
  const rail = railFor(body);

  return (
    <Sheet name={`blog/${slug}`} kind="post" className={["blog-post-page", className].filter(Boolean).join(" ")} hasRail={!!rail}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <header className="blog-post-head" data-framed="true">
        <h1>{title}</h1>
        {subtitle && <p className="blog-post-subtitle">{subtitle}</p>}
        <p className="blog-post-summary">{summary}</p>
        <div className="read-block">
          <dl className="tblock read-tblock">
            <dt>Published</dt><dd><time dateTime={published.date}>{published.label}</time></dd>
            <BylineRows {...credits} />
            <dt>Filed under</dt><dd>{post.category}</dd>
            <dt>Reading time</dt><dd>{post.readTime.replace(/ read$/, "")}</dd>
          </dl>
          <PostShareBar />
        </div>
      </header>
      <figure className="blog-post-illustration">
        <img src={plate.src.src} width={plate.src.width} height={plate.src.height} alt={plate.alt} fetchPriority="high" />
      </figure>
      {before}
      <article className="blog-post-body report-body">{body.content}</article>
      {rail}
      {after}
      <div className="read-tail">
        <Signature {...credits} />
        <nav className="read-stack" aria-label="More from the blog">
          <Turn post={posts[index - 1]} label="Newer sheet" />
          <Turn post={posts[index + 1]} label="Older sheet" />
        </nav>
      </div>
      {foot && <footer className="blog-post-foot">{foot}</footer>}
    </Sheet>
  );
}
