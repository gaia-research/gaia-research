import Link from "next/link";
import { ClaimIndex } from "@/components/claims/ClaimIndex";
import { Icon } from "@/components/Icon";
import { ReportFrame } from "@/components/reading/ReportFrame";
import { parseClaimIndex } from "@/lib/claims/parse";
// loaded as raw text by webpack asset/source
import claimIndexMd from "@/content/reports/hh-benchmark/claim-index.md";
import "./claims.css";

export const metadata = {
  title: "Claim index — every public Arc I number and the record behind it",
  description:
    "Every public Skill Heaven / Hell claim, listed with the committed record it traces to: a ledger line, a census field, a harness-probe run record — or an explicit uncommitted / not-probed marker. An index, not a measurement.",
};

// Render while the Markdown source is present at build time; Cloudflare Workers
// cannot read the deployed filesystem during a request.
export const dynamic = "force-static";
export const revalidate = false;

const BENCH = "https://github.com/gaia-research/gaia-research/blob/main/scripts/hell-heaven-bench";

export default function HhBenchmarkClaimsPage() {
  return (
    <ReportFrame
      slug="hh-benchmark/claims"
      ownNav
      kind="Research · Ledger · Claim index"
      title="Claim index"
      deck={<>Every public number we have shipped, and the committed record it traces to &mdash; or an explicit mark saying it traces to none.</>}
      facts={[
        { term: "Binds", detail: "B4 · no claim ships ahead of its benchmark" },
        { term: "Scope", detail: "Arc I · Skill Heaven / Hell" },
        { term: "Status", detail: <span className="chip">MACHINE-GATED</span> },
      ]}
      links={[
        { href: "/research/hh-benchmark", label: "The method" },
        { href: `${BENCH}/data/ledger.jsonl`, label: "The ledger" },
        { href: `${BENCH}/check-claims.ts`, label: "The gate" },
      ]}
      lead={<ClaimIndex index={parseClaimIndex(claimIndexMd)} />}
      foot={<>
        <p>A declared gap is first-class evidence. A silent one is a defect.</p>
        <Link className="button secondary" href="/research/hh-benchmark">Back to the method <span className="arrow-icon"><Icon name="arrow" /></span></Link>
      </>}
    />
  );
}
