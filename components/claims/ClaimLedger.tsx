"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";
import { claimAnchor, FAMILIES, tally, type ClaimStatus } from "@/lib/claims/status";
import { ClaimMark, Tether } from "./ClaimStamp";

type Claim = { id: string; status: ClaimStatus; text: string; claim: ReactNode; record: ReactNode };
type Section = { letter: string; name: string; heading: ReactNode; intro: ReactNode; claims: Claim[] };
type Filters = { status: readonly string[]; section: readonly string[]; query: string };

const NONE: Filters = { status: [], section: [], query: "" };
const toggled = (list: readonly string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

/** The check sheet (counts, map, search and filters) and the rows it filters. */
export function ClaimLedger({ sections }: { sections: Section[] }) {
  const [filters, setFilters] = useState(NONE);
  const search = useRef<HTMLInputElement>(null);
  const arrived = useArrival(() => setFilters(NONE));

  const claims = sections.flatMap((s) => s.claims);
  const partly = claims.filter((c) => c.status.open);
  const countOf = (family: string) => claims.filter((c) => c.status.family === family).length;

  const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
  const active = filters.status.length > 0 || filters.section.length > 0 || words.length > 0;
  const shown = new Set(
    sections
      .filter((s) => !filters.section.length || filters.section.includes(s.letter))
      .flatMap((s) => s.claims)
      .filter((c) => !filters.status.length || filters.status.includes(c.status.key))
      .filter((c) => words.every((word) => c.text.includes(word)))
      .map((c) => c.id),
  );
  const announced = useSettled(active ? `Showing ${shown.size} of ${claims.length} claims` : `Showing all ${claims.length} claims`, words.length ? 180 : 0);

  function clear(preventScroll: boolean) {
    setFilters(NONE);
    search.current?.focus({ preventScroll });
  }

  return (
    <>
      <section className="lg-check field-check" aria-labelledby="lg-tally">
        <header className="lg-check-head">
          <h2 id="lg-tally">{claims.length} claims, {countOf("gap")} admitted gaps</h2>
          <p>
            Every mark is one claim. A closed tether reached its record. An open one stopped short, and the row says why.{" "}
            <a href="#lg-vocab">What each stamp means</a>
          </p>
        </header>

        <div className="lg-families">
          {FAMILIES.map(({ key, name, line }) => (
            <div key={key} className="lg-family" role="group" aria-labelledby={`lg-f-${key}`}>
              <p className="lg-n" aria-hidden="true">{countOf(key)}</p>
              <h3 id={`lg-f-${key}`}><span className="sr-only">{countOf(key)}: </span>{name}</h3>
              <p className="lg-family-line">
                {line}
                {key === "bound" && partly.length > 0 && (
                  <> Part of {partly.map(({ id }, i) => <span key={id}>{i > 0 && " and "}<a href={`#${claimAnchor(id)}`}>{id}</a></span>)} is still open.</>
                )}
              </p>
              <div className="lg-chips">
                {tally(claims.map((c) => c.status), key).map((s) => (
                  <button key={s.key} type="button" className="lg-chip" aria-pressed={filters.status.includes(s.key)}
                    onClick={() => setFilters((f) => ({ ...f, status: toggled(f.status, s.key) }))}>
                    <i className="lg-key" data-k={s.key} aria-hidden="true" /><span>{s.word}</span> <b>{s.count}</b>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <nav className="lg-map" aria-label="Every claim, by section">
          {sections.map((s) => (
            <div key={s.letter} className="lg-map-part">
              <p>{s.letter} <span>{s.name}</span></p>
              <ol>
                {s.claims.map(({ id, status }) => (
                  <li key={id}>
                    <a href={`#${claimAnchor(id)}`} data-f={status.family} data-out={!shown.has(id)} title={`${id}: ${status.word}`}>
                      <ClaimMark status={status} /><span>{id}</span><span className="sr-only">, {status.word}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </nav>

        <div className="lg-controls" role="search" aria-label="Filter the claims">
          <div className="lg-find">
            <label htmlFor="lg-q">Search claims and records</label>
            <span className="lg-find-box">
              <Icon name="search" />
              <input ref={search} id="lg-q" className="input" type="search" autoComplete="off" placeholder="cursor, 9,453, census" value={filters.query}
                onChange={(e) => { const query = e.target.value; setFilters((f) => ({ ...f, query })); }}
                onKeyDown={(e) => { if (e.key === "Escape" && filters.query) { e.preventDefault(); setFilters((f) => ({ ...f, query: "" })); } }} />
            </span>
          </div>
          <div className="lg-secs" role="group" aria-labelledby="lg-secs-label">
            <p id="lg-secs-label">Section</p>
            <div>
              {sections.map((s) => (
                <button key={s.letter} type="button" className="lg-chip" aria-pressed={filters.section.includes(s.letter)}
                  aria-label={`Section ${s.letter}, ${s.name}, ${s.claims.length} claims`}
                  onClick={() => setFilters((f) => ({ ...f, section: toggled(f.section, s.letter) }))}>
                  {s.letter} <b>{s.claims.length}</b>
                </button>
              ))}
            </div>
          </div>
          <div className="lg-result">
            <p aria-live="polite">{announced}</p>
            {active && <button type="button" className="lg-clear" onClick={() => clear(true)}><Icon name="close" /> Clear filters</button>}
          </div>
        </div>
      </section>

      <div className="lg-ledger">
        {sections.map((s) => {
          const left = s.claims.filter((c) => shown.has(c.id)).length;
          return (
            <section key={s.letter} className="lg-section" aria-labelledby={`lg-s-${s.letter}`} hidden={!left}>
              <header className="lg-section-head">
                {s.heading}
                <p className="lg-section-n">{left < s.claims.length && `${left} of `}{s.claims.length} claims</p>
                {s.intro}
              </header>
              <div className="lg-cols" aria-hidden="true"><span>Claim</span><span>Record</span></div>
              <ol className="lg-rows">
                {s.claims.map(({ id, status, claim, record }) => (
                  <li key={id} className="lg-row" id={claimAnchor(id)} data-f={status.family} data-hit={arrived === claimAnchor(id) || undefined} hidden={!shown.has(id)}>
                    <h3 className="lg-id">{id}</h3>
                    {claim}
                    <Tether status={status} />
                    {record}
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
        {shown.size === 0 && (
          <div className="state lg-empty">
            <Pegs />
            <h2>No claim matches that.</h2>
            <p>Nothing on this sheet carries every filter you set. Loosen one, or start over.</p>
            <button type="button" className="btn" onClick={() => clear(false)}>Show all {claims.length} claims</button>
          </div>
        )}
      </div>
    </>
  );
}

/** The latest text, once it has held still, so a live region does not read every keystroke. */
function useSettled(text: string, delay: number) {
  const [settled, setSettled] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(text), delay);
    return () => clearTimeout(timer);
  }, [text, delay]);
  return settled;
}

/** Whoever follows the address of a row gets there, even if a filter had hidden it. Returns the row just reached. */
function useArrival(showEverything: () => void) {
  const [arrived, setArrived] = useState<string>();
  const show = useRef(showEverything);
  useEffect(() => { show.current = showEverything; });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const arrive = (hash: string) => {
      const row = hash.startsWith("#claim-") ? document.getElementById(hash.slice(1)) : null;
      if (!row) return;
      const hidden = row.closest("[hidden]");
      if (hidden) flushSync(() => show.current());
      setArrived(row.id);
      clearTimeout(timer);
      timer = setTimeout(() => setArrived(undefined), matchMedia("(prefers-reduced-motion: reduce)").matches ? 2400 : 1800);
      // The browser scrolls to a row by itself, unless the row was hidden when it looked.
      if (hidden) row.scrollIntoView();
    };
    const onHash = () => arrive(location.hash);
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href^="#claim-"]') : null;
      if (link) arrive(link.getAttribute("href") ?? "");
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return arrived;
}
