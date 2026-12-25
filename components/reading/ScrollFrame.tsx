"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";

type Props = {
  className: string;
  /** Spoken name. A page can hold several, so it is a group and not a landmark. */
  label?: string;
  as?: "div" | "figure";
  /** Keep it in the tab order even where nothing overflows. */
  always?: boolean;
  /** Print "Scroll sideways" above it while it overflows. */
  cue?: boolean;
  children: ReactNode;
};

/** Holds something wide. Where it overflows it can be scrolled from the keyboard, and says so. */
export function ScrollFrame({ className, label, as: Tag = "div", always = false, cue = true, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => setWide(frame.scrollWidth > frame.clientWidth + 2));
    observer.observe(frame);
    if (frame.firstElementChild) observer.observe(frame.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {cue && <p className="scroll-cue" hidden={!wide} aria-hidden="true"><span>Scroll sideways</span> <Icon name="arrow" /></p>}
      <Tag
        ref={ref as React.RefObject<HTMLDivElement & HTMLElement>}
        className={className}
        tabIndex={always || wide ? 0 : undefined}
        role={label && Tag === "div" ? "group" : undefined}
        aria-label={label}
      >
        {children}
      </Tag>
    </>
  );
}
