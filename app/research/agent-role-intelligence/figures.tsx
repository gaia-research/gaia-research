import type { ReactNode } from "react";
import { WideFrame } from "@/components/reading/report-scroll";

/** On a phone the drawing keeps its lettering readable and scrolls inside its frame. */
function Drawing({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="blog-post-figure">
      <WideFrame label={`${label}. Scrolls sideways on small screens`} scrollerClass="rpt-drawing">{children}</WideFrame>
    </figure>
  );
}

export function CapabilityFloorFigure() {
  return (
    <Drawing label="The capability-floor decision surface">
      <svg
        viewBox="0 0 600 450"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-labelledby="cf-title cf-desc"
      >
        <title id="cf-title">The capability-floor decision surface</title>
        <desc id="cf-desc">
          A two-stage routing decision. Stage one asks whether a candidate route clears the
          capability floor for the role and task class. Routes that fail are not ranked by price at
          all; they are removed, and the work they generate is escalated to a route that does clear
          the floor. Only routes that clear the floor are ranked by cost per accepted result.
        </desc>

        <text x="30" y="42" fill="var(--ink)" fontSize="21" fontWeight="700">1. Eligibility gate</text>
        <text x="30" y="64" fill="var(--ink-2)" fontSize="13">Does the route clear the floor for this role and task class?</text>

        <rect x="30" y="82" width="540" height="46" rx="8" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.5" />
        <text x="46" y="111" fill="var(--ink)" fontSize="16">candidate route (provider / model / effort)</text>

        <path d="M300 128 L300 156" stroke="var(--ink-3)" strokeWidth="2" />
        <path d="M290 148 L300 158 L310 148" fill="none" stroke="var(--ink-3)" strokeWidth="2" />

        <rect x="30" y="164" width="226" height="52" rx="8" fill="var(--paper)" stroke="var(--fig-red)" strokeWidth="1.5" />
        <text x="46" y="186" fill="var(--fig-red-deep)" fontSize="16" fontWeight="700">below the floor</text>
        <text x="46" y="205" fill="var(--ink-2)" fontSize="13">not priced; removed</text>

        <rect x="270" y="164" width="300" height="52" rx="8" fill="var(--paper)" stroke="var(--fig-green)" strokeWidth="1.5" />
        <text x="286" y="186" fill="var(--fig-green-deep)" fontSize="16" fontWeight="700">clears the floor</text>
        <text x="286" y="205" fill="var(--ink-2)" fontSize="13">eligible for ranking</text>

        <path d="M140 216 L140 236" fill="none" stroke="var(--fig-red)" strokeWidth="2" strokeDasharray="5 4" />

        <rect x="30" y="238" width="370" height="62" rx="8" fill="var(--paper)" stroke="var(--fig-red-soft)" strokeWidth="1.5" />
        <text x="46" y="256" fill="var(--fig-red-deep)" fontSize="13">a below-floor route does not accept</text>
        <text x="46" y="273" fill="var(--ink-2)" fontSize="13">the task, it escalates, so the</text>
        <text x="46" y="290" fill="var(--ink-2)" fontSize="13">expensive tier is invoked anyway</text>

        <path d="M420 216 L420 336" fill="none" stroke="var(--fig-green)" strokeWidth="2" />
        <path d="M410 328 L420 338 L430 328" fill="none" stroke="var(--fig-green)" strokeWidth="2" />

        <text x="30" y="334" fill="var(--ink)" fontSize="21" fontWeight="700">2. Cost ranking</text>
        <rect x="30" y="350" width="540" height="50" rx="8" fill="var(--paper)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="46" y="372" fill="var(--ink)" fontSize="16">rank eligible routes by cost per accepted result</text>
        <text x="46" y="391" fill="var(--ink-2)" fontSize="13">execution + retries + reviews + remediation, over accepted tasks</text>

        <text x="300" y="428" textAnchor="middle" fill="var(--ink-3)" fontSize="13">Illustrative · not measured data</text>
      </svg>
    </Drawing>
  );
}

const ARMS = [
  { label: "Always largest", pct: 81.7, note: "3.00 API calls per task", color: "var(--blue)", y: 76 },
  { label: "One model, all roles", pct: 72.6, note: "10.95 s per task", color: "var(--blue-soft)", y: 124 },
  { label: "Tiered, no weak tier", pct: 72.0, note: "13.32 s per task", color: "var(--fig-green-deep)", y: 172 },
  { label: "Single agent", pct: 67.7, note: "111 of 164 tasks", color: "var(--blue-soft)", y: 220 },
  { label: "Tiered, cheap first", pct: 62.2, note: "4.85 API calls per task", color: "var(--fig-red-deep)", y: 268 },
];

/** Units of the drawing for one percent: the full bar is 350 wide. */
const SCALE = 3.5;

export function StudyComparisonFigure() {
  return (
    <Drawing label="Pass rate across five configurations, with reported API calls per task">
      <svg
        viewBox="0 0 600 450"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-labelledby="sc-title sc-desc"
      >
        <title id="sc-title">Pass rate across five configurations, with reported API calls per task</title>
        <desc id="sc-desc">
          Horizontal bar chart over 164 HumanEval tasks. Always routing to the largest model
          passes 81.7 percent using 3.00 API calls per task. One model in every role passes 72.6
          percent. Tiered routing with the weakest tier removed passes 72.0 percent. A single
          agent passes 67.7 percent. Tiered routing with the cheapest model first passes 62.2
          percent and uses 4.85 API calls per task, higher than the 3.00 reported for the largest-model arm (API calls not reported for A, B, and C2).
        </desc>

        <text x="24" y="36" fill="var(--ink)" fontSize="21" fontWeight="700">Pass rate per configuration</text>
        <text x="24" y="58" fill="var(--ink-2)" fontSize="13">164 HumanEval tasks, same task set for every arm</text>

        {ARMS.map((row) => (
          <g key={row.label}>
            <text x="16" y={row.y + 19} fill="var(--ink)" fontSize="13">{row.label}</text>
            <rect x="190" y={row.y} width="350" height="26" rx="4" fill="var(--paper)" stroke="var(--paper-under)" strokeWidth="1" />
            <rect x="190" y={row.y} width={row.pct * SCALE} height="26" rx="4" fill={row.color} />
            <text x={198 + row.pct * SCALE} y={row.y + 19} fill="var(--ink)" fontSize="16" fontWeight="700">{`${row.pct.toFixed(1)}%`}</text>
            <text x="194" y={row.y + 42} fill="var(--ink-3)" fontSize="13">{row.note}</text>
          </g>
        ))}

        <text x="24" y="336" fill="var(--ink)" fontSize="16" fontWeight="700">Tiered-cheap against always-largest, same task set:</text>
        <text x="24" y="356" fill="var(--ink-2)" fontSize="14">19.5 points lower, 1.85 more calls, 4.62 more seconds per task</text>
        <text x="24" y="376" fill="var(--ink-2)" fontSize="14">Removing only the weakest tier recovered 9.8 points</text>
        <text x="24" y="396" fill="var(--ink-2)" fontSize="14">and cut escalations from 152 to 74</text>

        <text x="24" y="420" fill="var(--ink-3)" fontSize="13">Measured: 164 HumanEval tasks, open-weight 1.5B to 32B models</text>
        <text x="24" y="438" fill="var(--ink-3)" fontSize="13">The study reports seconds and API calls, not tokens or dollars</text>
      </svg>
    </Drawing>
  );
}
