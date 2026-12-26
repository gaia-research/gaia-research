import Markdown, { type Options } from "react-markdown";
import rehypeKatex from "rehype-katex";
import { AiChip } from "@/components/reading/credits";
import { OrchestratorTradeoff } from "@/components/reading/OrchestratorTradeoff";
import { StatusChip } from "@/components/reading/report-chip";
import { reportBody } from "@/components/reading/report-markdown";
import { BackButton, PlainReport } from "@/components/reading/report-plain";
import { CodeFrame, WideFrame } from "@/components/reading/report-scroll";
import marcusAuthor from "@/content/authors/marcus.json";
import novaAuthor from "@/content/authors/nova.json";
// loaded as raw text by webpack asset/source
import reportMd from "@/content/reports/parallel-scouting-economics.md";
import { mathWithPricesRemarkPlugins } from "@/lib/blog/currency-safe-remark-plugins";

export const metadata = {
  title: "Parallel Cheap-Scout Fan-Out: Cost-Performance Pareto Frontier",
  description:
    "Empirical study of parallel cheap-scout fan-out vs single mid-tier scouts: Pareto frontier, prompt-cache amplification, and flake rate reduction across 360 runs.",
  authors: [
    { name: marcusAuthor.display_name, url: marcusAuthor.links.github },
    { name: novaAuthor.display_name, url: novaAuthor.links.github },
  ],
};

export const dynamic = "force-static";
export const revalidate = false;

const REPO = "https://github.com/gaia-research/gaia-research";

const facts = [
  {
    term: "Authors",
    detail: (
      <>
        <a href={marcusAuthor.links.github} target="_blank" rel="noreferrer">{marcusAuthor.display_name}</a> &amp;{" "}
        <a href={novaAuthor.links.github} target="_blank" rel="noreferrer">{novaAuthor.display_name}</a> <AiChip />
      </>
    ),
  },
  { term: "Origin", detail: "Gaia Research · Issue #174" },
  { term: "Evaluator", detail: "Claude Opus 4.6 (Minimal effort)" },
  { term: "Runs", detail: "360 evaluated runs (9 tasks × 8 configs × 5 repeats)" },
  { term: "Status", detail: <StatusChip status="VRF" label="Empirically verified" /> },
];

const links = [
  { href: "/blog/parallel-cheap-scouting-frontier", label: "Read the blog post" },
  { href: `${REPO}/blob/main/scripts/scout-bench/data/ledger.jsonl`, label: "Committed ledger.jsonl" },
  { href: `${REPO}/issues/174`, label: "Issue #174" },
  { href: `${REPO}/issues/178`, label: "Follow-up Issue #178" },
];

const REPRODUCE = `# Validate complete 360-record dataset
npx tsx scripts/scout-bench/ledger.ts validate

# Compute aggregate metrics table
npx tsx scripts/scout-bench/analysis/summary.ts

# Compute Pareto optimal points and export SVG chart
npx tsx scripts/scout-bench/analysis/pareto.ts --svg scripts/scout-bench/data/pareto-frontier.svg`;

const markdown: Options = { remarkPlugins: mathWithPricesRemarkPlugins, rehypePlugins: [rehypeKatex] };

function TradeoffFigure() {
  return (
    <div className="rpt-figure">
      <h3>Figure 1: Orchestrator Ingestion Overhead vs. Recall Retention</h3>
      <p>
        Lead orchestrator context reading costs across 360 benchmark runs. Bounded RRF aggregation eliminates 72.4% of context overhead.
      </p>
      <WideFrame label="Figure 1, scrolls sideways on small screens" scrollerClass="rpt-drawing">
        <OrchestratorTradeoff variant="report" className="rpt-tradeoff" />
      </WideFrame>
    </div>
  );
}

function Reproduce() {
  return (
    <section className="rpt-reproduce" aria-labelledby="reproduce-title">
      <h2 id="reproduce-title">Reproduce from the repo.</h2>
      <p>All fixtures, ground truth candidates, and ledger appenders are committed in tree.</p>
      <CodeFrame label="Shell"><code>{REPRODUCE}</code></CodeFrame>
    </section>
  );
}

export default function ParallelScoutingResearchPage() {
  // Figure 1 draws the table that closes the results, so it stands right after it.
  const [results, conclusions] = reportBody(reportMd).split(/(?=^---\n+## Conclusions$)/m);
  return (
    <PlainReport
      slug="parallel-scouting"
      kind="Research · Receipt · Benchmark"
      title="Parallel Cheap-Scout Fan-Out Benchmark"
      deck={<>Can <em>K</em> parallel ultra-cheap scouts match or beat a single expensive scout? An empirical study of cost, recall, and prompt-cache amplification.</>}
      facts={facts}
      links={links}
      after={<Reproduce />}
      credits={{ authors: ["marcus", "nova"] }}
      foot={<BackButton href="/research">Back to research</BackButton>}
    >
      <Markdown {...markdown}>{results}</Markdown>
      <TradeoffFigure />
      <Markdown {...markdown}>{conclusions}</Markdown>
    </PlainReport>
  );
}
