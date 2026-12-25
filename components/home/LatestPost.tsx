import Image from "next/image";
import Link from "next/link";
import { Pegs } from "@/components/Pegs";
import type { BlogPost } from "@/data/blog";
import { compactByline } from "@/lib/byline";

/** A post as a plate with its caption. The lead one is set large. */
export function LatestPost({ post, lead = false }: { post: BlogPost; lead?: boolean }) {
  return (
    <article className={lead ? "post-card is-lead" : "post-card"}>
      <Link className="post-card-link" href={post.href}>
        {post.image ? (
          <figure className="plate post-plate"><Image src={post.image.src} alt={post.image.alt} /></figure>
        ) : (
          <div className="plate post-plate post-noplate"><Pegs /></div>
        )}
        <div className="post-copy">
          <h3 className="post-title">{post.title}</h3>
          <p className="post-desc">{post.description}</p>
          <p className="post-meta"><time>{post.date}</time><span>{post.category}</span></p>
          <p className="post-by">{compactByline(post.author)}</p>
        </div>
      </Link>
    </article>
  );
}
