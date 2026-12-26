"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

/** A figure the companion does not talk over: while it is on screen, app/styles/chrome.css hides her bubble. */
export function QuietFigure(props: ComponentPropsWithoutRef<"figure">) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const { dataset } = document.documentElement;
    const observer = new IntersectionObserver(
      (entries) => { dataset.quiet = String(entries.at(-1)?.isIntersecting ?? false); },
      { rootMargin: "-30% 0px -30% 0px" },
    );
    observer.observe(ref.current);
    return () => { observer.disconnect(); delete dataset.quiet; };
  }, []);

  return <figure ref={ref} {...props} />;
}
