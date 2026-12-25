"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LIGHT_CHANGE } from "@/components/chrome/LightSwitch";
import { Icon } from "@/components/Icon";
import { Stamp } from "@/components/Stamp";
import type { Section } from "./rehype-reading";

export type Receipt = { href: string; status: string; scope?: string; name: string; action: string };
type Tether = { path: string; x: number; y: number };

/** The margin rail: the sections of this sheet, and the ledger entries it cites. */
export function Rail({ sections, receipts }: { sections: Section[]; receipts: Receipt[] }) {
  const rail = useRef<HTMLElement>(null);
  const slips = useRef(new Map<string, HTMLAnchorElement>());
  const [current, setCurrent] = useState<string>();
  const [tethers, setTethers] = useState<{ width: number; height: number; lines: Record<string, Tether> }>({ width: 0, height: 0, lines: {} });

  // The section being read is the last heading to enter a band near the top.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
    }, { rootMargin: "-18% 0px -70% 0px" });
    for (const { id } of sections) {
      const heading = document.getElementById(id);
      if (heading) observer.observe(heading);
    }
    return () => observer.disconnect();
  }, [sections]);

  // A tether runs from a citation to its receipt while both are in view.
  useEffect(() => {
    const sheet = rail.current?.parentElement;
    const article = sheet?.querySelector("article");
    if (!sheet || !article) return;
    const inner = rail.current?.querySelector(".read-rail-inner");
    const links = new Map<string, HTMLAnchorElement[]>(receipts.map((r) => [r.href, []]));
    for (const a of article.querySelectorAll<HTMLAnchorElement>("a.cites-ledger")) {
      links.get((a.getAttribute("href") ?? "").split("#")[0].replace(/(.)\/$/, "$1"))?.push(a);
    }
    const wide = [...article.querySelectorAll(".is-wide")];
    let frame = 0;

    const draw = () => {
      frame = 0;
      // While a full-width drawing passes, the rail steps back.
      if (wide.length && inner) {
        const r = inner.getBoundingClientRect();
        sheet.dataset.wide = wide.some((f) => { const b = f.getBoundingClientRect(); return b.top < r.bottom + 12 && b.bottom > r.top - 12; }) ? "on" : "off";
      }
      if (!receipts.length) return;
      const box = sheet.getBoundingClientRect();
      const lines: Record<string, Tether> = {};
      const shown = document.documentElement.dataset.light !== "off" && rail.current && getComputedStyle(rail.current).display !== "none";
      if (shown) {
        const column = article.getBoundingClientRect().right - box.left + 10;
        for (const { href } of receipts) {
          const slip = slips.current.get(href);
          const link = links.get(href)?.find((a) => { const r = a.getBoundingClientRect(); return r.top > 96 && r.bottom < window.innerHeight - 24; });
          if (!slip || !link) continue;
          const rects = link.getClientRects();
          const from = rects[rects.length - 1];
          const to = slip.getBoundingClientRect();
          const [sx, sy] = [from.right - box.left + 1, from.bottom - box.top + 3];
          const [x, y] = [to.left - box.left - 3, to.top - box.top + Math.min(22, to.height / 2)];
          const ease = Math.max(18, (x - column) * 0.5);
          lines[href] = { path: `M${sx} ${sy} L${column} ${sy} C${column + ease} ${sy}, ${x - ease} ${y}, ${x} ${y}`, x, y };
        }
      }
      setTethers((was) => (!Object.keys(lines).length && !Object.keys(was.lines).length ? was : { width: box.width, height: box.height, lines }));
    };
    const schedule = () => { frame ||= requestAnimationFrame(draw); };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener(LIGHT_CHANGE, schedule);
    document.fonts.ready.then(schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener(LIGHT_CHANGE, schedule);
    };
  }, [receipts]);

  return (
    <>
      <aside className="read-rail" aria-label="On this sheet" ref={rail}>
        <div className="read-rail-inner">
          {sections.length > 0 && (
            <nav className="read-toc" aria-label="Sections">
              <p className="read-rail-title">On this sheet</p>
              <ol>{sections.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-current={s.id === current ? "location" : undefined}>{s.text}</a></li>)}</ol>
            </nav>
          )}
          {receipts.length > 0 && (
            <div className="read-receipts anno">
              <p className="read-rail-title">Receipts this sheet cites</p>
              {receipts.map((r) => (
                <Link key={r.href} className="slip read-slip" href={r.href} prefetch={false} data-tethered={r.href in tethers.lines}
                  ref={(el: HTMLAnchorElement | null) => { if (el) slips.current.set(r.href, el); else slips.current.delete(r.href); }}>
                  <span className="read-slip-status"><Stamp status={r.status} />{r.scope && <small>{r.scope}</small>}</span>
                  <strong>{r.name}</strong>
                  <span>{r.action} <Icon name="arrow" /></span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>
      {receipts.length > 0 && (
        <svg className="read-tethers anno" aria-hidden="true" viewBox={`0 0 ${tethers.width} ${tethers.height}`} style={{ height: tethers.height }}>
          {Object.entries(tethers.lines).map(([href, t]) => <g key={href}><path d={t.path} /><circle cx={t.x} cy={t.y} r="3" /></g>)}
        </svg>
      )}
    </>
  );
}
