"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { estimateCost, MODEL_RATES } from "@/lib/context-diet/cost";
import { projectReduction } from "@/lib/context-diet/project";
import { ESTIMATED_PROTECTED_FLOOR_PCT, MAX_ESTIMATED_REDUCTION_PCT, projectTarget } from "@/lib/context-diet/target";
import type { Measured } from "@/lib/context-diet/types";
import { ContextDietWeighIn } from "./ContextDietWeighIn";

const num = (n: number) => n.toLocaleString("en-US");
const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

/** One press of "Weigh it". The id tells two weigh-ins of the same text apart. */
export type Weighing = {
  id: number;
  measured: Measured;
  /** The length the text was cut to before it was measured, or null if it was not. */
  cappedAt: number | null;
};

type Target = ReturnType<typeof projectTarget>;

/** What to make of the chosen trim, given the best reduction Lab 001 measured. */
function guidance(target: Target, measuredPct: number): string {
  const best = `${measuredPct}%`;
  if (target.clamped) return `The estimate stops at ${MAX_ESTIMATED_REDUCTION_PCT}%. We assume about ${ESTIMATED_PROTECTED_FLOOR_PCT}% of a file is protected until the skill has read your actual rules.`;
  if (target.requestedPct >= 80) return "That’s a stretch. The skill may recommend less once it finds the rules your file has to keep.";
  // The slider moves in whole percents, so the measured figure is met at its rounded value.
  if (target.requestedPct === Math.round(measuredPct)) return `A good place to start: Lab 001 reached ${best} without losing a rule. The skill checks every protected rule in your file before it recommends a number.`;
  if (target.requestedPct > measuredPct) return `Deeper than the ${best} measured in Lab 001. Expect to retire some rules, with your say-so. That’s a different job from compacting them.`;
  return `Within the ${best} measured in Lab 001. The skill still checks every protected rule in your file.`;
}

export function ContextDietReadout({ weighing, idle }: { weighing: Weighing | null; idle: ReactNode }) {
  const [desiredPct, setDesiredPct] = useState(42);
  const [rateId, setRateId] = useState("sonnet");
  const resultRef = useRef<HTMLDivElement>(null);
  const weighingId = weighing?.id;

  // Focus moves to each new result, and the page follows only when the result is off screen or low on it.
  useEffect(() => {
    const result = resultRef.current;
    if (weighingId === undefined || !result) return;
    result.focus({ preventScroll: true });
    const { top } = result.getBoundingClientRect();
    if (top < 84 || top > window.innerHeight * 0.55) result.scrollIntoView({ block: "start" });
  }, [weighingId]);

  if (!weighing) {
    return <><Live />{idle}</>;
  }

  const { measured, cappedAt } = weighing;
  const rate = MODEL_RATES.find((r) => r.id === rateId) ?? MODEL_RATES[1];
  const { targetPct } = projectReduction(measured);
  const target = projectTarget(measured.totalChars, desiredPct);
  const cost = estimateCost(target.tokensSaved, rate.inputPerMTok);

  return (
    <>
      <Live>{`Estimate updated: ${num(measured.approxTokens)} tokens now, about ${num(target.projectedTokens)} after trimming ${target.appliedPct}%.`}</Live>
      <div className="cdl-result" ref={resultRef} role="region" aria-label="Your estimate" tabIndex={-1}>
        <ContextDietWeighIn key={weighing.id} measured={measured} target={target} />
        {cappedAt !== null && <p className="field-error">{`Your file is longer than ${num(cappedAt)} characters, so we weighed the first ${num(cappedAt)} only.`}</p>}

        <div className="cdl-tune">
          <div className="cdl-slider">
            <label htmlFor="cdl-pct">How much to trim</label>
            <output htmlFor="cdl-pct" className="num">{`${target.requestedPct}%`}</output>
            <div className="cdl-range">
              <input
                type="range"
                id="cdl-pct"
                min="0"
                max="100"
                step="1"
                value={desiredPct}
                onChange={(event) => setDesiredPct(Number(event.target.value))}
                style={{ "--v": `${desiredPct}%` } as CSSProperties}
                aria-describedby="target-guidance"
              />
              <span className="cdl-mark num" style={{ "--at": targetPct / 100 } as CSSProperties}><a href="#evidence-title">{`${targetPct}% in Lab 001`}</a></span>
            </div>
          </div>
          <p className="cdl-guide" id="target-guidance" data-warn={target.requestedPct >= 80}>{guidance(target, targetPct)}</p>
        </div>

        <dl className="cdl-stats">
          <div><dt>File after</dt><dd className="num"><b>{num(target.projectedChars)}</b> characters</dd></div>
          <div><dt>Saved on every read</dt><dd className="num"><b>{num(target.tokensSaved)}</b> input tokens</dd></div>
          <div className="cdl-stat-cost">
            <dt>
              <label htmlFor="cdl-rate">Saved per million reads on</label>{" "}
              <span className="cdl-select">
                <select id="cdl-rate" value={rateId} onChange={(event) => setRateId(event.target.value)}>
                  {MODEL_RATES.map((r) => <option key={r.id} value={r.id}>{`${r.label} ($${r.inputPerMTok}/M in)`}</option>)}
                </select>
                <Icon name="down" />
              </span>
            </dt>
            <dd className="num"><b>{usd(cost.dollarsSavedPerMReads)}</b></dd>
          </div>
        </dl>
      </div>
    </>
  );
}

/** Always mounted, so that the first result is read out too. */
function Live({ children }: { children?: ReactNode }) {
  return <p className="sr-only" role="status" aria-live="polite">{children}</p>;
}
