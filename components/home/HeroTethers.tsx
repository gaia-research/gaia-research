"use client";

import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };
type Tether = { id: string; from: Point; to: Point };

/** Level like a ruled line, then a turn into the slip close to it, so tethers stay parallel and never cross. */
function pathOf({ from, to }: Tether) {
  const turn = Math.max(from.x + 24, to.x - 230);
  const ease = (to.x - turn) * 0.5;
  return `M${from.x} ${from.y} L${turn} ${from.y} C${turn + ease} ${from.y}, ${to.x - ease} ${to.y}, ${to.x} ${to.y}`;
}

/** Where each claim ([data-tether]) ends and its receipt ([data-receipt]) begins, measured inside the hero. */
function measure(shell: HTMLElement): Tether[] {
  const box = shell.getBoundingClientRect();
  return [...shell.querySelectorAll<HTMLElement>("[data-tether]")].flatMap((claim) => {
    const id = claim.dataset.tether ?? "";
    const slip = shell.querySelector(`[data-receipt="${id}"]`)?.getBoundingClientRect();
    // A claim closes its own line of the lede, so its tether leaves from the end of that line.
    const line = [...(claim.parentElement ?? claim).getClientRects()].at(-1);
    if (!slip || !line) return [];
    return [{
      id,
      from: { x: line.right - box.left + 10, y: line.top + line.height * 0.56 - box.top },
      to: { x: slip.left - box.left - 3, y: slip.top - box.top + Math.min(28, slip.height / 2) },
    }];
  });
}

/** The lines that tie each claim in the opening sentence to the receipt that proves it. */
export function HeroTethers() {
  const ref = useRef<SVGSVGElement>(null);
  const [tethers, setTethers] = useState<Tether[]>([]);

  useEffect(() => {
    const svg = ref.current;
    const shell = svg?.parentElement;
    if (!svg || !shell) return;
    let frame = 0;
    const draw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setTethers(getComputedStyle(svg).display === "none" ? [] : measure(shell)));
    };
    const resize = new ResizeObserver(draw);
    // The first line is drawn once the real letterforms have set the length of each claim.
    let alive = true;
    document.fonts.ready.then(() => { if (alive) resize.observe(shell); });
    return () => { alive = false; resize.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <svg ref={ref} className="tethers anno" width="100%" height="100%" aria-hidden="true" focusable="false">
      {tethers.map((t) => (
        <g key={t.id}>
          <path d={pathOf(t)} pathLength={1} />
          <circle cx={t.from.x} cy={t.from.y} r={3.5} />
          <circle cx={t.to.x} cy={t.to.y} r={3.5} />
        </g>
      ))}
    </svg>
  );
}
