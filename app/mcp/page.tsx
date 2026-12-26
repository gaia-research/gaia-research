import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./mcp.css";
import { CopyButton } from "@/components/CopyButton";
import { Icon } from "@/components/Icon";
import { InstallMethods, InstallTabs, MethodLink } from "@/components/mcp/InstallTabs";
import { SummonStack } from "@/components/mcp/SummonStack";
import { packageName } from "@/data/mcp";

// The notice of a move, then the documentation for what replaced the package.
// Someone arrives here for one of two reasons: they used the old package, or they
// want to try summoning. The first screen answers the first reader and points the
// second one down the page.

const TITLE = "Gaia MCP has moved";
const DESCRIPTION =
  "The standalone npm packages are deprecated. Summoning now ships inside the Skill Heaven Agent Plugin, which brings its own MCP server. In Claude Code, one command replaces the old setup.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
};

const HEAVEN = "https://gaia-research.github.io/gaia-skill-heaven/";
const PLUGIN = "skill-heaven@gaia-skill-heaven";
const PLUGIN_INSTALL = `claude plugin install ${PLUGIN}`;
const LAUNCHER_INSTALL = `curl -fsSL ${HEAVEN}install.sh | sh`;
const LAUNCHER_INSTALL_WINDOWS = `irm ${HEAVEN}install.ps1 | iex`;
const LAUNCHERS = ["claude-zero", "pi-zero", "codex-zero", "hermes-zero", "grok-zero"];
const CLIENT_CONFIG = `{
  "mcpServers": {
    "skill-heaven": {
      "command": "node",
      "args": ["<path-to-skill-heaven>/packages/skill-summon/bin/skill-summon.mjs"]
    }
  }
}`;

const CHANGES: readonly { question: string; before: ReactNode; now: ReactNode }[] = [
  {
    question: "How it runs",
    before: <>A separate <code>npx</code> process on every invocation.</>,
    now: "The MCP server is bundled in the plugin. There is no extra binary to fetch.",
  },
  {
    question: "What it touches",
    before: "Your global editor config, plus background daemon state that persisted.",
    now: "The session. A skill enters context when asked for, and nothing is written to your repository.",
  },
  {
    question: "What you work with",
    before: "Four tools, exposed all the time.",
    now: <>One command, <code>/summon</code>, across the whole line from Skill Zero to Heaven, Hell and Ultra.</>,
  },
  {
    question: "What it depends on",
    before: "The npm registry, with its downtime and version drift.",
    now: <>Its own bundled server, with no <code>npx</code> download.</>,
  },
];

const RUNGS = [
  { name: "zero", band: "zero" }, { name: "low", band: "heaven" }, { name: "med", band: "heaven" }, { name: "high", band: "hell" },
  { name: "xhigh", band: "hell" }, { name: "max", band: "hell" }, { name: "ultra", band: "ultra" },
];
const BANDS = [
  { band: "zero", name: "Skill Zero", what: "Starts with no skills. You summon by hand." },
  { band: "heaven", name: "Heaven", what: "Converges on the few skills the work needs." },
  { band: "hell", name: "Hell", what: "Explores a wider spread of skills." },
  { band: "ultra", name: "Ultra", what: "Picks for you, gap by gap." },
];

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

/** A command with its copy button. A shell command shows a prompt, which is never copied. */
function Command({ text, label, shell = false }: { text: string; label: string; shell?: boolean }) {
  return (
    <div className="cmd">
      <code>{shell && <span className="mcp-prompt" aria-hidden="true">$ </span>}{text}</code>
      <CopyButton text={text} aria-label={label} />
    </div>
  );
}

const pluginInstall = <Command text={PLUGIN_INSTALL} label="Copy the Claude Code install command" shell />;
const summon = <Command text={'/summon "topic"'} label="Copy the summon command" />;

const METHODS = [
  {
    id: "plugin",
    label: "Claude Code plugin",
    panel: (
      <>
        <p className="t-read">The recommended way in. It installs into Claude Code and sets up the bundled summon server for you.</p>
        <ol className="mcp-steps">
          <li><p>Run this in a terminal.</p>{pluginInstall}</li>
          <li><p>Open any Claude Code session and name what you need.</p>{summon}</li>
        </ol>
      </>
    ),
  },
  {
    id: "launcher",
    label: "Launchers",
    panel: (
      <>
        <p className="t-read">Five standalone commands, one per harness. Each opens its harness at Skill Zero, with no skills loaded.</p>
        <ul className="mcp-doors" aria-label="The five launchers">{LAUNCHERS.map((name) => <li key={name}><code>{name}</code></li>)}</ul>
        <ol className="mcp-steps">
          <li>
            <p>Install all five from a shell.</p>
            <Command text={LAUNCHER_INSTALL} label="Copy the install command for macOS and Linux" shell />
            <p>On Windows, use PowerShell.</p>
            <Command text={LAUNCHER_INSTALL_WINDOWS} label="Copy the install command for Windows PowerShell" />
          </li>
          <li><p>Start your harness with its launcher, then name what you need.</p>{summon}</li>
        </ol>
      </>
    ),
  },
  {
    id: "manual",
    label: "Your own client",
    panel: (
      <>
        <p className="t-read">Building on another MCP harness? Connect it to the server that ships with Skill Heaven.</p>
        <ol className="mcp-steps">
          <li>
            <p>Add this to your client’s MCP configuration. Replace <code>&lt;path-to-skill-heaven&gt;</code> with your local copy.</p>
            <div className="code-block">
              <div className="code-block-head"><span>JSON</span><CopyButton text={CLIENT_CONFIG} aria-label="Copy the MCP client configuration" /></div>
              <pre tabIndex={0} role="region" aria-label="MCP client configuration"><code>{CLIENT_CONFIG}</code></pre>
            </div>
          </li>
          <li><p>Then summon by topic.</p>{summon}</li>
        </ol>
      </>
    ),
  },
];

export default function McpPage() {
  return (
    <main id="main" className="mcp" tabIndex={-1}>
      <InstallMethods initial="plugin">
        <Notice />
        <WhatChanged />
        <Install />
      </InstallMethods>
      <Summoning />
      <Exits />
    </main>
  );
}

function Notice() {
  return (
    <section className="sheet field-heaven mcp-top" aria-labelledby="mcp-title">
      <div className="shell mcp-hero">
        <div className="mcp-hero-copy">
          <h1 id="mcp-title" className="t-display-1">Gaia MCP has moved into <em className="hot-violet">Skill&nbsp;Heaven.</em></h1>
          <p className="t-lede">{DESCRIPTION}</p>
          <div className="mcp-hero-install">
            {pluginInstall}
            <div className="actions">
              <a className="btn btn-primary out" href={HEAVEN} target="_blank" rel="noreferrer">Read the migration guide <Icon name="out" />{NEW_TAB}</a>
              <MethodLink className="btn" href="#mcp-install" method="launcher">I don’t use Claude Code <Icon name="down" /></MethodLink>
            </div>
          </div>
          <p className="mcp-newcomer">Never used the old package? <a className="link" href="#mcp-summon">See what summoning does</a></p>
        </div>

        <aside className="mcp-move field-check" aria-labelledby="mcp-move-title">
          <p id="mcp-move-title" className="t-title">Change of address</p>
          <dl>
            <div data-row="old"><dt>Was, on npm</dt><dd><code>{packageName}</code></dd><dd><code>skill-hell</code></dd></div>
            <div data-row="new"><dt>Now, a plugin</dt><dd><code>skill-heaven<wbr />@gaia-skill-heaven</code></dd></div>
            <div><dt>Deprecated on npm</dt><dd><time dateTime="2026-08-19">19 August 2026</time></dd></div>
          </dl>
          <span className="stamp mcp-moved" aria-hidden="true">Moved</span>
        </aside>
      </div>
    </section>
  );
}

/** The roles are spelled out because on a phone the table is laid out as blocks, which drops them. */
function WhatChanged() {
  return (
    <section id="mcp-changes" className="sheet field-paper mcp-section" aria-labelledby="mcp-changes-title">
      <div className="shell">
        <header className="mcp-head">
          <h2 id="mcp-changes-title" className="t-display-3">What changed for you</h2>
          <p className="t-lede">The old package ran as a separate process beside your agent. The plugin lives inside it, and a skill stays for one session.</p>
        </header>
        <table className="sheet-table mcp-diff" role="table">
          <caption className="sr-only">The standalone package compared with the Skill Heaven plugin</caption>
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" />
              <th role="columnheader" scope="col"><span className="mcp-diff-name">Standalone package</span><code>{packageName}</code><span className="stamp" data-s="dep">Deprecated</span></th>
              <th role="columnheader" scope="col" data-side="new"><span className="mcp-diff-name">Skill Heaven plugin</span><code>{PLUGIN}</code><span className="stamp">Current, recommended</span></th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {CHANGES.map(({ question, before, now }) => (
              <tr key={question} role="row"><th role="rowheader" scope="row">{question}</th><td role="cell" data-label="Before">{before}</td><td role="cell" data-label="Now">{now}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Install() {
  return (
    <section id="mcp-install" className="sheet field-paper mcp-section" aria-labelledby="mcp-install-title">
      <div className="shell mcp-install">
        <header className="mcp-head">
          <h2 id="mcp-install-title" className="t-display-3">Install it where you work</h2>
          <p className="t-lede">On Claude Code, take the plugin. Everywhere else, take a launcher, or point your own client at the bundled server.</p>
        </header>
        <InstallTabs methods={METHODS} />
      </div>
    </section>
  );
}

function Summoning() {
  return (
    <section id="mcp-summon" className="sheet field-paper mcp-section" aria-labelledby="mcp-summon-title">
      <div className="shell">
        <div className="mcp-how">
          <SummonStack />
          <div className="mcp-how-copy">
            <h2 id="mcp-summon-title" className="t-display-3">One skill, one session, nothing installed</h2>
            <p className="t-lede">An installed skill sits in every session, needed or not. A summoned one arrives when you ask for it and leaves when the session ends.</p>
            <ol className="mcp-trip">
              <li><b>You name a topic.</b> Type <code>/summon</code> and what the work needs.</li>
              <li><b>The plugin looks it up.</b> Its bundled server reads the Gaia registry, the public record of skills.</li>
              <li><b>One skill enters context.</b> Your agent can use it for this session. Your repository has no new files.</li>
            </ol>
          </div>
        </div>

        <div className="line mcp-line" role="group" aria-labelledby="mcp-line-title">
          <h3 id="mcp-line-title" className="t-title">Who does the choosing is up to you</h3>
          <p className="mcp-line-note">The summon is the same everywhere. What differs is how widely it looks and who picks. Seven rungs, one line, and no rung carries a count.</p>
          <ol className="line-rungs">{RUNGS.map(({ name, band }) => <li key={name} data-band={band}><code>{name}</code></li>)}</ol>
          <dl className="line-bands">{BANDS.map(({ band, name, what }) => <div key={band} data-band={band}><dt>{name}</dt><dd>{what}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
}

function Exits() {
  return (
    <section id="mcp-next" className="sheet field-heaven mcp-next" aria-labelledby="mcp-next-title">
      <div className="shell mcp-next-shell">
        <div>
          <h2 id="mcp-next-title" className="t-display-2">The rest is next door.</h2>
          <p className="t-lede">Research proves it, the registry records it, Skill Heaven runs it. Three rooms, one house.</p>
        </div>
        <ul className="mcp-exits">
          <li><a href={HEAVEN} target="_blank" rel="noreferrer"><span><b>Skill Heaven</b><span>Full documentation, the migration guide and every launcher.</span></span><Icon name="out" />{NEW_TAB}</a></li>
          <li><Link href="/about" prefetch={false}><span><b>About Gaia</b><span>How the lab, the registry and the runtime fit together.</span></span><Icon name="arrow" /></Link></li>
        </ul>
      </div>
    </section>
  );
}
