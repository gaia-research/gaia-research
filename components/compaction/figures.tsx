import type { ReactNode } from "react";
import { ScrollFrame } from "@/components/reading/ScrollFrame";

type Point = { x: number; y: number; label: string; labelY?: number };

/** A chart in its frame. The drawing is named by its printed title and described by its caption. */
function Chart({ id, title, subtitle, caption, children }: { id: string; title: string; subtitle: string; caption: string; children: ReactNode }) {
  return (
    <figure className="academic-visual-figure">
      <ScrollFrame className="chart-frame" label={title} cue={false}>
        <svg viewBox="0 0 720 360" role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-caption`}>
          <text id={`${id}-title`} className="chart-title" x="360" y="28" textAnchor="middle">{title}</text>
          <text x="360" y="46" textAnchor="middle">{subtitle}</text>
          {children}
        </svg>
      </ScrollFrame>
      <figcaption id={`${id}-caption`}>{caption}</figcaption>
    </figure>
  );
}

/** Five horizontal rules with their values, the lowest one the axis itself. */
function CostAxis({ name, values }: { name: string; values: readonly string[] }) {
  return (
    <>
      {values.map((value, i) => (
        <line key={value} className={i === values.length - 1 ? "chart-axis" : "chart-grid"} x1="80" y1={70 + i * 55} x2="660" y2={70 + i * 55} />
      ))}
      <text className="is-strong" x="28" y="180" transform="rotate(-90 28 180)" textAnchor="middle">{name}</text>
      {values.map((value, i) => <text key={value} x="70" y={74 + i * 55} textAnchor="end">{value}</text>)}
    </>
  );
}

const Ticks = ({ ticks, strong }: { ticks: readonly (readonly [number, string])[]; strong?: string }) => ticks.map(([x, label]) => (
  <text key={label} className={label === strong ? "is-strong" : undefined} x={x} y="308" textAnchor="middle">{label}</text>
));

// Labels that would sit on a line are printed below their point instead.
const SWEEP: readonly Point[] = [
  { x: 120, y: 212, label: "$2.48", labelY: 202 },
  { x: 195, y: 217, label: "$2.32", labelY: 234 },
  { x: 270, y: 209, label: "$2.56", labelY: 226 },
  { x: 345, y: 176, label: "$3.63", labelY: 166 },
  { x: 495, y: 237, label: "$1.70", labelY: 254 },
  { x: 570, y: 73, label: "$6.89", labelY: 63 },
  { x: 640, y: 240, label: "$1.60", labelY: 257 },
];

export function CompactionCurveFigure() {
  return (
    <Chart
      id="fig-compaction-curve"
      title="FIG. 1. MEASURED TURN COST ($) VS. AUTOCOMPACTION THRESHOLD"
      subtitle="Scenario 4 Pareto Sweep (8 autocompaction arms, 37 total suite runs on Gemini 3.8 Flash)"
      caption="Fig. 1. Measured turn cost ($) vs autocompaction threshold across Scenarios 2 and 4. Compacting below 100k triggers reacquisition thrashing, while 150k–272k minimizes total monetary spend."
    >
      <CostAxis name="Total Session Cost ($)" values={["$7.00", "$5.25", "$3.50", "$1.75", "$0.00"]} />

      <rect className="chart-zone" x="270" y="65" width="180" height="225" rx="2" />
      <text className="is-zone" x="360" y="84" textAnchor="middle">PARETO SWEET SPOT (150k–272k)</text>

      <path className="line-pink" d="M 120 212 L 195 217 L 270 209 L 345 176 L 420 224 L 495 237 L 570 73 L 640 240" />
      {SWEEP.map(({ x, y, label, labelY }) => (
        <g key={x}>
          <circle className="fill-pink" cx={x} cy={y} r="4.5" />
          <text className="is-pink" x={x} y={labelY} textAnchor="middle">{label}</text>
        </g>
      ))}
      <circle className="fill-blue is-ringed" cx="420" cy="224" r="6" />
      <text className="is-blue" x="420" y="241" textAnchor="middle">★ $2.09</text>
      <path className="line-blue is-dashed" d="M 120 149 L 195 205 L 270 183 L 345 218 L 420 191 L 495 208 L 570 173 L 640 210" />

      <Ticks ticks={[[120, "50k"], [195, "100k"], [270, "150k"], [345, "200k"], [495, "500k"], [570, "1M"], [640, "Disabled"]]} />
      <text className="is-blue" x="420" y="308" textAnchor="middle">272k</text>
      <text className="is-strong" x="360" y="332" textAnchor="middle">Autocompaction Context Threshold (L_thresh)</text>

      <g className="chart-key" transform="translate(180, 344)">
        <line className="line-pink" x1="0" y1="5" x2="24" y2="5" />
        <circle className="fill-pink" cx="12" cy="5" r="3" />
        <text x="30" y="8">Scenario 4 (Pareto Sweep, 25 Turns)</text>
        <line className="line-blue is-dashed" x1="240" y1="5" x2="264" y2="5" />
        <text x="270" y="8">Scenario 2 (Always-Warm, 30 Turns)</text>
      </g>
    </Chart>
  );
}

const TIERS = [
  { label: "20k Tier", x: 180, y: 268, points: [[160, 282], [180, 286], [200, 278]] },
  { label: "80k Tier", x: 300, y: 250, points: [[280, 284], [300, 288], [320, 276]] },
  { label: "180k Tier", x: 445, y: 264, points: [[430, 245], [445, 242], [460, 236]] },
];

export function ReasoningScalingFigure() {
  return (
    <Chart
      id="fig-reasoning-scaling"
      title="FIG. 2. REASONING TOKEN SCALING VS. CONTEXT LENGTH (SCENARIO 3)"
      subtitle="Empirical power law fit: T = 2.525 × 10⁻⁶ · L¹·⁴⁹ (R² = 0.988) across 12 controlled runs"
      caption="Fig. 2. Reasoning deliberation (T) vs context length (L). Expanding context from 50k to 400k tokens triggers a 22.4× increase in thinking tokens (β ≈ 1.49)."
    >
      <CostAxis name="Deliberation Tokens (T)" values={["3,000", "2,250", "1,500", "750", "0"]} />

      <line className="chart-reference" x1="90" y1="290" x2="650" y2="220" />
      <text x="584" y="212">Linear baseline (β = 1.0)</text>
      <path className="line-blue is-fit" d="M 90 290 C 200 288, 300 278, 440 230 C 520 195, 590 145, 650 80" />

      {TIERS.map(({ label, x, y, points }) => (
        <g key={label}>
          {points.map(([cx, cy]) => <circle key={cx} className="fill-blue" cx={cx} cy={cy} r="4.5" />)}
          <text x={x} y={y} textAnchor="middle">{label}</text>
        </g>
      ))}
      {[[560, 115], [575, 153], [590, 122]].map(([cx, cy]) => <circle key={cx} className="fill-pink is-ringed" cx={cx} cy={cy} r="6" />)}
      <text className="is-pink" x="503" y="94" textAnchor="middle">272k Tier (22.4× Deliberation)</text>

      <Ticks ticks={[[180, "20k"], [300, "80k"], [445, "180k"], [575, "272k"]]} strong="272k" />
      <text className="is-strong" x="360" y="332" textAnchor="middle">Context Window Depth (L)</text>
    </Chart>
  );
}

/** Bar lengths in the units of the drawing: 10 to the dollar. */
const MODELS = [
  { name: "Gemini Flash", compacted: 25, continuous: 16, surcharge: "+$0.88 (+55%)", discount: "10× cache read discount" },
  { name: "GPT-5.6 Sol", compacted: 132, continuous: 85, surcharge: "+$4.70 (+55%)", discount: "50% cache read discount" },
  { name: "Opus 5", compacted: 165, continuous: 106, surcharge: "+$5.88 (+55%)", discount: "90% cache read discount" },
  { name: "Sonnet 4.6", compacted: 55, continuous: 35, surcharge: "+$1.96 (+55%)", discount: "90% cache read discount" },
];

export function ModelPricingFigure() {
  return (
    <Chart
      id="fig-model-pricing"
      title="FIG. 3. IDENTICAL 25-TURN BUILD PRICED ACROSS FOUR FRONTIER MODELS"
      subtitle="Compacting at 50k (pink) vs. Never Compacting (blue) across differential rate cards"
      caption="Fig. 3. Simulated session cost on identical 25-turn workload across four frontier models. Regardless of base rate card, premature compaction incurs a constant ~55% thrashing surcharge."
    >
      <line className="chart-grid" x1="160" y1="70" x2="660" y2="70" />
      {[260, 360, 460, 560].map((x) => <line key={x} className="chart-grid" x1={x} y1="70" x2={x} y2="290" />)}
      <line className="chart-axis" x1="160" y1="70" x2="160" y2="290" />
      <Ticks ticks={[[160, "$0"], [260, "$10"], [360, "$20"], [460, "$30"], [560, "$40"]]} />

      {MODELS.map(({ name, compacted, continuous, surcharge, discount }, i) => (
        <g key={name} transform={`translate(0 ${i * 50})`}>
          <text x="145" y="98" textAnchor="end">{name}</text>
          <rect className="fill-pink" x="160" y="82" width={compacted} height="13" rx="2" />
          <rect className="fill-blue" x="160" y="98" width={continuous} height="13" rx="2" />
          <text className="is-strong" x="569" y="92">{surcharge}</text>
          <text x="569" y="106">{discount}</text>
        </g>
      ))}

      <g className="chart-key" transform="translate(190, 332)">
        <rect className="fill-pink" x="0" y="0" width="14" height="10" rx="2" />
        <text x="20" y="9">Compacting at 50k (Thrashing)</text>
        <rect className="fill-blue" x="240" y="0" width="14" height="10" rx="2" />
        <text x="260" y="9">Uncompacted (Cache Continuity)</text>
      </g>
    </Chart>
  );
}
