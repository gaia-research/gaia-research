"use client";

import { useEffect, useRef, useState } from "react";

interface NavLink {
  label: string;
  href: string;
}

const quickLinks: NavLink[] = [
  { label: "Start here", href: "#start-here-the-short-version" },
  { label: "Decision ladder (A–E)", href: "#the-coordination-decision-framework" },
  { label: "Agent contract", href: "#agent-consumable-assessment-contract" },
];

const moreGroups: { label: string; links: NavLink[] }[] = [
  {
    label: "Economics & architecture",
    links: [
      { label: "Agentic economics", href: "#the-economics-of-agentic-work" },
      { label: "Reasoning vs. code", href: "#separate-reasoning-from-deterministic-coordination" },
    ],
  },
  {
    label: "Cache horizons",
    links: [
      { label: "Provider matrix", href: "#the-provider-cache-horizon-matrix" },
      { label: "Claude 1-hour setup", href: "#claude-configure-a-1-hour-root-cache" },
    ],
  },
  {
    label: "Operations & review",
    links: [
      { label: "Envelopes & manifests", href: "#task-envelopes-pointer-manifests-and-gap-telemetry" },
      { label: "Worked example", href: "#a-worked-example-start-to-finish" },
      { label: "Common mistakes", href: "#mistakes-we-keep-making" },
      { label: "Verified vs. hypothesis", href: "#what-is-verified-vs-hypothesized" },
    ],
  },
];

export default function GuideQuickNav() {
  const moreRef = useRef<HTMLDetailsElement>(null);
  const [current, setCurrent] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>(".report-body h2[id]"));
    if (!headings.length) return;

    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const active = headings.findLast((heading) => heading.getBoundingClientRect().top <= 120) ?? headings[0];
        const next = { id: active.id, title: active.textContent?.trim() ?? active.id };
        setCurrent((previous) => previous?.id === next.id ? previous : next);
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const close = () => {
    if (moreRef.current) moreRef.current.open = false;
  };

  const link = ({ href, label }: NavLink) => (
    <a key={href} href={href} aria-current={href === `#${current?.id}` ? "location" : undefined} onClick={close}>
      {label}
    </a>
  );

  return (
    <nav className="guide-quick-nav" aria-label="Table of contents">
      {/* Below 1024px: one bar under the header. */}
      <div className="guide-quick-nav-mobile">
        <span className="guide-quick-nav-label">Jump to</span>
        {quickLinks.map(link)}
        <details ref={moreRef} className="guide-quick-nav-more">
          <summary>More sections</summary>
          <div className="guide-quick-nav-more-links">
            {moreGroups.map(({ label, links }) => (
              <div key={label} className="guide-quick-nav-group" role="group" aria-label={label}>
                <span className="guide-quick-nav-group-label">{label}</span>
                {links.map(link)}
              </div>
            ))}
          </div>
        </details>
        {current && (
          <span className="guide-quick-nav-current" title={current.title}>
            <span className="sr-only">Current section: </span>{current.title}
          </span>
        )}
      </div>

      {/* From 1024px: a list beside the text. */}
      <div className="guide-quick-nav-desktop">
        <p className="guide-quick-nav-desktop-title">On this page</p>
        {[{ label: "Overview", links: quickLinks }, ...moreGroups].map(({ label, links }) => (
          <div key={label}>
            <p className="guide-desktop-group-title">{label}</p>
            <ul className="guide-desktop-list">
              {links.map((item) => <li key={item.href}>{link(item)}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
