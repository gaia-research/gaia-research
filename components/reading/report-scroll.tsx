"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Icon } from "@/components/Icon";

type Edges = { over: boolean; more: boolean; moved: boolean; narrowFirst: boolean };

/** Follows a sideways scroller: is it wider than its frame, is there more to the right, has it moved. */
function useScrollEdges<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [edges, setEdges] = useState<Edges>({ over: false, more: false, moved: false, narrowFirst: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const over = el.scrollWidth - el.clientWidth > 2;
      const first = el.querySelector<HTMLElement>("thead th");
      const next: Edges = {
        over,
        more: over && el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
        moved: over && el.scrollLeft > 2,
        narrowFirst: over && !!first && first.offsetWidth < el.clientWidth * 0.45,
      };
      setEdges((was) => ((Object.keys(next) as (keyof Edges)[]).every((k) => was[k] === next[k]) ? was : next));
    };
    const observer = new ResizeObserver(read);
    observer.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, []);

  return { ref, edges };
}

/**
 * A table or a drawing that may be wider than the column. While it overflows it
 * says so, fades at the edge that has more, and can be scrolled from the keyboard.
 */
export function WideFrame({ label, scrollerClass, holdFirstColumn = false, children }: {
  /** Spoken name of the region. */
  label: string;
  scrollerClass: string;
  /** Keep the first column of a table in view, unless it would take half the frame. */
  holdFirstColumn?: boolean;
  children: ReactNode;
}) {
  const { ref, edges } = useScrollEdges<HTMLDivElement>();
  return (
    <div className="rpt-wide" data-over={edges.over} data-more={edges.more} data-moved={edges.moved} data-sticky={holdFirstColumn && edges.narrowFirst}>
      <p className="rpt-hint" aria-hidden="true"><span>Scroll sideways</span> <Icon name="arrow" /></p>
      <div className="rpt-scroll">
        <div className={scrollerClass} ref={ref} role="region" aria-label={label} tabIndex={edges.over ? 0 : undefined}>{children}</div>
      </div>
    </div>
  );
}

/** Code, a command or a transcript on paper, under a bar with its name and a copy button. */
export function CodeFrame({ label, badge, className, preClass, children }: {
  label: ReactNode;
  badge?: ReactNode;
  className?: string;
  preClass?: string;
  children: ReactNode;
}) {
  const { ref, edges } = useScrollEdges<HTMLPreElement>();
  return (
    <div className={className ? `code-block ${className}` : "code-block"} data-more={edges.more}>
      <div className="code-block-head"><span className="rpt-code-label">{label}</span>{badge}<CopyButton /></div>
      <pre className={preClass} ref={ref} tabIndex={edges.over ? 0 : undefined}>{children}</pre>
    </div>
  );
}
