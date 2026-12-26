import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import CopyCommand from "@/components/CopyCommand";
import FieldManual from "@/components/FieldManual";
import { HeroMilimBridge } from "@/components/HeroMilimBridge";
import { HoldMotion } from "@/components/HoldMotion";
import { GoIcon, Icon } from "@/components/Icon";
import MilimLive from "@/components/MilimLive";
import { Pegs } from "@/components/Pegs";
import { Stamp, statusWord } from "@/components/Stamp";
import { HeroTethers } from "@/components/home/HeroTethers";
import { LatestPost } from "@/components/home/LatestPost";
import { QuietFigure } from "@/components/home/QuietFigure";
import { EntryLink } from "@/components/research/EntryLink";
import { blogPosts } from "@/data/blog";
import { displayName, installCmd, repoUrl, researchEntries, skills, treeUrl, type ResearchEntry } from "@/data/research";
import "./home.css";

const SKILL_TREE = "https://gaiaskilltree.com";
const SKILL_HEAVEN = "https://gaia-research.github.io/gaia-skill-heaven/";
const PLAYBOOK_REPO = "https://github.com/gaia-research/agent-playbook";
const HEAVEN_DOCS = "https://github.com/gaia-research/gaia-research/blob/main/docs/skill-heaven";

const isExternal = (href: string) => /^https?:/.test(href);
const NEW_TAB = { target: "_blank", rel: "noreferrer" } as const;

/** Entry types are stored in capitals; the page sets them in sentence case. */
const typeLabel = (type: string) => type.charAt(0) + type.slice(1).toLowerCase();

const countOf = (status: string) => researchEntries.filter((e) => e.status === status).length;
const countAndWord = (status: string) => `${countOf(status)} ${statusWord(status).toLowerCase()}`;
const TALLY_ORDER = ["VRF", "REV", "ACT", "WIP", "PRP", "PLN", "DEP"];

/** Words, then an arrow that points the way the link goes. */
function Go({ href, children }: { href: string; children: ReactNode }) {
  return <EntryLink href={href} className={isExternal(href) ? "go out" : "go"}><span>{children}</span> <GoIcon href={href} /></EntryLink>;
}

// ── 1 · The claim, with its receipts ────────────────────────────────────────

/** Each claim in the opening sentence, and the ledger entry that proves it. */
const CLAIMS = [
  { before: "We ", claim: "measure what they can really do", after: ",", entry: "/research/parallel-scouting" },
  { before: "", claim: "publish how we measured it", after: ",", entry: "/research/context-compaction-phase-2" },
  {
    before: "and ", claim: "pin a receipt to every claim", after: ".", entry: "/research/hh-benchmark",
    as: { title: "HH Benchmark claim index", action: "See every claim and its record", href: "/research/hh-benchmark/claims" },
  },
];

type Receipt = Pick<ResearchEntry, "status" | "type" | "title" | "action" | "href">;

/** Binds every claim to its entry. One that has left the ledger gives its place to the next verified entry not already used. */
function bindReceipts(): (Receipt | undefined)[] {
  const bound = CLAIMS.map((c) => researchEntries.find((e) => e.href === c.entry));
  const spare = researchEntries.filter((e) => e.status === "VRF" && !bound.includes(e));
  return CLAIMS.map((c, i) => {
    const entry = bound[i] ?? spare.shift();
    return entry && { ...entry, title: entry.shortName ?? entry.title, ...(bound[i] && c.as) };
  });
}

const receipts = bindReceipts();

/** The arrow stays with the last word when the label wraps. */
function SlipAction({ label }: { label: string }) {
  const cut = label.lastIndexOf(" ") + 1;
  return <span className="slip-foot">{label.slice(0, cut)}<span className="slip-end">{label.slice(cut)} <Icon name="arrow" /></span></span>;
}

function Hero() {
  return (
    <section className="hero sheet field-paper" aria-labelledby="hero-title">
      <div className="shell hero-shell">
        <span className="frame-guide" aria-hidden="true"><i /><i /><i /><i /></span>

        <div className="hero-copy">
          <h1 id="hero-title" className="t-display-1">Evidence beats <em className="hot">vibes.</em></h1>
          <p className="t-lede hero-lede">
            <span className="lede-line">Gaia Research is an open lab for AI agents.</span>{" "}
            {CLAIMS.map(({ before, claim, after, entry }, i) => (
              <Fragment key={entry}>
                <span className="lede-line">{before}<Link className="tether-from" data-tether={i} href={receipts[i]?.href ?? entry} prefetch={false}>{claim}</Link>{after}</span>{" "}
              </Fragment>
            ))}
          </p>
          <div className="actions">
            <Link className="btn btn-primary" href="/research">Open the ledger <Icon name="arrow" /></Link>
            <Link className="btn" href="/blog">Read the blog</Link>
          </div>
        </div>

        <div className="hero-cel">
          <MilimLive
            fallbackAlt="Milim, Gaia Research's Chief Capability Scout, standing in a laboratory hoodie."
            sizes="(max-width: 700px) 88vw, (max-width: 1200px) 46vw, 34vw"
            caption="Milim · Chief Capability Scout"
            enableTooltips
          />
        </div>

        <aside className="hero-status anno" aria-label="The lab, counted">
          <dl className="tblock">
            <dt>Sheet</dt><dd>Home</dd>
            <dt>On the ledger</dt><dd className="num">{researchEntries.length} studies</dd>
            <dt>VRF</dt><dd className="num">{countAndWord("VRF")}</dd>
            <dt>On the blog</dt><dd className="num">{blogPosts.length} posts</dd>
            <dt>Source</dt><dd>Public</dd>
          </dl>
          <a className="go" href="#directives"><span>House rules</span> <Icon name="down" /></a>
        </aside>

        <div className="hero-receipts anno" role="group" aria-label="Verified entries from the ledger">
          {receipts.map((r, i) => r && (
            <Link key={r.href} className="slip" data-receipt={i} href={r.href} prefetch={false}>
              <strong>{r.title}</strong>
              <span className="slip-meta"><Stamp status={r.status} /> <span>{typeLabel(r.type)}</span></span>
              <SlipAction label={r.action} />
            </Link>
          ))}
        </div>
        <HeroTethers />

        <ul className="hero-foot" aria-label="How this lab works">
          <li>Method published</li>
          <li>Nothing to sign up for</li>
          <li>Source on GitHub</li>
        </ul>
      </div>
    </section>
  );
}

// ── 2 · The latest work ─────────────────────────────────────────────────────

function LatestPosts() {
  return (
    <section id="blog" className="sheet field-paper" aria-labelledby="blog-home-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="blog-home-title" className="t-display-2">Fresh off the bench.</h2>
            <p className="t-lede">Write-ups from the lab. Each one says who wrote it and what it rests on.</p>
          </div>
          <div className="sheet-head-side">
            <dl className="tblock">
              <dt>Posts</dt><dd className="num">{blogPosts.length}</dd>
              <dt>Latest</dt><dd>{blogPosts[0].date}</dd>
            </dl>
            <Link className="go" href="/blog"><span>The whole archive</span> <Icon name="arrow" /></Link>
          </div>
        </header>
        <div className="post-trio">
          {blogPosts.slice(0, 3).map((post, i) => <LatestPost key={post.href} post={post} lead={i === 0} />)}
        </div>
      </div>
    </section>
  );
}

// ── 3 · The proof, on the check sheet ───────────────────────────────────────

const verified = researchEntries.filter((e) => e.status === "VRF");
const onTheBench = researchEntries.filter((e) => e.status !== "VRF");

function EntryTitle({ href, children }: { href: string; children: ReactNode }) {
  return <EntryLink href={href}>{children}{isExternal(href) && <> <Icon name="out" /></>}</EntryLink>;
}

function Ledger() {
  return (
    <section id="ledger" className="sheet field-check ledger" aria-labelledby="ledger-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="ledger-title" className="t-display-2">Don&rsquo;t take our word for it.</h2>
            <p className="t-lede">Every study the lab runs is filed in public with a stamp that says how far it has come. Open any one for the method and the receipts.</p>
          </div>
          <div className="sheet-head-side">
            <dl className="tblock">
              {TALLY_ORDER.filter(countOf).map((status) => [
                <dt key={status}>{status}</dt>,
                <dd key={`${status}-count`} className="num">{countAndWord(status)}</dd>,
              ])}
            </dl>
            <Link className="btn btn-ink" href="/research">Open the full ledger <Icon name="arrow" /></Link>
          </div>
        </header>
        <div className="ledger-split">
          <div>
            <h3 className="ledger-group"><Stamp status="VRF" /> <span className="num">{countAndWord("VRF")} studies, with public receipts</span></h3>
            <ol>
              {verified.map((e) => (
                <li key={e.href} className="ledger-row">
                  <h4 className="ledger-title"><EntryTitle href={e.href}>{e.title}</EntryTitle></h4>
                  <p className="ledger-type">{typeLabel(e.type)}</p>
                  <p className="ledger-note">{e.description}</p>
                  <Go href={e.href}>{e.action}</Go>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="ledger-group">Still on the bench</h3>
            <ul className="ledger-list">
              {onTheBench.map((e) => (
                <li key={e.href}>
                  <span className="ledger-list-title"><EntryTitle href={e.href}>{e.shortName ?? e.title}</EntryTitle></span>
                  <Stamp status={e.status} />
                  <span className="ledger-list-type">{typeLabel(e.type)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── 4 · Something to try ────────────────────────────────────────────────────

const LABS = [
  {
    href: "/labs/infinite-skill-craft", name: "Infinite Skill Craft", stamp: "act", state: "Live · Game",
    text: "Drag two developer skills together and see what they fuse into. Then fuse the result.",
    action: "Start crafting",
    drawing: <span className="play-test" data-test="craft" aria-hidden="true"><i /><i /><b /></span>,
  },
  {
    href: "/labs/context-diet", name: "Context Diet", stamp: "wip", state: "Beta · Tool",
    text: "Paste an oversized agent-context file. See what it weighs, and how much could go without dropping a rule.",
    action: "Weigh a file",
    drawing: <span className="play-test" data-test="diet" aria-hidden="true"><i /><i /><i /><i /><i /><b /></span>,
  },
];

function Labs() {
  return (
    <section id="labs" className="sheet field-blush" aria-labelledby="labs-play-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="labs-play-title" className="t-display-2">Try it before you trust it. <span className="t-note head-note">go on, break something</span></h2>
            <p className="t-lede">Two labs run in your browser, with no login. What you paste into Context Diet is measured on your machine and never uploaded.</p>
          </div>
          <div className="sheet-head-side">
            <Link className="go" href="/labs"><span>All labs</span> <Icon name="arrow" /></Link>
            <HoldMotion />
          </div>
        </header>
        <div className="play-pair">
          {LABS.map((lab) => (
            <Link key={lab.href} className="play" href={lab.href}>
              {lab.drawing}
              <span className="play-body">
                <strong className="t-display-3">{lab.name}</strong>
                <span className="stamp" data-s={lab.stamp}>{lab.state}</span>
                <span className="play-text">{lab.text}</span>
                <span className="go"><span>{lab.action}</span> <Icon name="arrow" /></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── 5 · Skills ──────────────────────────────────────────────────────────────

function Skills() {
  return (
    <section id="skills" className="sheet field-paper" aria-labelledby="skills-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="skills-title" className="t-display-2">One line each.</h2>
            <p className="t-lede">Standalone skills for Claude Code, Cursor and Windsurf. Install with <code>npx skills</code>. Every check runs on your machine, against your files.</p>
          </div>
        </header>
        <ul className="skill-rows">
          {skills.map(({ slug, status, blurb, treeId, surface }) => (
            <li key={slug} className="skill-row">
              <div className="skill-id"><h3 className="t-display-3">{displayName(slug)}</h3><Stamp status={status} /></div>
              <p className="skill-blurb">{blurb}</p>
              <CopyCommand className="skill-cmd" command={installCmd(slug)} label={`Copy the install command for ${displayName(slug)}`} />
              <div className="skill-links">
                <Go href={repoUrl(slug)}>Repo</Go>
                {treeId && <Go href={treeUrl(treeId)}>In the Skill Tree</Go>}
                {surface && <Go href={surface.href}>{surface.label}</Go>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── 6 · Two field manuals, on the method sheet ──────────────────────────────

function FieldManuals() {
  return (
    <section id="field-manual" className="sheet field-method" aria-labelledby="fm-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="fm-title" className="t-display-2">Fewer agents. <em className="hot-blue">Better</em> memory.</h2>
            <p className="t-lede">Two field manuals from the lab. One is about method: how many agents a job needs. The other is about memory: your rules, written once. Flip the switches to see what each one changes.</p>
          </div>
        </header>

        <div className="fm-stage">
          <FieldManual />
          <div className="fm-side">
            <article className="fm-ticket" data-tone="method" aria-labelledby="fm-guide-title">
              <h3 id="fm-guide-title" className="t-display-3">The Orchestration Guide</h3>
              <span className="stamp">Method</span>
              <p className="fm-ticket-text">Start with one agent. Add another only when the split pays for itself. The guide is a five-rung ladder, A to E, with the rule for each climb and the point where a human takes the wheel.</p>
              <Link className="btn btn-ink" href="/research/orchestration-guide">Read the guide <Icon name="arrow" /></Link>
            </article>
            <article className="fm-ticket" data-tone="memory" aria-labelledby="fm-playbook-title">
              <h3 id="fm-playbook-title" className="t-display-3">The Agent Playbook</h3>
              <span className="stamp">Memory</span>
              <p className="fm-ticket-text">A portable set of working rules, so a fresh session stops asking how you like things done. Read it as memory, install its optional skills with your consent, or keep your own swappable profile.</p>
              <div className="actions">
                <Link className="btn btn-ink" href="/research/agent-playbook">Explore the Playbook <Icon name="arrow" /></Link>
                <a className="btn out" href={PLAYBOOK_REPO} {...NEW_TAB}>GitHub <Icon name="out" /><span className="sr-only"> (opens in a new tab)</span></a>
              </div>
            </article>
          </div>
        </div>
        <p className="fm-note t-label">A concept map, not a benchmark. Each guide carries its own evidence and its limits.</p>
      </div>
    </section>
  );
}

// ── 7 · One system, three names ─────────────────────────────────────────────

const LOOP = [
  { site: "research", step: "Research measures.", what: "What a capability costs, whether it helps, and how each harness behaves." },
  { site: "tree", step: "The Skill Tree records.", what: "Which capabilities are trusted, on what evidence, and who showed them first." },
  { site: "heaven", step: "Skill Heaven decides.", what: "It uses that record to choose what enters a session." },
  { site: "research", step: "The run reports back.", what: "What it cost, what it fixed and what it broke go to the lab as new evidence." },
];

function ThreeNames() {
  return (
    <section id="system" className="sheet field-paper system" aria-labelledby="system-title">
      <div className="shell sheet-pad system-grid">
        <div className="system-copy">
          <h2 id="system-title" className="t-display-2">One system. Three names.</h2>
          <p className="t-lede">Measuring, recording and deciding are different jobs. Gaia keeps them in three places, so the part that decides what your agent runs never grades its own homework.</p>
          <ol className="system-loop">
            {LOOP.map(({ site, step, what }) => <li key={step} data-site={site}><b>{step}</b> {what}</li>)}
          </ol>
          <Link className="go" href="/about"><span>The whole map</span> <Icon name="arrow" /></Link>
        </div>

        <div className="system-stack">
          <a className="system-sheet" data-site="tree" href={SKILL_TREE} {...NEW_TAB}>
            <Pegs />
            <strong>Gaia Skill Tree</strong>
            <span className="system-role">The record</span>
            <span className="system-line">A permanent public record of what agents can do, with the evidence and the author on every entry.</span>
            <span className="go out"><span>Enter the Skill Tree</span> <Icon name="out" /></span>
          </a>
          <div className="system-sheet" data-site="research">
            <Pegs />
            <strong>Gaia Research</strong>
            <span className="system-role">The lab</span>
            <span className="system-line">The open lab that measures cost and effect, then publishes the method along with the result.</span>
            <span className="system-here">You are here</span>
          </div>
          <a className="system-sheet" data-site="heaven" href={SKILL_HEAVEN} {...NEW_TAB}>
            <Pegs />
            <strong>Gaia Skill Heaven</strong>
            <span className="system-role">The runtime</span>
            <span className="system-line">Decides what enters your agent&rsquo;s session. It starts at zero skills and summons one when the work calls for it.</span>
            <span className="go out"><span>Visit Skill Heaven</span> <Icon name="out" /></span>
          </a>
        </div>
      </div>
    </section>
  );
}

// ── 8 · Skill Heaven: a sibling's room, in its own colour ───────────────────

const RUNGS = [
  { rung: "zero", band: "zero" },
  { rung: "low", band: "heaven" },
  { rung: "med", band: "heaven" },
  { rung: "high", band: "hell" },
  { rung: "xhigh", band: "hell" },
  { rung: "max", band: "hell" },
  { rung: "ultra", band: "ultra" },
];

/** Seven dots that draw in to a few, or fan out from a few. */
function DriftDrawing({ dir }: { dir: "converge" | "explore" }) {
  return <span className="hh-test" data-dir={dir} aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>;
}

function SkillHeaven() {
  return (
    <section
      // lexicon-allow: slug of the line name "Skill Heaven / Skill Hell" (canonical), not N9's retired repo name
      id="skill-heaven-hell"
      className="sheet field-heaven"
      aria-labelledby="hh-title"
    >
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="hh-title" className="t-display-2">Stop <em className="hot-violet">installing</em> skills.<br />Start <em className="hot-violet">summoning</em> them.</h2>
            <p className="t-lede">An installed skill rides along in every session, whether the work needs it or not. Skill Heaven starts your agent with none, then lets it summon one when a job calls for it. One skill, one session, nothing installed.</p>
          </div>
          <div className="sheet-head-side">
            <Link className="btn btn-ink" href="/mcp">Install the plugin <Icon name="arrow" /></Link>
          </div>
        </header>

        <div className="line" role="group" aria-labelledby="line-title">
          <p id="line-title" className="line-title">One line, read from left to right: how much skill enters a session.</p>
          <ol className="line-rungs">
            {RUNGS.map(({ rung, band }) => <li key={rung} data-band={band}><code>{rung}</code></li>)}
          </ol>
          <dl className="line-bands">
            <div data-band="zero">
              <dt>Skill Zero</dt>
              <dd>The floor. Your harness starts with no skills at all, and <code>/summon</code> still works by hand.</dd>
            </div>
            <div data-band="heaven">
              <dt><DriftDrawing dir="converge" />Heaven converges</dt>
              <dd>Pulls toward the few skills an interactive session needs.</dd>
            </div>
            <div data-band="hell">
              <dt><DriftDrawing dir="explore" />Hell explores</dt>
              <dd>Fans out wide, for long autonomous runs.</dd>
            </div>
            <div data-band="ultra">
              <dt>Ultra</dt>
              <dd>Reads each gap in the work and picks the direction and the depth for you.</dd>
            </div>
          </dl>
        </div>

        <div className="hh-foot">
          <p>What we can and cannot say yet: no rung carries a count, and the curve of quality and cost along this line is still being measured. Arc I of the Hell Heaven benchmark is verified. Per-skill Heaven and Hell stamps are not built, so routing ranks by relevance for now.</p>
          <p className="hh-links">
            <Link className="link" href="/research/hh-benchmark">Benchmark and receipts</Link>
            <a className="link" href={SKILL_HEAVEN} {...NEW_TAB}>Skill Heaven site</a>
            <a className="link" href={`${HEAVEN_DOCS}/VISION.md`} {...NEW_TAB}>Vision</a>
            <a className="link" href={`${HEAVEN_DOCS}/MISSION.md`} {...NEW_TAB}>Mission</a>
          </p>
        </div>
      </div>
    </section>
  );
}

// ── 9 · The Skill Tree: lights off ──────────────────────────────────────────

function SkillTree() {
  return (
    <section id="skill-tree" className="sheet field-night take-root" aria-labelledby="registry-title">
      <div className="shell take-root-shell">
        <div className="take-root-copy">
          <h2 id="registry-title" className="t-display-2">Let the research <em className="hot-gold">take root.</em></h2>
          <p className="t-lede">What holds up in the lab gets a permanent home. Gaia Skill Tree keeps the public record of each capability: who showed it first, and the evidence behind it.</p>
          <dl className="tblock take-root-terms">
            <dt>From the lab</dt><dd>Experiments, benchmarks and field methods.</dd>
            <dt>To the Tree</dt><dd>A permanent, attributed record.</dd>
          </dl>
          <a className="btn btn-primary out" href={SKILL_TREE} {...NEW_TAB}>Enter Gaia Skill Tree <Icon name="out" /><span className="sr-only"> (opens in a new tab)</span></a>
        </div>
        <QuietFigure className="take-root-art" aria-labelledby="registry-tree-caption">
          <div className="take-root-pan">
            <Image
              src="/assets/milim-take-root-final.webp"
              width={937}
              height={1679}
              sizes="(max-width: 900px) 150vw, 55vw"
              alt="Milim rests beneath the roots of a colossal luminous golden skill tree as petals fall through its branches."
            />
          </div>
          <figcaption id="registry-tree-caption">A quiet place beneath the Skill Tree, where open research becomes a permanent record.</figcaption>
        </QuietFigure>
      </div>
    </section>
  );
}

// ── 10 · House rules: Milim's own sheet ─────────────────────────────────────

function HouseRules() {
  return (
    <section id="directives" className="sheet field-milim" aria-labelledby="directive-title">
      <div className="shell sheet-pad directives-grid">
        <div>
          <h2 id="directive-title" className="t-display-1">Make the science<br />louder than the hype.</h2>
          <p className="directive-note t-note">House rules, from Milim, Chief Capability Scout.</p>
        </div>
        <div>
          <ul className="directive-list">
            <li>Share the method. Let others inspect the work.</li>
            <li>Verify before you flex. Evidence beats vibes.</li>
            <li>Build safe, robust agents. Then publish the receipts.</li>
          </ul>
          <Link className="btn btn-ink" href="/research">Open the ledger <Icon name="arrow" /></Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <LatestPosts />
      <Ledger />
      <Labs />
      <Skills />
      <FieldManuals />
      <ThreeNames />
      <SkillHeaven />
      <SkillTree />
      <HouseRules />
      <HeroMilimBridge />
    </main>
  );
}
