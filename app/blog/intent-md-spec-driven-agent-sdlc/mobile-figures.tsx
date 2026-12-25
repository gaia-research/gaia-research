import React from "react";

// ============================================================================
// 1. MobileFigureFourArtifacts (viewBox="0 0 420 780")
// ============================================================================
export function MobileFigureFourArtifacts() {
  return (
    <svg
      viewBox="0 0 420 780"
      role="img"
      aria-labelledby="m4a-title m4a-desc"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <title id="m4a-title">4-Tier Artifact Pipeline (Mobile)</title>
      <desc id="m4a-desc">
        Vertical 4-tier pipeline illustrating intent.md flowing through spec.md and plan.md into code diff,
        with a direct residual skip-connection pinning Tier 0 invariants into pre-commit verification.
      </desc>

      <defs>
        <marker id="m4a-arr-cyan" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#38bdf8" />
        </marker>
        <marker id="m4a-arr-amber" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#fbbf24" />
        </marker>
        <marker id="m4a-arr-emerald" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#34d399" />
        </marker>
      </defs>

      <rect width="420" height="780" rx="16" fill="#05060a" stroke="#1e293b" strokeWidth="1.5" />

      {/* Header Block */}
      <text x="210" y="28" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="800" letterSpacing="0.3">
        THE 4-TIER ARTIFACT CHAIN
      </text>
      <text x="210" y="46" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
        INTENT.MD to Code Diff with Residual Skip-Connection
      </text>

      {/* Tier 0: INTENT.MD */}
      <g transform="translate(16, 62)">
        <rect width="388" height="114" rx="10" fill="#091322" stroke="#0284c7" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="#0c2b48" />
        <circle cx="16" cy="14" r="4" fill="#38bdf8" />
        <text x="28" y="19" fill="#e0f2fe" fontSize="11" fontWeight="800" fontFamily="monospace">
          TIER 0 · INTENT.MD
        </text>
        <rect x="270" y="6" width="108" height="16" rx="4" fill="#0369a1" />
        <text x="324" y="18" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">
          HUMAN RATIFIED
        </text>
        <text x="14" y="46" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#38bdf8" fontWeight="700">Outcome &amp; Non-Goals:</tspan> Strategic target + negative boundaries
        </text>
        <text x="14" y="64" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">Invariants:</tspan> Zero external calls on hot path; no DB migration
        </text>
        <text x="14" y="82" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">Discipline:</tspan> 50-Line Budget strictly enforced; zero fluff
        </text>
        <rect x="14" y="92" width="360" height="14" rx="3" fill="#06182c" />
        <text x="194" y="103" textAnchor="middle" fill="#38bdf8" fontSize="8.5" fontWeight="800">
          ★ Pinned into agent context as immutable ground truth
        </text>
      </g>

      <line x1="210" y1="176" x2="210" y2="204" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2" markerEnd="url(#m4a-arr-cyan)" />
      <rect x="150" y="182" width="120" height="16" rx="4" fill="#081b33" stroke="#0284c7" strokeWidth="0.8" />
      <text x="210" y="193" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontWeight="700">
        Hop 1: Schema Spec ↓
      </text>

      {/* Tier 1: SPEC.MD */}
      <g transform="translate(16, 206)">
        <rect width="388" height="106" rx="10" fill="#091424" stroke="#38bdf8" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="#0d2844" />
        <circle cx="16" cy="14" r="4" fill="#38bdf8" />
        <text x="28" y="19" fill="#f0f9ff" fontSize="11" fontWeight="800" fontFamily="monospace">
          TIER 1 · SPEC.MD
        </text>
        <rect x="264" y="6" width="114" height="16" rx="4" fill="#0284c7" />
        <text x="321" y="18" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">
          SKILL CONSTRAINED
        </text>
        <text x="14" y="46" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#38bdf8" fontWeight="700">Machine Contracts:</tspan> Input/output schemas &amp; type contracts
        </text>
        <text x="14" y="64" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">Security Bounds:</tspan> Token validation logic, rate limit rules
        </text>
        <text x="14" y="82" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">NFR Budgets:</tspan> Latency budget &lt; 25ms; memory delta &lt; 512B
        </text>
      </g>

      <line x1="210" y1="312" x2="210" y2="340" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="3 2" markerEnd="url(#m4a-arr-amber)" />
      <rect x="150" y="318" width="120" height="16" rx="4" fill="#241403" stroke="#d97706" strokeWidth="0.8" />
      <text x="210" y="329" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontWeight="700">
        Hop 2: Plan Mode DAG ↓
      </text>

      {/* Tier 2: PLAN.MD */}
      <g transform="translate(16, 342)">
        <rect width="388" height="106" rx="10" fill="#1c1206" stroke="#d97706" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="#3a1c04" />
        <circle cx="16" cy="14" r="4" fill="#fbbf24" />
        <text x="28" y="19" fill="#fef3c7" fontSize="11" fontWeight="800" fontFamily="monospace">
          TIER 2 · PLAN.MD
        </text>
        <rect x="270" y="6" width="108" height="16" rx="4" fill="#b45309" />
        <text x="324" y="18" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">
          PLAN MODE GATE
        </text>
        <text x="14" y="46" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#fbbf24" fontWeight="700">Execution DAG:</tspan> Whitelisted target files &amp; modification steps
        </text>
        <text x="14" y="64" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">Test Assertions:</tspan> Explicit command suite for each step
        </text>
        <text x="14" y="82" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">Blast Radius:</tspan> Calibrated to task ambiguity &amp; reversibility
        </text>
      </g>

      <line x1="210" y1="448" x2="210" y2="476" stroke="#34d399" strokeWidth="1.8" strokeDasharray="3 2" markerEnd="url(#m4a-arr-emerald)" />
      <rect x="150" y="454" width="120" height="16" rx="4" fill="#042016" stroke="#059669" strokeWidth="0.8" />
      <text x="210" y="465" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontWeight="700">
        Hop 3: Code Diff ↓
      </text>

      {/* Tier 3: CODE DIFF */}
      <g transform="translate(16, 478)">
        <rect width="388" height="114" rx="10" fill="#071b12" stroke="#059669" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="#0d3522" />
        <circle cx="16" cy="14" r="4" fill="#34d399" />
        <text x="28" y="19" fill="#d1fae5" fontSize="11" fontWeight="800" fontFamily="monospace">
          TIER 3 · CODE DIFF
        </text>
        <rect x="270" y="6" width="108" height="16" rx="4" fill="#047857" />
        <text x="324" y="18" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">
          AGENT CODE GEN
        </text>
        <text x="14" y="46" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#34d399" fontWeight="700">AST Mutations:</tspan> Concrete code authored in seconds (&lt; 10s)
        </text>
        <text x="14" y="64" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">Test Additions:</tspan> TDD assertions compile and pass cleanly
        </text>
        <text x="14" y="82" fill="#cbd5e1" fontSize="10.5">
          • <tspan fill="#f1f5f9" fontWeight="600">Compiler Verification:</tspan> Clean typecheck &amp; strict linter run
        </text>
        <rect x="14" y="92" width="360" height="14" rx="3" fill="#041f14" />
        <text x="194" y="103" textAnchor="middle" fill="#34d399" fontSize="8.5" fontWeight="800">
          RECEIVING TIER 0 INVARIANTS DIRECTLY (Zero Semantic Dropout)
        </text>
      </g>

      {/* CI Verifier Gate */}
      <g transform="translate(16, 608)">
        <rect width="388" height="106" rx="10" fill="#0d111d" stroke="#ec4899" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="#2a0c1e" />
        <circle cx="16" cy="14" r="4" fill="#ec4899" />
        <text x="28" y="19" fill="#fce7f3" fontSize="10.5" fontWeight="800">
          PRE-COMMIT GATE: Δ(Code Diff, intent.md)
        </text>
        <rect x="286" y="6" width="92" height="16" rx="4" fill="#be185d" />
        <text x="332" y="18" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">
          ZERO BREACHES
        </text>
        <text x="14" y="48" fill="#f472b6" fontSize="10" fontWeight="700" fontFamily="monospace">
          assert(Δ(AST_Diff, Tier0_Invariants) == ∅)
        </text>
        <text x="14" y="68" fill="#cbd5e1" fontSize="10">
          • <tspan fill="#34d399" fontWeight="700">Pass Condition:</tspan> Zero scope violations, clean AST diff
        </text>
        <text x="14" y="86" fill="#94a3b8" fontSize="9.5">
          • Blocks synthetic spec slop before pull request merge
        </text>
      </g>

      {/* Provenance */}
      <text x="210" y="746" textAnchor="middle" fill="#94a3b8" fontSize="10">
        Illustrative · Spec-driven 4-tier pipeline &amp; residual invariant rail · Gaia Research
      </text>
    </svg>
  );
}
