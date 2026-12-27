import type { ReactNode } from "react";
import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { CodeBlock, plainText } from "@/components/reading/prose";
import { doorCost, plain, type ClaimIndex as Index } from "@/lib/claims/parse";
import { claimAnchor } from "@/lib/claims/status";
import { ClaimLedger } from "./ClaimLedger";
import { ClaimStamp } from "./ClaimStamp";
import { DoorCostFigure } from "./DoorCostFigure";

const prose: Components = {
  a: ({ href = "", children }) => href.startsWith("/")
    ? <Link href={href} prefetch={false}>{children}</Link>
    : <a href={href} target="_blank" rel="noreferrer">{children}</a>,
  pre: CodeBlock,
  table: ({ children }) => (
    <ScrollFrame className="claim-table-wrap" label="Table, scrolls sideways on small screens"><table>{children}</table></ScrollFrame>
  ),
  td: ({ children }) => <td>{children}</td>,
};

/** "the live site" becomes "The live site"; the name of a repository keeps its case. */
const capitalised = (title: string) => (title.startsWith("gaia-") ? title : title.replace(/^[a-z]/, (c) => c.toUpperCase()));

const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section className="lg-part" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>
);

/** The claim index, set as a ledger: each claim on the left, its record on the right, a tether between them. */
export function ClaimIndex({ index }: { index: Index }) {
  const ids = new Set(index.sections.flatMap((s) => s.claims.map((c) => c.id)));

  // A bold claim id inside a row or a closing part ("C1", "D3") leads to that row.
  // The text above the ledger is left alone: its "B4" is a ratified decision, not the row B4.
  const linked: Components = {
    ...prose,
    strong: ({ children }) => {
      const id = plainText(children);
      return ids.has(id) ? <a className="lg-ref" href={`#${claimAnchor(id)}`}><strong>{children}</strong></a> : <strong>{children}</strong>;
    },
  };
  const inline: Components = { ...linked, p: ({ children }) => <>{children}</> };
  const cell = (markdown: string) => <Markdown remarkPlugins={[remarkGfm]} components={inline}>{markdown}</Markdown>;

  // The pieces are keyed because they cross to the client one by one, where React asks for it.
  const sections = index.sections.map((section) => ({
    letter: section.letter,
    name: plain(section.title),
    heading: <h2 key="heading" id={`lg-s-${section.letter}`}><span>{section.letter}</span> {cell(capitalised(section.title))}</h2>,
    intro: section.intro ? <div key="intro" className="lg-section-intro"><Markdown remarkPlugins={[remarkGfm]} components={linked}>{section.intro}</Markdown></div> : null,
    claims: section.claims.map(({ id, claim, where, record, status, text }) => ({
      id, status, text,
      claim: (
        <div key="claim" className="lg-claim">
          <div className="lg-claim-text">{cell(claim)}</div>
          {where && <p className="lg-where"><span>Seen in</span> {cell(where)}</p>}
        </div>
      ),
      record: <div key="record" className="lg-record"><span className="sr-only">Record: </span>{cell(record)}</div>,
    })),
  }));

  return (
    <div className="lg">
      <section className="lg-intro" aria-labelledby="lg-about">
        <div className="lg-about">
          <h2 id="lg-about">Follow any number home</h2>
          <div className="lg-prose"><Markdown remarkPlugins={[remarkGfm]} components={prose}>{index.about}</Markdown></div>
        </div>
        <div className="lg-figure"><DoorCostFigure {...doorCost(index)} /></div>
      </section>

      <ClaimLedger sections={sections} />

      <div className="lg-spec">
        {index.vocabulary && (
          <Part id="lg-vocab" title={index.vocabulary.title}>
            <dl className="lg-vocab">
              {index.vocabulary.terms.map(({ status, meaning }) => (
                <div key={status.word}><dt><ClaimStamp status={status.key} family={status.family}>{status.word}</ClaimStamp></dt><dd>{cell(meaning)}</dd></div>
              ))}
            </dl>
          </Part>
        )}
        {index.parts.map(({ title, body }, i) => (
          <Part key={title} id={`lg-part-${i + 1}`} title={title}>
            <div className="lg-prose"><Markdown remarkPlugins={[remarkGfm]} components={linked}>{body}</Markdown></div>
          </Part>
        ))}
      </div>
    </div>
  );
}
