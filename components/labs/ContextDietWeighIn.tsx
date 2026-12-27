"use client";

import { useMemo, type CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import type { projectTarget } from "@/lib/context-diet/target";
import type { Measured } from "@/lib/context-diet/types";

// The weigh-in draws the file as a stack of sheets. Every sheet stands for the same
// number of characters in both stacks, so their heights are the measurement. The unit
// is the smallest that keeps the stack at a countable number of sheets.
const FIG_H = 168;
const MAX_SHEETS = 36;
const MAX_SHEET_PX = 11;
const UNITS = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
const MIN_LABEL_PX = 14;

const num = (n: number) => n.toLocaleString("en-US");

function stackOf(totalChars: number, limit: number) {
  const unit = UNITS.find((u) => totalChars / u <= MAX_SHEETS) ?? UNITS[UNITS.length - 1];
  const showLimit = totalChars >= limit * 0.8;
  const domain = showLimit ? Math.max(totalChars, limit * 1.04) : totalChars;
  const pxPerChar = Math.min((FIG_H - 6) / domain, MAX_SHEET_PX / unit);
  const pitch = unit * pxPerChar;
  const gap = Math.min(2.2, pitch * 0.3);
  const sheets = Array.from({ length: Math.ceil(totalChars / unit) }, (_, i) => {
    const full = Math.min(1, totalChars / unit - i); // the top sheet may be a partial one
    const height = Math.max(0.8, pitch * full - gap);
    return {
      x: (4.5 + (((i * 7) % 5) - 2) * 0.6).toFixed(1), // squared by hand, not by machine; fixed, so both stacks match
      y: (FIG_H - i * pitch - height).toFixed(2),
      height: height.toFixed(2),
    };
  });
  return { unit, sheets, stackPx: totalChars * pxPerChar, limitPx: showLimit ? limit * pxPerChar : null };
}

export function ContextDietWeighIn({ measured, target }: { measured: Measured; target: ReturnType<typeof projectTarget> }) {
  const { totalChars, limit, sectionCount } = measured;
  const { unit, sheets, stackPx, limitPx } = useMemo(() => stackOf(totalChars, limit), [totalChars, limit]);
  const keepPx = totalChars ? (target.projectedChars / totalChars) * stackPx : 0;
  const cutPx = FIG_H - keepPx;
  const rects = sheets.map((s, i) => <rect key={i} x={s.x} y={s.y} width="91" height={s.height} style={{ "--i": i } as CSSProperties} />);

  return (
    <figure className="cdl-weigh">
      <div className="cdl-weigh-grid cdl-weigh-nums">
        <p><b className="num">{num(measured.approxTokens)}</b> <span className="sr-only">tokens now, to</span></p>
        <Icon name="arrow" />
        <p className="cdl-after"><b className="num">{`~${num(target.projectedTokens)}`}</b> <span>tokens per read</span></p>
      </div>
      <div className="cdl-weigh-grid cdl-weigh-stacks">
        <svg viewBox={`0 0 100 ${FIG_H}`} preserveAspectRatio="none" className="cdl-stack" aria-hidden="true">
          <g className="is-measured">{rects}</g>
        </svg>
        <span />
        <svg viewBox={`0 0 100 ${FIG_H}`} preserveAspectRatio="none" className="cdl-stack" role="img" aria-label={`What would be left after trimming ${target.appliedPct}%`}>
          <defs>
            <clipPath id="cdl-keep"><rect x="-10" y={cutPx} width="120" height={keepPx + 10} /></clipPath>
            <clipPath id="cdl-trim"><rect x="-10" y="-10" width="120" height={cutPx + 10} /></clipPath>
          </defs>
          <g clipPath="url(#cdl-trim)"><g className="is-trimmed">{rects}</g></g>
          <g clipPath="url(#cdl-keep)"><g className="is-kept">{rects}</g></g>
        </svg>
        <span className="cdl-dim" aria-hidden="true">
          <Dimension className="cdl-dim-trim" px={stackPx - keepPx} label={`−${target.appliedPct}%`} />
          <Dimension className="cdl-dim-keep" px={keepPx} label={`${100 - target.appliedPct}%`} />
        </span>
        {limitPx !== null && <i className="cdl-limit" style={{ bottom: `${limitPx.toFixed(1)}px` }} />}
      </div>
      <figcaption>
        <span>
          {`${num(totalChars)} characters in ${num(sectionCount)} ${sectionCount === 1 ? "section" : "sections"}. `}
          {measured.overLimit
            ? <><mark>{`${num(measured.overBy)} over a ${num(limit)}-character budget`}</mark>, if you keep one.</>
            : `${num(measured.headroom)} under a ${num(limit)}-character budget, if you keep one.`}
        </span>
        <span className="cdl-key">
          <span><i className="is-sheet" />{`1 sheet is ${num(unit)} characters`}</span>
          {limitPx !== null && <span><i className="is-limit" />{`${num(limit)} budget`}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/** A dimension line beside the projected stack. Too short to label, it is left out. */
function Dimension({ className, px, label }: { className: string; px: number; label: string }) {
  return <span className={`${className} num`} style={{ height: `${px}px` }} hidden={px < MIN_LABEL_PX}><b>{label}</b></span>;
}
