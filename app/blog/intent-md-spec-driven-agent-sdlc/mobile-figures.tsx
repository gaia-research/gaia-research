/* The same figures, redrawn for a phone. */

export function MobileFigureFourArtifacts() {
  return (
    <svg viewBox="0 0 420 780" role="img" aria-labelledby="m4a-title m4a-desc">
      <title id="m4a-title">4-Tier Artifact Pipeline (Mobile)</title>
      <desc id="m4a-desc">
        Vertical 4-tier pipeline illustrating intent.md flowing through spec.md and plan.md into code diff, with a direct residual
        skip-connection pinning Tier 0 invariants into pre-commit verification.
      </desc>

      <defs>
        <marker id="m4a-arrow-main" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--blue)" />
        </marker>
        <marker id="m4a-arrow-caution" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--fig-amber)" />
        </marker>
        <marker id="m4a-arrow-good" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--fig-green)" />
        </marker>
      </defs>

      {/* Header Block */}
      <text x="210" y="28" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">
        THE 4-TIER ARTIFACT CHAIN
      </text>
      <text x="210" y="46" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        INTENT.MD to Code Diff with Residual Skip-Connection
      </text>

      {/* Tier 0: INTENT.MD */}
      <g transform="translate(16, 62)">
        <rect width="388" height="114" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="var(--blue-wash)" />
        <circle cx="16" cy="14" r="4" fill="var(--blue)" />
        <text x="28" y="19" fill="var(--ink)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          TIER 0 · INTENT.MD
        </text>
        <rect x="270" y="6" width="108" height="16" rx="4" fill="var(--blue-soft)" />
        <text x="324" y="18" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          HUMAN RATIFIED
        </text>
        <text x="14" y="46" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--tx-blue)" fontWeight="700">
            Outcome &amp; Non-Goals:
          </tspan>{" "}
          Strategic target + negative boundaries
        </text>
        <text x="14" y="64" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            Invariants:
          </tspan>{" "}
          Zero external calls on hot path; no DB migration
        </text>
        <text x="14" y="82" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            Discipline:
          </tspan>{" "}
          50-Line Budget strictly enforced; zero fluff
        </text>
        <rect x="8" y="92" width="372" height="15" rx="3" fill="var(--paper)" />
        <text x="194" y="103" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          ★ Pinned into agent context as immutable ground truth
        </text>
      </g>

      <line
        x1="210"
        y1="176"
        x2="210"
        y2="204"
        stroke="var(--blue)"
        strokeWidth="1.8"
        strokeDasharray="3 2"
        markerEnd="url(#m4a-arrow-main)"
      />
      <rect x="144" y="182" width="132" height="16" rx="4" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
      <text x="210" y="193" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
        Hop 1: Schema Spec ↓
      </text>

      {/* Tier 1: SPEC.MD */}
      <g transform="translate(16, 206)">
        <rect width="388" height="106" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="var(--blue-wash)" />
        <circle cx="16" cy="14" r="4" fill="var(--blue)" />
        <text x="28" y="19" fill="var(--ink)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          TIER 1 · SPEC.MD
        </text>
        <rect x="256" y="6" width="122" height="16" rx="4" fill="var(--blue-soft)" />
        <text x="317" y="18" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          SKILL CONSTRAINED
        </text>
        <text x="14" y="46" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--tx-blue)" fontWeight="700">
            Machine Contracts:
          </tspan>{" "}
          Input/output schemas &amp; type contracts
        </text>
        <text x="14" y="64" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            Security Bounds:
          </tspan>{" "}
          Token validation logic, rate limit rules
        </text>
        <text x="14" y="82" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            NFR Budgets:
          </tspan>{" "}
          Latency budget &lt; 25ms; memory delta &lt; 512B
        </text>
      </g>

      <line
        x1="210"
        y1="312"
        x2="210"
        y2="340"
        stroke="var(--fig-amber)"
        strokeWidth="1.8"
        strokeDasharray="3 2"
        markerEnd="url(#m4a-arrow-caution)"
      />
      <rect x="140" y="318" width="140" height="16" rx="4" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="0.8" />
      <text x="210" y="329" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
        Hop 2: Plan Mode DAG ↓
      </text>

      {/* Tier 2: PLAN.MD */}
      <g transform="translate(16, 342)">
        <rect width="388" height="106" rx="10" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="var(--fig-amber-wash)" />
        <circle cx="16" cy="14" r="4" fill="var(--fig-amber)" />
        <text x="28" y="19" fill="var(--tx-amber)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          TIER 2 · PLAN.MD
        </text>
        <rect x="270" y="6" width="108" height="16" rx="4" fill="var(--bar-amber)" />
        <text x="324" y="18" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          PLAN MODE GATE
        </text>
        <text x="14" y="46" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--tx-amber)" fontWeight="700">
            Execution DAG:
          </tspan>{" "}
          Whitelisted target files &amp; modification steps
        </text>
        <text x="14" y="64" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            Test Assertions:
          </tspan>{" "}
          Explicit command suite for each step
        </text>
        <text x="14" y="82" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            Blast Radius:
          </tspan>{" "}
          Calibrated to task ambiguity &amp; reversibility
        </text>
      </g>

      <line
        x1="210"
        y1="448"
        x2="210"
        y2="476"
        stroke="var(--fig-green)"
        strokeWidth="1.8"
        strokeDasharray="3 2"
        markerEnd="url(#m4a-arrow-good)"
      />
      <rect x="150" y="454" width="120" height="16" rx="4" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="0.8" />
      <text x="210" y="465" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
        Hop 3: Code Diff ↓
      </text>

      {/* Tier 3: CODE DIFF */}
      <g transform="translate(16, 478)">
        <rect width="388" height="114" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="var(--fig-green-wash)" />
        <circle cx="16" cy="14" r="4" fill="var(--fig-green)" />
        <text x="28" y="19" fill="var(--tx-green)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          TIER 3 · CODE DIFF
        </text>
        <rect x="270" y="6" width="108" height="16" rx="4" fill="var(--fig-green-soft)" />
        <text x="324" y="18" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          AGENT CODE GEN
        </text>
        <text x="14" y="46" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--tx-green)" fontWeight="700">
            AST Mutations:
          </tspan>{" "}
          Concrete code authored in seconds (&lt; 10s)
        </text>
        <text x="14" y="64" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            Test Additions:
          </tspan>{" "}
          TDD assertions compile and pass cleanly
        </text>
        <text x="14" y="82" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--ink)" fontWeight="600">
            Compiler Verification:
          </tspan>{" "}
          Clean typecheck &amp; strict linter run
        </text>
        <rect x="8" y="92" width="372" height="15" rx="3" fill="var(--paper)" />
        <text x="194" y="103" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          RECEIVING TIER 0 INVARIANTS DIRECTLY (Zero Semantic Dropout)
        </text>
      </g>

      {/* CI Verifier Gate */}
      <g transform="translate(16, 608)">
        <rect width="388" height="106" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.4" />
        <path d="M 0 10 Q 0 0 10 0 L 378 0 Q 388 0 388 10 L 388 28 L 0 28 Z" fill="var(--pink-wash)" />
        <circle cx="16" cy="14" r="4" fill="var(--pink)" />
        <text x="28" y="19" fill="var(--ink)" fontSize="12" fontWeight="800">
          PRE-COMMIT GATE: Δ(Code Diff, intent.md)
        </text>
        <rect x="280" y="6" width="98" height="16" rx="4" fill="var(--bar-pink)" />
        <text x="329" y="18" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          ZERO BREACHES
        </text>
        <text x="14" y="48" fill="var(--tx-pink)" fontSize="12" fontWeight="700" fontFamily="var(--f-code)">
          assert(Δ(AST_Diff, Tier0_Invariants) == ∅)
        </text>
        <text x="14" y="68" fill="var(--ink-2)" fontSize="12">
          •{" "}
          <tspan fill="var(--tx-green)" fontWeight="700">
            Pass Condition:
          </tspan>{" "}
          Zero scope violations, clean AST diff
        </text>
        <text x="14" y="86" fill="var(--ink-2)" fontSize="12">
          • Blocks synthetic spec slop before pull request merge
        </text>
      </g>

      {/* Provenance */}
      <text x="210" y="746" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Spec-driven 4-tier pipeline &amp; residual invariant rail · Gaia Research
      </text>
    </svg>
  );
}
