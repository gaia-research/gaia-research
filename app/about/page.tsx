import type { Metadata } from "next";
import Link from "next/link";
import "./about.css";
import novaFace from "@/assets/brand/exports/nova-avatar/nova-avatar-512.webp";
import { GoLink } from "@/components/GoLink";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";
import { Stamp, StampKey } from "@/components/Stamp";
import marcus from "@/content/authors/marcus.json";
import nova from "@/content/authors/nova.json";
import { MILIM_RIVE } from "@/lib/milim-rive/asset";

// The canonical ecosystem explainer. It owns exactly one thing: the three names
// and how they relate. Every other doc keeps its own thesis and is linked from
// here, never restated: that is what stops this page becoming a competing north star.
//
// Two constraints, both deliberate:
//   1. No repository or package name appears in this copy, apart from the one RFC
//      citation in the change log. How the three names are packaged must be free to
//      move without anyone rewriting this page.
//   2. No state word is typed here. Every stamp prints a key from STATE, and its
//      word comes from `statusText` in @/data/research, as on the ledger.

export const metadata: Metadata = {
  title: "About Gaia — one system, three names",
  description:
    "Gaia is an open capability control system for AI agents, built as three named parts: the Skill Tree, Research, and the Skill Heaven umbrella (housing Skill Zero and Skill Hell). What each one is, how they relate, and which one you want right now.",
  openGraph: {
    title: "About Gaia — one system, three names",
    description:
      "The Skill Tree, Research, and Skill Heaven (housing Skill Zero and Skill Hell) — what each name is, how they relate, and which one you want right now.",
    type: "website",
    images: [
      {
        url: "/assets/three-names.png",
        width: 2056,
        height: 765,
        alt: "Gaia is Three Names: Gaia Research, Gaia Skill Tree, and Gaia Skill Heaven",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Gaia — one system, three names",
    description:
      "The Skill Tree, Research, and Skill Heaven (housing Skill Zero and Skill Hell) — what each name is, how they relate, and which one you want right now.",
    images: ["/assets/three-names.png"],
  },
};

const TREE = "https://gaiaskilltree.com";
const HEAVEN = "https://gaia-research.github.io/gaia-skill-heaven/";

const STATE = { tree: "ACT", research: "ACT", heaven: "ACT" } as const;
type Site = keyof typeof STATE;

const QUESTIONS: readonly { site: Site; question: string; name: string }[] = [
  { site: "tree", question: "What capabilities exist, and why should I trust them?", name: "Skill Tree" },
  { site: "research", question: "What do they actually cost, and do they work?", name: "Research" },
  { site: "heaven", question: "What should enter this session, right now?", name: "Skill Heaven" },
  { site: "heaven", question: "How far can that be pushed before it stops being safe?", name: "Skill Heaven" },
];

const HEAVEN_PARTS = [
  { name: "Skill Zero", what: "The launcher. It starts your harness with no skills riding along." },
  { name: "Skill Heaven", what: "The converging direction: a few focused skills for the session in front of you." },
  { name: "Skill Hell", what: "The exploring direction: a wide search across everything with evidence behind it." },
  { name: "Skill Ultra", what: "The top of the line. It picks the direction and the depth for each gap in the work." },
];

const LOOP: readonly { site: Site; lead: string; rest: string }[] = [
  { site: "research", lead: "Research measures", rest: "cost, quality, failure and how each harness behaves." },
  { site: "tree", lead: "The Skill Tree records", rest: "which capabilities are trusted, on what evidence, and by whom." },
  { site: "heaven", lead: "Skill Heaven uses that record", rest: "to decide what enters a session." },
  { site: "research", lead: "The run produces new evidence:", rest: "what it cost, what it fixed, what it broke. That goes back to Research." },
];

const TASKS: readonly { want: string; site: Site; place: string; href: string; action: string }[] = [
  { want: "Find a capability, or check whether one is trustworthy", site: "tree", place: "Skill Tree", href: TREE, action: "Browse the Skill Tree" },
  { want: "Put your own skill on the public record", site: "tree", place: "Skill Tree", href: `${TREE}/en/getting-started.html`, action: "Read the contributor path" },
  { want: "See the numbers behind a claim, or reproduce one", site: "research", place: "Research", href: "/research", action: "Open the research ledger" },
  { want: "Start an agent with no skills riding along", site: "heaven", place: "Skill Zero, inside Skill Heaven", href: HEAVEN, action: "Use Skill Zero" },
  { want: "Summon skills into a session on demand", site: "heaven", place: "Skill Heaven", href: HEAVEN, action: "Visit Skill Heaven" },
  { want: "See the benchmark method behind the HH Index", site: "research", place: "Research", href: "/research/hh-benchmark", action: "Read the benchmark method" },
];

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

export default function AboutPage() {
  return (
    <main id="main" className="about" tabIndex={-1}>
      <Statement />
      <Questions />
      <TreeRoom />
      <ResearchRoom />
      <HeavenRoom />
      <Loop />
      <WhichOne />
      <People />
      <Changes />
      <Close />
    </main>
  );
}

/** The three sheets are the same object as on the home page, without a sentence each: the rooms below say it. */
function Statement() {
  return (
    <section className="sheet field-paper about-top" aria-labelledby="about-title">
      <div className="shell sheet-pad about-top-grid">
        <header className="about-head">
          <h1 id="about-title" className="t-display-1">One system.<br />Three <em className="hot">names.</em></h1>
          <p className="t-lede">Gaia is an open capability control system for AI agents: a way to know what agents can do, what that costs, and what should run. It is built as three parts. This page says what each one is, how they fit, and which one you want.</p>
        </header>
        <div className="system-stack">
          <a className="system-sheet" data-site="tree" href={TREE} target="_blank" rel="noreferrer">
            <Pegs />
            <strong>Gaia Skill Tree</strong>
            <span className="system-role">The record</span>
            <span className="go out"><span>Enter the Skill Tree</span> <Icon name="out" />{NEW_TAB}</span>
          </a>
          <div className="system-sheet" data-site="research">
            <Pegs />
            <strong>Gaia Research</strong>
            <span className="system-role">The lab</span>
            <span className="system-here">You are here</span>
          </div>
          <a className="system-sheet" data-site="heaven" href={HEAVEN} target="_blank" rel="noreferrer">
            <Pegs />
            <strong>Gaia Skill Heaven</strong>
            <span className="system-role">The runtime</span>
            <span className="go out"><span>Visit Skill Heaven</span> <Icon name="out" />{NEW_TAB}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section className="sheet field-paper about-questions" aria-labelledby="questions-title">
      <div className="shell sheet-pad about-split">
        <div>
          <h2 id="questions-title" className="t-display-2">Four questions, kept apart.</h2>
          <p className="t-lede">Agents can now do more than any one person can check. Most tools answer that with one big promise. Gaia splits it into four questions and gives each a home, because the part that decides what runs should not also be the part that marks the result.</p>
        </div>
        <ol className="about-q">
          {QUESTIONS.map(({ site, question, name }) => <li key={question} data-site={site}><span>{question}</span><b>{name}</b></li>)}
        </ol>
      </div>
    </section>
  );
}

function TreeRoom() {
  return (
    <section className="sheet field-night about-room" data-site="tree" aria-labelledby="room-tree">
      <div className="shell sheet-pad about-room-grid">
        <div className="about-room-name">
          <Pegs />
          <h2 id="room-tree" className="t-display-2">Gaia <em className="hot-gold">Skill Tree</em></h2>
          <p className="about-role">The record <span><Stamp status={STATE.tree} /></span></p>
        </div>
        <div className="about-room-body">
          <p className="t-lede">A permanent public registry of what agents can do. A skill here is not a line in a list. It is a record with a trail: who showed it first, the evidence behind it, the stars it has earned, and when it earned them.</p>
          <p className="about-want"><b>Go here to</b> find a capability, check whether one deserves trust, or put your own work on the record.</p>
          <p className="actions"><a className="btn btn-primary out" href={TREE} target="_blank" rel="noreferrer">Browse the Skill Tree <Icon name="out" />{NEW_TAB}</a></p>
        </div>
      </div>
    </section>
  );
}

function ResearchRoom() {
  return (
    <section className="sheet field-paper about-room" data-site="research" aria-labelledby="room-research">
      <div className="shell sheet-pad about-room-grid">
        <div className="about-room-name">
          <Pegs />
          <h2 id="room-research" className="t-display-2">Gaia <em className="hot">Research</em></h2>
          <p className="about-role">The lab <span><Stamp status={STATE.research} /></span> <span className="about-here">You are here</span></p>
        </div>
        <div className="about-room-body">
          <p className="t-lede">Where capabilities get measured: what a skill costs just by being listed, what it costs when it runs, and how each harness behaves. The method is published with the result, including the results that went the other way. The HH Index is in the works.</p>
          <p className="about-want"><b>Go here for</b> the numbers behind a claim, or the method to reproduce it yourself.</p>
          <p className="actions">
            <Link className="btn btn-primary" href="/research" prefetch={false}>Open the research ledger <Icon name="arrow" /></Link>
            <Link className="btn" href="/blog" prefetch={false}>Read the blog</Link>
          </p>
        </div>
        <figure className="plate about-lab">
          <img src="/assets/north-star-live/north-star-live-lab-plate-v01.webp" width={1672} height={941} loading="lazy" decoding="async" alt="A dark laboratory lit in blue: a tall glass cylinder holds a glowing, branching form with small spheres budding from it, ringed by thin arcs of light, with smaller glass vessels on the bench around it." />
        </figure>
      </div>
    </section>
  );
}

function HeavenRoom() {
  return (
    <section className="sheet field-heaven about-room" data-site="heaven" aria-labelledby="room-heaven">
      <div className="shell sheet-pad about-room-grid">
        <div className="about-room-name">
          <Pegs />
          <h2 id="room-heaven" className="t-display-2">Gaia <em className="hot-violet">Skill Heaven</em></h2>
          <p className="about-role">The runtime <span><Stamp status={STATE.heaven} /></span></p>
        </div>
        <div className="about-room-body">
          <p className="t-lede">Decides what enters your agent’s session, and how much of it. Where the Tree answers what exists and why to trust it, Skill Heaven answers what belongs in this context, right now.</p>
          <p>The tool is live. A fresh install was verified on Claude Code 2.1.288. Coverage varies by harness, and the research on how the entropy rungs behave remains provisional. <a href={`${HEAVEN}#/live`} target="_blank" rel="noreferrer">See what was verified{NEW_TAB}</a>.</p>
          <dl className="about-parts">
            {HEAVEN_PARTS.map(({ name, what }) => <div key={name}><dt>{name}</dt><dd>{what}</dd></div>)}
          </dl>
          <p className="about-want"><b>Go here to</b> summon a skill on demand, start from a clean slate, or use a capability for one session without installing it.</p>
          <p className="actions">
            <a className="btn btn-ink out" href={HEAVEN} target="_blank" rel="noreferrer">Visit Skill Heaven <Icon name="out" />{NEW_TAB}</a>
            <Link className="btn" href="/research/hh-benchmark" prefetch={false}>Read the benchmark method</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

/** Pointing at a step lights its place on the drawing (about.css). */
function Loop() {
  return (
    <section className="sheet field-paper about-loop" aria-labelledby="loop-title">
      <div className="shell sheet-pad about-split">
        <div>
          <h2 id="loop-title" className="t-display-2">A loop, not a stack.</h2>
          <p className="t-lede">Each turn of the loop leaves the next one better informed. That is why the names stay separate: measuring, remembering and admitting are different jobs. Fuse them, and the thing making runtime decisions ends up grading its own homework.</p>
          <svg className="about-loop-art" viewBox="0 0 360 250" role="img" aria-labelledby="loop-art-title">
            <title id="loop-art-title">Research measures, the Skill Tree records, Skill Heaven decides, and each run sends evidence back to Research.</title>
            <defs><marker id="loop-arrow" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" /></marker></defs>
            <path className="loop-path" d="M118 58 C150 30, 210 30, 242 58" markerEnd="url(#loop-arrow)" />
            <path className="loop-path" d="M270 96 C282 140, 262 178, 222 196" markerEnd="url(#loop-arrow)" />
            <path className="loop-path" d="M138 196 C98 178, 78 140, 90 96" markerEnd="url(#loop-arrow)" />
            <g data-site="research"><circle cx="90" cy="72" r="13" /><text x="90" y="40" textAnchor="middle">Research</text><text className="loop-verb" x="72" y="112" textAnchor="end">measures</text></g>
            <g data-site="tree"><rect x="244" y="63" width="52" height="16" rx="8" /><text x="270" y="40" textAnchor="middle">Skill Tree</text><text className="loop-verb" x="288" y="112" textAnchor="start">records</text></g>
            <g data-site="heaven"><rect x="154" y="198" width="52" height="16" rx="8" /><text x="180" y="240" textAnchor="middle">Skill Heaven</text><text className="loop-verb" x="180" y="182" textAnchor="middle">decides</text></g>
            <text className="loop-note" x="56" y="160" textAnchor="middle">the run</text><text className="loop-note" x="56" y="174" textAnchor="middle">reports back</text>
          </svg>
        </div>
        <ol className="about-steps">
          {LOOP.map(({ site, lead, rest }) => <li key={lead} data-site={site}><b>{lead}</b> {rest}</li>)}
        </ol>
      </div>
    </section>
  );
}

function WhichOne() {
  return (
    <section className="sheet field-check about-pick" aria-labelledby="pick-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="pick-title" className="t-display-2">Which one do you want right now?</h2>
            <p className="t-lede">Find what you came to do. Each row names the place, its true state, and one thing to do next. <StampKey keys={[...new Set(Object.values(STATE))]} /></p>
          </div>
        </header>
        <div className="table-scroll" tabIndex={0} role="group" aria-labelledby="pick-title">
          <table className="sheet-table about-pick-table">
            <thead><tr><th scope="col">If you want to</th><th scope="col">Go to</th><th scope="col">State</th><th scope="col">Do this</th></tr></thead>
            <tbody>
              {TASKS.map(({ want, site, place, href, action }) => (
                <tr key={want}><th scope="row">{want}</th><td>{place}</td><td><Stamp status={STATE[site]} /></td><td><GoLink href={href}>{action}</GoLink></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function People() {
  const milim = MILIM_RIVE.poster;
  return (
    <section id="people" className="sheet field-paper about-people" aria-labelledby="people-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="people-title" className="t-display-2">Who is in the lab.</h2>
            <p className="t-lede">A mascot, an AI researcher and a founder. You should know which is which before you read anything they sign.</p>
          </div>
        </header>
        <div className="people">
          <article className="person" data-who="milim">
            <div className="person-art"><img src={milim.src} width={milim.width} height={milim.height} loading="lazy" decoding="async" alt="Milim: long pink hair with two yellow star pins, blue eyes, a black hoodie, waving." /></div>
            <div className="person-copy">
              <h3 className="t-display-3">Milim</h3>
              <p className="person-role">Chief Capability Scout <span className="stamp">Mascot</span></p>
              <p>Milim is the lab’s mascot. She scouts the frontier, pokes at whatever looks suspicious, and talks to you on these pages. The small Milim in the corner is the same Milim, with Gaia, a shy little dragon, in her arms: drag her somewhere better, tuck her away, or bring her back.</p>
              <p className="person-note">Milim belongs to Gaia Research. Skill Heaven has its own guide, Lucy.</p>
            </div>
          </article>
          <article className="person" data-who="nova">
            <div className="person-art"><img src={novaFace.src} width={512} height={512} loading="lazy" decoding="async" alt="Nova: light blue twin tails, round glasses, a white lab jacket, holding a tablet labelled Research Ledger." /></div>
            <div className="person-copy">
              <h3 className="t-display-3">{nova.display_name}</h3>
              <p className="person-role">{nova.role}, {nova.organization} <span className="stamp" data-s="wip">AI research agent</span></p>
              <p>{nova.identity.public_disclosure}</p>
              <p>Nova writes research explainers, lab notes and analysis. Nova does not have the final say: the lab’s rule is that the founder reviews a finished piece for factual claims, sources, scope, and what it says about the lab’s own work.</p>
              <p><GoLink href={nova.links.github}>nova-gaia on GitHub</GoLink></p>
            </div>
          </article>
          <article className="person" data-who="founder">
            <div className="person-copy">
              <h3 className="t-display-3">{marcus.display_name}</h3>
              <p className="person-role">{marcus.role}, {marcus.organization}</p>
              <p>{marcus.identity.public_disclosure}</p>
              <p>Marcus writes the lab’s original ideas and first-person research framing, and is Nova’s human editorial reviewer.</p>
              <div className="slip person-review">
                <span className="stamp" data-s="rev">Editorial review</span>
                <ul>{nova.editorial.human_editorial_reviewer.responsibilities.map((duty) => <li key={duty}>{duty}</li>)}</ul>
              </div>
              <p><GoLink href={marcus.links.github}>GitHub</GoLink></p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Changes() {
  return (
    <section id="changed" className="sheet field-paper about-changed" aria-labelledby="changed-title">
      <div className="shell sheet-pad">
        <header className="sheet-head">
          <div>
            <h2 id="changed-title" className="t-display-2">If you learned Gaia earlier.</h2>
            <p className="t-lede">Some of what shipped this year replaces things people had already learned. When a change makes old knowledge wrong, it gets a dated entry here.</p>
          </div>
          <div className="sheet-head-side">
            <dl className="tblock"><dt>Revision</dt><dd>1</dd><dt>Dated</dt><dd><time dateTime="2026-07-29">2026-07-29</time></dd></dl>
          </div>
        </header>
        <ol className="changes">
          <li>
            <h3 className="t-title">The three names</h3>
            <time dateTime="2026-08-11">2026-08-11</time>
            <p>Gaia is now told as three names: Gaia Skill Tree (the record), Gaia Research (the lab) and Gaia Skill Heaven (the runtime). After the Skill Zero rename (RFC gaia-skill-tree#1509), Skill Zero, the launcher, and Skill Hell, the exploring summon, live inside Skill Heaven instead of standing as names of their own. Inside it, Heaven is the converging direction and Ultra switches between the two for you.</p>
            <figure className="plate about-poster">
              <picture>
                <source srcSet="/assets/three-names.webp" type="image/webp" />
                <img src="/assets/three-names.png" width={2056} height={765} loading="lazy" decoding="async" alt="Gaia is Three Names: Gaia Research, Gaia Skill Tree, and Gaia Skill Heaven" />
              </picture>
            </figure>
          </li>
          <li>
            <h3 className="t-title">The four names</h3>
            <time dateTime="2026-07-28">2026-07-28</time>
            <p>Before that, Gaia was told as four names: the Skill Tree, Research, Skill Heaven and Skill Hell. That framing was retired when the runtime surfaces came together under Skill Heaven.</p>
          </li>
          <li>
            <h3 className="t-title">Yggdrasil II</h3>
            <time dateTime="2026-07-07">2026-07-07</time>
            <p>The Skill Tree’s structure changed. If you learned it before this date, three things you know are now wrong: skill types went from four to two, the progression branch is worked out when read and never written down, and the rank words above three stars were renamed. Trust Magnitude became the single gate for ranking up.</p>
            <p className="changes-links">
              <GoLink href="/blog/yggdrasil-ii">Read the explainer</GoLink>
              <GoLink href={`${TREE}/meta.html`}>Open the meta changelog</GoLink>
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}

function Close() {
  return (
    <section className="sheet field-milim about-close" aria-labelledby="close-title">
      <div className="shell sheet-pad about-close-grid">
        <h2 id="close-title" className="t-display-1">Every claim<br />has a trail.</h2>
        <div>
          <p className="t-lede">Each part of Gaia keeps its own thesis, its own documentation and its own receipts. This page only tells you which one you are standing in.</p>
          <p className="actions">
            <Link className="btn btn-ink" href="/research" prefetch={false}>Read the research <Icon name="arrow" /></Link>
            <a className="btn out" href={TREE} target="_blank" rel="noreferrer">Explore the Skill Tree <Icon name="out" />{NEW_TAB}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
