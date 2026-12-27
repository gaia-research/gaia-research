// Page hook: The claim index (research/hh-benchmark/claims), set as a ledger.
//
// The production page delivers its 29 rows as accordions of five-column tables.
// This hook reads those tables and lays every row out as the site's own idea:
// the claim on the left, its record on the right, and a tether between them.
// Nothing is retyped. Claims, records and statuses are the cells' own HTML, and
// every count is taken from the rows that were read. The production nodes stay
// in the DOM, hidden.
import { prefersReducedMotion } from "../../lib.js";

// The three families production sorts its statuses into (STATUS_FAMILY in
// components/ClaimIndexClient.tsx). The two tables also use two phrases that
// production leaves unsorted: "cited by path" (a committed file the row links
// to, treated like a run record) and "unchanged by KC9" (carries no figure).
const FAMILIES = [
  { key: "bound", name: "Traced to a record", line: "Each one ends at a committed line, field or file you can open." },
  { key: "gap", name: "Declared gap", line: "Uncommitted, overstated or never measured, and marked that way." },
  { key: "outside", name: "Another program, or no figure", line: "Listed so that nothing is left out without saying so." },
];
const STATUSES = [
  [/^RECORD\b/, "bound", "record"],
  [/^RUN RECORD\b/, "bound", "run"],
  [/^cited by path\b/, "bound", "path"],
  [/^‡ UNCOMMITTED\b/, "gap", "uncommitted"],
  [/^NOT COMMITTED\b/, "gap", "notcommitted"],
  [/^NOT PROBED\b/, "gap", "notprobed"],
  [/^SOFTENED\b/, "gap", "softened"],
  [/^OUT OF SCOPE\b/, "outside", "scope"],
  [/^clean\b/, "outside", "clean"],
  [/^unchanged by KC9\b/, "outside", "unchanged"],
];
const COLUMN = [[/^#$/, "id"], [/^claim/i, "claim"], [/^where$/i, "where"], [/^record$/i, "record"], [/^status$/i, "status"]];

function readStatus(cell) {
  const text = cell.textContent.trim().replace(/\s+/g, " ");
  for (const [re, family, key] of STATUSES) {
    const word = text.match(re)?.[0];
    if (!word) continue;
    let note = text.slice(word.length).replace(/^\s*[—·]\s*/, "").trim();
    // A row can be bound in one part and open in another ("RECORD (floors) +
    // ‡ (native)"). The open part gets a strand of its own.
    let open = "";
    if (family === "bound" && /‡|unbacked/.test(note)) {
      const at = note.search(/\s[+·]\s/);
      if (at >= 0) { open = note.slice(at).replace(/^\s*[+·]\s*/, ""); note = note.slice(0, at); }
    }
    return { word, family, key, note, open };
  }
  return { word: text, family: "outside", key: "other", note: "", open: "" };
}

function readSection(details) {
  const body = details.querySelector(".claim-accordion-body");
  const table = body?.querySelector("table");
  const heading = body?.querySelector("h2");
  if (!table || !heading || !/^[A-Z] —/.test(heading.textContent.trim())) return null;
  const cols = [...table.querySelectorAll("thead th")].map((th) => COLUMN.find(([re]) => re.test(th.textContent.trim()))?.[1]);
  const rows = [...table.querySelectorAll("tbody tr")].map((tr) => {
    const cell = Object.fromEntries([...tr.children].map((td, i) => [cols[i], td]));
    return {
      id: cell.id.textContent.trim(),
      claim: cell.claim.innerHTML,
      where: cell.where && cell.where.textContent.trim() !== "—" ? cell.where.innerHTML : "",
      record: cell.record.innerHTML,
      status: readStatus(cell.status),
      text: tr.textContent.replace(/\s+/g, " ").toLowerCase(),
    };
  });
  // Prose between the heading and the table belongs to the section.
  const wrap = table.closest(".claim-table-wrap") ?? table;
  let intro = "";
  for (let n = heading.nextElementSibling; n && n !== wrap; n = n.nextElementSibling) intro += n.outerHTML;
  const letter = heading.textContent.trim()[0];
  const title = heading.innerHTML.replace(/^\s*[A-Z] — /, "").replace(/^[a-z]/, (c) => (/^gaia/.test(heading.textContent.slice(4)) ? c : c.toUpperCase()));
  return { letter, title, plain: heading.textContent.trim().slice(4), intro, rows };
}

const stampHtml = (key, family, text, esc) => `<span class="stamp lg-stamp" data-k="${key}" data-f="${family}">${esc(text)}</span>`;

function tetherHtml(s, esc) {
  const strand = (family, stamp) => `
    <span class="lg-strand" data-f="${family}">
      <i class="lg-dot" aria-hidden="true"></i><i class="lg-line" aria-hidden="true"></i>
      ${stamp}
      <i class="lg-line" aria-hidden="true"></i><i class="lg-dot lg-end" aria-hidden="true"></i>
    </span>`;
  return `
    ${strand(s.family, stampHtml(s.key, s.family, s.word, esc))}
    ${s.note ? `<span class="lg-note">${esc(s.note)}</span>` : ""}
    ${s.open ? strand("gap", stampHtml("part", "gap", s.open, esc)) : ""}`;
}

const markSvg = (s) => {
  const end = s.family === "gap"
    ? `<path class="ln" d="M8 6v13" stroke-dasharray="3.5 3"/><circle class="open" cx="8" cy="22.5" r="3.4"/>`
    : `<path class="ln" d="M8 6v28"/><circle class="dot" cx="8" cy="34" r="3.6"/>`;
  const part = s.open ? `<path class="ln" d="M16 6v13" stroke-dasharray="3.5 3"/><circle class="open" cx="16" cy="22.5" r="3.4"/><path class="ln" d="M8 6h8"/>` : "";
  return `<svg viewBox="0 0 ${s.open ? 22 : 16} 40" aria-hidden="true"><circle class="dot" cx="8" cy="6" r="3.6"/>${end}${part}</svg>`;
};

export default function hook(page, { icon, esc }) {
  const client = page.querySelector(".claim-client-wrap");
  const figures = page.querySelector(".claim-figs");
  const accordions = [...page.querySelectorAll("details.claim-accordion")];
  const sections = accordions.map(readSection).filter(Boolean);
  if (!client || !sections.length) return;

  const rows = sections.flatMap((s) => s.rows.map((r) => ({ ...r, section: s.letter })));
  const total = rows.length;
  const byFamily = (f) => rows.filter((r) => r.status.family === f);
  const partly = rows.filter((r) => r.status.open);
  const ids = new Set(rows.map((r) => r.id));
  const anchor = (id) => "claim-" + id.toLowerCase();

  // ── Clones of the production prose ─────────────────────────────────────────
  const bodyOf = (re) => accordions.find((d) => re.test(d.querySelector(".claim-accordion-title")?.textContent ?? ""))?.querySelector(".claim-accordion-body")?.cloneNode(true);
  const about = page.querySelector(".claim-exec-markdown blockquote, .claim-exec-markdown").cloneNode(true);
  const method = bodyOf(/Methodology/);
  const settle = bodyOf(/Settle/);

  // The method body is two parts under two headings: evidence classes, then the vocabulary.
  const parts = [];
  for (const n of [...(method?.children ?? [])]) {
    if (n.tagName === "H2") parts.push({ title: n.innerHTML, nodes: [] });
    else parts.at(-1)?.nodes.push(n);
  }
  const html = (nodes) => nodes.map((n) => n.outerHTML).join("");
  const classes = parts.find((p) => /evidence classes/i.test(p.title));
  const vocab = parts.find((p) => /vocabulary/i.test(p.title));
  const vocabRows = (vocab?.nodes ?? []).flatMap((n) => [...n.querySelectorAll("li")]).map((li) => {
    const term = li.querySelector("strong");
    const s = readStatus(term);
    term.remove();
    return `<div><dt>${stampHtml(s.key, s.family, s.word, esc)}</dt><dd>${li.innerHTML.replace(/^\s*—\s*/, "")}</dd></div>`;
  }).join("");
  const settleTitle = settle?.querySelector("h2");
  settleTitle?.remove();

  // The door-cost figure, with its ids renamed so the hidden original keeps its own.
  const door = figures?.querySelector(".fig-card")?.cloneNode(true);
  if (door) {
    door.classList.add("lg-door");
    door.querySelectorAll("[id]").forEach((n) => { n.id = "lg-" + n.id; });
    door.querySelector("svg").setAttribute("aria-labelledby", "lg-fig-door lg-fig-door-desc");
    // The leader stops above the +515 it points at instead of running through it.
    door.querySelector(".fig-band-edge")?.setAttribute("y2", "118");
  }

  const statusChips = (family) => {
    const seen = new Map();
    for (const r of byFamily(family)) seen.set(r.status.key, { word: r.status.word, n: (seen.get(r.status.key)?.n ?? 0) + 1 });
    return STATUSES.filter(([, , key]) => seen.has(key)).map(([, , key]) => {
      const { word, n } = seen.get(key);
      return `<button type="button" class="lg-chip" data-status="${key}" aria-pressed="false"><i class="lg-key" data-k="${key}" aria-hidden="true"></i><span>${esc(word)}</span> <b>${n}</b></button>`;
    }).join("");
  };

  const root = document.createElement("div");
  root.className = "lg";
  root.innerHTML = `
    <section class="lg-intro" aria-labelledby="lg-about">
      <div class="lg-about">
        <h2 id="lg-about">Follow any number home</h2>
        <div class="lg-prose">${about.innerHTML}</div>
      </div>
      <div class="lg-figure" data-slot="door"></div>
    </section>

    <section class="lg-check field-check" aria-labelledby="lg-tally">
      <header class="lg-check-head">
        <h2 id="lg-tally">${total} claims, ${byFamily("gap").length} admitted gaps</h2>
        <p>Every mark is one claim. A closed tether reached its record. An open one stopped short, and the row says why. <a href="#lg-vocab">What each stamp means</a></p>
      </header>

      <div class="lg-families">
        ${FAMILIES.map((f) => `
          <div class="lg-family" role="group" aria-labelledby="lg-f-${f.key}">
            <p class="lg-n" aria-hidden="true">${byFamily(f.key).length}</p>
            <h3 id="lg-f-${f.key}"><span class="sr-only">${byFamily(f.key).length}: </span>${f.name}</h3>
            <p class="lg-family-line">${f.line}${f.key === "bound" && partly.length ? ` Part of ${partly.map((r) => `<a href="#${anchor(r.id)}">${r.id}</a>`).join(" and ")} is still open.` : ""}</p>
            <div class="lg-chips">${statusChips(f.key)}</div>
          </div>`).join("")}
      </div>

      <nav class="lg-map" aria-label="Every claim, by section">
        ${sections.map((s) => `
          <div class="lg-map-part">
            <p>${s.letter} <span>${esc(s.plain)}</span></p>
            <ol>${s.rows.map((r) => `<li><a href="#${anchor(r.id)}" data-mark="${r.id}" data-f="${r.status.family}" title="${esc(r.id + ": " + r.status.word)}">${markSvg(r.status)}<span>${r.id}</span><span class="sr-only">, ${esc(r.status.word)}</span></a></li>`).join("")}</ol>
          </div>`).join("")}
      </nav>

      <div class="lg-controls" role="search" aria-label="Filter the claims">
        <div class="lg-find">
          <label for="lg-q">Search claims and records</label>
          <span class="lg-find-box">${icon("search")}<input id="lg-q" class="input" type="search" autocomplete="off" placeholder="cursor, 9,453, census"></span>
        </div>
        <div class="lg-secs" role="group" aria-labelledby="lg-secs-label">
          <p id="lg-secs-label">Section</p>
          <div>${sections.map((s) => `<button type="button" class="lg-chip" data-section="${s.letter}" aria-pressed="false" aria-label="Section ${s.letter}, ${esc(s.plain)}, ${s.rows.length} claims">${s.letter} <b>${s.rows.length}</b></button>`).join("")}</div>
        </div>
        <div class="lg-result">
          <p aria-live="polite" data-count></p>
          <button type="button" class="lg-clear" data-clear hidden>${icon("close")} Clear filters</button>
        </div>
      </div>
    </section>

    <div class="lg-ledger">
      ${sections.map((s) => `
        <section class="lg-section" data-letter="${s.letter}" aria-labelledby="lg-s-${s.letter}">
          <header class="lg-section-head">
            <h2 id="lg-s-${s.letter}"><span>${s.letter}</span> ${s.title}</h2>
            <p class="lg-section-n" data-n>${s.rows.length} claims</p>
            ${s.intro ? `<div class="lg-section-intro">${s.intro}</div>` : ""}
          </header>
          <div class="lg-cols" aria-hidden="true"><span>Claim</span><span>Record</span></div>
          <ol class="lg-rows">
            ${s.rows.map((r) => `
              <li class="lg-row" id="${anchor(r.id)}" data-row="${r.id}" data-f="${r.status.family}">
                <h3 class="lg-id">${r.id}</h3>
                <div class="lg-claim">
                  <div class="lg-claim-text">${r.claim}</div>
                  ${r.where ? `<p class="lg-where"><span>Seen in</span> ${r.where}</p>` : ""}
                </div>
                <div class="lg-tether"><span class="sr-only">Status: </span>${tetherHtml(r.status, esc)}</div>
                <div class="lg-record"><span class="sr-only">Record: </span>${r.record}</div>
              </li>`).join("")}
          </ol>
        </section>`).join("")}
      <div class="state lg-empty" data-empty hidden>
        <span class="pegs" aria-hidden="true"><i></i><i></i><i></i></span>
        <h2>No claim matches that.</h2>
        <p>Nothing on this sheet carries every filter you set. Loosen one, or start over.</p>
        <button type="button" class="btn" data-clear>Show all ${total} claims</button>
      </div>
    </div>

    <div class="lg-spec">
      ${vocab ? `<section class="lg-part" aria-labelledby="lg-vocab"><h2 id="lg-vocab">${vocab.title}</h2><dl class="lg-vocab">${vocabRows}</dl></section>` : ""}
      ${classes ? `<section class="lg-part" aria-labelledby="lg-classes"><h2 id="lg-classes">${classes.title}</h2><div class="lg-prose">${html(classes.nodes)}</div></section>` : ""}
      ${settle ? `<section class="lg-part" aria-labelledby="lg-settle"><h2 id="lg-settle">${settleTitle?.innerHTML ?? ""}</h2><div class="lg-prose lg-settle">${settle.innerHTML}</div></section>` : ""}
    </div>`;

  const slot = root.querySelector("[data-slot]");
  if (door) slot.append(door); else slot.remove();

  // A bold claim id inside a row or the closing section ("C1", "D3") leads to
  // that row. Ids of the ratification record (B4, P8) are left alone: B4 names a
  // decision there, so only text inside this ledger's own cells is read.
  root.querySelectorAll(".lg-record strong, .lg-claim strong, .lg-settle strong").forEach((el) => {
    const id = el.textContent.trim();
    if (!ids.has(id) || el.closest("a")) return;
    const a = document.createElement("a");
    a.href = "#" + anchor(id);
    a.className = "lg-ref";
    el.replaceWith(a);
    a.append(el);
  });

  // The cloned command needs its copy button wired again.
  root.querySelectorAll(".code-block").forEach((block) => {
    const btn = block.querySelector(".code-block-head button");
    if (btn) btn.dataset.copy = block.querySelector("pre").textContent.trimEnd();
  });

  client.closest("article").before(root);
  client.hidden = true;
  client.closest("article").hidden = true;
  if (figures) figures.hidden = true;

  // ── Filters ────────────────────────────────────────────────────────────────
  const state = { status: new Set(), section: new Set(), q: "" };
  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => [...root.querySelectorAll(sel)];
  const count = $("[data-count]");
  const input = $("#lg-q");
  const rowEls = new Map($$("[data-row]").map((el) => [el.dataset.row, el]));
  const marks = new Map($$("[data-mark]").map((el) => [el.dataset.mark, el]));
  let say = 0;

  const matches = (r) =>
    (!state.status.size || state.status.has(r.status.key)) &&
    (!state.section.size || state.section.has(r.section)) &&
    (!state.q || state.q.split(/\s+/).every((w) => r.text.includes(w)));

  function apply() {
    const shown = new Set(rows.filter(matches).map((r) => r.id));
    const active = state.status.size || state.section.size || state.q;
    rows.forEach((r) => {
      rowEls.get(r.id).hidden = !shown.has(r.id);
      marks.get(r.id).dataset.out = String(!shown.has(r.id));
    });
    sections.forEach((s) => {
      const n = s.rows.filter((r) => shown.has(r.id)).length;
      const el = $(`[data-letter="${s.letter}"]`);
      el.hidden = !n;
      el.querySelector("[data-n]").textContent = n === s.rows.length ? `${n} claims` : `${n} of ${s.rows.length} claims`;
    });
    $$("[data-status]").forEach((b) => b.setAttribute("aria-pressed", String(state.status.has(b.dataset.status))));
    $$("[data-section]").forEach((b) => b.setAttribute("aria-pressed", String(state.section.has(b.dataset.section))));
    $(".lg-clear").hidden = !active;
    $("[data-empty]").hidden = shown.size > 0;
    clearTimeout(say);
    say = setTimeout(() => { count.textContent = active ? `Showing ${shown.size} of ${total} claims` : `Showing all ${total} claims`; }, state.q ? 180 : 0);
  }
  function clear() {
    state.status.clear(); state.section.clear(); state.q = ""; input.value = "";
    apply();
  }

  root.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-status], [data-section]");
    if (chip && chip.matches("button")) {
      const [set, key] = chip.dataset.status ? [state.status, chip.dataset.status] : [state.section, chip.dataset.section];
      if (set.has(key)) set.delete(key); else set.add(key);
      return apply();
    }
    if (e.target.closest("[data-clear]")) { clear(); input.focus({ preventScroll: !e.target.closest("[data-empty]") }); return; }
    const jump = e.target.closest('a[href^="#claim-"]');
    if (jump) {
      // The shell scrolls to the row; make sure the filters have not hidden it.
      const row = root.querySelector(jump.getAttribute("href"));
      if (row?.hidden) clear();
      if (!row) return;
      delete row.dataset.hit;
      requestAnimationFrame(() => { row.dataset.hit = "true"; });
      setTimeout(() => { delete row.dataset.hit; }, prefersReducedMotion() ? 2400 : 1800);
    }
  });
  input.addEventListener("input", () => { state.q = input.value.trim().toLowerCase(); apply(); });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape" && input.value) { e.preventDefault(); input.value = ""; state.q = ""; apply(); } });

  apply();
  return () => clearTimeout(say);
}
