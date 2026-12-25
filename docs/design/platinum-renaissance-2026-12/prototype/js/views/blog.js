// Blog archive ( /blog ). Categories, counts and dates are read from data/blog.ts
// at run time, so a new post or category needs no change here.
//
// State (search, category, sort, layout) lives in sessionStorage, because the
// prototype's router owns the URL hash. The scroll position is kept on the
// history entry, so only Back returns you to it; a fresh visit starts at the top.

import { data, posts, esc, icon, parseAuthor } from "../lib.js";

const KEY = "gaia-proto:blog";
const DEFAULTS = { q: "", cat: "", sort: "newest", view: "grid" };

// ── Dates and bylines ────────────────────────────────────────────────────────

/** Some dates are stored as "September 08, 2026"; print them all one way. */
const dateText = (s) => s.replace(/ 0(\d),/, " $1,");
const dateIso = (s) => {
  const d = new Date(s);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** The compact canonical byline (docs/authorship/nova-editorial-authority.md). */
const byline = (post) => {
  const { name } = parseAuthor(post.author);
  const record = { Nova: data.nova, "Marcus Tiongson": data.marcus }[name];
  return record ? { name, role: record.role, text: `${name} · ${record.role}, ${record.organization}` } : { name, role: "", text: post.author };
};

// ── Search: every term must start a word somewhere in the post ───────────────

// Same-length folding, so a match position is also a position in the original text.
const fold = (s) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'");
const isWordChar = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);

const termsOf = (q) =>
  fold(q)
    .split(/\s+/)
    .map((t) => t.replace(/^["“”(),;:!?·]+|["“”(),;:!?·]+$/g, ""))
    .filter((t) => /[\p{L}\p{N}]/u.test(t));

/** Positions in `text` where `term` begins a word. */
function hits(text, term) {
  const out = [];
  for (let at = text.indexOf(term); at !== -1; at = text.indexOf(term, at + 1)) {
    if (!isWordChar(term[0]) || !isWordChar(text[at - 1])) out.push(at);
  }
  return out;
}
const has = (text, term) => hits(text, term).length > 0;

/** Escape `raw`, marking the parts that matched. */
function marked(raw, terms) {
  const text = fold(raw);
  const ranges = terms.flatMap((t) => hits(text, t).map((at) => [at, at + t.length])).sort((a, b) => a[0] - b[0]);
  let html = "";
  let pos = 0;
  for (const [from, to] of ranges) {
    if (to <= pos) continue;
    const start = Math.max(from, pos);
    html += esc(raw.slice(pos, start)) + `<mark>${esc(raw.slice(start, to))}</mark>`;
    pos = to;
  }
  return html + esc(raw.slice(pos));
}

// ── The index, newest first ──────────────────────────────────────────────────

const items = posts
  .map((post) => {
    const by = byline(post);
    const tags = post.tags ?? [];
    // The author's organisation is left out of the index: it is the same on
    // every post, so "gaia" would match the whole archive.
    const shown = fold([post.title, post.description, post.category, by.name, by.role].join(" \n "));
    return { post, by, tags, shown, all: `${shown} \n ${fold(tags.join(" \n "))}`, time: new Date(post.date).getTime() };
  })
  .sort((a, b) => b.time - a.time);

const matches = (item, terms) => terms.every((t) => has(item.all, t));

const categories = [...new Set(items.map((i) => i.post.category))]
  .map((name) => ({ name, n: items.filter((i) => i.post.category === name).length }))
  .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));

// ── Cards: built once, then moved, so plates never reload ────────────────────

function buildCard({ post, by }, eager) {
  const li = document.createElement("li");
  const plate = post.image
    ? `<figure class="plate post-plate"><img src="${esc(post.image.src.src)}" width="${post.image.src.width}" height="${post.image.src.height}" alt="${esc(post.image.alt)}" loading="${eager ? "eager" : "lazy"}" decoding="async"></figure>`
    : `<div class="plate post-plate post-noplate" aria-hidden="true"><span class="pegs"><i></i><i></i><i></i></span></div>`;
  li.innerHTML = `
    <article class="post-card">
      <a class="post-card-link" href="${esc(post.href)}">
        ${plate}
        <div class="post-copy">
          <p class="post-meta"><time datetime="${dateIso(post.date)}">${esc(dateText(post.date))}</time><span data-f="category"></span></p>
          <h3 class="bx-title"><span class="post-title" data-f="title"></span></h3>
          <p class="post-desc" data-f="description"></p>
          <p class="bx-tagged" data-f="tagged" hidden></p>
          <p class="post-by"><span data-f="by"></span><span class="bx-time">${icon("clock")}${esc(post.readTime)}</span></p>
        </div>
      </a>
    </article>`;
  return li;
}

function paintCard(li, { post, by, tags, shown }, terms, lead) {
  const f = (name) => li.querySelector(`[data-f="${name}"]`);
  li.classList.toggle("is-lead-row", lead);
  li.firstElementChild.classList.toggle("is-lead", lead);
  f("category").innerHTML = marked(post.category, terms);
  f("title").innerHTML = marked(post.title, terms);
  f("description").innerHTML = marked(post.description, terms);
  f("by").innerHTML = marked(by.text, terms);
  // A match on a tag is otherwise invisible: say which tag it was.
  const unseen = terms.filter((t) => !has(shown, t));
  const via = unseen.length ? tags.filter((tag) => unseen.some((t) => has(fold(tag), t))) : [];
  f("tagged").hidden = !via.length;
  f("tagged").innerHTML = via.length ? `Tagged ${via.map((t) => marked(t, unseen)).join(", ")}` : "";
}

// ── View ─────────────────────────────────────────────────────────────────────

function loadState() {
  try {
    const s = { ...DEFAULTS, ...JSON.parse(sessionStorage.getItem(KEY) || "{}") };
    return {
      q: typeof s.q === "string" ? s.q : "",
      cat: categories.some((c) => c.name === s.cat) ? s.cat : "",
      sort: s.sort === "oldest" ? "oldest" : "newest",
      view: s.view === "list" ? "list" : "grid",
    };
  } catch { return { ...DEFAULTS }; }
}
const plural = (n) => `${n} ${n === 1 ? "post" : "posts"}`;

export default async function init(root) {
  const $ = (sel) => root.querySelector(sel);
  const slot = (name) => $(`[data-slot="${name}"]`);
  const state = loadState();
  const input = $("#blog-search");
  const results = slot("results");
  const empty = slot("empty");
  const chips = slot("chips");
  const cards = new Map(items.map((item, i) => [item, buildCard(item, i < 4)]));

  slot("meta").innerHTML = `
    <dt>Posts</dt><dd class="num">${items.length}</dd>
    <dt>Latest</dt><dd>${esc(dateText(items[0].post.date))}</dd>
    <dt>Categories</dt><dd class="num">${categories.length}</dd>`;

  chips.innerHTML = [{ name: "" }, ...categories]
    .map((c) => `<button type="button" class="bx-chip" data-cat="${esc(c.name)}">${esc(c.name || "All")} <span class="num" data-n></span></button>`)
    .join("");

  const select = () => {
    const terms = termsOf(state.q);
    const found = items.filter((i) => matches(i, terms));
    const list = state.cat ? found.filter((i) => i.post.category === state.cat) : found;
    return { terms, found, list: state.sort === "oldest" ? [...list].reverse() : list };
  };

  const countText = (n) => {
    const order = state.sort === "oldest" ? "oldest first" : "newest first";
    const narrowed = termsOf(state.q).length || state.cat;
    return narrowed ? `${n} of ${plural(items.length)}${n > 1 ? `, ${order}` : ""}` : `All ${plural(items.length)}, ${order}`;
  };

  function paintEmpty(found) {
    const q = state.q.trim();
    empty.hidden = false;
    empty.innerHTML = `
      <div class="state">
        <span class="pegs" aria-hidden="true"><i></i><i></i><i></i></span>
        <h3 class="t-title">No post matches &ldquo;${esc(q)}&rdquo;${state.cat ? ` in ${esc(state.cat)}` : ""}.</h3>
        <p>${found.length
          ? `${found.length === 1 ? "One post matches" : `${found.length} posts match`} it in other categories.`
          : "The search looked at titles, descriptions, tags, categories and authors, and every word has to match. Try fewer words, or only the start of one."}</p>
        <div class="actions">
          ${found.length ? `<button type="button" class="btn btn-ink" data-act="clear-cat">Search every category</button>` : ""}
          <button type="button" class="btn${found.length ? "" : " btn-ink"}" data-act="clear-all">${state.cat ? "Clear filters" : "Clear the search"}</button>
        </div>
      </div>`;
  }

  function render() {
    const { terms, found, list } = select();
    const narrowed = Boolean(terms.length || state.cat);
    // The newest post is set large only while it really leads the whole archive.
    const lead = !narrowed && state.sort === "newest" && state.view === "grid";

    list.forEach((item, i) => paintCard(cards.get(item), item, terms, lead && i === 0));
    results.dataset.view = state.view;
    results.replaceChildren(...list.map((item) => cards.get(item)));
    results.hidden = !list.length;
    if (list.length) { empty.hidden = true; empty.innerHTML = ""; } else paintEmpty(found);

    chips.querySelectorAll("[data-cat]").forEach((b) => {
      const n = b.dataset.cat ? found.filter((i) => i.post.category === b.dataset.cat).length : found.length;
      b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat));
      b.toggleAttribute("data-none", n === 0);
      b.querySelector("[data-n]").innerHTML = `${n}<span class="sr-only"> ${n === 1 ? "post" : "posts"}</span>`;
    });
    root.querySelectorAll("[data-sort]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sort === state.sort)));
    root.querySelectorAll("button[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)));
    $(".bx-search-clear").hidden = !state.q;
    $(".bx-clear").hidden = !narrowed;

    const text = countText(list.length);
    if (slot("count").textContent !== text) slot("count").textContent = text;
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: state lasts for this visit */ }
  }

  const keepChipInView = () => {
    const chip = chips.querySelector('[aria-pressed="true"]');
    const box = chips.getBoundingClientRect();
    const r = chip.getBoundingClientRect();
    if (r.left < box.left + 16 || r.right > box.right - 16) chips.scrollLeft += r.left - box.left - 24;
  };

  let timer = 0;
  input.addEventListener("input", () => {
    state.q = input.value;
    $(".bx-search-clear").hidden = !state.q;
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  });
  $(".bx-controls").addEventListener("submit", (e) => { e.preventDefault(); clearTimeout(timer); render(); });

  $(".bx").addEventListener("click", (e) => {
    const link = e.target.closest(".post-card-link");
    if (link) {
      if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        history.replaceState({ ...history.state, blog: { y: window.scrollY, href: link.getAttribute("href") } }, "");
      }
      return;
    }
    const b = e.target.closest("button");
    if (!b) return;
    const { act, sort, view, cat } = b.dataset;
    if (act) {
      clearTimeout(timer);
      if (act !== "clear-cat") { state.q = ""; input.value = ""; }
      if (act !== "clear-query") state.cat = "";
      // The button that was pressed is about to disappear; keep the keyboard somewhere useful.
      input.focus({ preventScroll: true });
    } else if (sort) state.sort = sort;
    else if (view) state.view = view;
    else if (cat !== undefined) state.cat = cat;
    else return;
    render();
    keepChipInView();
  });

  input.value = state.q;
  render();
  keepChipInView();

  // Back from a post: return to the card that was opened.
  const from = history.state?.blog;
  let frame = 0;
  if (from) {
    const { blog, ...rest } = history.state;
    history.replaceState(Object.keys(rest).length ? rest : null, "");
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        window.scrollTo({ top: from.y, behavior: "instant" });
        [...results.querySelectorAll(".post-card-link")].find((a) => a.getAttribute("href") === from.href)?.focus({ preventScroll: true });
      });
    });
  }

  return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
}
