import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { reportBody } from "@/components/reading/report-markdown";
import { BackButton, PlainReport } from "@/components/reading/report-plain";
// loaded as raw text by webpack asset/source
import demoMd from "@/content/reports/hh-benchmark/kc9-three-minute-demo.md";

export const metadata = {
  title: "KC9 — the three-minute demo",
  description:
    "One task, three loadouts, one objective endpoint: vanilla Claude Code, the doorless floor, and a curated single-skill launch. A live measured run — every load-bearing number is a committed benchmark record, every uncommitted one is marked.",
};

// Render while the Markdown source is present at build time; Cloudflare Workers
// cannot read the deployed filesystem during a request.
export const dynamic = "force-static";
export const revalidate = false;

const REPO = "https://github.com/gaia-research/gaia-research";

const facts = [
  { term: "Harness", detail: "Claude Code 2.1.220 · sonnet" },
  { term: "Run", detail: "2026-07-30 · one repeat" },
  { term: "Status", detail: <span className="chip wip">SMOKE EVIDENCE · NOT A BENCHMARK ARM</span> },
];

const links = [
  { href: "/reports/hh-benchmark/kc9-demo-replay.html", label: "Replay the run" },
  { href: `${REPO}/blob/main/scripts/hell-heaven-bench/demo-kc9-live.sh`, label: "Demo runner" },
  { href: `${REPO}/blob/main/scripts/hell-heaven-bench/data/ledger.jsonl`, label: "Ledger" },
];

export default function HhBenchmarkDemoPage() {
  return (
    <PlainReport
      slug="hh-benchmark/demo"
      kind="Research · Demo · Measured"
      title="The three-minute demo"
      deck="One task, three loadouts, one endpoint. Native pays the most and cannot answer; the floor pays the least and cannot answer; one curated skill answers."
      facts={facts}
      links={links}
      foot={
        <>
          <p>
            Every load-bearing figure on this page is a committed <code>hh-ledger/v1</code> record.
            Figures marked ‡ are real workstation measurements whose artifact was never committed —
            they corroborate and are never load-bearing.
          </p>
          <BackButton href="/research/hh-benchmark">Back to the method</BackButton>
        </>
      }
    >
      <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>{reportBody(demoMd)}</Markdown>
    </PlainReport>
  );
}
