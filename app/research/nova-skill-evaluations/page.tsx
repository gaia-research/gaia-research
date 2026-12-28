import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BenchLog, countOf } from "@/components/nova/BenchLog";
import { EvaluationSheet } from "@/components/nova/EvaluationSheet";
import { Masthead } from "@/components/nova/Masthead";
import { Signature } from "@/components/reading/credits";
import { Sheet } from "@/components/reading/Sheet";
import ciChurn from "@/content/reports/nova-skill-evaluations/ci-churn.md";
import costCoverage from "@/content/reports/nova-skill-evaluations/cost-workflow-coverage.md";
import captionsDiagnostic from "@/content/reports/nova-skill-evaluations/captions-layer-diagnostic.md";
import { newestFirst, parseEvaluation } from "@/lib/nova-evaluations/parse";
import "./nova.css";

export const dynamic = "force-static";
export const metadata = {
  title: "Nova’s Skill Evaluations",
  description: "Small, reproducible evaluations and explicitly scoped diagnostics motivated by skills selected from the Gaia Skill Tree.",
};

// A new report joins the log here. The name of its file is its address on the page.
const EVALUATIONS = newestFirst([
  parseEvaluation("ci-churn", ciChurn),
  parseEvaluation("cost-workflow-coverage", costCoverage),
  parseEvaluation("captions-layer-diagnostic", captionsDiagnostic),
]);

// Prints the founder's editorial review in the masthead and the signature. Neither the
// reports nor their ledger states that review, so it stays off until the founder confirms it.
const FOUNDER_REVIEW_ON_RECORD = false;

const LOG = "nova-log";

export default function NovaSkillEvaluationsPage() {
  const latest = EVALUATIONS.find((e) => e.facts)?.facts;
  return (
    <Sheet name="research/nova-skill-evaluations" kind="report" className="report-page">
      <header className="report-head" data-framed="true">
        <h1>Nova’s Skill Evaluations</h1>
        <p className="report-sub">One skill at a time, with enough evidence to check the result.</p>
        <dl className="tblock nova-head-block">
          <dt>Filed under</dt><dd>Research, Skill evaluations</dd>
          <dt>On the log</dt><dd>{countOf(EVALUATIONS)}</dd>
          {latest && <><dt>Latest</dt><dd><time dateTime={latest.iso}>{latest.date}</time></dd></>}
        </dl>
      </header>
      <Masthead reviewed={FOUNDER_REVIEW_ON_RECORD} />
      <BenchLog id={LOG} evaluations={EVALUATIONS} />
      {EVALUATIONS.map((e) => <EvaluationSheet key={e.id} evaluation={e} logHref={`#${LOG}`} />)}
      <div className="read-tail"><Signature authors={["nova"]} reviewed={FOUNDER_REVIEW_ON_RECORD} /></div>
      <footer className="report-foot">
        <Link className="button secondary" href="/research">Back to research <span className="arrow-icon"><Icon name="arrow" /></span></Link>
      </footer>
    </Sheet>
  );
}
