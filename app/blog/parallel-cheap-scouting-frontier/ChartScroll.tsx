"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** A chart that scrolls sideways where it does not fit. */
export function ChartScroll({ openAtEnd = false, children }: {
  /** Start at the right, where the points are. */
  openAtEnd?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (openAtEnd && ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
  }, [openAtEnd]);

  return (
    <div ref={ref} className="scout-scroll" tabIndex={0} role="region" aria-label="Chart, scrolls sideways on small screens">
      {children}
    </div>
  );
}
