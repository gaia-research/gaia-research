import Markdown, { type Components } from "react-markdown";
import { Icon } from "@/components/Icon";
import { Stamp } from "@/components/Stamp";
import { plainText, proseComponents } from "@/components/reading/prose";
import nova from "@/content/authors/nova.json";
import { statusText } from "@/data/research";
import { currencySafeRemarkPlugins } from "@/lib/blog/currency-safe-remark-plugins";
import type { Evaluation } from "@/lib/nova-evaluations/parse";
import { SectionList } from "./SectionList";

/** The word a report uses for its status, as the ledger's stamp. A word the ledger does not know is printed as it stands. */
export function StatusWord({ word }: { word: string }) {
  const key = Object.entries(statusText).find(([, text]) => text.toLowerCase() === word.toLowerCase())?.[0];
  return key ? <Stamp status={key} /> : <span className="stamp">{word}</span>;
}

/** One evaluation: its question, its title block and sections in the margin, and the report. */
export function EvaluationSheet({ evaluation, logHref }: { evaluation: Evaluation; logHref: string }) {
  const { slug, id, number, question, facts, body, sections } = evaluation;
  const idAtLine = new Map(sections.map((s) => [s.line, s.id]));
  const components: Components = {
    ...proseComponents,
    h3: ({ node, children }) => <h3 id={idAtLine.get(node?.position?.start.line ?? 0)}>{children}</h3>,
    tr: ({ children }) => {
      const first = Array.isArray(children) ? children[0] : children;
      return <tr className={plainText(first).trim() === "Total" ? "nova-total" : undefined}>{children}</tr>;
    },
  };

  return (
    <article className="report-body nova-sheet" id={slug} aria-labelledby={id}>
      <h2 id={id}>
        {number && <><span className="nova-no">{number}</span><span className="nova-dot"> · </span></>}
        <span className="nova-q">{question}</span>
      </h2>
      <aside className="nova-side" aria-label={number ? `Evaluation ${number}: details` : `${question}: details`}>
        {facts && (
          <dl className="tblock nova-tblock">
            {number && <><dt>Evaluation</dt><dd>{number}</dd></>}
            <dt>Date</dt><dd><time dateTime={facts.iso}>{facts.date}</time></dd>
            <dt>Status</dt><dd><StatusWord word={facts.status} /></dd>
            <dt>Scope</dt><dd>{facts.scope}</dd>
            <dt>By</dt><dd>{facts.author}{facts.author === nova.display_name && ", AI research agent"}</dd>
          </dl>
        )}
        {sections.length > 1 && <SectionList label={`Sections of ${number ? `evaluation ${number}` : "this evaluation"}`} sections={sections} />}
      </aside>
      <div className="nova-body report-body">
        <Markdown remarkPlugins={currencySafeRemarkPlugins} components={components}>{body}</Markdown>
        <p className="nova-back"><a className="go" href={logHref}><span className="nova-up"><Icon name="down" /></span><span>Back to the log</span></a></p>
      </div>
    </article>
  );
}
