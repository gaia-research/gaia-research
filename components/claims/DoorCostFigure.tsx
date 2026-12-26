const WIDTH = 440;
const HEIGHT = 182;
const PLOT = 372;
const BAR = 20;
const num = (value: number) => value.toLocaleString("en-US");

/** Two bars from zero, and the sliver between them. Every value is printed on its mark. */
export function DoorCostFigure({ benchmark, product }: { benchmark: number; product: number }) {
  const door = product - benchmark;
  const floor = (benchmark / product) * PLOT;
  const rows = [
    { label: "benchmark floor · doorless", value: benchmark, y: 28 },
    { label: "product floor · door open", value: product, y: 90 },
  ];
  return (
    <figure className="fig-card lg-door">
      <figcaption id="fig-door">What the door costs · tokens per turn</figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-labelledby="fig-door" aria-describedby="fig-door-desc" className="fig-svg">
        <desc id="fig-door-desc">
          {`Two horizontal bars on a common zero baseline. The doorless benchmark floor is ${num(benchmark)} tokens per turn; the product floor, which keeps the slash-command door open, is ${num(product)}. The bars are nearly the same length: the door accounts for the ${num(door)}-token sliver highlighted at their right-hand ends.`}
        </desc>
        <rect x={floor} y={14} width={PLOT - floor} height={100} className="fig-band" />
        <line x1={floor} y1={14} x2={floor} y2={118} className="fig-band-edge" />
        {rows.map(({ label, value, y }) => (
          <g key={label}>
            <text x={0} y={y - 8} className="fig-xlabel">{label}</text>
            <rect x={0} y={y} width={floor} height={BAR} className="fig-mark-bound" />
            {value === product && <rect x={floor + 2} y={y} width={PLOT - floor - 2} height={BAR} className="fig-mark-gap" />}
            <text x={PLOT + 8} y={y + 15} className="fig-val strong">{num(value)}</text>
          </g>
        ))}
        {/* The baseline is printed, so nobody has to wonder whether the axis is cut. */}
        <line x1={0} y1={14} x2={0} y2={122} className="fig-axis" />
        <text x={0} y={136} className="fig-tick">0</text>
        <text x={PLOT} y={144} className="fig-val emph" textAnchor="end">+{num(door)}</text>
        <text x={PLOT} y={166} className="fig-xnote" textAnchor="end">the entire cost of keeping the door open</text>
      </svg>
      <p className="fig-foot">
        Drawn from zero, so the honest reading comes first: the two floors are<b> almost the same bar</b>.
        Ledger records 11 and 12, claude 2.1.216, probed 2026-07-24. The pink sliver is the signed delta
        between them &mdash; it needs no record of its own.
      </p>
    </figure>
  );
}
