import Link from "next/link";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import CopyCommand from "@/components/CopyCommand";
import { StatusChip } from "@/components/reading/report-chip";
import { BackButton, PlainReport } from "@/components/reading/report-plain";
import { CodeFrame } from "@/components/reading/report-scroll";
// loaded as raw text by webpack asset/source
import researchPlanMd from "@/content/reports/cost/research-plan.md";
import { installCmd, repoUrl, treeIdOf, treeUrl } from "@/data/research";

export const metadata = {
  title: "When Agents Report Their Own Cost",
  description:
    "A Gaia Research plan to measure the gap between agent cost estimates, rate-card totals, and invoices.",
};

// Render while Markdown sources are present at build time; Cloudflare Workers
// cannot read the deployed filesystem during a request.
export const dynamic = "force-static";
export const revalidate = false;

const SKILL_SLUG = "skill-cost";
const TREE_ID = treeIdOf(SKILL_SLUG);

const facts = [
  { term: "Origin", detail: "Gaia Research · Open study" },
  { term: "Skill", detail: <Link href="/#skills">cost</Link> },
  { term: "Status", detail: <StatusChip status="PRP" /> },
];

const links = [
  { href: repoUrl(SKILL_SLUG), label: "Skill repo" },
  ...(TREE_ID ? [{ href: treeUrl(TREE_ID), label: "In the Skill Tree" }] : []),
];

const EXAMPLE_RUN = `$ /cost --latest --offline

-- pi  019f4e66-4216-74cc-834b-6633b275a278
   cwd:    C:\\Users\\me\\projects\\web
   time:   2026-07-10T23:39:12.278Z  ->  2026-07-10T23:57:10.128Z
   tokens: in=3,552 out=19,986 cache_r=843,710 cache_w=72,737 total=939,985
   cost:   $1.6104

------------------------------------------------------
1 session(s)   tokens=939,985   cost=$1.6104`;

/** The first two lines are the title and subtitle, which the frame prints. */
const loadResearchPlan = () => researchPlanMd.split("\n").slice(2).join("\n").trim();

/** An example of the tool's output, labelled as one: the study itself has no measurements yet. */
function ExampleRun() {
  return (
    <section className="rpt-example" aria-labelledby="cost-terminal-title">
      <h2 id="cost-terminal-title">Trace the tokens. Price every turn.</h2>
      <p>
        A documented <code>cost</code> run reads a local JSONL session, includes cache reads and writes,
        and recomputes USD from the pinned LiteLLM rate card. Nothing is executed or uploaded
        from this page.
      </p>
      <figure>
        <CodeFrame label="Simulated local run" badge={<span className="stamp" data-s="rev">Example data</span>}><code>{EXAMPLE_RUN}</code></CodeFrame>
        <figcaption>Example output format and values are drawn from the public <code>skill-cost</code> documentation.</figcaption>
      </figure>
    </section>
  );
}

export default function CostResearchPage() {
  return (
    <PlainReport
      slug="cost"
      kind="Research · Plan"
      title="When Agents Report Their Own Cost"
      deck="A planned study of the gap between self-estimates, rate-card totals, and invoices."
      facts={facts}
      links={links}
      lead={<ExampleRun />}
      foot={
        <>
          <p>This research plan supports the <Link href="/#skills">cost</Link> skill. Install it with the Gaia CLI:</p>
          <CopyCommand prompt className="report-install" command={installCmd(SKILL_SLUG)} />
          <BackButton href="/research">Back to research</BackButton>
        </>
      }
    >
      <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>{loadResearchPlan()}</Markdown>
    </PlainReport>
  );
}
