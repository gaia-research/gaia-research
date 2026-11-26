"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import "./paper-viewer.css";

/**
 * Paginated reader for a published paper PDF: each page is drawn by pdf.js onto its own sheet,
 * only when it comes near the viewport, at the device's pixel density. A toolbar tracks the page
 * in view and jumps to any page. Without JavaScript, or if the PDF cannot be read, the reader
 * falls back to direct links.
 */
type Props = {
  src: string;
  title: string;
  htmlHref?: string;
  downloadName?: string;
};

type Size = { w: number; h: number };

export default function PaperViewer({ src, title, htmlHref, downloadName }: Props) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [error, setError] = useState(false);
  const [current, setCurrent] = useState(1);
  const [jump, setJump] = useState("1");
  const [width, setWidth] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rendered = useRef<Map<number, number>>(new Map()); // page -> width it was drawn at
  const currentRef = useRef(1);
  currentRef.current = current;

  // Load the document. Placeholders take page 1's size; each page corrects its own when drawn, so
  // pdf.js only fetches (by HTTP range) the pages that are actually shown.
  useEffect(() => {
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
        loaded = await pdfjs.getDocument({ url: src, disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144 }).promise;
        const first = (await loaded.getPage(1)).getViewport({ scale: 1 });
        if (!cancelled) {
          setSizes(Array.from({ length: loaded.numPages }, () => ({ w: first.width, h: first.height })));
          setDoc(loaded);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
      loaded?.destroy();
    };
  }, [src]);

  // Track the sheet width so pages are drawn sharp at the size they are shown.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.min(el.clientWidth - 32, 900)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const draw = useCallback(
    async (n: number) => {
      const holder = pageRefs.current[n - 1];
      if (!doc || !holder || width <= 0 || rendered.current.get(n) === width) return;
      rendered.current.set(n, width);
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      holder.style.aspectRatio = `${base.width} / ${base.height}`;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const viewport = page.getViewport({ scale: (width / base.width) * dpr });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.setAttribute("aria-hidden", "true");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      await page.render({ canvasContext: ctx, viewport }).promise;
      holder.replaceChildren(canvas);
    },
    [doc, width],
  );

  // Draw pages as they approach the viewport.
  useEffect(() => {
    const root = scrollRef.current;
    if (!doc || !root) return;
    rendered.current.clear();
    const near = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && draw(Number((e.target as HTMLElement).dataset.page))),
      { root, rootMargin: "100% 0px" },
    );
    pageRefs.current.forEach((el) => el && near.observe(el));
    return () => near.disconnect();
  }, [doc, draw]);

  // The page in view is the one under the upper third of the reader.
  useEffect(() => {
    const root = scrollRef.current;
    if (!doc || !root) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const line = root.getBoundingClientRect().top + root.clientHeight / 3;
        const els = pageRefs.current;
        let n = 1;
        for (let i = 0; i < els.length; i++) {
          const r = els[i]?.getBoundingClientRect();
          if (r && r.top <= line) n = i + 1;
          else break;
        }
        setCurrent(n);
        setJump(String(n));
      });
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      root.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [doc]);

  const goTo = (n: number) => {
    const total = sizes.length;
    if (!total) return;
    const p = Math.max(1, Math.min(total, n));
    const el = pageRefs.current[p - 1];
    const root = scrollRef.current;
    if (!el || !root) return;
    const top = root.scrollTop + el.getBoundingClientRect().top - root.getBoundingClientRect().top - 16;
    root.scrollTo({ top, behavior: "auto" });
    setCurrent(p);
    setJump(String(p));
  };

  // Keep the page being read in view when the sheets change size.
  useEffect(() => {
    if (doc && width > 0 && currentRef.current > 1) goTo(currentRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width]);

  const total = sizes.length;

  return (
    <section className="paper-viewer" aria-label={title}>
      <div className="paper-toolbar" role="toolbar" aria-label="Paper navigation">
        <button type="button" onClick={() => goTo(current - 1)} disabled={!total || current <= 1} aria-label="Previous page">
          ‹
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            goTo(Number(jump));
          }}
        >
          <label>
            <span className="sr-only">Page</span>
            <input
              inputMode="numeric"
              value={jump}
              onChange={(e) => setJump(e.target.value.replace(/[^0-9]/g, ""))}
              aria-label="Go to page"
              disabled={!total}
            />
          </label>
          <span className="paper-total">/ {total || "…"}</span>
        </form>
        <button type="button" onClick={() => goTo(current + 1)} disabled={!total || current >= total} aria-label="Next page">
          ›
        </button>
        <span className="paper-spacer" />
        <a href={src} download={downloadName}>PDF ↓</a>
        {htmlHref ? (
          <a href={htmlHref} target="_blank" rel="noreferrer">HTML ↗</a>
        ) : null}
      </div>

      <div className="paper-scroll" ref={scrollRef}>
        {error ? (
          <p className="paper-fallback">
            The reader could not load the paper. <a href={src}>Open the PDF</a>
            {htmlHref ? <> or <a href={htmlHref}>the HTML version</a></> : null}.
          </p>
        ) : !total ? (
          <p className="paper-fallback">
            Loading the paper… <noscript>JavaScript is off: <a href={src}>open the PDF</a>.</noscript>
          </p>
        ) : (
          sizes.map((s, i) => (
            <div
              key={i}
              className="paper-page"
              data-page={i + 1}
              ref={(el) => {
                pageRefs.current[i] = el;
              }}
              style={{ aspectRatio: `${s.w} / ${s.h}`, width: width > 0 ? width : undefined }}
              aria-label={`Page ${i + 1} of ${total}`}
              role="img"
            />
          ))
        )}
      </div>
    </section>
  );
}
