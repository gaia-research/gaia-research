"use client";

// The weigh-in bench. Everything here runs in the browser: pasted text lives only
// in React state, is measured by the pure lib/context-diet functions, and is never
// uploaded, logged or persisted. Ranked leaderboard entries are accepted separately,
// and only from public GitHub revisions.

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { announce } from "@/lib/announce";
import { measure } from "@/lib/context-diet/analyze";
import { ContextDietGitHub } from "./ContextDietGitHub";
import { ContextDietReadout, type Weighing } from "./ContextDietReadout";
import { ContextDietSections } from "./ContextDietSections";

// Cap what is measured synchronously so that an enormous paste can't freeze the tab.
// A real context file is well under this; a longer one is weighed on its leading slice.
const MAX_ANALYZE_CHARS = 200_000;

const TABS = [
  { id: "paste", label: "Paste a file" },
  { id: "github", label: "Get it from GitHub" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function ContextDietAnalyzer({ intro, idle, children }: {
  /** The page heading, which shares the first screen with the bench. */
  intro: ReactNode;
  /** What the readout shows before the first weigh-in. */
  idle: ReactNode;
  /** What to do with the answer, after the heaviest sections. */
  children: ReactNode;
}) {
  const [tab, setTab] = useState<TabId>("paste");
  const [text, setText] = useState("");
  const [weighing, setWeighing] = useState<Weighing | null>(null);
  const weighings = useRef(0);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({ paste: null, github: null });
  const textRef = useRef<HTMLTextAreaElement>(null);

  function weigh() {
    const capped = text.length > MAX_ANALYZE_CHARS;
    weighings.current += 1;
    setWeighing({
      id: weighings.current,
      measured: measure(capped ? text.slice(0, MAX_ANALYZE_CHARS) : text),
      cappedAt: capped ? MAX_ANALYZE_CHARS : null,
    });
    // The companion reacts to a fresh analysis.
    window.dispatchEvent(new CustomEvent("milim:page-event", { detail: { topic: "context-diet:analyzed" } }));
  }

  function onTabKey(event: KeyboardEvent) {
    const at = TABS.findIndex((t) => t.id === tab);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = TABS[(to + TABS.length) % TABS.length].id;
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  /** A fetched file lands in the text box, to be read or changed before it is weighed. */
  function onFile(name: string, content: string) {
    setText(content);
    setWeighing(null);
    setTab("paste");
    announce(`${name} is in the text box, ready to weigh.`);
    requestAnimationFrame(() => textRef.current?.focus());
  }

  return (
    <>
      <section id="analyzer" className="sheet field-paper" aria-labelledby="cdl-title">
        <div className="shell cdl-tool">
          {intro}
          <div className="cdl-bench">
            <section className="cdl-in" aria-label="Your context file">
              <div className="tabs" role="tablist" aria-label="Where the file comes from" onKeyDown={onTabKey}>
                {TABS.map(({ id, label }) => (
                  <button
                    key={id}
                    ref={(el) => { tabRefs.current[id] = el; }}
                    type="button"
                    role="tab"
                    id={`cdl-tab-${id}`}
                    aria-controls={`cdl-panel-${id}`}
                    aria-selected={tab === id}
                    tabIndex={tab === id ? 0 : -1}
                    onClick={() => setTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="cdl-panel" id="cdl-panel-paste" role="tabpanel" aria-labelledby="cdl-tab-paste" hidden={tab !== "paste"}>
                <textarea
                  ref={textRef}
                  className="input"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  spellCheck={false}
                  aria-label="Context file text"
                  aria-describedby="cdl-private"
                  placeholder="Paste a CLAUDE.md, AGENTS.md, .cursorrules or system prompt"
                />
                <div className="cdl-actions">
                  <button type="button" className="btn btn-primary" onClick={weigh} disabled={text.trim().length === 0}>Weigh it</button>
                  <span className="cdl-count num">{`${text.length.toLocaleString("en-US")} characters`}</span>
                </div>
                <p className="cdl-fine" id="cdl-private">Measured in your browser. Nothing you paste is uploaded.</p>
              </div>

              <div className="cdl-panel" id="cdl-panel-github" role="tabpanel" aria-labelledby="cdl-tab-github" hidden={tab !== "github"}>
                <ContextDietGitHub onFile={onFile} />
              </div>
            </section>

            <div className="cdl-out">
              <ContextDietReadout weighing={weighing} idle={idle} />
            </div>
          </div>
        </div>
      </section>

      <section className="sheet field-paper" aria-label="Next steps">
        <div className="shell cdl-then">
          {weighing && <ContextDietSections key={weighing.id} ranked={weighing.measured.ranked} />}
          {children}
        </div>
      </section>
    </>
  );
}
