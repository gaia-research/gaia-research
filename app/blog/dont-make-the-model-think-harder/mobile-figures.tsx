import { Caution } from "./Caution";

/* The same figures, redrawn for a phone. */

export function MobileFigureEffortSpectrum() {
  return (
    <svg viewBox="0 0 420 900" role="img" aria-labelledby="m-eff-title m-eff-desc">
      <title id="m-eff-title">Reasoning Effort: A Search Budget, Not an Intelligence Slider</title>
      <desc id="m-eff-desc">
        Mobile vertical breakdown showing reasoning effort as a test-time search budget across frozen weights rather than an intelligence
        slider.
      </desc>
      <defs>
        <linearGradient id="m-eff-dial-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--blue)" />
          <stop offset="50%" stopColor="var(--pink)" />
          <stop offset="100%" stopColor="var(--pink)" />
        </linearGradient>
      </defs>

      {/* Header */}
      <text x="210" y="28" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="800">
        REASONING EFFORT: SEARCH BUDGET
      </text>
      <text x="210" y="46" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Deliberation depth over frozen weights — not an intelligence slider
      </text>

      {/* False Model Banner */}
      <g id="m-eff-false-model">
        <rect
          x="14"
          y="58"
          width="392"
          height="56"
          rx="8"
          fill="var(--paper)"
          stroke="var(--fig-red-wash)"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <rect x="22" y="65" width="156" height="20" rx="4" fill="var(--fig-red-wash)" stroke="var(--fig-red)" strokeWidth="0.8" />
        <text x="100" y="79" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          ✕ FLAWED MODEL
        </text>
        <text x="186" y="79" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700" letterSpacing="-0.25">
          &quot;The Intelligence Slider&quot;
        </text>
        <rect x="312" y="65" width="86" height="20" rx="4" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="0.8" />
        <text x="355" y="79" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
          IQ Fixed
        </text>
        <text x="24" y="102" fill="var(--ink-2)" fontSize="12" fontWeight="600">
          &quot;Dumb&quot; Fast Mode
        </text>
        <line x1="126" y1="98" x2="276" y2="98" stroke="var(--fig-rule-strong)" strokeWidth="1.5" />
        <line x1="126" y1="98" x2="276" y2="98" stroke="var(--fig-red)" strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="178" y="89" width="48" height="18" rx="9" fill="var(--pink-wash)" stroke="var(--fig-red)" strokeWidth="0.8" />
        <text x="202" y="102" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          MYTH
        </text>
        <text x="286" y="102" fill="var(--fig-red-deep)" fontSize="12" fontWeight="600">
          &quot;Genius&quot; Slow Mode
        </text>
      </g>

      {/* True Model Section Header */}
      <g id="m-eff-true-model-hdr">
        <rect x="14" y="122" width="392" height="30" rx="6" fill="var(--paper)" stroke="var(--blue-soft)" strokeWidth="1" />
        <rect x="20" y="127" width="156" height="20" rx="4" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
        <text x="98" y="141" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          ✓ GROUND TRUTH
        </text>
        <text x="184" y="134" fill="var(--ink)" fontSize="12" fontWeight="700">
          Test-Time{" "}
          <tspan x="184" dy="14">
            Search Budget
          </tspan>
        </text>
        <text x="294" y="141" fill="var(--tx-blue)" fontSize="12" fontWeight="700" textAnchor="end">
          0k
        </text>
        <rect x="300" y="134" width="56" height="6" rx="3" fill="url(#m-eff-dial-grad)" />
        <text x="362" y="141" fill="var(--tx-pink)" fontSize="12" fontWeight="700" textAnchor="start">
          64k+
        </text>
      </g>

      {/* 6 Effort Tier Cards */}
      {/* Tier 1: none */}
      <g id="m-eff-card-none" transform="translate(14, 158)">
        <rect width="392" height="106" rx="8" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1" />
        <g transform="translate(10, 10)">
          <rect width="104" height="86" rx="6" fill="var(--paper)" stroke="var(--rule)" strokeWidth="0.8" />
          <circle cx="52" cy="18" r="4" fill="var(--ink-2)" />
          <line x1="52" y1="22" x2="52" y2="52" stroke="var(--fig-rule-strong)" strokeWidth="1.5" />
          <circle cx="52" cy="54" r="3.5" fill="var(--ink-3)" />
          <rect x="12" y="65" width="80" height="15" rx="3" fill="var(--paper)" />
          <text x="52" y="76" textAnchor="middle" fill="var(--ink-2)" fontSize="12" fontWeight="700">
            1 direct pass
          </text>
        </g>
        <rect x="124" y="10" width="58" height="20" rx="4" fill="var(--paper-under)" />
        <text x="153" y="24" textAnchor="middle" fill="var(--ink-2)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          none
        </text>
        <rect x="188" y="10" width="80" height="20" rx="4" fill="var(--paper)" stroke="var(--rule)" strokeWidth="0.8" />
        <text x="228" y="24" textAnchor="middle" fill="var(--ink-2)" fontSize="12" fontWeight="700">
          0 tokens
        </text>
        <text x="380" y="24" textAnchor="end" fill="var(--ink-2)" fontSize="12" fontWeight="600">
          Greedy
        </text>
        <text x="124" y="49" fill="var(--ink)" fontSize="13" fontWeight="800">
          Direct Pass
        </text>
        <text x="124" y="68" fill="var(--ink-2)" fontSize="12">
          Zero thinking tokens · Single forward pass
        </text>
        <text x="124" y="86" fill="var(--ink-2)" fontSize="12">
          Instant output without deliberative search
        </text>
      </g>

      {/* Tier 2: low */}
      <g id="m-eff-card-low" transform="translate(14, 270)">
        <rect width="392" height="106" rx="8" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.2" />
        <g transform="translate(10, 10)">
          <rect width="104" height="86" rx="6" fill="var(--paper)" stroke="var(--blue-wash)" strokeWidth="0.8" />
          <circle cx="52" cy="16" r="4" fill="var(--blue)" />
          <line x1="52" y1="20" x2="34" y2="44" stroke="var(--blue)" strokeWidth="1.5" />
          <line x1="52" y1="20" x2="70" y2="44" stroke="var(--fig-rule-strong)" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="34" cy="46" r="3.5" fill="var(--blue)" />
          <circle cx="70" cy="46" r="3" fill="var(--ink-3)" />
          <rect x="14" y="65" width="40" height="15" rx="3" fill="var(--blue-wash)" />
          <text x="34" y="76" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
            accept
          </text>
          <rect x="58" y="65" width="40" height="15" rx="3" fill="var(--pink-wash)" />
          <text x="78" y="76" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
            prune
          </text>
        </g>
        <rect x="124" y="10" width="58" height="20" rx="4" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
        <text x="153" y="24" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          low
        </text>
        <rect x="188" y="10" width="86" height="20" rx="4" fill="var(--paper)" stroke="var(--blue)" strokeWidth="0.8" />
        <text x="231" y="24" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          ~1k tokens
        </text>
        <text x="380" y="24" textAnchor="end" fill="var(--tx-blue)" fontSize="12" fontWeight="600">
          1-2 Checks
        </text>
        <text x="124" y="49" fill="var(--ink)" fontSize="13" fontWeight="800">
          Local Fork
        </text>
        <text x="124" y="68" fill="var(--ink-2)" fontSize="12">
          1–2 shallow branch checks · Quick sanity filter
        </text>
        <text x="124" y="86" fill="var(--ink-2)" fontSize="12">
          Validates ambiguities on prompt alternatives
        </text>
      </g>

      {/* Tier 3: medium */}
      <g id="m-eff-card-medium" transform="translate(14, 382)">
        <rect width="392" height="106" rx="8" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.2" />
        <g transform="translate(10, 10)">
          <rect width="104" height="86" rx="6" fill="var(--paper)" stroke="var(--blue-wash)" strokeWidth="0.8" />
          <circle cx="52" cy="14" r="3.5" fill="var(--blue)" />
          <line x1="52" y1="17" x2="70" y2="34" stroke="var(--blue)" strokeWidth="1.5" />
          <circle cx="70" cy="36" r="3" fill="var(--blue)" />
          <line x1="70" y1="39" x2="56" y2="56" stroke="var(--fig-green)" strokeWidth="1.5" />
          <circle cx="56" cy="58" r="3.5" fill="var(--fig-green)" />
          <rect x="16" y="66" width="72" height="15" rx="3" fill="var(--fig-green-wash)" />
          <text x="52" y="77" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
            backtrack ✓
          </text>
        </g>
        <rect x="124" y="10" width="64" height="20" rx="4" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
        <text x="156" y="24" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          medium
        </text>
        <rect x="194" y="10" width="86" height="20" rx="4" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
        <text x="237" y="24" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          ~4k tokens
        </text>
        <text x="380" y="24" textAnchor="end" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          Optimal ROI
        </text>
        <text x="124" y="49" fill="var(--ink)" fontSize="13" fontWeight="800">
          Backtrack &amp; Fix
        </text>
        <text x="124" y="68" fill="var(--ink-2)" fontSize="12">
          Multi-step verification · Branch self-correction
        </text>
        <text x="124" y="86" fill="var(--ink-2)" fontSize="12">
          Rolls back failed paths to locate viable fixes
        </text>
      </g>

      {/* Tier 4: high */}
      <g id="m-eff-card-high" transform="translate(14, 494)">
        <rect width="392" height="106" rx="8" fill="var(--pink-wash)" stroke="var(--pink-deep)" strokeWidth="1.2" />
        <g transform="translate(10, 10)">
          <rect width="104" height="86" rx="6" fill="var(--paper)" stroke="var(--pink-wash)" strokeWidth="0.8" />
          <circle cx="52" cy="12" r="3" fill="var(--pink-deep)" />
          <line x1="52" y1="15" x2="28" y2="30" stroke="var(--pink-deep)" strokeWidth="1" />
          <line x1="52" y1="15" x2="76" y2="30" stroke="var(--pink-deep)" strokeWidth="1.2" />
          <circle cx="28" cy="32" r="2.5" fill="var(--pink-deep)" />
          <circle cx="76" cy="32" r="2.5" fill="var(--pink-deep)" />
          <line x1="76" y1="34" x2="88" y2="52" stroke="var(--pink-deep)" strokeWidth="1.5" />
          <circle cx="88" cy="54" r="3.5" fill="var(--fig-green)" />
          <rect x="16" y="66" width="72" height="15" rx="3" fill="var(--pink-wash)" />
          <text x="52" y="77" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
            deep branch
          </text>
        </g>
        <rect x="124" y="10" width="58" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink-deep)" strokeWidth="0.8" />
        <text x="153" y="24" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          high
        </text>
        <rect x="188" y="10" width="92" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink-deep)" strokeWidth="0.8" />
        <text x="234" y="24" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          ~16k tokens
        </text>
        <text x="380" y="24" textAnchor="end" fill="var(--tx-blue)" fontSize="12" fontWeight="600">
          Parallel Tree
        </text>
        <text x="124" y="49" fill="var(--ink)" fontSize="13" fontWeight="800">
          Deep Multi-Path
        </text>
        <text x="124" y="68" fill="var(--ink-2)" fontSize="12">
          Parallel path exploration · Hypothesis refutation
        </text>
        <text x="124" y="84" fill="var(--ink-2)" fontSize="12">
          Prunes flawed hypotheses{" "}
          <tspan x="124" dy="14">
            across competing branches
          </tspan>
        </text>
      </g>

      {/* Tier 5: xhigh */}
      <g id="m-eff-card-xhigh" transform="translate(14, 606)">
        <rect width="392" height="106" rx="8" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.2" />
        <g transform="translate(10, 10)">
          <rect width="104" height="86" rx="6" fill="var(--paper)" stroke="var(--pink-wash)" strokeWidth="0.8" />
          <circle cx="52" cy="10" r="3" fill="var(--pink)" />
          <line x1="52" y1="13" x2="26" y2="26" stroke="var(--pink)" strokeWidth="0.8" />
          <line x1="52" y1="13" x2="78" y2="26" stroke="var(--pink)" strokeWidth="1" />
          <circle cx="78" cy="27" r="2.5" fill="var(--pink)" />
          <line x1="78" y1="29" x2="88" y2="42" stroke="var(--pink)" strokeWidth="1.2" />
          <circle cx="88" cy="43" r="2.5" fill="var(--fig-green)" />
          <line x1="88" y1="45" x2="88" y2="57" stroke="var(--fig-green)" strokeWidth="1.5" />
          <circle cx="88" cy="58" r="3.5" fill="var(--fig-green)" />
          <rect x="6" y="66" width="92" height="15" rx="3" fill="var(--pink-wash)" />
          <text x="52" y="77" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
            extended search
          </text>
        </g>
        <rect x="124" y="10" width="64" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="0.8" />
        <text x="156" y="24" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          xhigh
        </text>
        <rect x="194" y="10" width="92" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="0.8" />
        <text x="240" y="24" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="700">
          ~32k tokens
        </text>
        <text x="380" y="24" textAnchor="end" fill="var(--tx-pink)" fontSize="12" fontWeight="600">
          Deep CoT
        </text>
        <text x="124" y="49" fill="var(--ink)" fontSize="13" fontWeight="800">
          Deep Exploration
        </text>
        <text x="124" y="68" fill="var(--ink-2)" fontSize="12">
          Extended CoT budget · Complex multi-file logic
        </text>
        <text x="124" y="84" fill="var(--ink-2)" fontSize="12">
          Exhaustive branch validation{" "}
          <tspan x="124" dy="14">
            across interrelated modules
          </tspan>
        </text>
      </g>

      {/* Tier 6: max */}
      <g id="m-eff-card-max" transform="translate(14, 718)">
        <rect width="392" height="106" rx="8" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <g transform="translate(10, 10)">
          <rect width="104" height="86" rx="6" fill="var(--paper)" stroke="var(--pink-wash)" strokeWidth="0.8" />
          <circle cx="52" cy="10" r="3" fill="var(--pink)" />
          <line x1="52" y1="12" x2="22" y2="24" stroke="var(--pink)" strokeWidth="0.8" />
          <line x1="52" y1="12" x2="82" y2="24" stroke="var(--pink)" strokeWidth="1.2" />
          <circle cx="82" cy="25" r="2.5" fill="var(--pink)" />
          <line x1="82" y1="27" x2="90" y2="40" stroke="var(--pink)" strokeWidth="1.5" />
          <circle cx="90" cy="42" r="2.5" fill="var(--fig-green)" />
          <line x1="90" y1="44" x2="90" y2="56" stroke="var(--fig-green)" strokeWidth="2" />
          <circle cx="90" cy="58" r="4" fill="var(--fig-green)" stroke="var(--fig-amber)" strokeWidth="1.5" />
          <rect x="9" y="66" width="86" height="15" rx="3" fill="var(--pink-wash)" />
          <text x="52" y="77" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
            frontier search
          </text>
        </g>
        <rect x="124" y="10" width="58" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="0.8" />
        <text x="153" y="24" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800" fontFamily="var(--f-code)">
          max
        </text>
        <rect x="188" y="10" width="98" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="0.8" />
        <text x="237" y="24" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="700">
          ~64k+ tokens
        </text>
        <text x="380" y="24" textAnchor="end" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
          Frontier
        </text>
        <text x="124" y="49" fill="var(--ink)" fontSize="13" fontWeight="800">
          Frontier Search
        </text>
        <text x="124" y="68" fill="var(--ink-2)" fontSize="12">
          Exhaustive deliberation budget · Deepest search
        </text>
        <text x="124" y="86" fill="var(--ink-2)" fontSize="12">
          Full tree expansion across frozen model weights
        </text>
      </g>

      {/* Bottom Summary Bar */}
      <rect x="14" y="832" width="392" height="36" rx="6" fill="var(--paper)" stroke="var(--blue-soft)" strokeWidth="1" />
      <text x="210" y="848" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
        PRINCIPLE: DELIBERATION SCALES DEPTH, NOT IQ
      </text>
      <text x="210" y="861" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Weights are frozen · Search tokens purchase branch verification
      </text>

      {/* Provenance */}
      <text x="210" y="885" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Conceptual search depth analogues · Gaia Research
      </text>
    </svg>
  );
}

export function MobileFigureWhatsMissing() {
  return (
    <svg viewBox="0 0 420 860" role="img" aria-labelledby="m-wm-title m-wm-desc">
      <title id="m-wm-title">Triage the Bottleneck: What Is Actually Missing?</title>
      <desc id="m-wm-desc">
        Mobile vertical triage flow mapping facts, inference, and confidence to their root bottlenecks, anti-pattern traps, and proper
        engineering actions.
      </desc>
      <defs>
        <marker id="m-wm-arrow-main" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--blue)" />
        </marker>
        <marker id="m-wm-arrow-accent" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--pink)" />
        </marker>
        <marker id="m-wm-arrow-good" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--fig-green)" />
        </marker>
      </defs>

      {/* Header */}
      <text x="210" y="28" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="800">
        WHAT&apos;S MISSING? TRIAGE THE GAP
      </text>
      <text x="210" y="46" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Isolate evidence, deduction, or proof before allocating compute
      </text>

      {/* Root Node */}
      <g id="m-wm-root">
        <rect x="14" y="58" width="392" height="44" rx="8" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.2" />
        <circle cx="28" cy="80" r="4" fill="var(--blue)" />
        <circle cx="40" cy="80" r="4" fill="var(--pink)" />
        <circle cx="52" cy="80" r="4" fill="var(--fig-green)" />
        <text x="220" y="75" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          IDENTIFY THE LIMITING FACTOR FIRST
        </text>
        <text x="220" y="91" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
          Match the bottleneck to the exact execution tool
        </text>
      </g>

      {/* Downward Connector to Card 1 */}
      <line
        x1="210"
        y1="102"
        x2="210"
        y2="120"
        stroke="var(--blue)"
        strokeWidth="2"
        strokeDasharray="3 3"
        markerEnd="url(#m-wm-arrow-main)"
      />

      {/* Card 1: FACTS */}
      <g id="m-wm-card-facts" transform="translate(14, 122)">
        <rect width="392" height="190" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <path d="M 0 10 Q 0 0 10 0 L 382 0 Q 392 0 392 10 L 392 34 L 0 34 Z" fill="var(--blue-wash)" />
        <rect x="10" y="7" width="80" height="20" rx="4" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
        <text x="50" y="21" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          1. FACTS
        </text>
        <text x="98" y="21" fill="var(--ink-2)" fontSize="12" fontWeight="600">
          Missing Evidence
        </text>
        <rect x="296" y="7" width="86" height="20" rx="4" fill="var(--paper)" stroke="var(--blue-soft)" strokeWidth="0.8" />
        <text x="339" y="21" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          RETRIEVE
        </text>

        {/* Root Bottleneck Box */}
        <rect x="10" y="42" width="372" height="42" rx="6" fill="var(--paper)" stroke="var(--blue-soft)" strokeWidth="1" />
        <text x="18" y="56" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          ROOT BOTTLENECK:
        </text>
        <text x="18" y="72" fill="var(--ink)" fontSize="12">
          Model lacks current repo files, schemas, or docs.
        </text>

        <Caution x={12} y={99} color="var(--fig-red-deep)" />
        <text x="26" y="99" fill="var(--fig-red-deep)" fontSize="12" fontWeight="600">
          Trap: Thinking harder cannot invent unobserved files
        </text>

        {/* Action Box */}
        <rect x="10" y="106" width="372" height="74" rx="8" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="1.2" />
        <text x="20" y="125" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          ACTION: RETRIEVE VIA TOOLS
        </text>
        <rect x="268" y="112" width="104" height="18" rx="4" fill="var(--blue-wash)" />
        <text x="320" y="125" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          0 Tokens · Fast
        </text>
        <text x="20" y="145" fill="var(--ink-2)" fontSize="12">
          Tools: grep, read, bash, git, file inspection
        </text>
        <text x="20" y="163" fill="var(--tx-blue)" fontSize="12">
          Acquires ground truth before any CoT reasoning begins
        </text>
      </g>

      {/* Downward Connector to Card 2 */}
      <line
        x1="210"
        y1="312"
        x2="210"
        y2="340"
        stroke="var(--pink)"
        strokeWidth="2"
        strokeDasharray="3 3"
        markerEnd="url(#m-wm-arrow-accent)"
      />
      <rect x="142" y="318" width="136" height="18" rx="9" fill="var(--paper)" stroke="var(--pink)" strokeWidth="0.8" />
      <text x="210" y="330" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        EVIDENCE IN HAND ▼
      </text>

      {/* Card 2: INFERENCE */}
      <g id="m-wm-card-inference" transform="translate(14, 344)">
        <rect width="392" height="190" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <path d="M 0 10 Q 0 0 10 0 L 382 0 Q 392 0 392 10 L 392 34 L 0 34 Z" fill="var(--pink-wash)" />
        <rect x="10" y="7" width="96" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="0.8" />
        <text x="58" y="21" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
          2. INFERENCE
        </text>
        <text x="114" y="21" fill="var(--ink-2)" fontSize="12" fontWeight="600">
          Multi-Step Logic
        </text>
        <rect x="296" y="7" width="86" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink-wash)" strokeWidth="0.8" />
        <text x="339" y="21" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
          REASON
        </text>

        {/* Root Bottleneck Box */}
        <rect x="10" y="42" width="372" height="42" rx="6" fill="var(--pink-wash)" stroke="var(--pink-wash)" strokeWidth="1" />
        <text x="18" y="56" fill="var(--tx-pink)" fontSize="12" fontWeight="700">
          ROOT BOTTLENECK:
        </text>
        <text x="18" y="72" fill="var(--ink)" fontSize="12">
          Evidence present, but multi-step deduction required.
        </text>

        <Caution x={12} y={99} color="var(--fig-red-deep)" />
        <text x="26" y="99" fill="var(--fig-red-deep)" fontSize="12" fontWeight="600">
          Trap: Dumping more raw context won&apos;t solve logic
        </text>

        {/* Action Box */}
        <rect x="10" y="106" width="372" height="74" rx="8" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="1.2" />
        <text x="20" y="125" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
          ACTION: REASON VIA TOKENS
        </text>
        <rect x="264" y="112" width="108" height="18" rx="4" fill="var(--pink-wash)" />
        <text x="318" y="125" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="700">
          Compute-Bound
        </text>
        <text x="20" y="145" fill="var(--ink-2)" fontSize="12">
          Tools: Reasoning tokens, Chain-of-Thought, search
        </text>
        <text x="20" y="163" fill="var(--tx-pink)" fontSize="12">
          Spends search budget to solve constraints and edge cases
        </text>
      </g>

      {/* Downward Connector to Card 3 */}
      <line
        x1="210"
        y1="534"
        x2="210"
        y2="562"
        stroke="var(--fig-green)"
        strokeWidth="2"
        strokeDasharray="3 3"
        markerEnd="url(#m-wm-arrow-good)"
      />
      <rect x="150" y="540" width="120" height="18" rx="9" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="0.8" />
      <text x="210" y="552" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        PLAN DRAFTED ▼
      </text>

      {/* Card 3: CONFIDENCE */}
      <g id="m-wm-card-confidence" transform="translate(14, 566)">
        <rect width="392" height="190" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <path d="M 0 10 Q 0 0 10 0 L 382 0 Q 392 0 392 10 L 392 34 L 0 34 Z" fill="var(--fig-green-wash)" />
        <rect x="10" y="7" width="110" height="20" rx="4" fill="var(--fig-green-soft)" stroke="var(--fig-green)" strokeWidth="0.8" />
        <text x="65" y="21" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          3. CONFIDENCE
        </text>
        <text x="128" y="21" fill="var(--ink-2)" fontSize="12" fontWeight="600">
          Empirical Proof
        </text>
        <rect x="296" y="7" width="86" height="20" rx="4" fill="var(--fig-green-wash)" stroke="var(--fig-green-soft)" strokeWidth="0.8" />
        <text x="339" y="21" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          VERIFY
        </text>

        {/* Root Bottleneck Box */}
        <rect x="10" y="42" width="372" height="42" rx="6" fill="var(--fig-green-wash)" stroke="var(--fig-green-soft)" strokeWidth="1" />
        <text x="18" y="56" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          ROOT BOTTLENECK:
        </text>
        <text x="18" y="72" fill="var(--ink)" fontSize="12">
          Candidate solution exists, but validity is unverified.
        </text>

        <Caution x={12} y={99} color="var(--fig-red-deep)" />
        <text x="26" y="99" fill="var(--fig-red-deep)" fontSize="12" fontWeight="600">
          Trap: Self-rumination ≠ deterministic ground truth
        </text>

        {/* Action Box */}
        <rect x="10" y="106" width="372" height="74" rx="8" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="1.2" />
        <text x="20" y="125" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          ACTION: VERIFY IN RUNTIME
        </text>
        <rect x="264" y="112" width="108" height="18" rx="4" fill="var(--fig-green-soft)" />
        <text x="318" y="125" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          Deterministic
        </text>
        <text x="20" y="145" fill="var(--ink-2)" fontSize="12">
          Tools: Compiler (tsc), test runner (vitest), linter
        </text>
        <text x="20" y="163" fill="var(--tx-green)" fontSize="12">
          Executes real assertions to prove code before shipping
        </text>
      </g>

      {/* Bottom Banner */}
      <g id="m-wm-bottom-banner">
        <rect x="14" y="768" width="392" height="52" rx="8" fill="var(--paper)" stroke="var(--blue-soft)" strokeWidth="1.2" />
        <text x="210" y="788" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          Retrieve Facts ➔ Reason Constraints ➔ Verify in Runtime
        </text>
        <text x="210" y="806" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
          Never deliberate on what can be cheaply read or tested
        </text>
      </g>

      {/* Provenance */}
      <text x="210" y="842" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Conceptual triage framework · Gaia Research
      </text>
    </svg>
  );
}

export function MobileFigureTwoEngines() {
  return (
    <svg viewBox="0 0 420 860" role="img" aria-labelledby="m-te-title m-te-desc">
      <title id="m-te-title">The Dual-Engine Architecture (Mobile)</title>
      <desc id="m-te-desc">
        Vertical architecture stack showing Engine 1 (Learning / Priors) and Engine 2 (Search / Test-time compute) converging into Minimum
        Sufficient Deliberation.
      </desc>
      <defs>
        <marker id="m-te-arrow-main" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--blue)" />
        </marker>
        <marker id="m-te-arrow-accent" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--pink)" />
        </marker>
        <marker id="m-te-arrow-good" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--fig-green)" />
        </marker>
      </defs>

      {/* Header Block */}
      <text x="210" y="28" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">
        THE DUAL-ENGINE ARCHITECTURE
      </text>
      <text x="210" y="46" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Sutton&apos;s Bitter Lesson: Learning Priors vs. Test-Time Search
      </text>

      {/* Top node: PROBLEM INPUT */}
      <g id="m-te-problem" transform="translate(16, 62)">
        <rect width="388" height="50" rx="10" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.5" />
        <circle cx="20" cy="25" r="4.5" fill="var(--fig-amber)" />
        <text x="34" y="21" fill="var(--ink)" fontSize="12" fontWeight="800">
          PROBLEM INPUT
        </text>
        <rect x="274" y="10" width="102" height="20" rx="4" fill="var(--paper-under)" />
        <text x="325" y="24" textAnchor="middle" fill="var(--ink-2)" fontSize="12" fontWeight="700">
          TASK CONTRACT
        </text>
        <text x="34" y="38" fill="var(--ink-2)" fontSize="12">
          Task prompt, codebase constraints &amp; specifications
        </text>
      </g>

      {/* Downward Connector to Engine 1 */}
      <line
        x1="210"
        y1="112"
        x2="210"
        y2="148"
        stroke="var(--blue)"
        strokeWidth="1.8"
        strokeDasharray="4 3"
        markerEnd="url(#m-te-arrow-main)"
      />
      <rect x="131" y="122" width="158" height="20" rx="5" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1" />
      <text x="210" y="136" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
        1. PARAMETRIC RECALL ↓
      </text>

      {/* Card 1: ENGINE 1: LEARNING */}
      <g id="m-te-card-engine1" transform="translate(16, 152)">
        <rect width="388" height="200" rx="12" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <path d="M 0 12 Q 0 0 12 0 L 376 0 Q 388 0 388 12 L 388 38 L 0 38 Z" fill="var(--blue-wash)" />
        <rect x="10" y="8" width="140" height="22" rx="4" fill="var(--blue-soft)" />
        <text x="80" y="23" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          ENGINE 1: LEARNING
        </text>
        <text x="160" y="23" fill="var(--ink)" fontSize="12" fontWeight="800">
          WHAT I KNOW ALREADY
        </text>

        <rect x="10" y="46" width="368" height="22" rx="4" fill="var(--blue-wash)" stroke="var(--blue-soft)" strokeWidth="0.8" />
        <text x="194" y="61" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          Parametric Priors · System 1 Recall · $0 Search Cost
        </text>

        <g transform="translate(14, 80)">
          <circle cx="4" cy="6" r="3" fill="var(--blue)" />
          <text x="14" y="10" fill="var(--ink)" fontSize="12" fontWeight="600">
            Priors &amp; training weights
          </text>
          <text x="14" y="25" fill="var(--ink-2)" fontSize="12">
            Language syntax, standard idioms &amp; memorized patterns
          </text>

          <circle cx="4" cy="44" r="3" fill="var(--blue)" />
          <text x="14" y="48" fill="var(--ink)" fontSize="12" fontWeight="600">
            Fast associative recall
          </text>
          <text x="14" y="63" fill="var(--ink-2)" fontSize="12">
            Instant recognition across standard architectural shapes
          </text>

          <circle cx="4" cy="82" r="3" fill="var(--ink-3)" />
          <text x="14" y="86" fill="var(--ink-2)" fontSize="12" fontWeight="600">
            Fixed boundary: 0 test-time search compute
          </text>
          <text x="14" y="101" fill="var(--ink-2)" fontSize="12">
            Cannot invent missing repo facts or verify edge cases
          </text>
        </g>
      </g>

      {/* Downward Connector to Engine 2 */}
      <line
        x1="210"
        y1="352"
        x2="210"
        y2="394"
        stroke="var(--pink)"
        strokeWidth="1.8"
        strokeDasharray="4 3"
        markerEnd="url(#m-te-arrow-accent)"
      />
      <rect x="110" y="362" width="200" height="22" rx="6" fill="var(--pink-wash)" stroke="var(--pink-deep)" strokeWidth="1.2" />
      <text x="210" y="377" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        IF UNRESOLVED UNCERTAINTY ↓
      </text>

      {/* Card 2: ENGINE 2: SEARCH */}
      <g id="m-te-card-engine2" transform="translate(16, 398)">
        <rect width="388" height="200" rx="12" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <path d="M 0 12 Q 0 0 12 0 L 376 0 Q 388 0 388 12 L 388 38 L 0 38 Z" fill="var(--pink-wash)" />
        <rect x="10" y="8" width="130" height="22" rx="4" fill="var(--bar-pink)" />
        <text x="75" y="23" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          ENGINE 2: SEARCH
        </text>
        <text x="150" y="23" fill="var(--ink)" fontSize="12" fontWeight="800">
          WHAT I MUST WORK OUT NOW
        </text>

        <rect x="10" y="46" width="368" height="22" rx="4" fill="var(--pink-wash)" stroke="var(--pink-deep)" strokeWidth="0.8" />
        <text x="194" y="61" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="700">
          Test-Time Search Budget · CoT Tokens · Tool Verification
        </text>

        <g transform="translate(14, 80)">
          <circle cx="4" cy="6" r="3" fill="var(--pink)" />
          <text x="14" y="10" fill="var(--ink)" fontSize="12" fontWeight="600">
            Search budget &amp; CoT tokens
          </text>
          <text x="14" y="25" fill="var(--tx-pink)" fontSize="12">
            Dynamic deliberation compute to explore alternatives
          </text>

          <circle cx="4" cy="44" r="3" fill="var(--pink)" />
          <text x="14" y="48" fill="var(--ink)" fontSize="12" fontWeight="600">
            Active tool inspection &amp; environment retrieval
          </text>
          <text x="14" y="63" fill="var(--tx-pink)" fontSize="12">
            Grep, file reads &amp; runtime checks replace speculation
          </text>

          <circle cx="4" cy="82" r="3" fill="var(--pink)" />
          <text x="14" y="86" fill="var(--ink)" fontSize="12" fontWeight="600">
            Deterministic runtime verification
          </text>
          <text x="14" y="101" fill="var(--tx-pink)" fontSize="12">
            Test suites and compiler checks validate solutions
          </text>
        </g>
      </g>

      {/* Downward Connector to Convergence */}
      <line x1="210" y1="598" x2="210" y2="636" stroke="var(--fig-green)" strokeWidth="1.8" markerEnd="url(#m-te-arrow-good)" />

      {/* Convergence Box */}
      <g id="m-te-convergence" transform="translate(16, 640)">
        <rect width="388" height="96" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.8" />
        <text x="194" y="26" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="900">
          MINIMUM SUFFICIENT DELIBERATION
        </text>
        <text x="194" y="48" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="600">
          Rely on priors · Search only where uncertain
        </text>
        <text x="194" y="68" textAnchor="middle" fill="var(--tx-green)" fontSize="12">
          Halt the instant test runner confirms pass
        </text>
        <rect x="70" y="75" width="248" height="15" rx="3" fill="var(--fig-green-wash)" />
        <text x="194" y="86" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          MAX EFFICIENCY · ZERO DECISION CHURN
        </text>
      </g>

      {/* Footer Citation */}
      <text x="210" y="776" textAnchor="middle" fill="var(--ink-2)" fontSize="12" fontStyle="italic">
        Richard Sutton (2019) · The Bitter Lesson
      </text>
      <text x="210" y="794" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Methods that scale with search and learning{" "}
        <tspan x="210" dy="14">
          consistently dominate hand-crafted heuristics.
        </tspan>
      </text>

      {/* Provenance */}
      <text x="210" y="830" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Dual-engine deliberation architecture · Gaia Research
      </text>
    </svg>
  );
}

export function MobileFigureToolsVsThinking() {
  return (
    <svg viewBox="0 0 420 920" role="img" aria-labelledby="m-tvt-title m-tvt-desc">
      <title id="m-tvt-title">Debugging Cycles: Speculation vs. Ground Truth (Mobile)</title>
      <desc id="m-tvt-desc">
        Mobile vertical comparison of debugging without tools (5,000 wasted tokens on ungrounded speculation) versus debugging with tools
        (300 tokens on closed-loop deterministic verification).
      </desc>
      <defs>
        <marker id="m-tvt-arrow-bad" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--fig-red)" />
        </marker>
        <marker id="m-tvt-arrow-good" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="4.5" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="var(--fig-green)" />
        </marker>
      </defs>

      {/* Header */}
      <text x="210" y="28" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="800">
        DEBUGGING: SPECULATION VS. GROUND TRUTH
      </text>
      <text x="210" y="46" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Internal Simulation (No Tools) vs. Closed-Loop Reality (With Tools)
      </text>

      {/* TOP BLOCK: OPEN-LOOP SPECULATION */}
      <g id="m-tvt-block-speculation" transform="translate(16, 60)">
        <rect width="388" height="340" rx="12" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1.5" />
        <path d="M 0 12 Q 0 0 12 0 L 376 0 Q 388 0 388 12 L 388 36 L 0 36 Z" fill="var(--fig-red-wash)" />
        <rect x="10" y="7" width="160" height="22" rx="4" fill="var(--fig-red-wash)" />
        <text x="90" y="22" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          OPEN-LOOP SPECULATION
        </text>
        <text x="180" y="22" fill="var(--ink)" fontSize="12" fontWeight="800">
          WITHOUT TOOLS
        </text>
        <text x="12" y="50" fill="var(--fig-red-deep)" fontSize="12" fontWeight="600">
          Model simulates runtime inside reasoning tokens (unguided drift)
        </text>

        {/* 4 Steps */}
        <rect x="12" y="60" width="364" height="26" rx="5" fill="var(--paper)" stroke="var(--fig-red-wash)" strokeWidth="1" />
        <text x="20" y="77" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          1. Hypothesis:
        </text>
        <text x="106" y="77" fill="var(--ink)" fontSize="12">
          &quot;Maybe auth token expired in middleware?&quot;
        </text>

        <line x1="194" y1="86" x2="194" y2="94" stroke="var(--fig-red)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-bad)" />

        <rect x="12" y="94" width="364" height="26" rx="5" fill="var(--paper)" stroke="var(--fig-red-wash)" strokeWidth="1" />
        <text x="20" y="111" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          2. Imagine Path:
        </text>
        <text x="116" y="111" fill="var(--ink)" fontSize="12" letterSpacing="-0.25">
          Mentally simulates clock skew without reading code
        </text>

        <line x1="194" y1="120" x2="194" y2="128" stroke="var(--fig-red)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-bad)" />

        <rect x="12" y="128" width="364" height="28" rx="5" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1.2" />
        <text x="20" y="146" fill="var(--fig-red-deep)" fontSize="12" fontWeight="900">
          3. &quot;Think Harder&quot;:
        </text>
        <text x="126" y="146" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
          Burns 5,000 tokens inventing race conditions
        </text>

        <line x1="194" y1="156" x2="194" y2="164" stroke="var(--fig-red)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-bad)" />

        <rect x="12" y="164" width="364" height="26" rx="5" fill="var(--paper)" stroke="var(--fig-red-wash)" strokeWidth="1" />
        <text x="20" y="181" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          4. Speculate:
        </text>
        <text x="98" y="181" fill="var(--ink)" fontSize="12">
          Proposes rewrite of network stack for phantom bug
        </text>

        <line x1="194" y1="190" x2="194" y2="198" stroke="var(--fig-red)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-bad)" />

        {/* Result Card */}
        <g transform="translate(12, 198)">
          <rect width="364" height="130" rx="8" fill="var(--pink-wash)" stroke="var(--fig-red)" strokeWidth="1.5" />
          <text x="16" y="24" fill="var(--fig-red-deep)" fontSize="12" fontWeight="900">
            ✕ RESULT: HALLUCINATED ROOT CAUSE
          </text>
          <text x="16" y="48" fill="var(--fig-red-deep)" fontSize="12">
            • 5,000 reasoning tokens wasted on unverified guesswork
          </text>
          <text x="16" y="68" fill="var(--fig-red-deep)" fontSize="12">
            • Real bug in code remains untouched and unfixed
          </text>
          <text x="16" y="88" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
            • Status: FAILED — Open-loop speculation churn
          </text>
          <rect x="4" y="100" width="356" height="20" rx="4" fill="var(--paper)" />
          <text x="182" y="114" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800" letterSpacing="-0.2">
            COST: 5,000 TOKENS WASTED · VERIFICATION: 0% · UNRESOLVED
          </text>
        </g>
      </g>

      {/* Divider */}
      <rect x="185" y="408" width="50" height="24" rx="12" fill="var(--paper)" stroke="var(--fig-rule-strong)" strokeWidth="1.5" />
      <text x="210" y="424" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="900">
        VS
      </text>

      {/* BOTTOM BLOCK: CLOSED-LOOP REALITY */}
      <g id="m-tvt-block-reality" transform="translate(16, 440)">
        <rect width="388" height="340" rx="12" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <path d="M 0 12 Q 0 0 12 0 L 376 0 Q 388 0 388 12 L 388 36 L 0 36 Z" fill="var(--fig-green-wash)" />
        <rect x="10" y="7" width="156" height="22" rx="4" fill="var(--fig-green-soft)" />
        <text x="88" y="22" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          CLOSED-LOOP REALITY
        </text>
        <text x="176" y="22" fill="var(--ink)" fontSize="12" fontWeight="800">
          WITH TOOLS
        </text>
        <text x="12" y="50" fill="var(--tx-green)" fontSize="12" fontWeight="600">
          Model queries ground truth with cheap deterministic tool calls
        </text>

        {/* 4 Steps */}
        <rect x="12" y="60" width="364" height="26" rx="5" fill="var(--fig-green-wash)" stroke="var(--fig-green-soft)" strokeWidth="1" />
        <text x="20" y="77" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          1. Hypothesis:
        </text>
        <text x="106" y="77" fill="var(--ink)" fontSize="12">
          &quot;Check why auth test is failing in CI&quot;
        </text>

        <line x1="194" y1="86" x2="194" y2="94" stroke="var(--fig-green)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-good)" />

        <rect x="12" y="94" width="364" height="26" rx="5" fill="var(--fig-green-wash)" stroke="var(--fig-green-soft)" strokeWidth="1" />
        <text x="20" y="111" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          2. Inspect Code:
        </text>
        <text x="116" y="111" fill="var(--ink)" fontSize="12">
          grep auth.ts → locates missing return on line 42
        </text>

        <line x1="194" y1="120" x2="194" y2="128" stroke="var(--fig-green)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-good)" />

        <rect x="12" y="128" width="364" height="26" rx="5" fill="var(--fig-green-wash)" stroke="var(--fig-green-soft)" strokeWidth="1" />
        <text x="20" y="145" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          3. Run Test:
        </text>
        <text x="96" y="145" fill="var(--ink)" fontSize="12">
          vitest stderr confirms assertion failure
        </text>

        <line x1="194" y1="154" x2="194" y2="162" stroke="var(--fig-green)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-good)" />

        <rect x="12" y="162" width="364" height="28" rx="5" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="1.2" />
        <text x="20" y="180" fill="var(--tx-green)" fontSize="12" fontWeight="900">
          4. Patch &amp; Run:
        </text>
        <text x="116" y="180" fill="var(--tx-green)" fontSize="12" fontWeight="700" letterSpacing="-0.1">
          Applies 1-line return fix → vitest passes in 110ms
        </text>

        <line x1="194" y1="190" x2="194" y2="198" stroke="var(--fig-green)" strokeWidth="1.5" markerEnd="url(#m-tvt-arrow-good)" />

        {/* Result Card */}
        <g transform="translate(12, 198)">
          <rect width="364" height="130" rx="8" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="1.5" />
          <text x="16" y="24" fill="var(--tx-green)" fontSize="12" fontWeight="900">
            ✓ PASS [STOP] — VERIFIED GROUND TRUTH
          </text>
          <text x="16" y="48" fill="var(--tx-green)" fontSize="12">
            • 300 tokens used (94% compute discount vs simulation)
          </text>
          <text x="16" y="68" fill="var(--tx-green)" fontSize="12">
            • Zero guesswork: backed by deterministic test runner receipt
          </text>
          <text x="16" y="88" fill="var(--tx-green)" fontSize="12" fontWeight="700">
            • Status: RESOLVED — Deliberation halts immediately on green
          </text>
          <rect x="4" y="100" width="356" height="20" rx="4" fill="var(--paper)" />
          <text x="182" y="114" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800" letterSpacing="-0.2">
            COST: 300 TOKENS · 94% COMPUTE DISCOUNT · GREEN VERIFIED
          </text>
        </g>
      </g>

      {/* Principle Banner */}
      <g id="m-tvt-banner" transform="translate(16, 792)">
        <rect width="388" height="48" rx="8" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="194" y="21" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          &quot;When reality can cheaply answer the question, ask reality.&quot;
        </text>
        <text x="194" y="37" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          THE GROUNDING INVARIANT · OBSERVATION BEATS SPECULATION
        </text>
      </g>

      {/* Provenance */}
      <text x="210" y="865" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Speculation vs. tool-augmented debugging · Gaia Research
      </text>
    </svg>
  );
}

export function MobileFigureSweetSpotCurve() {
  return (
    <svg viewBox="0 0 420 960" role="img" aria-labelledby="m-ssc-title m-ssc-desc">
      <title id="m-ssc-title">The Inverted-U Curve of Reasoning Effort</title>
      <desc id="m-ssc-desc">
        Solution quality versus reasoning effort inverted-U curve with under-thinking on the left, the sweet spot of minimum sufficient
        deliberation at the peak, and the overthinking cascade on the right.
      </desc>
      <defs>
        <marker id="m-ssc-axis-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 7 4 L 1 7 Z" fill="var(--ink-3)" />
        </marker>
        <marker id="m-ssc-cascade-arrow" viewBox="0 0 8 8" refX="4" refY="7" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 4 7 L 7 1 Z" fill="var(--ink-3)" />
        </marker>
      </defs>

      {/* Header */}
      <text x="210" y="30" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">
        THE INVERTED-U OF REASONING EFFORT
      </text>
      <text x="210" y="48" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Why test-time compute follows diminishing &amp; negative returns
      </text>

      {/* Upper Chart Container */}
      <rect x="16" y="62" width="388" height="260" rx="10" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1" />

      {/* Zone 1 */}
      <rect
        x="46"
        y="80"
        width="102"
        height="198"
        rx="6"
        fill="var(--fig-red)"
        fillOpacity="0.04"
        stroke="var(--fig-red)"
        strokeOpacity="0.16"
        strokeDasharray="3 3"
      />
      <rect x="52" y="86" width="90" height="18" rx="3" fill="var(--fig-red-wash)" />
      <text x="97" y="99" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
        UNDER-THINK
      </text>
      <text x="54" y="118" fill="var(--fig-red-deep)" fontSize="12" fontWeight="600">
        Premature Exit
      </text>
      <text x="54" y="132" fill="var(--ink-2)" fontSize="12">
        • Shallow pass
      </text>
      <text x="54" y="145" fill="var(--ink-2)" fontSize="12">
        • Missed races
      </text>

      {/* Zone 2 */}
      <rect
        x="154"
        y="80"
        width="112"
        height="198"
        rx="6"
        fill="var(--fig-green)"
        fillOpacity="0.06"
        stroke="var(--fig-green)"
        strokeOpacity="0.25"
        strokeDasharray="3 3"
      />
      <rect x="160" y="86" width="100" height="18" rx="3" fill="var(--fig-green-wash)" />
      <text x="210" y="99" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        SWEET SPOT
      </text>
      <text x="162" y="186" fill="var(--tx-green)" fontSize="12" fontWeight="700">
        Sufficient Delib.
      </text>
      <text x="162" y="200" fill="var(--ink-2)" fontSize="12">
        • Tests verified
      </text>
      <text x="162" y="213" fill="var(--ink-2)" fontSize="12">
        • Max compute ROI
      </text>

      {/* Zone 3 */}
      <rect
        x="272"
        y="80"
        width="122"
        height="198"
        rx="6"
        fill="var(--pink)"
        fillOpacity="0.04"
        stroke="var(--pink)"
        strokeOpacity="0.16"
        strokeDasharray="3 3"
      />
      <rect x="278" y="86" width="110" height="18" rx="3" fill="var(--pink-wash)" />
      <text x="333" y="99" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        OVERTHINKING
      </text>
      <text x="278" y="118" fill="var(--tx-pink)" fontSize="12" fontWeight="600">
        Negative Returns
      </text>
      <text x="278" y="132" fill="var(--ink-2)" fontSize="12">
        • Phantom bugs
      </text>
      <text x="278" y="145" fill="var(--ink-2)" fontSize="12">
        • Decision churn
      </text>

      {/* Axes */}
      <line x1="44" y1="280" x2="44" y2="76" stroke="var(--fig-rule-strong)" strokeWidth="1.5" markerEnd="url(#m-ssc-axis-arrow)" />
      <text x="48" y="74" fill="var(--ink-2)" fontSize="12" fontWeight="700">
        ▲ Quality
      </text>

      <line x1="44" y1="280" x2="394" y2="280" stroke="var(--fig-rule-strong)" strokeWidth="1.5" markerEnd="url(#m-ssc-axis-arrow)" />
      <text x="394" y="274" textAnchor="end" fill="var(--ink-2)" fontSize="12" fontWeight="700">
        Reasoning Effort ►
      </text>

      {/* X Ticks */}
      <text x="64" y="295" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        None
      </text>
      <text x="110" y="295" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Low
      </text>
      <text x="210" y="295" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        Optimal (~2k)
      </text>
      <text x="300" y="295" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12">
        High
      </text>
      <text x="370" y="295" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
        Max
      </text>

      {/* Curve Shading & Stroke */}
      <path
        d="M 58 266 C 104 238, 145 158, 196 122 C 205 118, 215 118, 224 122 C 274 152, 325 235, 380 266"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="3"
      />

      {/* Peak Sweet Spot Marker */}
      <circle cx="210" cy="119" r="14" fill="var(--fig-green)" fillOpacity="0.16" />
      <circle cx="210" cy="119" r="8" fill="var(--fig-green)" fillOpacity="0.38" />
      <circle cx="210" cy="119" r="4" fill="var(--ink)" stroke="var(--fig-green)" strokeWidth="2" />

      {/* Middle Callout */}
      <rect
        x="16"
        y="332"
        width="388"
        height="34"
        rx="8"
        fill="var(--fig-green-wash)"
        fillOpacity="0.5"
        stroke="var(--fig-green)"
        strokeWidth="1.2"
      />
      <circle cx="32" cy="349" r="4" fill="var(--fig-green)" />
      <text x="210" y="354" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        ★ SWEET SPOT: Minimum Sufficient Deliberation
      </text>

      {/* Lower Section: Cascade */}
      <rect x="16" y="374" width="388" height="526" rx="10" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1" />
      <text x="30" y="394" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        THE OVERTHINKING CASCADE
      </text>
      <text x="30" y="408" fill="var(--ink-2)" fontSize="12">
        7 stages of reasoning saturation without external test verification
      </text>

      {/* Steps 1-7 */}
      {/* 1 */}
      <rect
        x="28"
        y="418"
        width="364"
        height="48"
        rx="6"
        fill="var(--fig-green-wash)"
        fillOpacity="0.45"
        stroke="var(--fig-green)"
        strokeWidth="1.2"
      />
      <text x="46" y="445" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        1
      </text>
      <text x="66" y="438" fill="var(--tx-green)" fontSize="12" fontWeight="700">
        Correct Idea
      </text>
      <text x="66" y="454" fill="var(--tx-green)" fontSize="12">
        Discovers sound logic &amp; core invariant
      </text>
      <text x="376" y="446" textAnchor="end" fill="var(--tx-green)" fontSize="12" fontWeight="700">
        ~500 tokens
      </text>

      <line x1="46" y1="466" x2="46" y2="476" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#m-ssc-cascade-arrow)" />

      {/* 2 */}
      <rect
        x="28"
        y="476"
        width="364"
        height="48"
        rx="6"
        fill="var(--blue-wash)"
        fillOpacity="0.45"
        stroke="var(--blue)"
        strokeWidth="1.2"
      />
      <text x="46" y="503" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
        2
      </text>
      <text x="66" y="496" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
        Double-Check
      </text>
      <text x="66" y="512" fill="var(--tx-blue)" fontSize="12">
        Audits code and spec constraints
      </text>
      <text x="376" y="504" textAnchor="end" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
        ~1.2k tokens
      </text>

      <line x1="46" y1="524" x2="46" y2="534" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#m-ssc-cascade-arrow)" />

      {/* 3 */}
      <rect
        x="28"
        y="534"
        width="364"
        height="48"
        rx="6"
        fill="var(--fig-green-wash)"
        fillOpacity="0.75"
        stroke="var(--fig-green)"
        strokeWidth="1.6"
      />
      <text x="46" y="561" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        3
      </text>
      <text x="66" y="554" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        Still Correct
      </text>
      <text x="66" y="570" fill="var(--tx-green)" fontSize="12">
        Solution holds cleanly; optimal stopping point
      </text>
      <text x="376" y="554" textAnchor="end" fill="var(--tx-green)" fontSize="12" fontWeight="900">
        ★ OPTIMAL EXIT
      </text>

      <line x1="46" y1="582" x2="46" y2="592" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#m-ssc-cascade-arrow)" />

      {/* 4 */}
      <rect
        x="28"
        y="592"
        width="364"
        height="48"
        rx="6"
        fill="var(--yellow)"
        fillOpacity="0.45"
        stroke="var(--fig-amber)"
        strokeWidth="1.2"
      />
      <text x="46" y="619" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
        4
      </text>
      <text x="66" y="612" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
        &quot;But What If...&quot;
      </text>
      <text x="66" y="628" fill="var(--tx-amber)" fontSize="12">
        Unprompted self-doubt begins
      </text>
      <text x="376" y="620" textAnchor="end" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
        ~4k tokens
      </text>

      <line x1="46" y1="640" x2="46" y2="650" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#m-ssc-cascade-arrow)" />

      {/* 5 */}
      <rect
        x="28"
        y="650"
        width="364"
        height="48"
        rx="6"
        fill="var(--fig-amber-wash)"
        fillOpacity="0.45"
        stroke="var(--fig-amber)"
        strokeWidth="1.2"
      />
      <text x="46" y="677" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
        5
      </text>
      <text x="66" y="670" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
        Phantom Edge
      </text>
      <text x="66" y="686" fill="var(--tx-amber)" fontSize="12">
        Invents impossible phantom failure modes
      </text>
      <text x="376" y="678" textAnchor="end" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
        ~8k tokens
      </text>

      <line x1="46" y1="698" x2="46" y2="708" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#m-ssc-cascade-arrow)" />

      {/* 6 */}
      <rect
        x="28"
        y="708"
        width="364"
        height="48"
        rx="6"
        fill="var(--fig-red-wash)"
        fillOpacity="0.45"
        stroke="var(--fig-red)"
        strokeWidth="1.2"
      />
      <text x="46" y="735" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
        6
      </text>
      <text x="66" y="728" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
        Reopen Choice
      </text>
      <text x="66" y="744" fill="var(--fig-red-deep)" fontSize="12">
        Scraps settled architecture &amp; code
      </text>
      <text x="376" y="736" textAnchor="end" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
        Decision Churn
      </text>

      <line x1="46" y1="756" x2="46" y2="766" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#m-ssc-cascade-arrow)" />

      {/* 7 */}
      <rect
        x="28"
        y="766"
        width="364"
        height="48"
        rx="6"
        fill="var(--fig-red-wash)"
        fillOpacity="0.6"
        stroke="var(--fig-red)"
        strokeWidth="1.4"
      />
      <text x="46" y="793" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
        7
      </text>
      <text x="66" y="786" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
        Wrong Answer
      </text>
      <text x="66" y="802" fill="var(--fig-red-deep)" fontSize="12">
        Submits fragile, regressed patch
      </text>
      <text x="376" y="794" textAnchor="end" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
        ~16k tokens
      </text>

      <text x="210" y="842" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Each ungrounded step increases token spend{" "}
        <tspan x="210" dy="14">
          and latency while degrading accuracy
        </tspan>
      </text>

      {/* Provenance */}
      <text x="210" y="920" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Test-time compute scaling &amp; reasoning saturation
      </text>
      <text x="210" y="936" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Gaia Research · Minimum Sufficient Deliberation
      </text>
    </svg>
  );
}

export function MobileFigureEscalationLadder() {
  return (
    <svg viewBox="0 0 420 980" role="img" aria-labelledby="m-esc-title m-esc-desc">
      <title id="m-esc-title">The Reasoning Escalation Ladder: Empirical Decision Flow</title>
      <desc id="m-esc-desc">
        Flowchart showing how agents allocate reasoning effort: retrieve external facts first, select a search budget rung based on
        uncertainty, and only escalate to high or max with empirical compiler evidence.
      </desc>
      <defs>
        <marker id="m-esc-arrow-main" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 7 4 L 1 7 Z" fill="var(--blue)" />
        </marker>
        <marker id="m-esc-arrow-quiet" viewBox="0 0 8 8" refX="4" refY="7" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 4 7 L 7 1 Z" fill="var(--ink-3)" />
        </marker>
        <marker id="m-esc-arrow-good" viewBox="0 0 8 8" refX="4" refY="7" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 4 7 L 7 1 Z" fill="var(--fig-green)" />
        </marker>
        <marker id="m-esc-arrow-accent" viewBox="0 0 8 8" refX="4" refY="7" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 4 7 L 7 1 Z" fill="var(--pink)" />
        </marker>
      </defs>

      {/* Header */}
      <text x="210" y="30" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">
        THE REASONING ESCALATION LADDER
      </text>
      <text x="210" y="48" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Empirical decision flow for autonomous agent reasoning budgets
      </text>

      {/* Phase 1 */}
      <rect x="16" y="58" width="388" height="268" rx="10" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.2" />
      <text x="30" y="80" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
        PHASE 1: GROUNDING GATE
      </text>
      <text x="30" y="94" fill="var(--ink-2)" fontSize="12">
        Verify external facts before spending inferential reasoning tokens
      </text>

      <rect x="94" y="104" width="232" height="32" rx="6" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.4" />
      <text x="210" y="124" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
        NEW TASK / SPECIFICATION
      </text>

      <line x1="210" y1="136" x2="210" y2="152" stroke="var(--blue)" strokeWidth="1.5" markerEnd="url(#m-esc-arrow-main)" />

      {/* Decision Diamond */}
      <polygon points="140,158 215,185 140,212 65,185" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
      <text x="140" y="181" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
        Need external
      </text>
      <text x="140" y="194" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
        information?
      </text>

      {/* YES */}
      <line x1="215" y1="185" x2="248" y2="185" stroke="var(--blue)" strokeWidth="1.5" />
      <rect x="219" y="177" width="28" height="16" rx="3" fill="var(--blue-soft)" />
      <text x="233" y="189" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
        YES
      </text>

      <rect x="248" y="156" width="144" height="58" rx="6" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="1.4" />
      <text x="320" y="174" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
        RETRIEVE (Tools)
      </text>
      <text x="320" y="188" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        read · grep · bash
      </text>
      <text x="320" y="202" textAnchor="middle" fill="var(--tx-blue)" fontSize="12">
        Acquire ground truth
      </text>

      {/* Loop back */}
      <path
        d="M 350 156 C 350 125, 340 120, 326 120"
        fill="none"
        stroke="var(--blue)"
        strokeWidth="1.4"
        strokeDasharray="3 3"
        markerEnd="url(#m-esc-arrow-main)"
      />

      {/* NO */}
      <line x1="140" y1="212" x2="140" y2="244" stroke="var(--fig-green)" strokeWidth="1.5" />
      <rect x="128" y="218" width="24" height="16" rx="3" fill="var(--fig-green-wash)" />
      <text x="140" y="230" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        NO
      </text>

      <rect
        x="28"
        y="244"
        width="364"
        height="56"
        rx="6"
        fill="var(--fig-green-wash)"
        fillOpacity="0.4"
        stroke="var(--fig-green)"
        strokeWidth="1.2"
      />
      <text x="44" y="263" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        ✓ ALL FACTS GROUNDED IN WORKSPACE
      </text>
      <text x="44" y="278" fill="var(--ink-2)" fontSize="12">
        State and constraints verified · Proceed to inference sizing
      </text>
      <text x="44" y="291" fill="var(--tx-green)" fontSize="12">
        Deterministic foundation ready (0 reasoning tokens spent)
      </text>

      <line x1="210" y1="300" x2="210" y2="332" stroke="var(--fig-green)" strokeWidth="1.5" markerEnd="url(#m-esc-arrow-good)" />

      {/* Phase 2 */}
      <rect x="16" y="336" width="388" height="292" rx="10" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.2" />
      <text x="30" y="358" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
        PHASE 2: CALIBRATE SEARCH BUDGET
      </text>
      <text x="30" y="372" fill="var(--ink-2)" fontSize="12">
        How much inferential uncertainty is unresolved?
      </text>

      {/* LOW */}
      <rect x="28" y="382" width="364" height="62" rx="6" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.2" />
      <rect x="38" y="390" width="46" height="18" rx="3" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
      <text x="61" y="403" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
        LOW
      </text>
      <text x="92" y="404" fill="var(--ink)" fontSize="12" fontWeight="700">
        Shallow Uncertainty
      </text>
      <text x="382" y="403" textAnchor="end" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
        0 – 1k tokens
      </text>
      <text x="38" y="424" fill="var(--ink-2)" fontSize="12">
        Tiny edits, typo &amp; syntax fixes, routine boilerplate
      </text>
      <text x="38" y="437" fill="var(--ink-2)" fontSize="12">
        Single-turn deterministic resolution
      </text>

      {/* MEDIUM */}
      <rect x="28" y="452" width="364" height="62" rx="6" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.4" />
      <rect x="38" y="460" width="60" height="18" rx="3" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="0.8" />
      <text x="68" y="473" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        MEDIUM
      </text>
      <text x="106" y="474" fill="var(--ink)" fontSize="12" fontWeight="700">
        Moderate Uncertainty
      </text>
      <text x="382" y="473" textAnchor="end" fill="var(--tx-green)" fontSize="12" fontWeight="700">
        1k – 4k tokens
      </text>
      <text x="38" y="494" fill="var(--ink-2)" fontSize="12">
        Multi-file features, standard debugging, unit test suites
      </text>
      <text x="38" y="507" fill="var(--tx-green)" fontSize="12" fontWeight="700">
        ★ Sweet spot default for 80% of agent tasks
      </text>

      {/* HIGH */}
      <rect x="28" y="522" width="364" height="62" rx="6" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.2" />
      <rect x="38" y="530" width="50" height="18" rx="3" fill="var(--yellow)" stroke="var(--fig-amber)" strokeWidth="0.8" />
      <text x="63" y="543" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
        HIGH
      </text>
      <text x="96" y="544" fill="var(--ink)" fontSize="12" fontWeight="700">
        Deep Uncertainty
      </text>
      <text x="382" y="543" textAnchor="end" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
        4k – 16k tokens
      </text>
      <text x="38" y="564" fill="var(--ink-2)" fontSize="12">
        Root-cause isolation, concurrency bugs, architectural shifts
      </text>
      <text x="38" y="577" fill="var(--tx-amber)" fontSize="12">
        Requires hard hypothesis branch pruning
      </text>

      <text x="210" y="612" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Rule: Default to lowest sufficient rung · escalate only with cause
      </text>

      <line x1="210" y1="620" x2="210" y2="640" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#m-esc-arrow-quiet)" />

      {/* Phase 3 */}
      <rect x="16" y="644" width="388" height="224" rx="10" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.2" />
      <text x="30" y="666" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        PHASE 3: EMPIRICAL GATE
      </text>
      <text x="30" y="680" fill="var(--ink-2)" fontSize="12">
        Validate with real runtime output before ending or escalating
      </text>

      <rect x="84" y="692" width="252" height="30" rx="6" fill="var(--paper)" stroke="var(--fig-rule-strong)" strokeWidth="1.2" />
      <text x="210" y="711" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
        RUN TESTS &amp; COMPILER
      </text>

      <line x1="210" y1="722" x2="210" y2="732" stroke="var(--pink)" strokeWidth="1.5" markerEnd="url(#m-esc-arrow-accent)" />

      {/* Stuck Diamond */}
      <polygon points="210,734 328,756 210,778 92,756" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
      <text x="210" y="753" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
        Still stuck after
      </text>
      <text x="210" y="766" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
        empirical run?
      </text>

      {/* NO: STOP & SHIP */}
      <path d="M 92 756 L 76 756 L 76 782" fill="none" stroke="var(--fig-green)" strokeWidth="1.5" markerEnd="url(#m-esc-arrow-good)" />
      <rect x="40" y="748" width="32" height="16" rx="3" fill="var(--fig-green-wash)" />
      <text x="56" y="760" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        NO
      </text>

      <rect x="28" y="786" width="174" height="70" rx="6" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="1.4" />
      <rect x="36" y="794" width="36" height="16" rx="3" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="0.8" />
      <text x="54" y="806" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        [NO]
      </text>
      <text x="120" y="818" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="900">
        STOP &amp; SHIP
      </text>
      <text x="120" y="834" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Verified Clean
      </text>
      <text x="120" y="848" textAnchor="middle" fill="var(--tx-green)" fontSize="12">
        Do not overthink
      </text>

      {/* YES: ESCALATE */}
      <path d="M 328 756 L 344 756 L 344 782" fill="none" stroke="var(--pink)" strokeWidth="1.5" markerEnd="url(#m-esc-arrow-accent)" />
      <rect x="348" y="748" width="32" height="16" rx="3" fill="var(--pink-wash)" />
      <text x="364" y="760" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        YES
      </text>

      <rect x="218" y="786" width="174" height="70" rx="6" fill="var(--fig-red-wash)" stroke="var(--pink)" strokeWidth="1.4" />
      <rect x="226" y="794" width="38" height="16" rx="3" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="0.8" />
      <text x="245" y="806" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        [YES]
      </text>
      <text x="308" y="818" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="900">
        XHIGH / MAX
      </text>
      <text x="308" y="834" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Armed Escalation
      </text>
      <text x="308" y="848" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12">
        Feed error trace
      </text>

      {/* Bottom Banner */}
      <rect x="16" y="878" width="388" height="58" rx="8" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.2" />
      <text x="210" y="896" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
        EVIDENCE FIRST. ESCALATION SECOND.
      </text>
      <text x="210" y="913" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Never escalate to high/max effort on intuition. Ground the model
      </text>
      <text x="210" y="928" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        with compiler diagnostics, failing tests, or API traces first.
      </text>

      {/* Provenance */}
      <text x="210" y="960" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Autonomous agent search escalation policy · Gaia Research
      </text>
    </svg>
  );
}

export function MobileFigureThreeAgents() {
  return (
    <svg viewBox="0 0 420 1060" role="img" aria-labelledby="m-ta-title m-ta-desc">
      <title id="m-ta-title">Three Agents Encounter an Unfamiliar API (Mobile)</title>
      <desc id="m-ta-desc">
        Comparison of three agent strategies: Agent A with unchecked confidence produces a broken build; Agent B with 12,000 blind reasoning
        tokens creates an expensive failure; and Agent C with grounded deliberation passes on the first try.
      </desc>

      {/* Header */}
      <text x="210" y="32" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">
        THREE AGENTS ENCOUNTER AN API
      </text>
      <text x="210" y="50" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Why blind reasoning cannot substitute for missing context
      </text>

      {/* CARD A: AGENT A */}
      <g transform="translate(16, 68)">
        <rect width="388" height="280" rx="12" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1.2" />
        <rect width="388" height="34" rx="12" fill="var(--fig-red-wash)" />
        <rect y="22" width="388" height="12" fill="var(--fig-red-wash)" />
        <text x="194" y="22" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          AGENT A · UNCHECKED CONFIDENCE
        </text>

        <rect x="12" y="42" width="168" height="20" rx="4" fill="var(--fig-red-wash)" />
        <text x="96" y="56" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
          Low Effort · Zero Retrieval
        </text>
        <rect x="274" y="42" width="102" height="20" rx="4" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="0.8" />
        <text x="325" y="56" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
          350 tokens · 1.2s
        </text>

        <rect x="12" y="68" width="364" height="40" rx="6" fill="var(--paper)" stroke="var(--fig-red)" strokeOpacity="0.3" />
        <text x="22" y="84" fill="var(--fig-red-deep)" fontSize="12" fontStyle="italic">
          &quot;I probably know this API. Let me just
        </text>
        <text x="22" y="98" fill="var(--fig-red-deep)" fontSize="12" fontStyle="italic">
          write the code directly.&quot;
        </text>

        <g transform="translate(12, 114)">
          <rect y="0" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="14" fill="var(--ink-2)" fontSize="12">
            1. Skip docs, grep, and tools
          </text>
          <rect y="24" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="38" fill="var(--ink-2)" fontSize="12">
            2. Single-pass generation (0 reasoning)
          </text>
          <rect y="48" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="62" fill="var(--fig-red-deep)" fontSize="12" fontWeight="700">
            3. Hallucinate fictitious API method
          </text>
        </g>

        <rect x="12" y="184" width="364" height="84" rx="8" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1" />
        <rect x="20" y="192" width="100" height="18" rx="4" fill="var(--fig-red-wash)" />
        <text x="70" y="205" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
          BROKEN BUILD
        </text>
        <text x="128" y="206" fill="var(--fig-red-deep)" fontSize="12" fontWeight="800">
          Instant Runtime Crash
        </text>
        <text x="20" y="226" fill="var(--ink-2)" fontSize="12">
          Latency: 1.2s · Tokens: 350 · Cost: $0.001
        </text>
        <text x="20" y="242" fill="var(--fig-red-deep)" fontSize="12" fontFamily="var(--f-code)">
          TypeError: client.fetchTree is not a function
        </text>
        <text x="20" y="258" fill="var(--ink-2)" fontSize="12">
          Confidence without facts guarantees failure.
        </text>
      </g>

      {/* CARD B: AGENT B */}
      <g transform="translate(16, 360)">
        <rect width="388" height="280" rx="12" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.2" />
        <rect width="388" height="34" rx="12" fill="var(--fig-amber-wash)" />
        <rect y="22" width="388" height="12" fill="var(--fig-amber-wash)" />
        <text x="194" y="22" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
          AGENT B · BLIND COMPUTE WASTE
        </text>

        <rect x="12" y="42" width="168" height="20" rx="4" fill="var(--yellow)" />
        <text x="96" y="56" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
          Max Effort · Zero Retrieval
        </text>
        <rect x="268" y="42" width="108" height="20" rx="4" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="0.8" />
        <text x="322" y="56" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
          12.4k tokens · 32.5s
        </text>

        <rect x="12" y="68" width="364" height="40" rx="6" fill="var(--paper)" stroke="var(--fig-amber)" strokeOpacity="0.3" />
        <text x="22" y="84" fill="var(--tx-amber)" fontSize="12" fontStyle="italic">
          &quot;I should think harder! Let me deduce
        </text>
        <text x="22" y="98" fill="var(--tx-amber)" fontSize="12" fontStyle="italic">
          the API shape from first principles.&quot;
        </text>

        <g transform="translate(12, 114)">
          <rect y="0" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="14" fill="var(--ink-2)" fontSize="12">
            1. Spend 12,000 reasoning tokens
          </text>
          <rect y="24" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="38" fill="var(--ink-2)" fontSize="12">
            2. Deduce complex phantom interfaces
          </text>
          <rect y="48" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="62" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
            3. Hallucinate API, but thoughtfully
          </text>
        </g>

        <rect x="12" y="184" width="364" height="84" rx="8" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1" />
        <rect x="20" y="192" width="130" height="18" rx="4" fill="var(--yellow)" />
        <text x="85" y="205" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
          EXPENSIVE FAILURE
        </text>
        <text x="158" y="206" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
          Thoughtful Hallucination
        </text>
        <text x="20" y="226" fill="var(--ink-2)" fontSize="12">
          Latency: 32.5s · Tokens: 12,400 · Cost: $0.18
        </text>
        <text x="20" y="242" fill="var(--tx-amber)" fontSize="12" fontFamily="var(--f-code)">
          Error: Module has no exported member &apos;v2&apos;
        </text>
        <text x="20" y="258" fill="var(--ink-2)" fontSize="12">
          Reasoning cannot fabricate absent facts.
        </text>
      </g>

      {/* CARD C: AGENT C */}
      <g transform="translate(16, 652)">
        <rect width="388" height="280" rx="12" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.2" />
        <rect width="388" height="34" rx="12" fill="var(--fig-green-wash)" />
        <rect y="22" width="388" height="12" fill="var(--fig-green-wash)" />
        <text x="194" y="22" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          AGENT C · GROUNDED DELIBERATION
        </text>

        <rect x="12" y="42" width="194" height="20" rx="4" fill="var(--fig-green-wash)" />
        <text x="109" y="56" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          Calibrated Effort + Retrieval
        </text>
        <rect x="270" y="42" width="106" height="20" rx="4" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="0.8" />
        <text x="323" y="56" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          1.6k tokens · 4.2s
        </text>

        <rect x="12" y="68" width="364" height="40" rx="6" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeOpacity="0.3" />
        <text x="22" y="84" fill="var(--tx-green)" fontSize="12" fontStyle="italic">
          &quot;Do I know the API? Nope. Let me
        </text>
        <text x="22" y="98" fill="var(--tx-green)" fontSize="12" fontStyle="italic">
          fetch docs &amp; verify the version first.&quot;
        </text>

        <g transform="translate(12, 114)">
          <rect y="0" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="14" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
            1. Tool: read_file &amp; docs (250ms)
          </text>
          <rect y="24" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="38" fill="var(--tx-green)" fontSize="12" fontWeight="700">
            2. Calibrated reasoning (1.2k tokens)
          </text>
          <rect y="48" width="364" height="20" rx="4" fill="var(--paper)" />
          <text x="10" y="62" fill="var(--tx-green)" fontSize="12" fontWeight="700">
            3. Implement &amp; run compiler check
          </text>
        </g>

        <rect x="12" y="184" width="364" height="84" rx="8" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="1" />
        <rect x="20" y="192" width="120" height="18" rx="4" fill="var(--fig-green-wash)" />
        <text x="80" y="205" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          PASSES FIRST TRY
        </text>
        <text x="148" y="206" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          Clean Verified Execution
        </text>
        <text x="20" y="226" fill="var(--ink-2)" fontSize="12">
          Latency: 4.2s · Tokens: 1,600 · Cost: $0.015
        </text>
        <text x="20" y="242" fill="var(--tx-green)" fontSize="12">
          Status: 14/14 tests pass · 0 regressions
        </text>
        <text x="20" y="258" fill="var(--ink-2)" fontSize="12">
          Empirical facts + calibrated reasoning wins.
        </text>
      </g>

      {/* Bottom Banner */}
      <rect x="16" y="948" width="388" height="64" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.2" />
      <text x="210" y="974" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
        Agent C didn&apos;t have more intelligence.
      </text>
      <text x="210" y="996" textAnchor="middle" fill="var(--tx-green)" fontSize="13.5" fontWeight="900">
        It allocated intelligence better.
      </text>

      {/* Provenance */}
      <text x="210" y="1036" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Grounded retrieval vs. blind deliberation · Gaia Research
      </text>
    </svg>
  );
}

export function MobileFigureSummaryLoop() {
  return (
    <svg viewBox="0 0 420 1100" role="img" aria-labelledby="m-sl-title m-sl-desc">
      <title id="m-sl-title">The Deliberation Lifecycle (Mobile)</title>
      <desc id="m-sl-desc">
        Five-step sequential operational policy: Step 01 Missing Fact triggers Retrieve; Step 02 Hard Inference triggers Reason; Step 03 Not
        Sure triggers Verify; Step 04 Still Stuck triggers Escalate; Step 05 Resolved triggers Stop and Ship.
      </desc>
      <defs>
        <marker id="m-sl-arrow-main" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 7 4 L 1 7 Z" fill="var(--blue)" />
        </marker>
        <marker id="m-sl-arrow-accent" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 7 4 L 1 7 Z" fill="var(--pink)" />
        </marker>
        <marker id="m-sl-arrow-good" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 7 4 L 1 7 Z" fill="var(--fig-green)" />
        </marker>
        <marker id="m-sl-feedback-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1 L 7 4 L 1 7 Z" fill="var(--fig-amber)" />
        </marker>
      </defs>

      {/* Header */}
      <text x="210" y="30" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="800">
        THE DELIBERATION LIFECYCLE
      </text>
      <text x="210" y="48" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Five-step operational policy for test-time compute
      </text>

      {/* Feedback Loop Path */}
      <path
        d="M 40 588 H 22 C 16 588 14 582 14 574 V 292 C 14 284 16 280 22 280 H 36"
        fill="none"
        stroke="var(--fig-amber)"
        strokeWidth="1.8"
        strokeDasharray="4 3"
        markerEnd="url(#m-sl-feedback-arrow)"
      />

      {/* Horizontal badge on feedback path */}
      <rect
        x="16"
        y="440"
        width="136"
        height="20"
        rx="4"
        fill="var(--paper)"
        stroke="var(--fig-amber)"
        strokeWidth="1"
        transform="translate(14 433) rotate(-90) translate(-84 -450)"
      />
      <text
        x="84"
        y="454"
        textAnchor="middle"
        fill="var(--tx-amber)"
        fontSize="12"
        fontWeight="800"
        transform="translate(14 433) rotate(-90) translate(-84 -450)"
      >
        ⮡ RETRY W/ TRACE
      </text>

      {/* STEP 01 */}
      <g transform="translate(40, 68)">
        <rect width="364" height="120" rx="10" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <rect x="10" y="10" width="58" height="20" rx="4" fill="var(--blue-wash)" />
        <text x="39" y="24" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          STEP 01
        </text>
        <text x="76" y="24" fill="var(--ink)" fontSize="12" fontWeight="800">
          MISSING FACT?
        </text>
        <text x="180" y="25" fill="var(--tx-blue)" fontSize="13" fontWeight="900">
          → RETRIEVE
        </text>
        <line x1="10" y1="36" x2="354" y2="36" stroke="var(--rule)" strokeWidth="1" />
        <rect x="10" y="44" width="124" height="20" rx="4" fill="var(--blue-wash)" stroke="var(--blue)" strokeOpacity="0.4" />
        <text x="72" y="58" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          Tools &amp; Grep
        </text>
        <rect x="194" y="44" width="160" height="20" rx="4" fill="var(--blue-wash)" fillOpacity="0.5" />
        <text x="274" y="58" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
          Zero deliberation cost
        </text>
        <text x="10" y="82" fill="var(--ink-2)" fontSize="12">
          Never deliberate on what can be read from disk.
        </text>
        <text x="10" y="98" fill="var(--ink-2)" fontSize="12">
          Empirical grounding before thinking · Ground truth first
        </text>
      </g>

      <line x1="222" y1="188" x2="222" y2="208" stroke="var(--blue)" strokeWidth="2" markerEnd="url(#m-sl-arrow-main)" />
      <rect x="168" y="193" width="108" height="16" rx="3" fill="var(--blue-wash)" stroke="var(--blue)" strokeWidth="0.8" />
      <text x="222" y="205" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
        FACTS RETRIEVED
      </text>

      {/* STEP 02 */}
      <g transform="translate(40, 212)">
        <rect width="364" height="120" rx="10" fill="var(--paper)" stroke="var(--pink)" strokeWidth="1.5" />
        <rect x="10" y="10" width="58" height="20" rx="4" fill="var(--pink-wash)" />
        <text x="39" y="24" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
          STEP 02
        </text>
        <text x="76" y="24" fill="var(--ink)" fontSize="12" fontWeight="800">
          HARD INFERENCE?
        </text>
        <text x="196" y="25" fill="var(--tx-pink)" fontSize="13" fontWeight="900">
          → REASON
        </text>
        <line x1="10" y1="36" x2="354" y2="36" stroke="var(--rule)" strokeWidth="1" />
        <rect x="10" y="44" width="134" height="20" rx="4" fill="var(--pink-wash)" stroke="var(--pink)" strokeOpacity="0.4" />
        <text x="77" y="58" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="700">
          Reasoning Tokens
        </text>
        <rect x="194" y="44" width="160" height="20" rx="4" fill="var(--pink-wash)" fillOpacity="0.5" />
        <text x="274" y="58" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="700">
          Targeted search budget
        </text>
        <text x="10" y="82" fill="var(--ink-2)" fontSize="12">
          Spend search budget on logic branches &amp; invariants.
        </text>
        <text x="10" y="98" fill="var(--ink-2)" fontSize="12">
          Deliberate only when problem requires logical deduction
        </text>
      </g>

      <line x1="222" y1="332" x2="222" y2="352" stroke="var(--pink)" strokeWidth="2" markerEnd="url(#m-sl-arrow-accent)" />
      <rect x="168" y="337" width="108" height="16" rx="3" fill="var(--pink-wash)" stroke="var(--pink)" strokeWidth="0.8" />
      <text x="222" y="349" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
        CODE GENERATED
      </text>

      {/* STEP 03 */}
      <g transform="translate(40, 356)">
        <rect width="364" height="120" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <rect x="10" y="10" width="58" height="20" rx="4" fill="var(--fig-green-wash)" />
        <text x="39" y="24" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          STEP 03
        </text>
        <text x="76" y="24" fill="var(--ink)" fontSize="12" fontWeight="800">
          NOT SURE?
        </text>
        <text x="160" y="25" fill="var(--tx-green)" fontSize="13" fontWeight="900">
          → VERIFY
        </text>
        <line x1="10" y1="36" x2="354" y2="36" stroke="var(--rule)" strokeWidth="1" />
        <rect x="10" y="44" width="134" height="20" rx="4" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeOpacity="0.4" />
        <text x="77" y="58" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          Compiler &amp; Tests
        </text>
        <rect x="194" y="44" width="160" height="20" rx="4" fill="var(--fig-green-wash)" fillOpacity="0.5" />
        <text x="274" y="58" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          Deterministic check
        </text>
        <text x="10" y="82" fill="var(--ink-2)" fontSize="12">
          Let deterministic tooling confirm or refute code.
        </text>
        <text x="10" y="98" fill="var(--ink-2)" fontSize="12">
          Never trust unverified internal model confidence over tests
        </text>
      </g>

      <line x1="222" y1="476" x2="222" y2="496" stroke="var(--fig-green)" strokeWidth="2" markerEnd="url(#m-sl-arrow-good)" />
      <rect x="168" y="481" width="108" height="16" rx="3" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="0.8" />
      <text x="222" y="493" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
        IF NOT VERIFIED
      </text>

      {/* STEP 04 */}
      <g transform="translate(40, 500)">
        <rect width="364" height="130" rx="10" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="1.5" />
        <rect x="10" y="10" width="58" height="20" rx="4" fill="var(--yellow)" />
        <text x="39" y="24" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="800">
          STEP 04
        </text>
        <text x="76" y="24" fill="var(--ink)" fontSize="12" fontWeight="800">
          STILL STUCK?
        </text>
        <text x="176" y="25" fill="var(--tx-amber)" fontSize="13" fontWeight="900">
          → ESCALATE
        </text>
        <line x1="10" y1="36" x2="354" y2="36" stroke="var(--rule)" strokeWidth="1" />
        <rect x="10" y="44" width="146" height="20" rx="4" fill="var(--fig-amber-wash)" stroke="var(--fig-amber)" strokeOpacity="0.4" />
        <text x="83" y="58" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
          Armed w/ Error Trace
        </text>
        <rect x="194" y="44" width="160" height="20" rx="4" fill="var(--yellow)" fillOpacity="0.5" />
        <text x="274" y="58" textAnchor="middle" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
          Bump effort + evidence
        </text>
        <text x="10" y="82" fill="var(--ink-2)" fontSize="12">
          Only bump effort when armed with error diagnostics.
        </text>
        <text x="10" y="98" fill="var(--tx-amber)" fontSize="12" fontWeight="700">
          ⮡ Feeds back up to Step 02 Reason with new trace
        </text>
        <text x="10" y="114" fill="var(--ink-2)" fontSize="12">
          Blind retries without new empirical facts will fail again
        </text>
      </g>

      <line x1="222" y1="630" x2="222" y2="650" stroke="var(--fig-green)" strokeWidth="2" markerEnd="url(#m-sl-arrow-good)" />
      <rect x="164" y="635" width="116" height="16" rx="3" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="0.8" />
      <text x="222" y="647" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
        WHEN TESTS PASS
      </text>

      {/* STEP 05 */}
      <g transform="translate(40, 654)">
        <rect width="364" height="120" rx="10" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <rect x="10" y="10" width="58" height="20" rx="4" fill="var(--fig-green-wash)" />
        <text x="39" y="24" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          STEP 05
        </text>
        <text x="76" y="24" fill="var(--ink)" fontSize="12" fontWeight="800">
          RESOLVED?
        </text>
        <text x="166" y="25" fill="var(--tx-green)" fontSize="13" fontWeight="900">
          → STOP &amp; SHIP
        </text>
        <line x1="10" y1="36" x2="354" y2="36" stroke="var(--rule)" strokeWidth="1" />
        <rect x="10" y="44" width="134" height="20" rx="4" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeOpacity="0.4" />
        <text x="77" y="58" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          Immediate Halt
        </text>
        <rect x="194" y="44" width="160" height="20" rx="4" fill="var(--fig-green-wash)" fillOpacity="0.5" />
        <text x="274" y="58" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="700">
          Zero token rumination
        </text>
        <text x="10" y="82" fill="var(--ink-2)" fontSize="12">
          Tests pass green. Deliberation halts immediately.
        </text>
        <text x="10" y="98" fill="var(--tx-green)" fontSize="12">
          Never buy another unit of thinking once verified green
        </text>
      </g>

      {/* BOTTOM BANNER */}
      <rect x="16" y="796" width="388" height="230" rx="14" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.2" />
      <rect x="74" y="786" width="272" height="22" rx="11" fill="var(--blue-soft)" stroke="var(--blue)" strokeWidth="1" />
      <text x="210" y="801" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
        MINIMUM SUFFICIENT DELIBERATION
      </text>

      <text x="210" y="830" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">
        The best agent isn&apos;t the one that thinks the most.
      </text>
      <text x="210" y="852" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
        It is the one that knows when another unit of thinking
      </text>
      <text x="210" y="868" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="700">
        is still worth buying.
      </text>

      {/* 3 Core Rules */}
      <g transform="translate(28, 884)">
        <rect y="0" width="364" height="30" rx="5" fill="var(--paper)" stroke="var(--rule)" />
        <rect x="6" y="5" width="80" height="20" rx="3" fill="var(--blue-wash)" />
        <text x="46" y="19" textAnchor="middle" fill="var(--tx-blue)" fontSize="12" fontWeight="800">
          RETRIEVAL
        </text>
        <text x="96" y="20" fill="var(--ink-2)" fontSize="12">
          Absent facts → grep/tools (100x cheaper)
        </text>

        <rect y="36" width="364" height="30" rx="5" fill="var(--paper)" stroke="var(--rule)" />
        <rect x="6" y="41" width="80" height="20" rx="3" fill="var(--pink-wash)" />
        <text x="46" y="55" textAnchor="middle" fill="var(--tx-pink)" fontSize="12" fontWeight="800">
          REASONING
        </text>
        <text x="96" y="56" fill="var(--ink-2)" fontSize="12">
          Hard inference → search budget on logic
        </text>

        <rect y="72" width="364" height="30" rx="5" fill="var(--paper)" stroke="var(--rule)" />
        <rect x="6" y="77" width="80" height="20" rx="3" fill="var(--fig-green-wash)" />
        <text x="46" y="91" textAnchor="middle" fill="var(--tx-green)" fontSize="12" fontWeight="800">
          HALT RULE
        </text>
        <text x="96" y="92" fill="var(--ink-2)" fontSize="12">
          Tests green → stop &amp; ship immediately
        </text>
      </g>

      {/* Provenance */}
      <text x="210" y="1058" textAnchor="middle" fill="var(--ink-2)" fontSize="12">
        Illustrative · Test-time compute allocation policy · Gaia Research
      </text>
    </svg>
  );
}
