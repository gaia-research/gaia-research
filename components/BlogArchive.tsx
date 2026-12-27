"use client";

import { useEffect, useRef, useState } from "react";
import { ArchiveCard } from "@/components/blog/ArchiveCard";
import { archive, categories, inCategory, search, termsOf } from "@/components/blog/archive";
import { useReturnToCard } from "@/components/blog/useReturnToCard";
import { FilterChips } from "@/components/FilterChips";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";
import { createSessionStore } from "@/lib/session-store";

type Filters = { q: string; cat: string; sort: "newest" | "oldest"; view: "grid" | "list" };

const SORTS = [{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }] as const;
const VIEWS = [{ value: "grid", label: "Grid" }, { value: "list", label: "List" }] as const;
const SEARCH_DELAY = 120;
const EAGER_IMAGES = 4;

const filters = createSessionStore<Filters>("gaia:blog", { q: "", cat: "", sort: "newest", view: "grid" }, (saved) => ({
  q: typeof saved.q === "string" ? saved.q : "",
  cat: categories.find((name) => name === saved.cat) ?? "",
  sort: saved.sort === "oldest" ? "oldest" : "newest",
  view: saved.view === "list" ? "list" : "grid",
}));

const noun = (count: number) => (count === 1 ? "post" : "posts");

export function BlogArchive() {
  const { q, cat, sort, view } = filters.useValue();
  /** What is in the box while the reader is still typing; null once it has been searched for. */
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const input = useRef<HTMLInputElement>(null);
  const remember = useReturnToCard();
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Applies a change at once, together with anything typed but not yet searched for. */
  function apply(patch: Partial<Filters> = {}) {
    clearTimeout(timer.current);
    filters.update(draft === null ? patch : { q: draft, ...patch });
    setDraft(null);
  }

  function type(value: string) {
    setDraft(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { filters.update({ q: value }); setDraft(null); }, SEARCH_DELAY);
  }

  function clear(patch: Partial<Filters>) {
    apply(patch);
    // The button that was pressed is about to disappear; keep the keyboard somewhere useful.
    input.current?.focus({ preventScroll: true });
  }

  const typed = draft ?? q;
  const terms = termsOf(q);
  const found = search(terms);
  const chosen = inCategory(found, cat);
  const list = sort === "oldest" ? [...chosen].reverse() : chosen;
  const narrowed = terms.length > 0 || cat !== "";
  // The newest post is set large only while it really leads the whole archive.
  const hasLead = !narrowed && sort === "newest" && view === "grid";
  const order = `${sort} first`;
  const count = narrowed
    ? `${list.length} of ${archive.length} ${noun(archive.length)}${list.length > 1 ? `, ${order}` : ""}`
    : `All ${archive.length} ${noun(archive.length)}, ${order}`;

  return (
    <>
      <form className="bx-controls" role="search" aria-label="Find a post" onSubmit={(event) => { event.preventDefault(); apply(); }}>
        <div className="bx-search">
          <label className="sr-only" htmlFor="blog-search">Search posts by title, topic, category or author</label>
          <Icon name="search" />
          <input
            id="blog-search"
            className="input"
            type="search"
            placeholder="Search titles, topics, authors"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            ref={input}
            value={typed}
            onChange={(event) => type(event.target.value)}
          />
          <button type="button" className="bx-search-clear" aria-label="Clear the search" hidden={!typed} onClick={() => clear({ q: "" })}><Icon name="close" /></button>
        </div>
        <div className="bx-toggles">
          <div className="seg" role="group" aria-label="Sort by date">
            {SORTS.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={sort === value} onClick={() => apply({ sort: value })}>{label}</button>
            ))}
          </div>
          <div className="seg" role="group" aria-label="Layout">
            {VIEWS.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={view === value} onClick={() => apply({ view: value })}><Icon name={value} /><span>{label}</span></button>
            ))}
          </div>
        </div>
        <FilterChips
          prefix="bx"
          aria-label="Category"
          options={["", ...categories].map((name) => ({ value: name, label: name || "All", count: inCategory(found, name).length }))}
          value={cat}
          noun={noun}
          inset={24}
          onChoose={(name) => apply({ cat: name })}
        />
      </form>

      <div className="bx-status">
        <p className="bx-count num" aria-live="polite" aria-atomic="true">{count}</p>
        {narrowed && <button type="button" className="bx-clear" onClick={() => clear({ q: "", cat: "" })}><Icon name="close" /><span>Clear filters</span></button>}
      </div>

      <h2 className="sr-only">Posts</h2>
      {list.length > 0 ? (
        <ul className="bx-results" data-view={view} role="list">
          {list.map((item, i) => {
            const lead = hasLead && i === 0;
            return (
              <li key={item.post.href} className={lead ? "is-lead-row" : undefined}>
                <ArchiveCard item={item} terms={terms} lead={lead} eager={archive.indexOf(item) < EAGER_IMAGES} onOpen={remember} />
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="bx-empty state">
          <Pegs />
          <h3 className="t-title">No post matches “{q.trim()}”{cat && ` in ${cat}`}.</h3>
          <p>
            {found.length > 0
              ? `${found.length === 1 ? "One post matches" : `${found.length} posts match`} it in other categories.`
              : "The search looked at titles, descriptions, tags, categories and authors, and every word has to match. Try fewer words, or only the start of one."}
          </p>
          <div className="actions">
            {found.length > 0 && <button type="button" className="btn btn-ink" onClick={() => clear({ cat: "" })}>Search every category</button>}
            <button type="button" className={found.length > 0 ? "btn" : "btn btn-ink"} onClick={() => clear({ q: "", cat: "" })}>{cat ? "Clear filters" : "Clear the search"}</button>
          </div>
        </div>
      )}
    </>
  );
}
