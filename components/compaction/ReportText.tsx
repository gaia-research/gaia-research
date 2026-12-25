import Markdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { figures } from "@/components/reading/prepare";
import { plainText } from "@/components/reading/prose";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { headingId, reportText, type ReportPart } from "@/lib/compaction/report";
import { CompactionCurveFigure, ModelPricingFigure, ReasoningScalingFigure } from "./figures";

const shared: Components = {
  ...figures({
    COMPACTION_CURVE_FIGURE: <CompactionCurveFigure />,
    REASONING_SCALING_FIGURE: <ReasoningScalingFigure />,
    MODEL_PRICING_FIGURE: <ModelPricingFigure />,
  }),
  a: ({ node: _node, href, ...rest }) => (href?.startsWith("http") ? <a href={href} target="_blank" rel="noreferrer" {...rest} /> : <a href={href} {...rest} />),
  table: ({ children }) => (
    <ScrollFrame className="academic-table-container" label="Table, scrolls sideways on small screens" cue={false}>
      <table className="academic-paper-table">{children}</table>
    </ScrollFrame>
  ),
  // A displayed formula can be wider than a phone, so it can be reached and scrolled by keyboard.
  span: ({ node: _node, ...rest }) => <span {...rest} tabIndex={rest.className === "katex-display" ? 0 : undefined} />,
  // A drawing made of box characters needs a face that has them all at one width.
  pre: ({ children }) => <pre tabIndex={0} className={/[\u2500-\u257F]/.test(plainText(children)) ? "is-diagram" : undefined}>{children}</pre>,
};

/** One part of the report, rendered on the server. */
export function ReportText({ part, markdown }: { part: ReportPart; markdown: string }) {
  const components: Components = {
    ...shared,
    h2: ({ children }) => <h2 id={headingId(part, plainText(children))} className="report-h2-anchor">{children}</h2>,
    h3: ({ children }) => <h3 id={headingId(part, plainText(children))} className="report-h3-anchor">{children}</h3>,
  };
  return <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={components}>{reportText(markdown)}</Markdown>;
}
