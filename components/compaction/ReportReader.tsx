"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/Icon";
import { SECTIONS, type ReportPart } from "@/lib/compaction/report";

type View = "web" | "pdf";
type Reading = ReportPart | "both";
type Pdf = { href: string; name: string };

const VIEWS: readonly { key: View; label: string }[] = [{ key: "web", label: "Web View" }, { key: "pdf", label: "PDF Document" }];
const READINGS: readonly { key: Reading; label: string; badge: string; hash: string }[] = [
  { key: "methodology", label: "Methodology & Architecture", badge: "6 SECTIONS", hash: "#methodology" },
  { key: "receipts", label: "Authoritative Ledger & Receipts", badge: "37 SESSIONS · LITELLM", hash: "#receipts" },
  { key: "both", label: "Complete Dossier", badge: "BOTH", hash: "#all" },
];
const PARTS = ["methodology", "receipts"] as const;
/** Addresses that choose a reading of the report. Any other one names a heading. */
const HASHES: Record<string, { view: View; reading?: Reading }> = {
  "#methodology": { view: "web", reading: "methodology" },
  "#receipts": { view: "web", reading: "receipts" },
  "#both": { view: "web", reading: "both" },
  "#all": { view: "web", reading: "both" },
  "#web": { view: "web", reading: "both" },
  "#pdf": { view: "pdf" },
  "#dossier": { view: "pdf" },
};

/** The report as text or as its PDF, and the text as one part, the other, or both. */
export function ReportReader({ pdf, summary, parts }: { pdf: Pdf; summary: ReactNode; parts: Record<ReportPart, ReactNode> }) {
  const [view, setView] = useState<View>("web");
  const [reading, setReading] = useState<Reading>("methodology");
  const reads = (part: ReportPart) => reading === part || reading === "both";

  useEffect(() => {
    const follow = () => {
      const chosen = HASHES[location.hash.toLowerCase()];
      if (chosen) {
        setView(chosen.view);
        if (chosen.reading) setReading(chosen.reading);
        return;
      }
      // A heading may be in the part that is not open. Open it, then go there.
      const heading = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (!heading?.closest("[hidden]")) return;
      const part = PARTS.find((p) => heading.closest(`#part-${p}`));
      flushSync(() => {
        setView("web");
        if (part) setReading((was) => (was === "both" ? was : part));
      });
      heading.scrollIntoView();
    };
    const first = requestAnimationFrame(follow); // flushSync has no effect inside an effect
    window.addEventListener("hashchange", follow);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("hashchange", follow);
    };
  }, []);

  function choose(next: (typeof READINGS)[number]) {
    setReading(next.key);
    window.history.replaceState(null, "", next.hash);
  }

  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const at = READINGS.findIndex((r) => r.key === reading);
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: READINGS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = READINGS[(to + READINGS.length) % READINGS.length];
    choose(next);
    document.getElementById(`tab-${next.key}`)?.focus();
  }

  return (
    <div className="compaction-client-container">
      <div className="paper-format-toolbar">
        <div className="paper-format-info">
          <span className="paper-format-badge">TECHNICAL REPORT</span>
          <span className="paper-format-desc">Preprint Dossier (GAIA-TR-2026-09-02)</span>
        </div>
        <div className="paper-format-toggles" role="group" aria-label="Report View Mode">
          {VIEWS.map(({ key, label }) => (
            <button key={key} type="button" className="paper-format-btn" aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>
          ))}
          <a href={pdf.href} download={pdf.name} className="paper-format-download-link" target="_blank" rel="noreferrer">
            Download PDF <span className="arrow-icon"><Icon name="down" /></span>
          </a>
        </div>
      </div>

      {view === "pdf" && (
        <section className="pdf-embed-wrapper" aria-label="Technical Report PDF Viewer">
          <div>
            <span>37 LIVE DEVELOPER SESSIONS · GEMINI 3.8 FLASH · LITELLM RECORDED</span>
            <a href={pdf.href} target="_blank" rel="noreferrer">Open Fullscreen Tab <span className="arrow-icon"><Icon name="out" /></span></a>
          </div>
          <iframe src={pdf.href} className="latex-pdf-frame" title="Context Compaction Technical Report (GAIA-TR-2026-09-02)" />
        </section>
      )}

      <div className="web-single-column-container" hidden={view !== "web"}>
        {summary}

        <div className="report-tabs" role="tablist" aria-label="Research documentation views" onKeyDown={onTabKey}>
          {READINGS.map((r) => (
            <button key={r.key} type="button" role="tab" id={`tab-${r.key}`} className="report-tab-btn" aria-selected={reading === r.key}
              aria-controls={PARTS.filter((p) => r.key === p || r.key === "both").map((p) => `part-${p}`).join(" ")}
              tabIndex={reading === r.key ? 0 : -1} onClick={() => choose(r)}>
              <span>{r.label}</span>
              <span className="report-tab-badge">{r.badge}</span>
            </button>
          ))}
        </div>

        <nav className="report-jump-nav" aria-label="Quick section navigation">
          <span className="report-jump-label">Jump to:</span>
          {PARTS.filter(reads).flatMap((part) => SECTIONS[part]).map((s) => <a key={s.id} className="report-jump-pill" href={`#${s.id}`}>{s.label}</a>)}
        </nav>

        {PARTS.map((part) => (
          <div key={part} id={`part-${part}`} className="report-part" role="tabpanel" aria-labelledby={`tab-${reading}`} hidden={!reads(part)}>
            {part === "receipts" && reading === "both" && (
              <div className="report-divider">
                <hr />
                <span>END METHODOLOGY · BEGIN RECEIPTS LEDGER</span>
              </div>
            )}
            <article className="report-body">{parts[part]}</article>
          </div>
        ))}
      </div>
    </div>
  );
}
