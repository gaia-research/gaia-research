import { Fragment, type ReactNode } from "react";
import { Signature, type Credits } from "./credits";
import { prepareBody, type BodyExtras } from "./prepare";
import { ReportLinks, type ReportLink } from "./report-links";
import { HYPHENATED } from "./report-rehype";
import { railFor, Sheet } from "./Sheet";

type Props = {
  /** The path under /research. */
  slug: string;
  /** The kind of document: "Research · Postmortem". */
  kind: string;
  title: ReactNode;
  deck: ReactNode;
  facts: readonly { term: string; detail: ReactNode }[];
  links?: readonly ReportLink[];
  /** A block before the body: charts, a sample run, a video. */
  lead?: ReactNode;
  credits?: Credits;
  className?: string;
  /** The page brings its own contents list, and uses the whole width. */
  ownNav?: boolean;
  /** Added to the rendering of the Markdown body. */
  body?: BodyExtras;
  after?: ReactNode;
  foot?: ReactNode;
  children?: ReactNode;
};

/** Names like "Context-Compaction" stay on one line inside a balanced heading. */
export function keepHyphens(text: string): ReactNode {
  return text.split(HYPHENATED).map((part, i) => (i % 2 ? <span key={i} className="keep">{part}</span> : <Fragment key={i}>{part}</Fragment>));
}

/** Every plain report: title, facts, links, body with its margin rail, signature, closing line. */
export function ReportFrame({ slug, kind, title, deck, facts, links = [], lead, credits, className, ownNav, body: extras, after, foot, children }: Props) {
  const body = prepareBody(children, extras);
  const rail = ownNav ? null : railFor(body);
  return (
    <Sheet name={`research/${slug}`} kind="report" className={["report-page", className].filter(Boolean).join(" ")} ownNav={ownNav} hasRail={!!rail}>
      <header className="report-head" data-framed="true">
        <p className="signal"><span /> {kind}</p>
        <h1>{typeof title === "string" ? keepHyphens(title) : title}</h1>
        <p className="report-sub">{deck}</p>
        <dl className="report-meta">{facts.map((f) => <div key={f.term}><dt>{f.term}</dt><dd>{f.detail}</dd></div>)}</dl>
        {links.length > 0 && <ReportLinks links={links} />}
      </header>
      {lead}
      {children && <article className="report-body">{body.content}</article>}
      {rail}
      {after}
      {credits && <div className="read-tail"><Signature {...credits} /></div>}
      {foot && <footer className="report-foot">{foot}</footer>}
    </Sheet>
  );
}
