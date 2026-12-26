import type { Metadata } from "next";
import Image from "next/image";
import CopyCommand from "@/components/CopyCommand";
import { Icon } from "@/components/Icon";
import { ContextDietAnalyzer } from "@/components/labs/ContextDietAnalyzer";
import { ContextDietEvidence } from "@/components/labs/ContextDietEvidence";
import { LabLeaderboard } from "@/components/labs/LabLeaderboard";
import bakeoff from "@/content/reports/context-diet-lab-001/bakeoff.json";
import { installCmd, repoUrl } from "@/data/research";
import "./context-diet.css";

const pagePath = "/labs/context-diet";
const pageUrl = `https://research.gaiaskilltree.com${pagePath}`;
const pageTitle = "Context Diet v1.2 — Agent Context Audit";
const pageDescription =
  "Measure and compact agent-context files without losing rules, or use guided ablation to test intentional omissions with checkpoints, evidence gates, explicit acceptance, and rollback.";
const socialImage = "/assets/context-diet-hero.webp";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pagePath },
  openGraph: {
    type: "website",
    url: pagePath,
    title: pageTitle,
    description: pageDescription,
    siteName: "Gaia Research",
    images: [{ url: socialImage, width: 1536, height: 1024, alt: "Context streams being compressed inside the Gaia Research laboratory." }],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [socialImage],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Context Diet",
  url: pageUrl,
  description: pageDescription,
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "Agent context analyzer",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  isAccessibleForFree: true,
  image: `https://research.gaiaskilltree.com${socialImage}`,
  author: {
    "@type": "Organization",
    name: "Gaia Research",
    url: "https://research.gaiaskilltree.com",
  },
};

const SKILL = "skill-context-diet";
const SKILL_REPO = repoUrl(SKILL);
const { winner: { reductionPct: BEST_PCT }, inventory: { realRules: RULES } } = bakeoff;

// The skill's two modes answer the same four questions, so that they can be read across.
const MODES = [
  {
    id: "compact",
    name: "Compaction",
    stamp: "Normal mode",
    answers: [
      ["What goes", "Words, not rules. Detail can move to a linked file. That counts as moved, not deleted."],
      ["What it promises", "It aims for 100% of your rules to stay recoverable. A candidate that weakens or loses a load-bearing rule is out."],
      ["How it checks", "It maps the exact character cost of each section and lists every rule, protected ones included. Then it compares four strategies (externalize, condense, telegraphic, hybrid) and scores each candidate against every original rule, linked files too. Only candidates under the target qualify."],
      ["Who applies it", "You do. Candidates are for review only, and go in through your normal edit flow."],
    ],
    link: { href: `${SKILL_REPO}/blob/main/METHODOLOGY.md`, label: "Read the compaction method" },
  },
  {
    id: "ablate",
    name: "Guided ablation",
    stamp: "Experimental mode",
    status: "wip",
    answers: [
      ["What goes", "A rule, on purpose. You leave something out and find out whether the agent misses it."],
      ["What it promises", "“No regression observed”, for that exact model route, snapshot and sealed suite. It doesn’t prove a rule is safe to delete everywhere."],
      ["How it checks", "It works out what could be deleted on your machine, protects sensitive blocks, and tests one bounded omission on the model routes you configured, against a sealed behavioural suite. A regression, missing coverage, an uncertain judgment or stale evidence blocks it."],
      ["Who applies it", "You do, by giving the trial ID and the candidate’s SHA. There is no other way in. The original is checkpointed first, writes are atomic and journaled, and rollback is exact."],
    ],
    link: { href: `${SKILL_REPO}/blob/main/ABLATION.md`, label: "Read the ablation protocol" },
  },
];

/** Five rules before, and after: thinner but all there, or one left out. */
function RulesGlyph({ mode }: { mode: string }) {
  const rules = <span><i /><i /><i /><i /><i /></span>;
  return <div className="cdl-glyph" data-mode={mode} aria-hidden="true">{rules}<Icon name="arrow" />{rules}</div>;
}

export default function ContextDietPage() {
  return (
    <main id="main" tabIndex={-1} className="cdl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />

      <ContextDietAnalyzer
        intro={
          <header className="cdl-top">
            <h1 id="cdl-title" className="t-display-2">Context <em className="hot">Diet</em></h1>
            <p className="t-read">Your agent rereads its context file on every run, and you pay for it every time, even nowhere near a limit. Weigh yours and see how much could go with every rule still recoverable.</p>
            <dl className="tblock">
              <dt>Version</dt><dd>1.2, live</dd>
              <dt>Lab</dt><dd className="num">001</dd>
            </dl>
          </header>
        }
        idle={
          <div className="cdl-idle">
            <figure className="plate"><Image src="/assets/context-diet-hero.webp" width={1600} height={900} priority sizes="(max-width: 980px) 100vw, 50vw" alt="Milim and Gaia sharing an oversized basket of fried chicken at a midnight diner counter." /></figure>
            <div>
              <h2 className="t-title">Nothing on the scales yet</h2>
              <p>Your file’s weight in tokens will show up here, with a slider for how much to trim and what that saves.</p>
            </div>
          </div>
        }
      >
        <div className="cdl-skill">
          <div>
            <h2 className="t-title">This page estimates. The skill does the work.</h2>
            <p className="t-read">Install it and your agent audits the file rule by rule, then writes a plan you can recover from. The first run only reads. Nothing changes until you say “apply”, and then only against a plan whose hash still matches.</p>
          </div>
          <div className="cdl-skill-get">
            <CopyCommand command={installCmd(SKILL)} label="Copy the install command" />
            <a className="go out" href={SKILL_REPO} target="_blank" rel="noreferrer"><span>Read the source on GitHub</span> <Icon name="out" /></a>
          </div>
        </div>

        <LabLeaderboard id="context-diet-leaderboard" kind="context-diet" beatThreshold={BEST_PCT}>
          <p className="t-read">Ranked results come from public GitHub links to a file before and after its diet. Our server fetches both and does the arithmetic, so the slider above can’t earn you a place. Private diets stay private and unranked, and the skill asks for separate consent before it shares anything.</p>
        </LabLeaderboard>
      </ContextDietAnalyzer>

      <section className="sheet field-check" aria-labelledby="evidence-title">
        <div className="shell cdl-pad">
          <header className="sheet-head">
            <div>
              <h2 id="evidence-title" className="t-display-2">{`Where ${BEST_PCT}% comes from.`}</h2>
              <p className="t-lede">Lab 001 put one real file, the Gaia Skill Tree’s own <code>CLAUDE.md</code>{`, through four strategies and checked every result against its ${RULES} rules. The estimate above borrows those measurements. The skill audits your own file before it recommends a safe, lean or aggressive plan.`}</p>
            </div>
            <div className="sheet-head-side">
              <dl className="tblock"><dt>Benchmark</dt><dd>Lab 001</dd><dt>Rules checked</dt><dd className="num">{RULES}</dd></dl>
            </div>
          </header>
          <ContextDietEvidence />
        </div>
      </section>

      <section className="sheet field-method" aria-labelledby="mode-guide-title">
        <div className="shell cdl-pad">
          <header className="cdl-modes-head">
            <div>
              <h2 id="mode-guide-title" className="t-display-2">Keep every rule, or test losing one.</h2>
              <p className="t-lede">A smaller file isn’t automatically a better one. The skill has two modes because these are two different jobs, and they make two different promises.</p>
            </div>
            <figure className="plate"><Image src="/assets/context-diet-token-compression-motif.webp" width={1600} height={900} sizes="(max-width: 980px) 100vw, 40vw" alt="A happy Milim trying on an outfit in a sunny mall fitting-room mirror." /></figure>
          </header>

          <div className="cdl-modes">
            {MODES.map((mode) => (
              <article key={mode.id} aria-labelledby={`cdl-m-${mode.id}`}>
                <div className="cdl-mode-top">
                  <RulesGlyph mode={mode.id} />
                  <h3 id={`cdl-m-${mode.id}`} className="t-display-3">{mode.name}</h3>
                  <span className="stamp" data-s={mode.status}>{mode.stamp}</span>
                </div>
                <dl>
                  {mode.answers.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}
                </dl>
                <a className="btn out" href={mode.link.href} target="_blank" rel="noreferrer">{mode.link.label} <Icon name="out" /></a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
