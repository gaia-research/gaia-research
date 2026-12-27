"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/Icon";
import { onTabKeys } from "@/lib/tab-keys";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** The one mark these diagrams need that the icon set does not have. */
const Warning = () => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 4 21 19.5H3ZM12 10v4.5M12 17v.2" />
  </svg>
);

/* ── 1. Pre-flight gates and the A to E ladder ──────────────────────────── */

interface DecisionRung {
  id: "A" | "B" | "C" | "D" | "E";
  title: string;
  short: string;
  badge: string;
  gateRule: string;
  whatToUse: string;
  costProfile: string;
  escalationPath: string;
}

const DECISION_RUNGS: readonly DecisionRung[] = [
  {
    id: "A",
    title: "Level A · No Orchestration (Default)",
    short: "Single Loop",
    badge: "DEFAULT · ~90% OF WORK",
    gateRule: "Stay here whenever lanes share state, files are coupled, or total context stays under ~20k tokens.",
    whatToUse: "One capable model loop + domain SKILL.md + local compiler/test verifiers. Zero subagents.",
    costProfile: "0% coordination tax · 100% warm prefix (0.05×–0.10× read)",
    escalationPath: "If recall degrades past ~20k root tokens and subtasks are disjoint → climb to Level B.",
  },
  {
    id: "B",
    title: "Level B · Lightweight Harness Subagents",
    short: "2–4 Lanes",
    badge: "2–4 DISJOINT LANES",
    gateRule: "Requires all 4 Step-0 gates: zero inter-lane dependencies, >20k isolation value, binary verifier, and matched cache horizon.",
    whatToUse: "Native subagents (Pi subagent, Claude Code subagents), task envelopes, and <200-token disk pointer manifests.",
    costProfile: "Root pinned at ~18k tokens · Workers run in isolated git worktrees",
    escalationPath: "If a worker fails verification after ≤1 targeted repair → escalate that lane to a stronger model or human.",
  },
  {
    id: "C",
    title: "Level C · Existing Workflow Infrastructure",
    short: "Workflow",
    badge: "DURABLE PIPELINES",
    gateRule: "Choose when pipelines span hours/days or require durable checkpoints, state machines, and automatic retries.",
    whatToUse: "CI matrices, codemode scripts, Claude Dynamic Workflows, LangGraph, Temporal, Ray, or Auto Office.",
    costProfile: "Zero LLM tokens spent on polling, sleep loops, or state transitions",
    escalationPath: "Pause at deterministic lifecycle gates when human review or production authority is required (Level E).",
  },
  {
    id: "D",
    title: "Level D · Thin Economic Scheduler (Optional)",
    short: "Scheduler",
    badge: "HIGH-VOLUME ROUTING",
    gateRule: "Requires recurring high-volume multi-model dispatch, fast binary verifiers, and explicit owner consent.",
    whatToUse: "Thin adapter implementing task envelopes, shared state by reference, and verifier-driven escalation (RFC #2158).",
    costProfile: "Minimizes E[C_total | verified = 1] subject to latency and safety bounds",
    escalationPath: "FrugalGPT cascade: ≤3 cheap turns with compiler diagnostics → escalate unresolved ambiguity to frontier model.",
  },
  {
    id: "E",
    title: "Level E · Human-Controlled Execution",
    short: "Human Gate",
    badge: "ABSTAIN · HUMAN AT WHEEL",
    gateRule: "Mandatory whenever actions are irreversible, touch production data/billing, or lack a trustworthy verifier.",
    whatToUse: "Read-only agent analysis and diff preparation; human operator reviews, approves, and executes.",
    costProfile: "Prevents unbounded negative value from unverified or destructive execution",
    escalationPath: "Terminal authority boundary: preview, merge, and production deploy remain separate human permissions.",
  },
] as const;

type Gate = "disjoint" | "contextLarge" | "verifierReady" | "irreversible";

const GATES: readonly { key: Gate; label: string }[] = [
  { key: "disjoint", label: "Disjoint lanes" },
  { key: "contextLarge", label: "Context >20k tok" },
  { key: "verifierReady", label: "Binary verifier ready" },
  { key: "irreversible", label: "Irreversible / prod deploy" },
];

const LEVEL_A = 0;
const LEVEL_B = 1;
const LEVEL_E = 4;

export function InteractiveDecisionFlow() {
  const uid = useId();
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(LEVEL_A);
  const [isPaused, setIsPaused] = useState(false);
  const [gates, setGates] = useState<Record<Gate, boolean>>({
    disjoint: false,
    contextLarge: false,
    verifierReady: true,
    irreversible: false,
  });

  const rung = DECISION_RUNGS[selected];
  const facts = [
    { term: "Decision Gate", detail: rung.gateRule },
    { term: "Architecture & Tooling", detail: rung.whatToUse },
    { term: "Economic Posture", detail: rung.costProfile, strong: true },
    { term: "Escalation / Fallback Path", detail: rung.escalationPath },
  ];

  const toggleGate = (key: Gate) => {
    const next = { ...gates, [key]: !gates[key] };
    setGates(next);
    setSelected(next.irreversible || !next.verifierReady ? LEVEL_E : next.disjoint && next.contextLarge ? LEVEL_B : LEVEL_A);
  };

  return (
    <figure className="oid-card" aria-labelledby={`${uid}-title`}>
      <div className="oid-top">
        <div>
          <h3 id={`${uid}-title`} className="oid-title">
            Test the Step-0 Pre-Flight Gates or inspect any coordination rung
          </h3>
          <p className="oid-kicker">Interactive Decision Flowchart · Levels A → E</p>
        </div>
        <button type="button" className="oid-pause" aria-pressed={isPaused} onClick={() => setIsPaused((paused) => !paused)}>
          <span className="oid-pause-dot" aria-hidden="true" />
          {isPaused ? "Flow paused" : "Live flow"}
        </button>
      </div>

      <div className="oid-gates" role="group" aria-label="Step-0 pre-flight condition toggles">
        <span className="oid-gates-label">Step-0 Pre-Flight:</span>
        {GATES.map(({ key, label }) => (
          <button key={key} type="button" className="oid-gate-chip" aria-pressed={gates[key]} onClick={() => toggleGate(key)}>
            {!gates[key] ? <span className="oid-gate-open" aria-hidden="true" /> : key === "irreversible" ? <Warning /> : <Icon name="check" />}
            {label}
          </button>
        ))}
      </div>

      <div className="oid-ladder-grid">
        <div
          className="oid-rungs"
          role="tablist"
          aria-orientation="vertical"
          aria-label="Five-level coordination decision ladder"
          onKeyDown={(event) => onTabKeys(event, setSelected)}
        >
          {DECISION_RUNGS.map((r, i) => (
            <button
              key={r.id}
              id={`${uid}-rung-${r.id}`}
              type="button"
              role="tab"
              aria-selected={selected === i}
              aria-controls={`${uid}-rung`}
              tabIndex={selected === i ? 0 : -1}
              className="oid-rung-btn"
              onClick={() => setSelected(i)}
            >
              <b>{r.id}</b>
              <span>{r.title.replace(/^Level [A-E] · /, "")}</span>
              <small>{r.badge.split(" · ")[0]}</small>
            </button>
          ))}
        </div>

        <div id={`${uid}-rung`} className="oid-detail" role="tabpanel" aria-labelledby={`${uid}-rung-${rung.id}`} aria-live="polite">
          <div className="oid-detail-head">
            <h4>{rung.title}</h4>
            <span className="oid-detail-badge">{rung.badge}</span>
          </div>
          <dl className="oid-dl">
            {facts.map(({ term, detail, strong }) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd data-strong={strong}>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <svg className="oid-strip" viewBox="0 0 680 54" role="img" aria-label="Escalation flow across levels A through E">
        {[0, 1, 2, 3].map((i) => {
          const from = 118 + i * 135;
          const to = from + 39;
          const climbed = selected > i;
          return (
            <g key={i}>
              <line
                x1={from}
                y1={27}
                x2={to}
                y2={27}
                stroke={climbed ? "var(--pink)" : "var(--ink-3)"}
                strokeWidth="2"
                strokeDasharray={climbed ? undefined : "4 4"}
              />
              {!isPaused && !reducedMotion && selected === i + 1 && (
                <circle r="3.5" fill="var(--pink)" cy="27">
                  <animate attributeName="cx" values={`${from};${to}`} dur="1.4s" repeatCount="indefinite" />
                </circle>
              )}
            </g>
          );
        })}
        {DECISION_RUNGS.map((r, i) => {
          const x = 70 + i * 135;
          const here = i === selected;
          return (
            <g key={r.id} className="oid-strip-node" onClick={() => setSelected(i)}>
              <rect
                x={x - 46}
                y={9}
                width={92}
                height={36}
                rx={4}
                fill={here ? "var(--pink-wash)" : "var(--paper)"}
                stroke={here ? "var(--pink)" : "var(--ink-3)"}
                strokeWidth={here ? 2 : 1}
              />
              <text x={x} y={24} textAnchor="middle" fill="var(--ink)" fontSize="10" fontWeight="800">LEVEL {r.id}</text>
              <text x={x} y={37} textAnchor="middle" fill={here ? "var(--ink)" : "var(--ink-2)"} fontSize="9">{r.short}</text>
            </g>
          );
        })}
      </svg>

      <figcaption className="oid-foot">
        Consent-First Rule: Reading or copying this guide never authorizes installing tooling without explicit owner approval.
      </figcaption>
    </figure>
  );
}

/* ── 2. Reasoning, deterministic code and the pointer loop ──────────────── */

interface LoopNode {
  id: string;
  step: string;
  lane: "LLM Reasoning" | "Deterministic Code" | "Human / Escalation";
  title: string;
  summary: string;
  tokenCost: string;
  payloadTitle: string;
  payloadCode: string;
}

const LOOP_NODES: readonly LoopNode[] = [
  {
    id: "decompose",
    step: "01",
    lane: "LLM Reasoning",
    title: "Decompose & Scope",
    summary: "Invoke the model only where judgment is required: decomposing ambiguous goals and defining disjoint file scopes.",
    tokenCost: "Warm root prefix (~18k tokens)",
    payloadTitle: "ROOT JUDGMENT",
    payloadCode: "Split 16 endpoints into 4 disjoint directory lanes; assign vitest gate per lane.",
  },
  {
    id: "envelope",
    step: "02",
    lane: "Deterministic Code",
    title: "Outbound Task Envelope",
    summary: "Pass scoped file paths, skill references, and verification commands by path—never paste full conversation history.",
    tokenCost: "~85 tokens outbound JSON",
    payloadTitle: "STRUCTURED TASK ENVELOPE",
    payloadCode: `{"taskId":"lane-billing","scopedFiles":["src/api/billing/"],"skillRef":".agents/skills/prisma/SKILL.md","verificationCmd":"npx vitest run src/api/billing"}`,
  },
  {
    id: "worktree",
    step: "03",
    lane: "Deterministic Code",
    title: "Worktree & Test Gate",
    summary: "Scripts—not frontier LLMs—manage git worktrees, queues, timeouts, retries, and binary compiler/test execution.",
    tokenCost: "0 coordinator tokens during wait",
    payloadTitle: "DETERMINISTIC EXECUTION",
    payloadCode: "git worktree add .worktrees/lane-billing && npx tsc --noEmit && npx vitest run src/api/billing",
  },
  {
    id: "manifest",
    step: "04",
    lane: "Deterministic Code",
    title: "Inbound Pointer Manifest",
    summary: "Workers write full diffs and logs to disk (/tmp/results/*.json) and return a <200-token receipt to keep root context under 20k.",
    tokenCost: "<200 tokens returned to root",
    payloadTitle: "POINTER MANIFEST (<200 TOKENS)",
    payloadCode: `{"task":"lane-billing","status":"PASSED","durationSec":412,"verification":{"passed":true},"artifacts":{"diffFile":"/tmp/results/billing.diff"}}`,
  },
  {
    id: "escalate",
    step: "05",
    lane: "Human / Escalation",
    title: "Verify or Escalate",
    summary: "If the verifier passes, merge cleanly. After at most 1 failed repair turn, escalate the diagnostic receipt to a stronger model or human.",
    tokenCost: "Reads full log ONLY when status === FAILED",
    payloadTitle: "ESCALATION RULE",
    payloadCode: "if (manifest.status === 'FAILED' && retries >= 1) escalateToReviewer(manifest.artifacts.logFile);",
  },
] as const;

const RAW_DUMP =
  "[worker-1..4 raw chat dump]: 1,420 lines of git diff + full test stdout pasted into root context → prefix balloons to 118,000 tokens (re-billed on every turn).";

export function InteractiveDelegationLoop() {
  const uid = useId();
  const [selected, setSelected] = useState(0);
  const [rawDump, setRawDump] = useState(false);
  const node = LOOP_NODES[selected];

  return (
    <figure className="oid-card" aria-labelledby={`${uid}-title`} data-raw={rawDump}>
      <div className="oid-top">
        <div>
          <h3 id={`${uid}-title`} className="oid-title">
            Invoke models for judgment; use deterministic software for state, queues, and transport
          </h3>
          <p className="oid-kicker">Interactive Architecture · Reasoning vs. Deterministic Code</p>
        </div>
        <button type="button" className="oid-pause oid-switch" aria-pressed={rawDump} onClick={() => setRawDump((raw) => !raw)}>
          {rawDump
            ? <><Warning /> Viewing Anti-Pattern: Raw Dump (+45k tok)</>
            : <><Icon name="check" /> {"Viewing Pointer Manifest (<200 tok)"}</>}
        </button>
      </div>

      <div
        className="oid-tabs"
        role="tablist"
        aria-label="Delegation and verification pipeline steps"
        onKeyDown={(event) => onTabKeys(event, setSelected)}
      >
        {LOOP_NODES.map((n, i) => (
          <button
            key={n.id}
            id={`${uid}-tab-${n.id}`}
            type="button"
            role="tab"
            aria-selected={i === selected}
            aria-controls={`${uid}-panel`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
          >
            <strong>{n.title}</strong>
            <span>{n.step} · {n.lane.split(" ")[0].toUpperCase()}</span>
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} className="oid-ladder-grid" role="tabpanel" aria-labelledby={`${uid}-tab-${node.id}`}>
        <div className="oid-detail">
          <div className="oid-detail-head">
            <h4>{node.step}. {node.title}</h4>
            <span className="oid-detail-badge">{node.lane}</span>
          </div>
          <p>{node.summary}</p>
          <p className="oid-impact">
            Token impact: {rawDump ? "+45,000 tokens permanently billed on every subsequent turn" : node.tokenCost}
          </p>
        </div>

        <div className="oid-detail">
          <div className="oid-detail-head">
            <h4>{rawDump ? "ANTI-PATTERN: RAW STDOUT / DIFF DUMP" : node.payloadTitle}</h4>
            <span className="oid-detail-badge">{rawDump ? "100k+ BLOAT" : "18k PINNED"}</span>
          </div>
          <pre tabIndex={0}><code>{rawDump ? RAW_DUMP : node.payloadCode}</code></pre>
          <p className="oid-rule">
            Rule: Read <code>/tmp/results/*.log</code> only when <code>status === &quot;FAILED&quot;</code>.
          </p>
        </div>
      </div>
    </figure>
  );
}

/* ── 3. Cache horizons against worker durations ─────────────────────────── */

type Lease = { status: "WARM" | "COLD"; detail: string };

interface DurationBand {
  id: string;
  label: string;
  minutes: number;
  exampleTask: string;
  horizon5m: Lease;
  horizon30m: Lease;
  horizon1h: Lease;
  recommendation: string;
  mathNote: string;
}

const DURATION_BANDS: readonly DurationBand[] = [
  {
    id: "band-1",
    label: "< 5m · Fast Lane (3.5m)",
    minutes: 3.5,
    exampleTask: "Unit tests, lint, fast symbol scouting (3.5m)",
    horizon5m: { status: "WARM", detail: "WARM HIT (returns inside 5m sliding window)" },
    horizon30m: { status: "WARM", detail: "WARM HIT (inside GPT 6 30m floor)" },
    horizon1h: { status: "WARM", detail: "WARM HIT (2.0× write fee unnecessary here)" },
    recommendation: "Keep standard 5-minute TTL (1.25× write). Do not pay Anthropic's 2.0× 1-hour write premium when turns arrive every 1–4 minutes.",
    mathNote: "If a slower worker also runs on a 5m root, pair it with 1 genuine fast lane (<4m) to refresh the sliding lease.",
  },
  {
    id: "band-2",
    label: "5–25m · Async Sweet Spot (16m)",
    minutes: 16,
    exampleTask: "4-lane Prisma endpoint migration (16m)",
    horizon5m: { status: "COLD", detail: "COLD EVICTION (5m lease expires → up to 25× write surcharge)" },
    horizon30m: { status: "WARM", detail: "WARM on GPT 6 30m Floor (1.25× write, 0.1× read)" },
    horizon1h: { status: "WARM", detail: "WARM on Claude 1h Lease (2.0× write, 0.05×–0.10× read)" },
    recommendation: "Fits OpenAI GPT 6's 30-minute minimum floor (Sol root + Luna workers) or Claude's 1-hour root TTL without artificial heartbeat pings.",
    mathNote: "On Sonnet 5 (100k root), a single 8–16m pause saves 16% with ttl: '1h' (2.10× vs. 2.50× cold re-write).",
  },
  {
    id: "band-3",
    label: "20–60m · Deep Suite (42m)",
    minutes: 42,
    exampleTask: "Full integration battery & multi-module audit (42m)",
    horizon5m: { status: "COLD", detail: "COLD EVICTION (evicts 8× over without keepalives)" },
    horizon30m: { status: "COLD", detail: "CAN EVICT (42m gap exceeds 30m minimum floor)" },
    horizon1h: { status: "WARM", detail: "WARM on Claude 1h / Gemini CachedContent" },
    recommendation: "Configure root promptCacheTtl: '1h' on Claude (or Gemini CachedContent) while keeping ephemeral leaf subagents on 5-minute caching.",
    mathNote: "Across seven 7.5m gaps (52.5m), native 1h TTL cuts Sonnet 5 prefill spend by 73% ($0.54 vs. $2.00 cold 5m).",
  },
  {
    id: "band-4",
    label: "> 60m · Multi-Hour Epic (90m)",
    minutes: 60,
    exampleTask: "Long-running benchmark sweep or multi-hour migration",
    horizon5m: { status: "COLD", detail: "COLD EVICTION (never hold live session)" },
    horizon30m: { status: "COLD", detail: "COLD EVICTION (exceeds 30m window)" },
    horizon1h: { status: "COLD", detail: "LEASE EXPIRES (>60m single pause)" },
    recommendation: "Do not hold a live coordinator session across multi-hour pauses. Use barrier aggregation: detached workers write disk manifests, then boot a fresh root (<20k tokens).",
    mathNote: "At 15k–18k root context from pointer manifests, even a fresh session cold write costs ~$0.05–$0.09.",
  },
] as const;

// The timeline spans 0 to 70 minutes, so the 60m lease ends short of the edge
// and a longer worker visibly overruns it.
const alongTimeline = (minutes: number) => `${Math.min(100, (minutes / 70) * 100)}%`;

export function InteractiveCacheHorizons() {
  const uid = useId();
  const [selected, setSelected] = useState(1); // the 16m sweet spot
  const band = DURATION_BANDS[selected];
  const over = band.minutes >= 60;
  const worker = over ? "100%" : alongTimeline(band.minutes);

  const leases = [
    { key: "5m", name: "5m sliding TTL", title: "5m Sliding TTL", minutes: 5, tone: "blue", ...band.horizon5m },
    { key: "30m", name: "GPT 6 · 30m floor", title: "GPT 6 · 30m Floor", minutes: 30, tone: "amber", ...band.horizon30m },
    { key: "1h", name: "Claude / Gemini · 1h", title: "Claude / Gemini · 1h", minutes: 60, tone: "pink", ...band.horizon1h },
  ];

  return (
    <figure className="oid-card" aria-labelledby={`${uid}-title`}>
      <div className="oid-top">
        <div>
          <h3 id={`${uid}-title`} className="oid-title">
            Match root coordinator retention to worker wall-clock duration
          </h3>
          <p className="oid-kicker">Interactive Cache-Horizon Matcher · 5m vs. 30m vs. 1h</p>
        </div>
        <span className="oid-note">Leaf subagents always stay on 5m TTL</span>
      </div>

      <div
        className="oid-tabs oid-durations"
        role="tablist"
        aria-label="Worker wall-clock duration bands"
        onKeyDown={(event) => onTabKeys(event, setSelected)}
      >
        {DURATION_BANDS.map((b, i) => (
          <button
            key={b.id}
            id={`${uid}-tab-${b.id}`}
            type="button"
            role="tab"
            aria-selected={i === selected}
            aria-controls={`${uid}-panel`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
          >
            {b.label}
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${band.id}`}>
        {/* Fluid rows, no fixed-width canvas, so it never scrolls sideways. */}
        <div className="och">
          <div
            role="img"
            aria-label={`Cache horizon timeline: worker returns after ${over ? "more than 60" : band.minutes} minutes. 5m lease ${band.horizon5m.status.toLowerCase()}, GPT 6 30m floor ${band.horizon30m.status.toLowerCase()}, Claude or Gemini 1h lease ${band.horizon1h.status.toLowerCase()}.`}
          >
            <div className="och-track">
              <div className="och-row och-worker">
                <span className="och-name">Worker away</span>
                <span className="och-lane">
                  <span className="och-bar" style={{ width: worker }}>{over ? "> 60m · detached" : `${band.minutes}m`}</span>
                </span>
              </div>
              {leases.map(({ key, name, minutes, tone, status }) => (
                <div key={key} className="och-row" data-tone={tone} data-status={status}>
                  <span className="och-name">
                    {name}
                    <i>{status === "WARM" ? <><Icon name="check" /> warm</> : <><Icon name="close" /> evicts</>}</i>
                  </span>
                  <span className="och-lane"><span className="och-bar" style={{ width: alongTimeline(minutes) }} /></span>
                </div>
              ))}
              {!over && <span className="och-marker" style={{ left: worker }} />}
            </div>
            <div className="och-axis">
              {leases.map(({ minutes }) => <span key={minutes} style={{ left: alongTimeline(minutes) }}>{minutes}m</span>)}
            </div>
          </div>
          <p className="och-task">Workload: {band.exampleTask}</p>
        </div>

        <div className="oid-readouts">
          {leases.map(({ key, title, status, detail }) => (
            <p key={key} data-status={status}>
              <span>{title}</span>
              <b><Icon name={status === "WARM" ? "check" : "close"} /> {detail}</b>
            </p>
          ))}
        </div>

        <p className="oid-posture">
          <strong>Recommended posture: </strong>
          {band.recommendation} <span>({band.mathNote})</span>
        </p>
      </div>
    </figure>
  );
}
