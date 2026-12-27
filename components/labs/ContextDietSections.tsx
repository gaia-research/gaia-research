"use client";

import { useState } from "react";
import type { Section } from "@/lib/context-diet/types";

const FIRST_ROWS = 5;
const MAX_ROWS = 15;
const num = (n: number) => n.toLocaleString("en-US");

/** Where to start cutting: the file's sections, heaviest first. */
export function ContextDietSections({ ranked }: { ranked: Section[] }) {
  const [all, setAll] = useState(false);
  const named = ranked.filter((s) => s.title !== "(preamble)");
  const listed = named.slice(0, MAX_ROWS);
  const count = `${named.length} ${named.length === 1 ? "section" : "sections"}.`;

  return (
    <div className="cdl-heavy">
      <h2 className="t-title">Start with the heaviest sections</h2>
      <table className="sheet-table cdl-sections">
        <thead><tr><th scope="col">Section</th><th scope="col">Characters</th><th scope="col">Tokens, about</th><th scope="col">Line</th></tr></thead>
        <tbody>
          {listed.length === 0 && <tr><td colSpan={4}>No second-level headings (##) in this file, so there are no sections to rank.</td></tr>}
          {listed.map((s, i) => (
            <tr key={s.lineStart} hidden={!all && i >= FIRST_ROWS}>
              <th scope="row">{s.title}</th>
              <td>{num(s.chars)}</td>
              <td>{num(s.approxTokens)}</td>
              <td>{s.lineStart}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="cdl-heavy-foot">
        {named.length > 0 && <span className="cdl-fine num">{named.length > MAX_ROWS ? `${count} The ${MAX_ROWS} heaviest are listed.` : count}</span>}
        {listed.length > FIRST_ROWS && (
          <button type="button" className="cdl-textbtn" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? `Show only the top ${FIRST_ROWS}` : `Show the top ${listed.length}`}
          </button>
        )}
      </p>
    </div>
  );
}
