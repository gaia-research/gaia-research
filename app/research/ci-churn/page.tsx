import Link from "next/link";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import CopyCommand from "@/components/CopyCommand";
import ReportCharts from "@/components/ReportCharts";
import { StatusChip } from "@/components/reading/report-chip";
import { BackButton, PlainReport } from "@/components/reading/report-plain";
// loaded as raw text by webpack asset/source
import postmortemMd from "@/content/reports/ci-churn/postmortem.md";
import { installCmd, repoUrl, treeIdOf, treeUrl } from "@/data/research";
import { currencySafeRemarkPlugins } from "@/lib/blog/currency-safe-remark-plugins";

// This page must be rendered while the Markdown source is available at build
// time. Cloudflare Workers cannot read the deployed filesystem at request time.
export const dynamic = "force-static";
export const revalidate = false;

export const metadata = {
  title: "The Compounding Cost of CI Failures",
  description:
    "A postmortem of Epic #780 introducing CI Churn — a failure mode that is structurally more damaging when the development actor is a walled autonomous agent than a human engineer.",
};

const SKILL_SLUG = "skill-ci-churn";
const TREE_ID = treeIdOf(SKILL_SLUG);

const facts = [
  { term: "Origin", detail: "Gaia Skill Tree · Sessions 17–19" },
  { term: "Skill", detail: <Link href="/#skills">ci-churn</Link> },
  { term: "Status", detail: <StatusChip status="VRF" /> },
];

const links = [
  { href: "https://gist.github.com/mbtiongson1/a77f8089b1e72f1ac4c537b64f111cdf", label: "Source gist" },
  { href: repoUrl(SKILL_SLUG), label: "Skill repo" },
  ...(TREE_ID ? [{ href: treeUrl(TREE_ID), label: "In the Skill Tree" }] : []),
];

/** The first two lines are the title and subtitle, which the frame prints. */
const loadPostmortem = () => postmortemMd.split("\n").slice(2).join("\n").trim();

export default function CiChurnReportPage() {
  return (
    <PlainReport
      slug="ci-churn"
      kind="Research · Postmortem"
      title="The Compounding Cost of CI Failures in Walled Agent Systems"
      deck="A postmortem of Epic #780 — Codebase Modernization."
      facts={facts}
      links={links}
      lead={<ReportCharts />}
      foot={
        <>
          <p>This postmortem is the research behind the <Link href="/#skills">ci-churn</Link> skill. Install it with the Gaia CLI:</p>
          <CopyCommand prompt className="report-install" command={installCmd(SKILL_SLUG)} />
          <BackButton href="/#ledger">Back to the ledger</BackButton>
        </>
      }
    >
      <Markdown remarkPlugins={currencySafeRemarkPlugins} rehypePlugins={[rehypeKatex]}>{loadPostmortem()}</Markdown>
    </PlainReport>
  );
}
