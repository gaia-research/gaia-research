import type { ReactNode } from "react";
import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeTableLabels from "@/lib/rehype-table-labels";
import rehypeGuideFigures from "@/lib/rehype-guide-figures";
import { CostEquation, TtlCases, TtlCompare } from "@/components/GuideMathFigures";
import { Icon } from "@/components/Icon";
import { Sheet } from "@/components/reading/Sheet";
import { CodeBlock, plainText, ProseLink } from "@/components/reading/prose";
import CopyPage from "@/components/CopyPage";
import GuideQuickNav from "@/components/GuideQuickNav";
import GuideHeroLadder from "@/components/GuideHeroLadder";
import StackRow from "@/components/StackRow";
import OrchestrationMotionHook from "@/components/OrchestrationMotionHook";
import OrchestrationFieldCards from "@/components/OrchestrationFieldCards";
import {
  InteractiveCacheHorizons,
  InteractiveDecisionFlow,
  InteractiveDelegationLoop,
} from "@/components/OrchestrationInteractiveDiagrams";
// loaded as raw text by webpack asset/source
import guideMd from "@/content/reports/orchestration-guide/guide.md";
import "./guide.css";

// This page must be rendered while the Markdown source is available at build
// time. Cloudflare Workers cannot read the deployed filesystem at request time.
export const dynamic = "force-static";
export const revalidate = false;

export const metadata = {
  title: "The Orchestration Guide",
  description:
    "What is the least expensive coordination architecture that reliably completes the work? A practical guide to the A–E coordination ladder, deterministic vs. LLM coordination, provider cache horizons, pointer manifests, and consent-first agent adoption.",
};

function slugifyHeading(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");
}

// rehype-guide-figures marks passages with data-figure; read it off the hast node.
function figureOf(node: unknown): string | undefined {
  const props = (node as { properties?: Record<string, unknown> } | undefined)?.properties;
  const v = props?.["data-figure"] ?? props?.dataFigure;
  return typeof v === "string" ? v : undefined;
}

// The first two lines are the title and the question under it; the page prints
// both in its own heading.
const body = guideMd.split("\n").slice(2).join("\n").trim();

const DIAGRAM_AFTER: [heading: string, diagram: ReactNode][] = [
  ["Coordination Decision Framework", <InteractiveDecisionFlow key="flow" />],
  ["Separate Reasoning from Deterministic Coordination", <InteractiveDelegationLoop key="loop" />],
  ["Cache-Horizon Matrix", <InteractiveCacheHorizons key="cache" />],
];

const components: Components = {
  a: ProseLink,
  pre: CodeBlock,
  tr: ({ node: _node, ...props }) => <StackRow {...props} />,
  h2: ({ children, node: _node, ...props }) => {
    const text = plainText(children);
    return (
      <>
        <h2 {...props} id={slugifyHeading(text)} tabIndex={-1}>{children}</h2>
        {DIAGRAM_AFTER.find(([heading]) => text.includes(heading))?.[1]}
      </>
    );
  },
  h3: ({ children, node: _node, ...props }) => (
    <h3 {...props} id={slugifyHeading(plainText(children))} tabIndex={-1}>{children}</h3>
  ),
  table: ({ children, node, ...props }) => {
    const table = (
      <div className="report-table-wrap" role="region" aria-label="Data table" tabIndex={0}>
        <table {...props}>{children}</table>
      </div>
    );
    return figureOf(node) === "ttl-compare" ? <TtlCompare>{table}</TtlCompare> : table;
  },
  div: ({ children, node, ...props }) =>
    figureOf(node) === "cost-equation" ? <CostEquation /> : <div {...props}>{children}</div>,
  ul: ({ children, node, ...props }) => {
    const list = <ul {...props}>{children}</ul>;
    return figureOf(node) === "ttl-cases" ? <TtlCases>{list}</TtlCases> : list;
  },
};

const JUMPS = [
  { href: "#executive-field-guide", label: "Four economic rules" },
  { href: "#interactive-motion-hook", label: "Architecture simulator" },
  { href: "#copy-harness-prompts", label: "Copy assessment prompt" },
  { href: "#full-technical-spec", label: "Full specification" },
  { href: "/research/agent-playbook", label: "Companion: Agent Playbook" },
];

const statusStrip = (
  <aside className="wip-banner" aria-label="Orchestration Guide status">
    <div>
      <span className="wip-tag">WIP · Practitioner Guide</span>
      <p>
        Provider cache mechanics and published research are sourced; architectural recommendations and rate-card
        models reflect practitioner judgment, not controlled trials.
      </p>
      <Link href="/blog/orchestrator-tax-cold-cache">
        Read the cold-cache field note <span className="arrow-icon"><Icon name="out" /></span>
      </Link>
    </div>
  </aside>
);

export default function OrchestrationGuidePage() {
  return (
    <Sheet name="research/orchestration-guide" kind="report" ownNav above={statusStrip}>
      <header className="report-head og-hero">
        <div className="og-hero-copy">
          <h1>The Orchestration Guide</h1>
          <p className="report-sub">
            What is the least expensive coordination architecture that reliably completes the work?
          </p>
          <p className="signal"><span /> Research · Field manual 01</p>
        </div>
        <GuideHeroLadder />
        <ul className="og-jump" aria-label="Jump to">
          {JUMPS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href}>
                {label} <span className="arrow-icon"><Icon name={href.startsWith("#") ? "down" : "arrow"} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </header>

      {/* The insight before the proof. */}
      <section id="executive-field-guide" className="guide-field-section" aria-label="Executive field guide">
        <OrchestrationFieldCards />
      </section>

      <section
        id="interactive-motion-hook"
        className="guide-motion-section"
        aria-label="Interactive architecture motion simulation"
      >
        <OrchestrationMotionHook />
      </section>

      <section id="copy-harness-prompts" className="guide-launchpad" aria-label="Starting prompt and source copy">
        <CopyPage
          markdown={guideMd}
          hint="Want an agent to evaluate this repository? Copy a consent-first Claude Code or Pi assessment prompt—or the raw Markdown source. Reading or copying never authorizes edits without your approval."
        />
      </section>

      <div id="full-technical-spec" className="guide-layout">
        <article className="report-body">
          <div className="og-spec-banner">
            <span>Technical Specification · Economics, Cache Horizons &amp; Harness Contracts</span>
            <p>
              Mathematical objective formulation, Amdahl/Ord scaling bounds, provider cache TTL matrices, worked
              rate-card arithmetic, and consent-first assessment rules.
            </p>
          </div>
          <Markdown
            remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: false }]]}
            rehypePlugins={[rehypeGuideFigures, rehypeKatex, rehypeTableLabels]}
            components={components}
          >
            {body}
          </Markdown>
        </article>

        <aside className="guide-sidebar" aria-label="Table of contents">
          <GuideQuickNav />
        </aside>
      </div>

      <footer className="report-foot">
        <p>
          The cold-cache arithmetic behind this guide—rate cards, Opus 5.5&apos;s 25× 5m write/read ratio, and the
          eight-dispatch table—is developed in{" "}
          <Link href="/blog/orchestrator-tax-cold-cache">
            Why Your Multi-Agent Setup Can Cost More Than a Single Heavy Agent
          </Link>
          . To preserve your personal operating rules across sessions, pair this guide with{" "}
          <Link href="/research/agent-playbook">The Agent Playbook</Link>.
        </p>
        <Link className="button secondary" href="/research">
          Back to the ledger <span className="arrow-icon"><Icon name="arrow" /></span>
        </Link>
      </footer>
    </Sheet>
  );
}
