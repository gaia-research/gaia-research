import type { CSSProperties, ReactNode } from "react";

const NODES = [[118, 344], [92, 378], [214, 382], [226, 346], [172, 338], [142, 390], [252, 366], [78, 358]] as const;
const SKILL_AT = [361, 211, 61];

/** The three peg holes of one sheet. */
function Holes({ y, night = false }: { y: number; night?: boolean }) {
  return (
    <g className={night ? "mcp-holes is-night" : "mcp-holes"}>
      <rect x="96" y={y - 3} width="24" height="6" rx="3" /><ellipse cx="185" cy={y} rx="6" ry="4" /><rect x="250" y={y - 3} width="24" height="6" rx="3" />
    </g>
  );
}

function Label({ at, wire = false, children }: { at: string; wire?: boolean; children: ReactNode }) {
  return <li className={wire ? "is-wire" : undefined} style={{ "--at": at } as CSSProperties}>{children}</li>;
}

/** Three sheets on the same pegs: agent, plugin, registry. */
export function SummonStack() {
  return (
    <figure className="mcp-stack" aria-label="Three layers joined by one line: the Gaia registry at the bottom, the Skill Heaven plugin in the middle, your agent on top. A summon carries one skill up through them.">
      <svg viewBox="0 0 320 420" aria-hidden="true" focusable="false">
        <g className="mcp-plane" data-plane="tree">
          <path className="mcp-plane-sheet" d="M70 320H300L250 402H20Z" />
          <path className="mcp-tree-lines" d="M160 361 118 344M160 361 92 378M160 361 214 382M160 361 226 346M118 344 172 338M92 378 142 390M214 382 142 390M226 346 172 338M226 346 252 366M214 382 252 366M118 344 78 358M78 358 92 378" />
          <g className="mcp-tree-dots">{NODES.map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" />)}</g>
        </g>
        <g className="mcp-plane" data-plane="plugin"><path className="mcp-plane-sheet" d="M70 170H300L250 252H20Z" /></g>
        <g className="mcp-plane" data-plane="agent">
          <path className="mcp-plane-sheet" d="M70 20H300L250 102H20Z" />
          <path className="mcp-agent-lines" d="M73 48H132M66 60H118M58 73H132M190 60H250M184 73H226" />
        </g>
        <path className="mcp-reg" d="M108 102V180M185 102V180M262 84V180M108 252V330M185 252V330M262 234V330" />
        <Holes y={30} /><Holes y={180} /><Holes y={330} night />
        <path className="mcp-wire" pathLength="1" d="M160 361V252" />
        <path className="mcp-wire" pathLength="1" d="M160 211V102" data-i="2" />
        <g className="mcp-skill">{SKILL_AT.map((y) => <circle key={y} cx="160" cy={y} r="6" />)}</g>
        <path className="mcp-leader" d="M276 61H320M168 136H320M276 211H320M276 361H320" />
      </svg>
      <ol className="mcp-stack-labels">
        <Label at="14.5%"><b>Your agent</b><span>Claude Code</span><span>pi</span><span>Codex</span></Label>
        <Label at="32.4%" wire><code>/summon</code></Label>
        <Label at="50.2%"><b>Skill Heaven plugin</b><span>bundled stdio MCP</span></Label>
        <Label at="86%"><b>Gaia registry</b><span>gaiaskilltree.com</span></Label>
      </ol>
    </figure>
  );
}
