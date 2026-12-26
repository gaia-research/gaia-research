"use client";

import { useEffect, useState } from "react";
import type { EvaluationSection } from "@/lib/nova-evaluations/parse";

/** The sections of one sheet, in its margin. The one being read is the last to pass the top quarter of the window. */
export function SectionList({ label, sections }: { label: string; sections: EvaluationSection[] }) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    let frame = 0;
    const mark = () => {
      frame = 0;
      const line = window.innerHeight * 0.25;
      setCurrent(sections.findLast(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line)?.id);
    };
    const schedule = () => { frame ||= requestAnimationFrame(mark); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <nav className="read-toc nova-toc" aria-label={label}>
      <ol>{sections.map(({ id, text }) => <li key={id}><a href={`#${id}`} aria-current={id === current ? "location" : undefined}>{text}</a></li>)}</ol>
    </nav>
  );
}
