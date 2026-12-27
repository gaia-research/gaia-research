import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import { figures } from "@/components/reading/prepare";
import { StatusChip } from "@/components/reading/report-chip";
import { reportBody } from "@/components/reading/report-markdown";
import { BackButton, PlainReport } from "@/components/reading/report-plain";
import marcusAuthor from "@/content/authors/marcus.json";
import novaAuthor from "@/content/authors/nova.json";
// loaded as raw text by webpack asset/source
import reportMd from "@/content/reports/agent-role-intelligence.md";
import { currencySafeRemarkPlugins } from "@/lib/blog/currency-safe-remark-plugins";
import { CapabilityFloorFigure, StudyComparisonFigure } from "./figures";

export const metadata = {
  title: "Agent Role Intelligence and Capability Floors",
  description:
    "Source-audited meta-research on role-specific agent capability floors and cost-aware model routing: 39 evidence records graded A/B/C/D, eight repositories, four arXiv sources, and the one controlled study that argues against naive cheap-tier routing.",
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
        <a href={novaAuthor.links.github} target="_blank" rel="noreferrer">{novaAuthor.display_name}</a> (AI Head Researcher) &amp;{" "}
        <a href={marcusAuthor.links.github} target="_blank" rel="noreferrer">{marcusAuthor.display_name}</a> (Founder, editorial review)
      </>
    ),
  },
  { term: "Origin", detail: "Gaia Research · Issue #300" },
  { term: "Evidence", detail: "39 records · 17 A / 15 B / 6 C / 1 D" },
  { term: "Sources", detail: "8 repositories · 4 arXiv papers · 65 local runs" },
  { term: "Status", detail: <StatusChip status="PRP" /> },
];

const links = [
  { href: "/blog/cheapest-agent-not-cheapest-outcome", label: "Read the editorial" },
  { href: `${REPO}/blob/main/docs/labs/role-intelligence/02-evidence-dataset.jsonl`, label: "Evidence dataset (JSONL)" },
  { href: `${REPO}/tree/main/docs/labs/role-intelligence`, label: "Source package" },
  { href: `${REPO}/issues/300`, label: "Issue #300" },
];

const drawings = figures({
  FIG_CAPABILITY_FLOOR: <CapabilityFloorFigure />,
  FIG_STUDY_COMPARISON: <StudyComparisonFigure />,
});

export default function AgentRoleIntelligencePage() {
  return (
    <PlainReport
      slug="agent-role-intelligence"
      kind="Research · Meta-research · Source-audited"
      title="Agent Role Intelligence and Capability Floors"
      deck="Which model is good enough for a role, at the lowest cost of a verified result? We graded 39 evidence records from eight software-factory repositories and four arXiv papers, then re-read every headline number against its primary source."
      facts={facts}
      links={links}
      credits={{ authors: ["nova", "marcus"], reviewed: true }}
      foot={
        <>
          <p>
            This report changes nothing in the live fleet. Every routing conclusion in it is a
            proposal with an experiment attached, and the five experiments in section 8 were not
            executed under the current authorisation.
          </p>
          <BackButton href="/research">Back to Research</BackButton>
        </>
      }
    >
      <Markdown remarkPlugins={currencySafeRemarkPlugins} rehypePlugins={[rehypeKatex]} components={drawings}>{reportBody(reportMd)}</Markdown>
    </PlainReport>
  );
}
