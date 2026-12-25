import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";

const RULES: readonly { tag: string; title: string; body: ReactNode; measure: string; value: string }[] = [
  {
    tag: "Rule 01 · Default to Level A",
    title: "One Warm Agent Beats a Chatty Swarm",
    body: (
      <>
        Stay in one loop with domain skills (<code>SKILL.md</code>) and local test gates unless subtasks are truly
        disjoint. One agent holds causal state in a single head and pays zero coordination tax.
      </>
    ),
    measure: "Posture:",
    value: "~$0.15 spend · 0% chatter tax · 1-shot verified",
  },
  {
    tag: "Rule 02 · The orchestrator tax",
    title: "Cold Cache Evictions Multiply Prefill Spend",
    body: (
      <>
        A root coordinator re-reads its entire prefix on every turn. When worker runs outlast a 5-minute TTL, cold
        re-writes cost up to 25× a warm read—match root retention to worker duration.
      </>
    ),
    measure: "Penalty:",
    value: "Up to 25× write/read gap on 5m eviction (Opus 5.5)",
  },
  {
    tag: "Rule 03 · Pointer manifests",
    title: "Return 200-Token Receipts, Never Raw Dumps",
    body: (
      <>
        Every token returned to the root is re-billed on every later turn. Have workers write logs and diffs to disk
        (<code>/tmp/results/*.json</code>) and return only a compact pointer receipt.
      </>
    ),
    measure: "Discipline:",
    value: "Root pinned at ~18k tokens vs. 100k+ diff dumps",
  },
  {
    tag: "Rule 04 · Binary verifiers",
    title: "Deterministic Gates Unlock Economical Models",
    body: (
      <>
        Unverified code carries negative value because a human must untangle it. Fast compiler and test gates
        (<code>vitest</code>, <code>tsc</code>) make compact workers viable and bound retry loops.
      </>
    ),
    measure: "Objective:",
    value: "Minimize expected cost per verified outcome",
  },
];

export default function OrchestrationFieldCards() {
  return (
    <div className="orchestration-field-cards">
      <div className="ofc-header">
        <h2 className="ofc-title">Four Economic Laws of Agent Coordination</h2>
        <p className="ofc-lede">
          Swarms sound impressive, but unguided fan-out burns budget on cold-cache wakeups and merge collisions. Check
          these four invariants before spawning a single subagent.
        </p>
        <p className="ofc-kicker">Executive brief · 60-second field guide</p>
      </div>

      <div className="ofc-grid">
        {RULES.map((rule) => (
          <article key={rule.tag} className="ofc-card">
            <h3>{rule.title}</h3>
            <span className="ofc-card-tag">{rule.tag}</span>
            <p>{rule.body}</p>
            <div className="ofc-card-stat">
              {rule.measure} <b>{rule.value}</b>
            </div>
          </article>
        ))}
      </div>

      <div className="ofc-jump-bar">
        <p className="ofc-jump-text">
          <strong>Need your preferences remembered across sessions?</strong> The Guide teaches the method; the{" "}
          <Link href="/research/agent-playbook">Agent Playbook</Link> preserves your personal rules.
        </p>
        <div className="ofc-jump-actions">
          <Link href="#the-coordination-decision-framework" className="ofc-btn-jump ofc-btn-primary">
            Interactive A–E Ladder <span className="arrow-icon"><Icon name="down" /></span>
          </Link>
          <Link href="/research/agent-playbook" className="ofc-btn-jump ofc-btn-secondary">
            Explore Agent Playbook <span className="arrow-icon"><Icon name="arrow" /></span>
          </Link>
        </div>
      </div>
    </div>
  );
}
