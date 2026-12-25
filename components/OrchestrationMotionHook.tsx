"use client";

import { useEffect, useId, useState } from "react";
import { TallStage, WideStage, type StageBadges } from "@/components/OrchestrationStage";
import { onTabKeys } from "@/lib/tab-keys";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface Beat {
  step: string;
  label: string;
  detail: string;
  costDisplay: string;
  tokensDisplay: string;
  cacheBadge: string;
}

interface Metric {
  label: string;
  value: string;
  sub: string;
  compare: string;
  /** Percent of the meter. */
  fill: number;
}

interface Scenario {
  id: "naive-swarm" | "level-a" | "level-b";
  tabLabel: string;
  shortTag: string;
  title: string;
  headline: string;
  summary: string;
  accent: string;
  accentText: string;
  badges: StageBadges;
  metrics: Metric[];
  wirePayload: { label: string; code: string; verdict: string };
  beats: [Beat, Beat, Beat];
}

const SCENARIOS: Scenario[] = [
  {
    id: "naive-swarm",
    tabLabel: "Naive Swarm (Trap)",
    shortTag: "ANTI-PATTERN · THE TICKET TRAP",
    title: "The Naive Swarm (The Ticket Trap)",
    headline: "Quadratic context explosion · Evicted cache · Merge conflicts",
    summary:
      "A root coordinator spawns 4 chatty role-play workers over shared files. Every worker dumps +45k tokens of diffs and logs back into the root conversation after the 5-minute cache TTL expires.",
    accent: "var(--fig-red)",
    accentText: "var(--tx-red)",
    badges: {
      cache: "CACHE: COLD (25× WRITE)",
      tokens: "TOKENS: 100k+ BLOAT",
      cost: "COST: ~$2.40+",
      passRate: "PASS RATE: LOW (CONFLICTS)",
    },
    metrics: [
      {
        label: "Context Prefix Size",
        value: "100k+ tok",
        sub: "+45k diff dumps per wakeup",
        compare: "18k vs 100k (5.5× bloat)",
        fill: 96,
      },
      {
        label: "Cache State",
        value: "Cold 2.50×",
        sub: "25× write surcharge on wake",
        compare: "Warm 0.10× vs Cold 2.50×",
        fill: 95,
      },
      {
        label: "Coordination Overhead",
        value: "85% tax",
        sub: "n(n−1)/2 cross-talk channels",
        compare: "0% vs 85% chatter tax",
        fill: 85,
      },
      {
        label: "Estimated Spend",
        value: "~$2.40+",
        sub: "Low pass rate · repeated retries",
        compare: "$0.10 vs $2.40 (24×)",
        fill: 96,
      },
    ],
    wirePayload: {
      label: "RETURNED TO ROOT CONTEXT (+45,200 TOKENS)",
      code: `[worker-1..4 diff dump]: 1,420 lines of raw git diff + conversational debate + colliding edits on shared schema.ts`,
      verdict: "COLD CACHE EVICTION (25× WRITE SURCHARGE)",
    },
    beats: [
      {
        step: "01",
        label: "Role-play fan-out",
        detail: "Root splits a coupled task across 4 chatty workers with duplicated 100k context prefixes.",
        costDisplay: "$0.85",
        tokensDisplay: "64k tok",
        cacheBadge: "TTL SLIDING · 4m 50s",
      },
      {
        step: "02",
        label: "+45k token diff dumps",
        detail: "Workers return after 5m expiry, dumping raw stdout and full file diffs into root memory.",
        costDisplay: "$1.75",
        tokensDisplay: "100k+ tok",
        cacheBadge: "COLD EVICTION · 25× SURCHARGE",
      },
      {
        step: "03",
        label: "Merge & retry spiral",
        detail: "Overlapping edits collide in one worktree; root re-prefills 100k+ tokens repeatedly to untangle.",
        costDisplay: "$2.40+",
        tokensDisplay: "145k tok",
        cacheBadge: "REPEATED COLD RE-WRITE",
      },
    ],
  },
  {
    id: "level-a",
    tabLabel: "Level A: Single Agent (Default)",
    shortTag: "LEVEL A · DEFAULT ARCHITECTURE",
    title: "Level A: Single Agent (The Default)",
    headline: "Clean context · Zero coordination tax · 1-shot verified",
    summary:
      "One calm, focused agent node centered with a docked SKILL.md cartridge and a direct feedback loop to a local deterministic verifier (vitest). Zero coordination overhead and steady 0.10× warm cache reads.",
    accent: "var(--fig-green)",
    accentText: "var(--tx-green)",
    badges: {
      cache: "CACHE: WARM (0.10× READ)",
      tokens: "TOKENS: 22k CLEAN",
      cost: "COST: ~$0.15",
      passRate: "PASS RATE: 100% (1-SHOT)",
    },
    metrics: [
      {
        label: "Context Prefix Size",
        value: "22k tok",
        sub: "Single coherent prefix",
        compare: "18k–22k vs 100k swarm",
        fill: 22,
      },
      {
        label: "Cache State",
        value: "Warm 0.10×",
        sub: "Continuous local turn cadence",
        compare: "Warm 0.10× vs Cold 2.50×",
        fill: 12,
      },
      {
        label: "Coordination Overhead",
        value: "0% tax",
        sub: "Zero delegation ceremony",
        compare: "0% vs 85% swarm",
        fill: 2,
      },
      {
        label: "Estimated Spend",
        value: "~$0.15",
        sub: "100% pass rate · 1-shot verified",
        compare: "$0.15 vs $2.40 (16× less)",
        fill: 14,
      },
    ],
    wirePayload: {
      label: "DETERMINISTIC VERIFIER LOOP (0 COORDINATION TOKENS)",
      code: `SKILL.md docked → edit auth.ts → vitest run (18ms) → PASS (14/14 assertions) · prefix stays 100% warm`,
      verdict: "STEADY WARM CACHE (0.10× READ · ZERO SUBAGENTS)",
    },
    beats: [
      {
        step: "01",
        label: "Dock domain SKILL.md",
        detail: "Agent loads a compact 1.8k-token domain playbook directly into its warm working prefix.",
        costDisplay: "$0.06",
        tokensDisplay: "19k tok",
        cacheBadge: "WARM CACHE · 0.10× READ",
      },
      {
        step: "02",
        label: "Coherent in-place edit",
        detail: "Full causal state stays in one head—no ticket translation loss across coupled files.",
        costDisplay: "$0.11",
        tokensDisplay: "21k tok",
        cacheBadge: "WARM CACHE · 0.10× READ",
      },
      {
        step: "03",
        label: "Deterministic vitest gate",
        detail: "Local vitest + tsc verify the patch in milliseconds; loop finishes in one verified shot.",
        costDisplay: "$0.15",
        tokensDisplay: "22k tok",
        cacheBadge: "VERIFIED PASS · 100%",
      },
    ],
  },
  {
    id: "level-b",
    tabLabel: "Level B: Smart Pointers",
    shortTag: "LEVEL B · POINTER MANIFESTS",
    title: "Level B: Smart Economic Coordination (Pointer Manifests)",
    headline: "Isolated worktrees · Disk pointer manifests · Deterministic test gates",
    summary:
      "Root coordinator stays pinned at ~18k tokens under a 1-hour warm cache lease. Three parallel workers run in isolated git worktrees and return <200-byte JSON pointer envelopes instead of full transcripts.",
    accent: "var(--blue)",
    accentText: "var(--tx-blue)",
    badges: {
      cache: "CACHE: 1H WARM (0.10×)",
      tokens: "TOKENS: 18k PINNED",
      cost: "COST: ~$0.10",
      passRate: "PASS RATE: 100% (3/3 GATES)",
    },
    metrics: [
      {
        label: "Context Prefix Size",
        value: "18k tok",
        sub: "Pinned root + <200B receipts",
        compare: "18k vs 100k swarm",
        fill: 18,
      },
      {
        label: "Cache State",
        value: "Warm 0.10×",
        sub: "1-hour warm lease matched",
        compare: "Warm 0.10× vs Cold 2.50×",
        fill: 10,
      },
      {
        label: "Coordination Overhead",
        value: "<4% tax",
        sub: "<200B disk pointer manifests",
        compare: "0%–4% vs 85% swarm",
        fill: 6,
      },
      {
        label: "Estimated Spend",
        value: "~$0.10",
        sub: "100% pass rate · cheap leaf lanes",
        compare: "$0.10 vs $2.40 (24× less)",
        fill: 10,
      },
    ],
    wirePayload: {
      label: "POINTER MANIFEST RETURNED TO ROOT (142 BYTES · 38 TOKENS)",
      code: `{"lane":"wt-2","status":"PASS","gate":"vitest 12/12","artifacts":"/tmp/runs/lane-2-diff.patch"}`,
      verdict: "ROOT CONTEXT STAYS 18k · 1-HOUR CACHE LEASE WARM",
    },
    beats: [
      {
        step: "01",
        label: "Scoped task envelopes",
        detail: "Root pins an 18k prefix on a 1h warm lease and dispatches 3 disjoint worktree envelopes.",
        costDisplay: "$0.04",
        tokensDisplay: "18.0k tok",
        cacheBadge: "1H LEASE ARMED · WARM",
      },
      {
        step: "02",
        label: "Isolated git worktrees",
        detail: "3 compact workers execute in parallel .worktrees/lane-1..3 with local vitest gates.",
        costDisplay: "$0.08",
        tokensDisplay: "18.1k tok",
        cacheBadge: "ISOLATED · ZERO COLLISION",
      },
      {
        step: "03",
        label: "<200B pointer manifests",
        detail: "Tiny JSON receipts ({status: PASS, artifacts: /tmp/...}) glide back; root cache hits at 0.10×.",
        costDisplay: "$0.10",
        tokensDisplay: "18.2k tok",
        cacheBadge: "WARM 0.10× HIT · 100% PASS",
      },
    ],
  },
];

const BEAT_DURATION_MS = 2800;
const BEATS = 3;
const STEPS = SCENARIOS.length * BEATS;
const MODE_KINDS = ["Anti-Pattern", "Default", "Parallel"];

export default function OrchestrationMotionHook() {
  const uid = useId();
  // One position on the timeline: three beats for each scenario in turn.
  const [step, setStep] = useState(0);
  // Plays by itself unless the reader asks for less motion; their own press wins.
  const reducedMotion = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const isPlaying = choice ?? !reducedMotion;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => setStep((now) => (now + 1) % STEPS), BEAT_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const scenarioIndex = Math.floor(step / BEATS);
  const beatIndex = step % BEATS;
  const scenario = SCENARIOS[scenarioIndex];
  const beat = scenario.beats[beatIndex];
  const selectScenario = (index: number) => setStep(index * BEATS);

  const readings = [
    { name: "Cache Status", value: beat.cacheBadge, live: true },
    { name: "Active Prefix", value: beat.tokensDisplay },
    { name: "Session Cost", value: beat.costDisplay, live: true },
    { name: "Verification", value: scenario.badges.passRate },
  ];

  return (
    <section
      className="orchestration-motion-hook"
      aria-labelledby={`${uid}-heading`}
      data-scenario={scenario.id}
      data-paused={!isPlaying}
    >
      <header className="omh-header">
        <div className="omh-title-cluster">
          <h2 id={`${uid}-heading`} className="omh-heading">
            Interactive Architecture Comparison: Why Swarms Burn Cache &amp; How Pointers Fix It
          </h2>
          <span className="omh-kicker">
            <span className="omh-kicker-dot" aria-hidden="true" />
            {scenario.shortTag}
          </span>
        </div>
        <button
          type="button"
          className="omh-play-btn"
          onClick={() => setChoice(!isPlaying)}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? "Pause architecture motion loop" : "Play architecture motion loop"}
        >
          <span className="omh-play-icon" aria-hidden="true" />
          {isPlaying ? "Pause Loop" : "Play Loop"}
        </button>
      </header>

      <div
        className="omh-tabs"
        role="tablist"
        aria-label="Orchestration architecture modes"
        onKeyDown={(event) => onTabKeys(event, selectScenario)}
      >
        {SCENARIOS.map(({ id, tabLabel }, i) => {
          const selected = i === scenarioIndex;
          return (
            <button
              key={id}
              id={`${uid}-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              className="omh-tab"
              onClick={() => selectScenario(i)}
            >
              <span className="omh-tab-label">{tabLabel}</span>
              <span className="omh-tab-step">Mode 0{i + 1} · {MODE_KINDS[i]}</span>
              <span className="omh-tab-progress" aria-hidden="true">
                <span className="omh-tab-progress-fill" style={{ width: selected ? `${((beatIndex + 1) / BEATS) * 100}%` : "0%" }} />
              </span>
            </button>
          );
        })}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${scenario.id}`}>
        <div className="omh-banner">
          <p className="omh-headline">{scenario.headline}</p>
          <p className="omh-summary">{scenario.summary}</p>
        </div>

        <div className="omh-hud-row" role="group" aria-label="Live scenario telemetry badges">
          {readings.map(({ name, value, live }) => (
            <div key={name} className="omh-hud-pill" data-highlight={live}>
              <span className="omh-hud-pill-key">{name}</span>
              <span className="omh-hud-pill-val">{value}</span>
            </div>
          ))}
        </div>

        <div className="omh-stage-wrap">
          <WideStage
            scenario={scenario.id}
            badges={scenario.badges}
            accent={scenario.accent}
            accentText={scenario.accentText}
            beatIndex={beatIndex}
            spend={beat.costDisplay}
            moving={isPlaying && !reducedMotion}
            titleId={`${uid}-svg-title`}
            title={`${scenario.title} — ${scenario.headline}`}
            descId={`${uid}-svg-desc`}
            desc={`${scenario.summary} Current beat: ${beat.label} (${beat.detail})`}
          />
          <TallStage scenario={scenario.id} badges={scenario.badges} accent={scenario.accent} accentText={scenario.accentText} />
        </div>

        <div className="omh-scrubber-bar" role="group" aria-label="Scenario timeline stages">
          <div className="omh-beats-grid">
            {scenario.beats.map((b, i) => (
              <button
                key={b.step}
                type="button"
                className="omh-beat-pill"
                aria-current={i === beatIndex ? "step" : undefined}
                onClick={() => setStep(scenarioIndex * BEATS + i)}
              >
                <span className="omh-beat-title">{b.label}</span>
                <span className="omh-beat-top">
                  <span>STEP {b.step}</span>
                  <span>{b.costDisplay}</span>
                </span>
                <span className="omh-beat-desc">{b.detail}</span>
              </button>
            ))}
          </div>
          <div className="omh-scrubber-track-row">
            <label htmlFor={`${uid}-scrubber`} className="omh-scrubber-label">
              Timeline Scrubber ({step + 1}/{STEPS}):
            </label>
            <input
              id={`${uid}-scrubber`}
              className="omh-range"
              type="range"
              min={0}
              max={STEPS - 1}
              step={1}
              value={step}
              aria-label="Scrub across all three orchestration modes and timeline steps"
              onChange={(event) => setStep(Number(event.target.value))}
            />
          </div>
        </div>

        <div className="omh-wire-strip" aria-live={isPlaying ? "off" : "polite"}>
          <span className="omh-wire-meta">{scenario.wirePayload.label}</span>
          <span className="omh-wire-meta">{scenario.wirePayload.verdict}</span>
          <code className="omh-wire-code">{scenario.wirePayload.code}</code>
        </div>

        <div className="omh-metrics-bar" role="group" aria-label="Live architecture comparison metrics">
          {scenario.metrics.map((metric) => (
            <div key={metric.label} className="omh-metric-cell">
              <span className="omh-metric-label">{metric.label}</span>
              <span className="omh-metric-value">{metric.value}</span>
              <span className="omh-metric-sub">{metric.sub}</span>
              <div className="omh-metric-meter" aria-hidden="true">
                <div className="omh-metric-meter-fill" style={{ width: `${metric.fill}%` }} />
              </div>
              <span className="omh-metric-compare">{metric.compare}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
