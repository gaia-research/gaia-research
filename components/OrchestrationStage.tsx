import type { ReactNode } from "react";

// The simulator's drawing, once wide and once tall. Ink is structure, pink is
// the live path, green and red say how it turned out.

export interface StageBadges {
  cache: string;
  tokens: string;
  cost: string;
  passRate: string;
}

interface StageProps {
  scenario: "naive-swarm" | "level-a" | "level-b";
  badges: StageBadges;
  /** Colour of the scenario's own badges, and its version for lettering. */
  accent: string;
  accentText: string;
  beatIndex: number;
  /** What the current beat has cost so far. */
  spend: string;
  /** Pulses travel along the paths; otherwise they rest halfway. */
  moving: boolean;
}

const TEXT = {
  ink: "var(--ink)",
  soft: undefined, // the stylesheet's default
  blue: "var(--tx-blue)",
  red: "var(--tx-red)",
} as const;

type Tone = keyof typeof TEXT;

function Label({ x, y, size, weight, tone = "soft", mid, fill, children }: {
  x: number;
  y: number;
  size: number;
  weight?: 700 | 800;
  tone?: Tone;
  mid?: boolean;
  fill?: string;
  children: ReactNode;
}) {
  return (
    <text x={x} y={y} fill={fill ?? TEXT[tone]} fontSize={size} fontWeight={weight} textAnchor={mid ? "middle" : undefined}>
      {children}
    </text>
  );
}

function Box({ x, y, w, h, rx, line, width = 1, fill = "var(--paper)" }: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  rx: number;
  line?: string;
  width?: number;
  fill?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={line} strokeWidth={line && width} />;
}

const MARKS = {
  check: "M1.5 6.5l3 3 6-7",
  cross: "M2 2l8 8M10 2l-8 8",
  warning: "M6 1.2l5.2 9.4H.8zM6 4.8v2.6M6 9v.1",
} as const;

/** A drawn tick, cross or warning, standing on the baseline of the label it opens. */
function Mark({ kind, x, y, size, tone = "soft" }: { kind: keyof typeof MARKS; x: number; y: number; size: number; tone?: Tone }) {
  return (
    <path
      d={MARKS[kind]}
      transform={`translate(${x} ${y - size * 0.86}) scale(${size / 12})`}
      fill="none"
      stroke={TEXT[tone] ?? "var(--ink-2)"}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

const Path = ({ d, line, width, opacity, dash, flow }: {
  d: string;
  line: string;
  width: number;
  opacity?: number;
  dash?: string;
  flow?: "forward" | "return" | "chaos";
}) => (
  <path
    d={d}
    fill="none"
    stroke={line}
    strokeWidth={width}
    strokeOpacity={opacity}
    strokeDasharray={dash}
    className={flow && `omh-stream-${flow}`}
  />
);

/** A pulse on a path, or its resting place while nothing moves. */
function Pulse({ moving, path, rest, r, fill, dur, begin }: {
  moving: boolean;
  path: string;
  rest?: readonly [cx: number, cy: number, r: number];
  r: number;
  fill: string;
  dur: string;
  begin?: string;
}) {
  if (!moving) return rest ? <circle cx={rest[0]} cy={rest[1]} r={rest[2]} fill={fill} /> : null;
  return (
    <circle r={r} fill={fill}>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={path} />
    </circle>
  );
}

const PINK = "var(--pink)";
const BLUE = "var(--blue)";
const RED = "var(--fig-red)";
const GREEN = "var(--fig-green)";
const GREY = "var(--ink-3)";

/* ── Wide: 760 by 390 ───────────────────────────────────────────────────── */

const SWARM_WORKERS = [
  { y: 58, label: "Worker 1 · Auth", dump: "+45k diff dump", dur: "1.9s" },
  { y: 136, label: "Worker 2 · Schema", dump: "+38k raw stdout", dur: "2.2s" },
  { y: 214, label: "Worker 3 · API", dump: "+42k chat log", dur: "1.7s" },
  { y: 292, label: "Worker 4 · UI", dump: "+35k retry trace", dur: "2.4s" },
] as const;

const CHATTER = [
  "M 555 58 C 500 110, 500 130, 555 136",
  "M 555 136 C 500 175, 500 195, 555 214",
  "M 555 214 C 500 250, 500 270, 555 292",
] as const;

function SwarmWide({ beatIndex, spend, moving }: Pick<StageProps, "beatIndex" | "spend" | "moving">) {
  return (
    <>
      {CHATTER.map((d) => <Path key={d} d={d} line={GREY} width={1.3} opacity={0.5} flow="chaos" />)}
      <Path d="M 650 58 C 705 130, 705 220, 650 292" line={RED} width={1.4} opacity={0.45} flow="chaos" />

      {SWARM_WORKERS.map((worker, i) => {
        const out = `M 265 168 C 370 168, 415 ${worker.y}, 530 ${worker.y}`;
        const back = `M 530 ${worker.y} C 415 ${worker.y}, 370 168, 265 168`;
        const middle = (168 + worker.y) / 2;
        return (
          <g key={worker.label}>
            <Path d={out} line="var(--fig-red-soft)" width={3} opacity={0.55} />
            <Path d={out} line={i % 2 ? GREY : RED} width={2.4} flow="chaos" />
            <Pulse moving={moving} path={back} rest={[395, middle, 4.5]} r={5.5} fill={RED} dur={worker.dur} />
            <Pulse moving={moving} path={out} r={3.5} fill={GREY} dur={worker.dur} begin="0.8s" />
            <g transform={`translate(${355 + (i % 2) * 32}, ${middle - 11})`}>
              <Box w={104} h={20} rx={10} line={RED} width={1.1} />
              <Label x={52} y={13.5} size={9.5} weight={700} tone="red" mid>{worker.dump}</Label>
            </g>
            <g transform={`translate(530, ${worker.y - 24})`}>
              <Box w={196} h={48} rx={8} line={beatIndex === 2 ? RED : GREY} width={1.5} />
              <circle cx="18" cy="18" r="5" fill={RED} />
              <Label x={30} y={21} size={11.5} weight={700} tone="ink">{worker.label}</Label>
              <Label x={18} y={37} size={9.5}>Shared worktree · 100k copy</Label>
            </g>
          </g>
        );
      })}

      <g transform="translate(36, 98)">
        <Box w={229} h={140} rx={11} line={RED} width={2} />
        <Box x={14} y={12} w={136} h={20} rx={4} fill="var(--fig-red-wash)" />
        <Label x={22} y={25.5} size={9.5} weight={800} tone="red">ROOT COORDINATOR</Label>
        <Label x={14} y={52} size={14.5} weight={800} tone="ink">Context: 100k+ Tokens</Label>
        <Label x={14} y={71} size={11}>5m TTL expired during wait</Label>
        <Box x={14} y={84} w={201} h={42} rx={6} line={RED} width={1.2} />
        <Label x={24} y={101} size={10} weight={800} tone="red">COLD RE-PREFILL: 25× WRITE</Label>
        <Label x={24} y={117} size={11} weight={700}>Spend: {spend} · Pass: Low</Label>
      </g>

      <g transform="translate(36, 318)">
        <Box w={690} h={30} rx={6} line={RED} width={1.4} />
        <Mark kind="warning" x={95.5} y={19.5} size={11} tone="red" />
        <Label x={352.2} y={19.5} size={11} weight={800} tone="red" mid>
          COLD CACHE EVICTION (25× WRITE SURCHARGE) · QUADRATIC CHATTER &amp; MERGE CONFLICTS
        </Label>
      </g>
    </>
  );
}

const DOCK = "M 208 172 C 235 172, 245 172, 268 172";
const PATCH = "M 478 142 C 512 118, 535 118, 566 142";
const PASS = "M 566 202 C 535 226, 512 226, 478 202";

function SingleWide({ moving }: Pick<StageProps, "moving">) {
  return (
    <>
      <Path d={DOCK} line={PINK} width={2.5} flow="forward" />
      <Pulse moving={moving} path={DOCK} rest={[238, 172, 4]} r={4.5} fill={PINK} dur="1.6s" />

      <g transform="translate(34, 118)">
        <Box w={174} h={108} rx={10} line={BLUE} width={1.6} />
        <Box x={12} y={12} w={96} h={19} rx={4} fill="var(--blue-wash)" />
        <Label x={20} y={25} size={9.5} weight={800}>SKILL CARTRIDGE</Label>
        <Label x={12} y={50} size={14} weight={800} tone="ink">SKILL.md</Label>
        <Label x={12} y={69} size={11}>Domain rules &amp; AST guardrails</Label>
        <Label x={12} y={90} size={10} weight={700} tone="blue">Docked · +1.8k tokens</Label>
      </g>

      <g transform="translate(268, 94)">
        <Box w={210} h={152} rx={12} line="var(--ink)" width={2.2} />
        <Box x={16} y={14} w={178} h={22} rx={5} fill="var(--fig-green-wash)" />
        <Label x={105} y={28.5} size={10} weight={800} mid>LEVEL A · SINGLE AGENT LOOP</Label>
        <Label x={105} y={60} size={15.5} weight={800} tone="ink" mid>Focused Working Context</Label>
        <Label x={105} y={80} size={11} mid>22k tokens · 0 subagent handoffs</Label>
        <Box x={18} y={94} w={174} h={42} rx={6} line={GREEN} width={1.2} />
        <Label x={105} y={111} size={10.5} weight={800} mid>WARM CACHE: 0.10× READ</Label>
        <Label x={105} y={127} size={11} weight={700} tone="ink" mid>Spend: ~$0.15 · Pass: 100%</Label>
      </g>

      <Path d={PATCH} line={PINK} width={2.4} flow="forward" />
      <Label x={522} y={118} size={9.5} weight={700} mid>patch diff</Label>
      <Path d={PASS} line={GREEN} width={2.4} flow="forward" />
      <Label x={522} y={234} size={9.5} weight={700} mid>PASS (18ms)</Label>
      <Pulse moving={moving} path={PATCH} rest={[522, 126, 4]} r={4.5} fill={PINK} dur="1.4s" />
      <Pulse moving={moving} path={PASS} rest={[522, 218, 4]} r={5} fill={GREEN} dur="1.4s" begin="0.7s" />

      <g transform="translate(566, 114)">
        <Box w={160} h={114} rx={10} line={GREEN} width={1.8} />
        <Box x={12} y={12} w={136} h={20} rx={4} fill="var(--fig-green-wash)" />
        <Label x={80} y={25.5} size={9.5} weight={800} mid>LOCAL VERIFIER</Label>
        <Label x={80} y={52} size={14.5} weight={800} tone="ink" mid>vitest · tsc</Label>
        <Label x={80} y={72} size={10.5} mid>Deterministic binary gate</Label>
        <Mark kind="check" x={36.2} y={94} size={10.5} />
        <Label x={86.1} y={94} size={10.5} weight={800} mid>14/14 assertions</Label>
      </g>

      <g transform="translate(36, 318)">
        <Box w={690} h={30} rx={6} line={GREEN} width={1.2} />
        <Mark kind="check" x={111.8} y={19.5} size={11} />
        <Label x={351.4} y={19.5} size={11} weight={700} mid>
          ZERO COORDINATION OVERHEAD · STEADY WARM CACHE (0.10× READ) · ~$0.15 VERIFIED
        </Label>
      </g>
    </>
  );
}

const WORKTREES = [
  { y: 68, lane: "Worktree 1 (.worktrees/auth)", receipt: "/tmp/wt-1.json", dur: "2.1s" },
  { y: 170, lane: "Worktree 2 (.worktrees/api)", receipt: "/tmp/wt-2.json", dur: "1.8s" },
  { y: 272, lane: "Worktree 3 (.worktrees/docs)", receipt: "/tmp/wt-3.json", dur: "2.3s" },
] as const;

function PointersWide({ moving }: Pick<StageProps, "moving">) {
  return (
    <>
      {WORKTREES.map(({ y, lane, receipt, dur }) => {
        const out = `M 258 170 C 350 170, 395 ${y}, 498 ${y}`;
        const back = `M 498 ${y} C 395 ${y}, 350 170, 258 170`;
        const middle = (170 + y) / 2;
        return (
          <g key={lane}>
            <Path d={out} line="var(--rule)" width={2.5} />
            <Path d={out} line={GREEN} width={2.2} flow="return" />
            <Pulse moving={moving} path={back} rest={[378, middle, 4.5]} r={5} fill={GREEN} dur={dur} />
            <g transform={`translate(308, ${middle - 14})`}>
              <Box w={164} h={26} rx={13} line={BLUE} width={1.3} />
              <circle cx="13" cy="13" r="4" fill={GREEN} />
              <Label x={23} y={16.5} size={8.3} weight={700} tone="ink">{`<200B · status: "PASS" · ${receipt}`}</Label>
            </g>
            <g transform={`translate(498, ${y - 30})`}>
              <Box w={228} h={60} rx={9} line={BLUE} width={1.5} />
              <Label x={14} y={22} size={11.5} weight={700} tone="ink">{lane}</Label>
              <Label x={14} y={41} size={9.5}>Isolated FS · Compact worker</Label>
              <Box x={154} y={30} w={62} h={19} rx={4} line={GREEN} fill="var(--fig-green-wash)" />
              <Mark kind="check" x={169.7} y={43} size={8.3} />
              <Label x={189.8} y={43} size={8.3} weight={800} mid>vitest</Label>
            </g>
          </g>
        );
      })}

      <g transform="translate(34, 96)">
        <Box w={224} h={148} rx={11} line={BLUE} width={2} />
        <Box x={14} y={12} w={156} h={20} rx={4} fill="var(--blue-wash)" />
        <Label x={22} y={25.5} size={9.5} weight={800}>SLIM ROOT COORDINATOR</Label>
        <Label x={14} y={52} size={14.5} weight={800} tone="ink">Pinned: ~18k Tokens</Label>
        <Label x={14} y={71} size={10.5}>Cache lease: 1-hour warm TTL</Label>
        <Box x={14} y={84} w={196} h={48} rx={6} line={GREEN} width={1.2} />
        <Mark kind="check" x={24} y={102} size={10} />
        <Label x={35.6} y={102} size={10} weight={800}>0.10× WARM READ ON WAKE</Label>
        <Label x={24} y={120} size={11} weight={700} tone="blue">Spend: ~$0.10 · Pass: 100%</Label>
      </g>

      <g transform="translate(36, 318)">
        <Box w={690} h={30} rx={6} line={BLUE} width={1.2} />
        <Mark kind="check" x={111.6} y={19.5} size={11} />
        <Label x={351.4} y={19.5} size={11} weight={700} mid>
          {"ISOLATED GIT WORKTREES · <200B JSON POINTER MANIFESTS · 1H WARM LEASE (~$0.10)"}
        </Label>
      </g>
    </>
  );
}

export function WideStage({ scenario, badges, accent, accentText, titleId, title, descId, desc, ...state }: StageProps & {
  titleId: string;
  title: string;
  descId: string;
  desc: string;
}) {
  return (
    <svg className="omh-stage-svg omh-stage-desktop" viewBox="0 0 760 390" role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{title}</title>
      <desc id={descId}>{desc}</desc>
      <g transform="translate(24, 12)">
        <Box x={0} y={0} w={210} h={24} rx={5} line={accent} width={1.1} />
        <Label x={105} y={15.5} size={9.5} weight={800} fill={accentText} mid>{badges.cache}</Label>
        <Box x={220} y={0} w={165} h={24} rx={5} line={GREY} />
        <Label x={302.5} y={15.5} size={9.5} weight={700} tone="ink" mid>{badges.tokens}</Label>
        <Box x={395} y={0} w={130} h={24} rx={5} line={accent} width={1.1} />
        <Label x={460} y={15.5} size={9.5} weight={800} tone="ink" mid>{badges.cost}</Label>
        <Box x={535} y={0} w={177} h={24} rx={5} line={GREY} />
        <Label x={623.5} y={15.5} size={9.2} weight={700} mid>{badges.passRate}</Label>
      </g>
      <g transform="translate(0, 26)">
        {scenario === "naive-swarm" && <SwarmWide {...state} />}
        {scenario === "level-a" && <SingleWide {...state} />}
        {scenario === "level-b" && <PointersWide {...state} />}
      </g>
    </svg>
  );
}

/* ── Tall, for phones: 420 by 560 ───────────────────────────────────────── */

const SWARM_LANES = [
  { x: 20, y: 312, name: "WORKER 1 (LUNA)", lane: "LANE: src/auth/*", fate: "Dumping +45k diffs..." },
  { x: 218, y: 312, name: "WORKER 2 (LUNA)", lane: "LANE: src/billing/*", fate: "Dumping +38k diffs..." },
  { x: 20, y: 416, name: "WORKER 3 (LUNA)", lane: "LANE: shared schema.ts", fate: "Conflict & re-write", collides: true },
  { x: 218, y: 416, name: "WORKER 4 (LUNA)", lane: "LANE: src/reports/*", fate: "Dumping +31k diffs..." },
];

function SwarmTall() {
  return (
    <>
      <Box x={35} y={66} w={350} h={92} rx={8} line={RED} width={1.5} />
      <Label x={210} y={88} size={12.5} weight={800} tone="ink" mid>ROOT COORDINATOR (SOL · 100k)</Label>
      <Label x={210} y={106} size={12.6} weight={800} tone="red" mid>COLD CACHE MISS · 25× WRITE SURCHARGE</Label>
      <Box x={55} y={118} w={310} h={26} rx={4} line={RED} fill="var(--fig-red-wash)" />
      <Label x={210} y={134} size={12.2} weight={700} tone="red" mid>Context bloated: +45k diff dumps from workers</Label>

      <Path d="M 120 158 C 90 200, 60 250, 90 312" line={GREY} width={1.2} opacity={0.55} flow="chaos" />
      <Path d="M 170 158 C 150 200, 240 240, 270 312" line={GREY} width={1.2} opacity={0.55} flow="chaos" />
      <Path d="M 250 158 C 270 230, 80 340, 90 418" line={RED} width={1.3} opacity={0.5} flow="chaos" />
      <Path d="M 300 158 C 330 230, 340 340, 310 418" line={RED} width={1.3} opacity={0.5} flow="chaos" />

      <g transform="translate(25, 178)">
        <Box w={170} h={22} rx={4} line={RED} />
        <Label x={85} y={14} size={11.6} weight={700} mid>+45,200 tok diff dump</Label>
      </g>
      <g transform="translate(225, 202)">
        <Box w={170} h={22} rx={4} line={RED} />
        <Label x={85} y={14} size={11.6} weight={700} mid>1,420 lines raw stdout</Label>
      </g>
      <g transform="translate(60, 238)">
        <Box w={300} h={22} rx={4} line={RED} width={1.1} />
        <Mark kind="warning" x={19.5} y={14} size={11.6} tone="red" />
        <Label x={157.5} y={14} size={11.6} weight={800} tone="red" mid>MERGE CONFLICT: Colliding edits on schema.ts</Label>
      </g>
      <g transform="translate(35, 272)">
        <Box w={350} h={26} rx={5} line={RED} width={1.2} />
        <Label x={175} y={16.5} size={12.2} weight={800} tone="red" mid>5m TTL EXPIRED · ROOT PAYS 2.50× WRITE SURCHARGE</Label>
      </g>

      {SWARM_LANES.map(({ x, y, name, lane, fate, collides }) => (
        <g key={name} transform={`translate(${x}, ${y})`}>
          <Box w={182} h={92} rx={6} line={collides ? RED : GREY} width={collides ? 1.2 : 1} />
          <Label x={91} y={24} size={12.6} weight={700} tone="ink" mid>{name}</Label>
          <Label x={91} y={42} size={11.6} mid>{lane}</Label>
          <Label x={91} y={64} size={11.6} weight={collides ? 800 : 700} tone="red" mid>{fate}</Label>
        </g>
      ))}

      <g transform="translate(20, 520)">
        <Box w={380} h={28} rx={5} line={RED} />
        <Mark kind="cross" x={20} y={17.5} size={12.2} tone="red" />
        <Label x={199.3} y={17.5} size={12.2} weight={800} tone="red" mid>QUADRATIC CONTEXT BLOAT · EVICTED CACHE · ~$2.40+</Label>
      </g>
    </>
  );
}

function SingleTall() {
  return (
    <>
      <g transform="translate(45, 68)">
        <Box w={330} h={52} rx={8} line={BLUE} width={1.2} />
        <Label x={165} y={22} size={12.6} weight={800} tone="blue" mid>DOCKED DOMAIN SKILL (SKILL.md)</Label>
        <Label x={165} y={38} size={12.2} mid>+1.8k tokens · AST tools &amp; test verifiers</Label>
      </g>
      <Path d="M 210 120 L 210 148" line={PINK} width={2} dash="3 3" />

      <g transform="translate(35, 148)">
        <Box w={350} h={155} rx={10} line="var(--ink)" width={1.75} />
        <Label x={175} y={28} size={12.2} weight={800} mid>LEVEL A · ZERO COORDINATION TAX</Label>
        <Label x={175} y={52} size={13.5} weight={800} tone="ink" mid>SINGLE CAPABLE AGENT (SONNET 5)</Label>
        <Label x={175} y={74} size={12.6} weight={700} mid>Prefix: 22,000 tokens · Steady 0.10× warm cache</Label>
        <Label x={175} y={96} size={12.2} mid>Full causal state retained in one unified context</Label>
        <Label x={175} y={114} size={12.2} mid>Zero serialization loss · No subagent chatter</Label>
        <Label x={175} y={134} size={12.2} weight={700} mid>Continuous turn cadence keeps prefix warm</Label>
      </g>

      <Path d="M 140 303 L 140 355" line={GREEN} width={2} dash="4 4" />
      <Path d="M 280 355 L 280 303" line={GREEN} width={2} dash="4 4" />

      <g transform="translate(35, 355)">
        <Box w={350} h={150} rx={10} line={GREEN} width={1.5} />
        <Label x={175} y={26} size={12.2} weight={800} mid>DETERMINISTIC VERIFICATION GATE</Label>
        <Label x={175} y={48} size={12} weight={800} tone="ink" mid>vitest run auth.test.ts (18ms)</Label>
        <Box x={25} y={60} w={300} h={46} rx={4} line={GREY} />
        <Mark kind="check" x={40} y={80} size={12.2} />
        <Label x={54.2} y={80} size={12.2} weight={700}>14/14 tests passing (18ms)</Label>
        <Mark kind="check" x={40} y={96} size={12.2} />
        <Label x={54.2} y={96} size={12.2}>0 typecheck errors · tsc clean</Label>
        <Label x={175} y={130} size={12.6} weight={800} mid>Total Spend: ~$0.15 · 1-Shot Pass · Clean Exit</Label>
      </g>

      <g transform="translate(20, 520)">
        <Box w={380} h={28} rx={5} line={GREEN} />
        <Mark kind="check" x={10.1} y={17.5} size={12.2} />
        <Label x={197.1} y={17.5} size={12.2} weight={800} mid>1 AGENT LOOP · 0% CHATTER TAX · 1-SHOT VERIFIED (~$0.15)</Label>
      </g>
    </>
  );
}

const LANES = [
  { x: 16, tests: "14/14", dir: "auth", ms: 18, receipt: 142, check: 87.4 },
  { x: 149, tests: "28/28", dir: "api", ms: 24, receipt: 138, check: 88 },
  { x: 282, tests: "9/9", dir: "docs", ms: 12, receipt: 145, check: 82.4 },
] as const;

function PointersTall() {
  return (
    <>
      <g transform="translate(35, 68)">
        <Box w={350} h={115} rx={10} line="var(--ink)" width={1.75} />
        <Label x={175} y={26} size={12.2} weight={800} tone="blue" mid>ROOT COORDINATOR · PINNED 18k TOKENS</Label>
        <Label x={175} y={48} size={12.5} weight={800} tone="ink" mid>1-HOUR WARM CACHE LEASE (0.10× READ)</Label>
        <Label x={175} y={68} size={12.2} mid>Dispatches isolated git worktree envelopes</Label>
        <Label x={175} y={86} size={12.2} weight={700} tone="blue" mid>{"Accepts ONLY <200B JSON disk receipts"}</Label>
        <Box x={25} y={94} w={300} h={14} rx={3} line={BLUE} width={0.8} fill="var(--blue-wash)" />
        <Label x={175} y={104.5} size={11.6} weight={700} mid>Pinned 18k prefix stays 100% warm</Label>
      </g>

      <Path d="M 115 183 C 95 220, 65 250, 77 302" line={PINK} width={1.75} dash="4 4" />
      <Path d="M 210 183 L 210 302" line={PINK} width={1.75} dash="4 4" />
      <Path d="M 305 183 C 325 220, 355 250, 343 302" line={PINK} width={1.75} dash="4 4" />

      {["translate(18, 206)", "translate(151, 230)", "translate(284, 206)"].map((at) => (
        <g key={at} transform={at}>
          <Box w={118} h={22} rx={4} line={BLUE} />
          <Label x={59} y={14} size={11.6} weight={800} mid>{'{"status":"PASS"}'}</Label>
        </g>
      ))}

      <g transform="translate(35, 266)">
        <Box w={350} h={24} rx={4} line={BLUE} />
        <Label x={175} y={15.5} size={12.2} weight={700} mid>{"DISK RECEIPTS: /tmp/results/lane-N.json (<200B)"}</Label>
      </g>

      {LANES.map(({ x, tests, dir, ms, receipt, check }, i) => (
        <g key={dir} transform={`translate(${x}, 302)`}>
          <Box w={122} h={206} rx={8} line={BLUE} width={1.2} />
          <Label x={61} y={24} size={12.2} weight={800} tone="blue" mid>LANE {i + 1} (LUNA)</Label>
          <Label x={61} y={44} size={12.2} weight={700} mid>.worktrees/{dir}</Label>
          <Box x={12} y={60} w={98} h={42} rx={4} line={GREY} />
          <Label x={54.3} y={78} size={11.6} weight={700} mid>vitest {tests}</Label>
          <Mark kind="check" x={check} y={78} size={11} />
          <Label x={61} y={93} size={11.6} mid>{ms}ms isolated</Label>
          <Label x={61} y={130} size={11.6} mid>writes diff to</Label>
          <Label x={61} y={146} size={11.6} mid>/tmp/lane-{i + 1}.json</Label>
          <Box x={16} y={165} w={90} h={26} rx={4} line={BLUE} />
          <Label x={61} y={181} size={11.6} weight={800} mid>RECEIPT: {receipt}B</Label>
        </g>
      ))}

      <g transform="translate(20, 520)">
        <Box w={380} h={28} rx={5} line={BLUE} />
        <Mark kind="check" x={22.2} y={17.5} size={12.2} />
        <Label x={197.1} y={17.5} size={12.2} weight={800} mid>{"ISOLATED WORKTREES · <200B RECEIPTS · ~$0.10 SPEND"}</Label>
      </g>
    </>
  );
}

export function TallStage({ scenario, badges, accent, accentText }: Pick<StageProps, "scenario" | "badges" | "accent" | "accentText">) {
  return (
    <svg className="omh-stage-svg omh-stage-mobile" viewBox="0 0 420 560" aria-hidden="true">
      <g transform="translate(16, 10)">
        <Box x={0} y={0} w={190} h={22} rx={4} line={accent} />
        <Label x={95} y={14.5} size={11} weight={800} fill={accentText} mid>{badges.cache}</Label>
        <Box x={198} y={0} w={190} h={22} rx={4} line={accent} />
        <Label x={293} y={14.5} size={11} weight={800} tone="ink" mid>{badges.cost}</Label>
        <Box x={0} y={26} w={190} h={22} rx={4} line={GREY} />
        <Label x={95} y={40.5} size={11} weight={700} mid>{badges.tokens}</Label>
        <Box x={198} y={26} w={190} h={22} rx={4} line={GREY} />
        <Label x={293} y={40.5} size={11} weight={700} mid>{badges.passRate}</Label>
      </g>
      {scenario === "naive-swarm" && <SwarmTall />}
      {scenario === "level-a" && <SingleTall />}
      {scenario === "level-b" && <PointersTall />}
    </svg>
  );
}
