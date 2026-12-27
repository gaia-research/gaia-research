type Variant = "post" | "report";

type Label = {
  text: string;
  x: number;
  y: number;
  fill: string;
  anchor?: "middle" | "end";
  weight?: number;
  /** Type size, where it is not the size of the other labels. */
  size?: number;
  transform?: string;
  /** A paper outline, where the lettering crosses a line of the drawing. */
  halo?: boolean;
};

const NAME = "Orchestrator Context Reading Overhead vs. Recall Retention";

const RECALL_TICKS = [["70%", 364], ["80%", 284], ["90%", 204]] as const;
const COST_TICKS = [["$0.0005", 160], ["$0.0015", 320], ["$0.0025", 480], ["$0.0035", 640], ["$0.0050", 780]] as const;

const KEY = [
  { fill: "var(--pink)", text: "Bounded RRF Fleet (Optimal Recall + Min Ingest)", post: 140, report: 60 },
  { fill: "var(--blue)", text: "Cascaded Two-Tier Funnel", post: 455, report: 420 },
  { fill: "var(--fig-red)", text: "Naive Raw Concatenation", post: 640, report: 640 },
];

/**
 * The words of the chart. The post prints the chart's own title over it and sets
 * the labels in the post's text tones; the report's heading already says the
 * title, and its labels are a size larger in sentence case.
 */
function labelsFor(variant: Variant): Label[] {
  const report = variant === "report";
  const blue = report ? "var(--blue)" : "var(--fig-blue-deep)";
  const red = report ? "var(--fig-red)" : "var(--fig-red-deep)";
  const bloat = report ? "var(--ink-2)" : red;
  const naive = report ? 700 : undefined;
  const middle = "middle" as const;

  return [
    ...(report ? [] : [{ text: "ORCHESTRATOR CONTEXT READING OVERHEAD VS. RECALL RETENTION", x: 24, y: -4, fill: "var(--ink)", weight: 700, size: 16 }]),
    {
      text: "Lead Orchestrator Ingest Cost ($/run) vs. Candidate Recall Ceiling across 360 Benchmark Runs",
      ...(report ? { x: 40, y: 28, fill: "var(--ink)" } : { x: 24, y: 17, fill: "var(--ink-2)" }),
    },

    ...RECALL_TICKS.map(([text, y]) => ({ text, x: 105, y, fill: "var(--ink-2)", anchor: "end" as const })),
    { text: "100%", x: 105, y: 124, fill: blue, anchor: "end", weight: 700 },
    { text: report ? "Recall (%)" : "RECALL (%)", x: 50, y: 240, fill: "var(--ink-3)", anchor: middle, transform: "rotate(-90 50 240)" },
    ...COST_TICKS.map(([text, x]) => ({ text, x, y: 385, fill: "var(--ink-2)", anchor: middle })),
    {
      text: report ? "Orchestrator ingestion & context reading cost ($ / run)" : "ORCHESTRATOR INGESTION & CONTEXT READING COST ($ / RUN)",
      x: 460, y: 415, fill: "var(--ink-2)", anchor: middle,
    },

    { text: "Naive K=1", x: 195, y: 315, fill: red, anchor: middle, weight: naive },
    { text: "(1.4k tok · 78.9%)", x: 195, y: report ? 332 : 331, fill: "var(--ink-2)", anchor: middle },
    { text: "Naive K=4 (Unbounded)", x: 579, y: 100, fill: red, anchor: middle, weight: naive },
    { text: "6.2k tok (+330% bloat)", x: 579, y: report ? 85 : 84, fill: bloat, anchor: middle },
    { text: "Naive K=6", x: 760, y: 100, fill: red, anchor: middle, weight: naive },
    { text: "9.5k tok ($0.0047)", x: 760, y: report ? 85 : 84, fill: bloat, anchor: middle },

    { text: "Bounded RRF (K=4, Top-3)", x: 218, y: 155, fill: "var(--pink-deep)", anchor: middle, weight: 700 },
    { text: "100% Recall · 1.7k tok", x: 218, y: report ? 172 : 171, fill: blue, anchor: middle, weight: report ? 700 : 600 },
    { text: "$0.00086 Ingest Cost", x: 218, y: report ? 189 : 187, fill: "var(--ink-2)", anchor: middle },

    { text: "Cascaded Funnel (D)", x: 175, y: report ? 75 : 66, fill: blue, anchor: middle, weight: 700, halo: true },
    { text: "1.1k tok · 95.6% Prec", x: 175, y: report ? 58 : 82, fill: "var(--ink-2)", anchor: middle, halo: true },

    { text: report ? "-72.4% context compression" : "-72.4% CONTEXT COMPRESSION", x: 385, y: 125, fill: blue, anchor: middle, weight: 700 },
  ];
}

/**
 * What an orchestrator pays to read its scouts, against how much they recall.
 * Drawn once for the scouting post and the scouting report. The same chart for
 * the old dark site stays at /assets/orchestrator-reading-cost-tradeoff.svg.
 */
export function OrchestratorTradeoff({ variant, className }: { variant: Variant; className?: string }) {
  const report = variant === "report";
  const typeSize = report ? 13.5 : 12.5;
  const [box, boxWidth] = report ? [290, 190] : [281, 208];

  return (
    <svg
      viewBox={report ? "24 8 832 468" : "0 -28 880 508"}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={report ? NAME : `${NAME} diagram`}
      className={className}
    >
      <g stroke="var(--rule)" strokeDasharray="4 4">
        {[280, 200, 120].map((y) => <line key={y} x1="120" y1={y} x2="800" y2={y} />)}
      </g>
      <path d="M 120 80 V 360 H 800" fill="none" stroke="var(--ink-3)" strokeWidth="1.5" />

      {/* Naive concatenation: K = 1, 4 and 6 */}
      <path d="M 195 289 L 579 120 L 760 120" fill="none" stroke="var(--fig-red)" strokeWidth="2" strokeDasharray="6 4" opacity="0.6" />
      <g fill="var(--fig-red)" stroke="var(--paper)" strokeWidth="2">
        <circle cx="195" cy="289" r="6" />
        <circle cx="579" cy="120" r="6" />
        <circle cx="760" cy="120" r="6" />
      </g>

      {/* Bounded RRF, then the cascaded funnel over it */}
      <circle cx="218" cy="120" r="9" fill="var(--pink)" />
      <circle cx="218" cy="120" r="4" fill="var(--paper)" />
      <circle cx="175" cy="120" r="8" fill="var(--blue)" />
      <circle cx="175" cy="120" r="3" fill="var(--paper)" />

      {/* From the naive fleet to the bounded one */}
      <path d="M 540 125 C 440 125 320 125 240 125" fill="none" stroke="var(--blue)" strokeWidth="2" />
      <path d={report ? "M 250 118 L 240 125 L 250 132" : "M 248 120 L 239 125 L 248 130"} fill="none" stroke="var(--blue)" strokeWidth="2" />
      <rect x={box} y="105" width={boxWidth} height="32" rx="4" fill="var(--paper)" stroke="var(--blue)" />

      {labelsFor(variant).map(({ text, x, y, fill, anchor, weight, transform, size, halo }) => (
        <text
          key={text} x={x} y={y} fill={fill} fontSize={size ?? typeSize} fontWeight={weight} textAnchor={anchor} transform={transform}
          {...(halo && { stroke: "var(--paper)", strokeWidth: 5, strokeLinejoin: "round", paintOrder: "stroke" })}
        >
          {text}
        </text>
      ))}

      {!report && <rect x="120" y="435" width="680" height="35" rx="4" fill="none" stroke="var(--rule)" />}
      {KEY.map(({ fill, text, [variant]: x }) => (
        <g key={text}>
          <circle cx={x} cy="452" r="5" fill={fill} />
          <text x={x + (report ? 14 : 12)} y="456" fill="var(--ink)" fontSize={typeSize}>{text}</text>
        </g>
      ))}
    </svg>
  );
}
