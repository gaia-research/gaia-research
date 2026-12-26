import Link from "next/link";
import { Fragment, type MouseEvent } from "react";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";
import { dateIso, dateText, matchedTags, matchRuns, type ArchiveItem } from "@/components/blog/archive";

/** Text with the parts that matched the search marked. */
function Marked({ text, terms }: { text: string; terms: readonly string[] }) {
  return matchRuns(text, terms).map((run, i) => (run.hit ? <mark key={i}>{run.text}</mark> : <Fragment key={i}>{run.text}</Fragment>));
}

type Props = {
  item: ArchiveItem;
  terms: readonly string[];
  lead: boolean;
  eager: boolean;
  onOpen: (event: MouseEvent, href: string) => void;
};

export function ArchiveCard({ item, terms, lead, eager, onOpen }: Props) {
  const { post, byline } = item;
  const matched = matchedTags(item, terms);
  return (
    <article className={lead ? "post-card is-lead" : "post-card"}>
      <Link className="post-card-link" href={post.href} prefetch={false} onClick={(event) => onOpen(event, post.href)}>
        {post.image ? (
          <figure className="plate post-plate">
            <img src={post.image.src.src} width={post.image.src.width} height={post.image.src.height} alt={post.image.alt} loading={eager ? "eager" : "lazy"} decoding="async" />
          </figure>
        ) : (
          <div className="plate post-plate post-noplate" aria-hidden="true"><Pegs /></div>
        )}
        <div className="post-copy">
          <h3 className="bx-title"><span className="post-title"><Marked text={post.title} terms={terms} /></span></h3>
          <p className="post-desc"><Marked text={post.description} terms={terms} /></p>
          {matched.tags.length > 0 && (
            <p className="bx-tagged">
              Tagged {matched.tags.map((tag, i) => <Fragment key={tag}>{i > 0 && ", "}<Marked text={tag} terms={matched.terms} /></Fragment>)}
            </p>
          )}
          <p className="post-meta">
            <time dateTime={dateIso(post.date)}>{dateText(post.date)}</time>
            <span><Marked text={post.category} terms={terms} /></span>
          </p>
          <p className="post-by">
            <span><Marked text={byline} terms={terms} /></span>
            <span className="bx-time"><Icon name="clock" />{post.readTime}</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
