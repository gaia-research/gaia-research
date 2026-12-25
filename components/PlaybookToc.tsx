"use client";

import { useEffect, useRef, useState } from "react";

const SECTIONS = [
  { id: "why", label: "Why it exists" },
  { id: "layers", label: "Mental model & walkthrough" },
  { id: "memory", label: "Read as memory" },
  { id: "skills", label: "Install skills" },
  { id: "profile", label: "Personal profile" },
  { id: "limits", label: "Hard limits" },
];

/** The page's contents. It marks the section being read and, where the strip overflows, brings it into view. */
export default function PlaybookToc() {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      setCurrent(SECTIONS.findLast(({ id }) => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top <= line;
      })?.id);
    };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const strip = nav.current;
    if (!strip || strip.scrollWidth <= strip.clientWidth) return;
    const link = strip.querySelector<HTMLElement>("[aria-current]");
    strip.scrollTo({ left: link ? link.offsetLeft - strip.offsetLeft - 24 : 0 });
  }, [current]);

  return (
    <nav ref={nav} className="apb-toc" aria-label="On this page">
      {SECTIONS.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={id === current ? "location" : undefined}>{label}</a>
      ))}
    </nav>
  );
}
