"use client";

import { useEffect, useId, useState } from "react";
import { Icon } from "@/components/Icon";
import { onTabKeys } from "@/lib/tab-keys";

interface Stage {
  step: string;
  nodeLabel: string;
  actor: string;
  headline: string;
  detail: string;
  guardrail: string;
  artifactLabel: string;
  artifactCode: string;
}

interface Mode {
  id: "memory" | "skills" | "profile";
  tabTitle: string;
  badge: string;
  tagline: string;
  neverImplies: string;
  jumpHref: string;
  jumpLabel: string;
  stages: readonly [Stage, Stage, Stage, Stage];
}

const MODES: readonly Mode[] = [
  {
    id: "memory",
    tabTitle: "Door A · Read as Memory",
    badge: "NO INSTALL · LAYER 1",
    tagline: "Conversational context for ChatGPT, Claude, or any assistant—nothing is installed or executed.",
    neverImplies: "Reading never syncs automatically across accounts or authorizes commands, installs, or deploys.",
    jumpHref: "#memory",
    jumpLabel: "Jump to Path A prompt",
    stages: [
      {
        step: "01",
        nodeLabel: "Read Policy",
        actor: "Assistant (Read-only)",
        headline: "Ingest MEMORY.md and PLAYBOOK.md",
        detail: "The assistant reads the self-contained summary and canonical policy from GitHub (or raw text you paste).",
        guardrail: "No local files touched; no tools or shell commands invoked.",
        artifactLabel: "SOURCE READ",
        artifactCode: "GET github.com/gaia-research/agent-playbook/{MEMORY.md,PLAYBOOK.md}",
      },
      {
        step: "02",
        nodeLabel: "Split Layers",
        actor: "Boundary Filter",
        headline: "Separate universal defaults from personal profile",
        detail: "Universal rules (verification before claims, authority separation) are kept distinct from profiles/marco.",
        guardrail: "Example profile is withheld unless you explicitly ask to adopt it.",
        artifactLabel: "LAYER SEPARATION",
        artifactCode: "Defaults: PLAYBOOK.md (adoptable) | Profile: profiles/marco (withheld)",
      },
      {
        step: "03",
        nodeLabel: "Propose Entries",
        actor: "Human Gate",
        headline: "Present dated memory candidates for your review",
        detail: "The assistant drafts concise memory entries tagged with source and date, leaving prices and secrets out.",
        guardrail: "Nothing is saved to platform memory until you approve each entry.",
        artifactLabel: "CANDIDATE ENTRY",
        artifactCode: "[2026-11] Authority: preview, push, merge & deploy require separate approval.",
      },
      {
        step: "04",
        nodeLabel: "Confirm State",
        actor: "Verified Context",
        headline: "Save approved entries or hold in session context",
        detail: "Where the platform supports memory, approved rules persist; otherwise they govern the active session.",
        guardrail: "Repo updates never auto-sync; re-run when you want a newer revision.",
        artifactLabel: "SESSION CONTRACT",
        artifactCode: "Saved: 4 entries approved · Execution/install authority: NONE",
      },
    ],
  },
  {
    id: "skills",
    tabTitle: "Door B · Install Skills",
    badge: "CONSENT GATED · LAYER 2",
    tagline: "Two portable SKILL.md folders (orchestrate, prompting) copied into your coding harness only after your yes.",
    neverImplies: "No one-line installer, no hooks or background daemons, and no widened merge or deploy authority.",
    jumpHref: "#skills",
    jumpLabel: "Jump to Path B prompt",
    stages: [
      {
        step: "01",
        nodeLabel: "Inspect Harness",
        actor: "Coding Agent (Read-only)",
        headline: "Identify harness version and documented skill path",
        detail: "Your agent checks its own docs (Claude Code, Codex, Pi) and inspects existing project or user skill folders.",
        guardrail: "No directories created or modified during inspection.",
        artifactLabel: "HARNESS PREFLIGHT",
        artifactCode: "Harness: detected · Target: .agents/skills/{orchestrate,prompting}/SKILL.md",
      },
      {
        step: "02",
        nodeLabel: "Show Copy Plan",
        actor: "Collision Check",
        headline: "List exact source files, destination scope, and collisions",
        detail: "The agent shows which skill folders it plans to copy and flags any existing files at the target path.",
        guardrail: "No hooks, extensions, npm packages, or config edits allowed.",
        artifactLabel: "PROPOSED PLAN",
        artifactCode: "Copy: skills/orchestrate/SKILL.md -> .agents/skills/orchestrate/SKILL.md (0 collisions)",
      },
      {
        step: "03",
        nodeLabel: "Explicit Consent",
        actor: "Hard Owner Gate",
        headline: "Pause and wait for your explicit approval",
        detail: "The agent stops completely until you confirm the scope (project vs. user) and selected skills.",
        guardrail: "Silence or ambiguity is treated as NO; zero files written before consent.",
        artifactLabel: "CONSENT GATE",
        artifactCode: "STATUS: AWAITING_OWNER_YES · Scope: project (.agents/skills/)",
      },
      {
        step: "04",
        nodeLabel: "Copy & Verify",
        actor: "Intact Copy",
        headline: "Copy intact SKILL.md files and verify discovery",
        detail: "Selected skill directories are copied unchanged; if discovery fails, the agent rolls back only its own files.",
        guardrail: "Installing a skill grants a procedure, never merge or deploy authority.",
        artifactLabel: "VERIFIED RECEIPT",
        artifactCode: "Installed: orchestrate, prompting · Config mutated: false · Verified: true",
      },
    ],
  },
  {
    id: "profile",
    tabTitle: "Layer 3 · Personal Profile",
    badge: "SWAPPABLE · LAYER 3",
    tagline: "Keep your model roles, concurrency ceiling, and escalation rules in a replaceable folder apart from the skills.",
    neverImplies: "Never certifies live account availability, universal model rankings, or embedded credentials.",
    jumpHref: "#profile",
    jumpLabel: "Jump to Profile & Template",
    stages: [
      {
        step: "01",
        nodeLabel: "Fork Template",
        actor: "Operator Setup",
        headline: "Start from profiles/template/PROFILE.md",
        detail: "Fork the repository or copy the blank profile template so your personal rules live under version control.",
        guardrail: "Core skills (orchestrate, prompting) remain untouched when profiles change.",
        artifactLabel: "TEMPLATE INIT",
        artifactCode: "cp -r profiles/template profiles/<your-name>",
      },
      {
        step: "02",
        nodeLabel: "Record Deltas",
        actor: "Personal Conviction",
        headline: "Write only where your choices add to the playbook",
        detail: "Specify your subagent cap (e.g. max 4), planner effort (MAX/HIGH), reviewer separation, and fail-closed rules.",
        guardrail: "Do not duplicate universal policy; record only your personal overrides.",
        artifactLabel: "ROSTER DELTAS",
        artifactCode: "max_subagents: 4 | planner_effort: [max, high] | fallback: fail_closed",
      },
      {
        step: "03",
        nodeLabel: "Sanitize Scope",
        actor: "Hygiene Gate",
        headline: "Keep secrets, tokens, and live prices out",
        detail: "Model IDs in a profile are dated observations (runtime_verified: false), never live account guarantees.",
        guardrail: "Never commit API keys, private URLs, or transient quota balances.",
        artifactLabel: "SAFETY CHECK",
        artifactCode: "runtime_verified: false · credentials: never_implicit · secrets: 0",
      },
      {
        step: "04",
        nodeLabel: "Use Anywhere",
        actor: "Portable Identity",
        headline: "Point either door at your profile when you want it",
        detail: "Opt into your profile during Door A chat ingestion or reference it alongside Door B coding skills.",
        guardrail: "Current instruction > project rules > adopted profile > playbook defaults.",
        artifactLabel: "AUTHORITY ORDER",
        artifactCode: "1. User prompt  2. Repo CLAUDE.md  3. Adopted Profile  4. Playbook default",
      },
    ],
  },
] as const;

const STAGES = 4;
/** Middle of each stage in the drawing. */
const STAGE_X = [95, 265, 435, 605];

/** The four stages, drawn. The step buttons lie over it on wide screens and replace it on narrow ones. */
function Pipeline({ mode, current, moving }: { mode: Mode; current: number; moving: boolean }) {
  return (
    <svg viewBox="0 0 700 108" className="apb-walk-svg" role="img" aria-label={`${mode.tabTitle} four-stage pipeline diagram`}>
      {STAGE_X.slice(1).map((next, i) => {
        const from = STAGE_X[i] + 60;
        const to = next - 60;
        const passed = current > i;
        return (
          <g key={next}>
            <line
              x1={from}
              y1={48}
              x2={to}
              y2={48}
              stroke={passed ? "var(--pink)" : "var(--ink-3)"}
              strokeWidth="2"
              strokeDasharray={passed ? undefined : "4 4"}
            />
            {moving && current === i && (
              <circle r="4" fill="var(--pink)" cy="48">
                <animate attributeName="cx" values={`${from};${to}`} dur="1.6s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        );
      })}
      {mode.stages.map((stage, i) => {
        const x = STAGE_X[i];
        const here = i === current;
        const quiet = here ? "var(--tx-pink)" : "var(--ink-3)";
        return (
          <g key={stage.step} className="apb-walk-svg-node" textAnchor="middle">
            <rect
              x={x - 58}
              y={18}
              width={116}
              height={60}
              rx={6}
              fill={here ? "var(--pink-wash)" : "var(--paper)"}
              stroke={here ? "var(--pink)" : "var(--ink-3)"}
              strokeWidth={here ? 2 : 1.25}
            />
            <text x={x} y={38} fill={quiet} fontSize="10" fontWeight="700">STEP {stage.step}</text>
            <text x={x} y={56} fill="var(--ink)" fontSize="11.5" fontWeight={here ? 900 : 700}>{stage.nodeLabel}</text>
            <text x={x} y={94} fill={quiet} fontSize="9.5">{stage.actor}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function PlaybookWalkthrough() {
  const uid = useId();
  const [modeIndex, setModeIndex] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Asking for less motion also pauses the walkthrough, and the button says so.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(query.matches);
      if (query.matches) setIsPlaying(false);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  const moving = isPlaying && !reducedMotion;
  useEffect(() => {
    if (!moving) return;
    const timer = window.setInterval(() => setStageIndex((now) => (now + 1) % STAGES), 3200);
    return () => window.clearInterval(timer);
  }, [moving]);

  const mode = MODES[modeIndex];
  const stage = mode.stages[stageIndex];
  const selectMode = (index: number) => {
    setModeIndex(index);
    setStageIndex(0);
  };

  return (
    <div className="apb-walk" role="region" aria-labelledby={`${uid}-title`}>
      <div className="apb-walk-head">
        <div>
          <h3 id={`${uid}-title`}>Trace what happens before a single rule is adopted.</h3>
          <p className="apb-walk-kicker">Interactive Walkthrough · Doors &amp; Layers</p>
        </div>
        <button
          type="button"
          className="apb-walk-play"
          onClick={() => setIsPlaying((playing) => !playing)}
          aria-pressed={!isPlaying}
          aria-label={isPlaying ? "Pause step walkthrough" : "Auto-step walkthrough"}
        >
          <span className="apb-walk-dot" aria-hidden="true" />
          {isPlaying ? "Auto-stepping · Pause" : "Paused · Resume"}
        </button>
      </div>

      <div
        className="apb-walk-tabs"
        role="tablist"
        aria-label="Adoption path comparison"
        onKeyDown={(event) => onTabKeys(event, selectMode)}
      >
        {MODES.map(({ id, tabTitle, badge }, i) => (
          <button
            key={id}
            id={`${uid}-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={i === modeIndex}
            aria-controls={`${uid}-panel`}
            tabIndex={i === modeIndex ? 0 : -1}
            className="apb-walk-tab"
            onClick={() => selectMode(i)}
          >
            <span className="apb-walk-tab-top">{tabTitle}</span>
            <small>{badge}</small>
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} className="apb-walk-stage" role="tabpanel" aria-labelledby={`${uid}-tab-${mode.id}`}>
        <p className="apb-walk-tagline">{mode.tagline}</p>

        <Pipeline mode={mode} current={stageIndex} moving={moving} />
        <div
          className="apb-walk-steps"
          role="tablist"
          aria-label="Pipeline stage selector"
          onKeyDown={(event) => onTabKeys(event, setStageIndex)}
        >
          {mode.stages.map(({ step, nodeLabel }, i) => (
            <button
              key={step}
              id={`${uid}-step-${step}`}
              type="button"
              role="tab"
              aria-selected={i === stageIndex}
              aria-controls={`${uid}-stage`}
              tabIndex={i === stageIndex ? 0 : -1}
              className="apb-walk-step-btn"
              onClick={() => setStageIndex(i)}
            >
              <b>{step}</b>
              <span>{nodeLabel}</span>
            </button>
          ))}
        </div>

        <div id={`${uid}-stage`} className="apb-walk-inspector" role="tabpanel" aria-live="polite" aria-label={`Step ${stage.step} details`}>
          <div className="apb-walk-inspector-copy">
            <h4>{stage.headline}</h4>
            <div className="apb-walk-inspector-meta">
              <span className="apb-walk-step-pill">Step {stage.step} / 04</span>
              <span className="apb-walk-actor">{stage.actor}</span>
            </div>
            <p>{stage.detail}</p>
            <p className="apb-walk-guard"><b>Boundary:</b> {stage.guardrail}</p>
          </div>
          <div className="apb-walk-artifact">
            <span className="apb-walk-artifact-label">{stage.artifactLabel}</span>
            <pre><code>{stage.artifactCode}</code></pre>
            <a className="apb-walk-jump" href={mode.jumpHref}>
              {mode.jumpLabel} <span className="arrow-icon"><Icon name="down" /></span>
            </a>
          </div>
        </div>

        <p className="apb-walk-never"><b>Never implied:</b> {mode.neverImplies}</p>
      </div>
    </div>
  );
}
