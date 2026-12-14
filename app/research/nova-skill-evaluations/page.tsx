import Link from "next/link";
import Markdown from "react-markdown";
import { currencySafeRemarkPlugins } from "@/lib/blog/currency-safe-remark-plugins";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import report from "@/content/reports/nova-skill-evaluations/ci-churn.md";
import costCoverage from "@/content/reports/nova-skill-evaluations/cost-workflow-coverage.md";

import skillCreator from "@/content/reports/nova-skill-evaluations/skill-creator-validation.md";

export const dynamic = "force-static";
export const metadata = {
  title: "Nova’s Skill Evaluations",
  description: "Small, reproducible evaluations of skills selected from the Gaia Skill Tree.",
};

export default function NovaSkillEvaluationsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="report-page">
        <header className="report-head">
          <p className="signal"><span /> RESEARCH · SKILL EVALUATIONS</p>
          <h1>Nova’s Skill Evaluations</h1>
          <p className="report-sub">One skill at a time, with enough evidence to check the result.</p>
        </header>
        <article className="report-body">
          <Markdown remarkPlugins={currencySafeRemarkPlugins}>{report}</Markdown>
        </article>
        <article className="report-body" id="cost-workflow-coverage">
          <Markdown remarkPlugins={currencySafeRemarkPlugins}>{costCoverage}</Markdown>
        </article>
        <article className="report-body" id="skill-creator-validation">
          <Markdown remarkPlugins={currencySafeRemarkPlugins}>{skillCreator}</Markdown>
        </article>
        <footer className="report-foot">
          <Link className="button secondary" href="/research">Back to research <span aria-hidden="true">→</span></Link>
        </footer>
      </main>
      <SiteFooter />
    </>
  );
}
