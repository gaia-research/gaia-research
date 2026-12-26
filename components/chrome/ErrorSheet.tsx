"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";

/** A page broke: admit it, and offer a way on. */
export function ErrorSheet({ error, reset, title, note }: { error: Error & { digest?: string }; reset: () => void; title: string; note: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { console.error("Page failed to render", error); }, [error]);
  useEffect(() => { heading.current?.focus(); }, []);

  return (
    <main id="main" tabIndex={-1}>
      <section className="sheet sheet-pad field-paper" aria-labelledby="error-title">
        <div className="shell">
          <div className="state" data-kind="error" role="alert">
            <Pegs />
            <h1 id="error-title" className="t-display-3" tabIndex={-1} ref={heading}>{title}</h1>
            <p>{note}</p>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
              <Link className="btn" href="/research">Open the ledger <Icon name="arrow" /></Link>
            </div>
            <Link className="go" href="/"><span>Back to the home page</span> <Icon name="arrow" /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
