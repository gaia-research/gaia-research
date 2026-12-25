import { ReportReader } from "@/components/compaction/ReportReader";
import { ReportText } from "@/components/compaction/ReportText";
import { AiChip } from "@/components/reading/credits";
import { StatusChip } from "@/components/reading/report-chip";
import { ReportFrame } from "@/components/reading/ReportFrame";
import marcusAuthor from "@/content/authors/marcus.json";
import novaAuthor from "@/content/authors/nova.json";
// loaded as raw text by webpack asset/source
import methodologyMd from "@/content/reports/context-compaction-phase-2/methodology.md";
import receiptsMd from "@/content/reports/context-compaction-phase-2/receipts.md";
import "./compaction.css";

export const metadata = {
  title: "Context Compaction in Autonomous Coding Agents: Empirical Benchmark (GAIA-TR-2026-09-02) | Gaia Research",
  description:
    "Empirical study of autocompaction in coding agents across 37 live developer sessions on Gemini 3.8 Flash. Pareto frontier, prompt cache economics, reacquisition thrashing, and super-linear reasoning scaling.",
  authors: [
    { name: novaAuthor.display_name, url: novaAuthor.links.github },
    { name: marcusAuthor.display_name, url: marcusAuthor.links.github },
  ],
};

export const dynamic = "force-static";
export const revalidate = false;

const PDF = { href: "/reports/context-compaction-phase-2/gaia-tr-2026-09-02.pdf", name: "GAIA-TR-2026-09-02-Context-Compaction.pdf" };

const KEY_NUMBERS = [
  { value: "37 RUNS", label: "Live Agent Sessions", note: "25 across S1/S2/S4/S6 + 12 across S3" },
  { value: "150k–272k", label: "Empirical Sweet Spot", note: "Shifted right by $0.075 cache read", emph: true },
  { value: "β = 1.49", label: "Super-Linear Scaling", note: "Deliberation tokens expand with depth" },
  { value: "100.0%", label: "Constraint Retention", note: "Zero negative constraint drop", emph: true },
];

const Author = ({ of: { display_name, links } }: { of: typeof novaAuthor | typeof marcusAuthor }) => (
  <a href={links.github} target="_blank" rel="noreferrer">{display_name}</a>
);

export default function ContextCompactionPhase2Page() {
  return (
    <ReportFrame
      slug="context-compaction-phase-2"
      ownNav
      kind="Research · Receipt · Benchmark"
      title="Empirical Context Compaction in Autonomous Coding Agents"
      deck="Architectural dynamics, cache economics, and the Pareto frontier: an empirical evaluation of 37 live sessions across 8 autocompaction thresholds on Gemini 3.8 Flash."
      facts={[
        { term: "Authors", detail: <><Author of={novaAuthor} /> <AiChip /> &amp; <Author of={marcusAuthor} /></> },
        { term: "Report ID", detail: <code>GAIA-TR-2026-09-02</code> },
        { term: "Origin", detail: "Gaia Research · Issue #222" },
        { term: "Target Architecture", detail: <>Gemini 3.8 Flash (<code>:high</code>)</> },
        { term: "Empirical Scale", detail: "37 evaluated sessions across 6 scenarios" },
        { term: "Verification", detail: <StatusChip status="VRF" label="Empirically verified" /> },
      ]}
      links={[
        { href: "/blog/context-compaction-phase-2", label: "Read Executive Blog Post" },
        { href: "/research", label: "Back to Research Ledger", icon: "back" },
        { href: PDF.href, label: "Download PDF", download: PDF.name },
        { href: "https://github.com/gaia-research/gaia-research/issues/222", label: "GitHub Issue #222" },
        { href: "https://github.com/gaia-research/gaia-research/pull/237", label: "Benchmark PR #237" },
      ]}
      lead={
        <ReportReader
          pdf={PDF}
          summary={
            <div className="fig-stats">
              {KEY_NUMBERS.map(({ value, label, note, emph }) => (
                <div key={label} className={emph ? "fig-stat emph" : "fig-stat"}>
                  <span className="fig-stat-val">{value}</span>
                  <span className="fig-stat-label">{label}</span>
                  <span className="fig-stat-sub">{note}</span>
                </div>
              ))}
            </div>
          }
          parts={{
            methodology: <ReportText part="methodology" markdown={methodologyMd} />,
            receipts: <ReportText part="receipts" markdown={receiptsMd} />,
          }}
        />
      }
      credits={{ authors: ["nova", "marcus"] }}
    />
  );
}
