// Research ledger ( /research ). Entries, types, statuses and every count are read
// from data/research.ts at run time, so a new entry, type or status needs no
// change here. The two filters live in sessionStorage, because the prototype's
// router owns the URL hash.

import { data, esc, icon, stamp, stampKey, linkAttrs, goIcon, isExternal } from "../lib.js";

const KEY = "gaia-proto:research";
const ERROR_KEY = "gaia-proto:research-error";
const ORDER = ["VRF", "REV", "ACT", "WIP", "PRP", "PLN"];

/** Types and status words are stored in capitals; set them in sentence case. */
const sentence = (t) => t.charAt(0) + t.slice(1).toLowerCase();
const PIN = /^PINNED\s*·\s*/;

/** Pages that belong to an entry but have no entry of their own in the data. */
const CHILDREN = {
  "/research/hh-benchmark": [
    { href: "/research/hh-benchmark/claims", label: "Claim index: every public Arc I number and the record behind it" },
    { href: "/research/hh-benchmark/demo", label: "The three-minute demo" },
  ],
};

/** An entry that leads out of /research says where it goes. */
const destination = (href) => {
  if (href.startsWith("/research")) return "";
  if (isExternal(href)) return `opens ${new URL(href).hostname}`;
  if (href.startsWith("/labs")) return "opens in Labs";
  if (href.startsWith("/mcp")) return "opens the Gaia MCP page";
  return "opens outside the ledger";
};

const items = data.researchEntries.map((e) => ({
  ...e,
  pinned: PIN.test(e.type),
  kind: sentence(e.type.replace(PIN, "")),
  leads: destination(e.href),
}));
const total = items.length;
const statusWord = (key) => sentence(data.statusText[key] ?? key);
const plural = (n) => (n === 1 ? "study" : "studies");
const countBy = (list, prop, value) => list.filter((e) => e[prop] === value).length;

const present = [...new Set(items.map((e) => e.status))];
const statuses = [...ORDER.filter((k) => present.includes(k)), ...present.filter((k) => !ORDER.includes(k))];
const kinds = [...new Set(items.map((e) => e.kind))]
  .sort((a, b) => countBy(items, "kind", b) - countBy(items, "kind", a) || a.localeCompare(b));

// ── Markup ───────────────────────────────────────────────────────────────────

const typeLine = (e) => `<p class="rx-type">${e.pinned ? "Pinned · " : ""}${esc(e.pinned ? e.kind.toLowerCase() : e.kind)}${e.leads ? ` · ${esc(e.leads)}` : ""}</p>`;
// "Learn more" alone says nothing out of context, so the title rides along for screen readers.
const actionLink = (e) => `<a class="go${isExternal(e.href) ? " out" : ""}" ${linkAttrs(e.href)}><span>${esc(e.action)}</span><span class="sr-only">: ${esc(e.title)}</span> ${goIcon(e.href)}</a>`;

const row = (e) => {
  const children = CHILDREN[e.href];
  return `
  <li class="rx-row">
    <div class="rx-row-id">
      <h3 class="rx-title"><a ${linkAttrs(e.href)}>${esc(e.title)}</a></h3>
      ${typeLine(e)}
    </div>
    <p class="rx-note">${esc(e.description)}</p>
    ${actionLink(e)}
    ${children ? `<ul class="rx-children" aria-label="Filed under ${esc(e.title)}">${children.map((c) => `<li><a class="link" href="${esc(c.href)}">${esc(c.label)}</a></li>`).join("")}</ul>` : ""}
  </li>`;
};

const group = (key, list) => {
  const rows = list.filter((e) => !e.pinned);
  if (!rows.length) return "";
  const pinned = list.length - rows.length;
  return `
  <section class="rx-group" data-s="${esc(key.toLowerCase())}" aria-labelledby="rx-group-${esc(key)}">
    <h2 class="rx-group-head" id="rx-group-${esc(key)}">${stamp(key)} <span class="num">${list.length} ${esc(statusWord(key).toLowerCase())} ${plural(list.length)}${pinned ? `, ${pinned} pinned above` : ""}</span></h2>
    <ul class="rx-rows" role="list">${rows.map(row).join("")}</ul>
  </section>`;
};

const pinnedNote = (e) => `
  <article class="slip field-check rx-pin" aria-labelledby="rx-pin-title">
    <img class="rx-pin-face" src="brand/exports/nova-avatar/nova-avatar-256.webp" width="256" height="256" alt="" decoding="async">
    <div class="rx-pin-copy">
      <h2 class="rx-title" id="rx-pin-title"><a ${linkAttrs(e.href)}>${esc(e.title)}</a></h2>
      <p class="rx-pin-by">${esc(`${data.nova.display_name} · ${data.nova.role}, ${data.nova.organization}`)}</p>
      <p class="rx-note">${esc(e.description)}</p>
    </div>
    <div class="rx-pin-side">
      ${stamp(e.status)}
      ${typeLine(e)}
      ${actionLink(e)}
    </div>
  </article>`;

// ── View ─────────────────────────────────────────────────────────────────────

function loadState() {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) || "{}") ?? {};
    return { status: statuses.includes(s.status) ? s.status : "", kind: kinds.includes(s.kind) ? s.kind : "" };
  } catch { return { status: "", kind: "" }; }
}
const errorWanted = () => {
  try { return location.hash.slice(1) === "research" && sessionStorage.getItem(ERROR_KEY) === "1"; } catch { return false; }
};

export default async function init(root) {
  const slot = (name) => root.querySelector(`[data-slot="${name}"]`);
  const state = loadState();
  const chipRows = { status: slot("status-chips"), kind: slot("type-chips") };

  slot("tally").innerHTML = [
    ["Studies", total],
    ...statuses.map((k) => [k, `${countBy(items, "status", k)} ${statusWord(k).toLowerCase()}`]),
  ].map(([label, n]) => `<dt>${esc(label)}</dt><dd class="num">${esc(n)}</dd>`).join("");
  // The closing band spells out every stamp the ledger can carry, from statusText.
  slot("stamp-key").innerHTML = stampKey(["VRF", "REV", "ACT", "WIP", "PRP", "PLN"].filter((k) => data.statusText[k]));

  const chips = (values, word) =>
    ["", ...values].map((v) => `<button type="button" class="rx-chip" data-value="${esc(v)}">${esc(v ? word(v) : "All")} <span class="num" data-n></span></button>`).join("");
  chipRows.status.innerHTML = chips(statuses, statusWord);
  chipRows.kind.innerHTML = chips(kinds, (k) => k);

  function paintEmpty() {
    const s = statusWord(state.status);
    slot("empty").innerHTML = `
      <div class="state">
        <span class="pegs" aria-hidden="true"><i></i><i></i><i></i></span>
        <h2 class="t-title">No ${esc(state.kind.toLowerCase())} is stamped ${esc(s.toLowerCase())}.</h2>
        <p>Each filter finds something on its own: ${countBy(items, "status", state.status)} under ${esc(s)}, ${countBy(items, "kind", state.kind)} under ${esc(state.kind)}. Keep one, or clear both.</p>
        <div class="actions">
          <button type="button" class="btn btn-ink" data-act="clear">Clear both</button>
          <button type="button" class="btn" data-act="clear-kind">Keep ${esc(s)}</button>
          <button type="button" class="btn" data-act="clear-status">Keep ${esc(state.kind)}</button>
        </div>
      </div>`;
  }

  function render() {
    const byStatus = items.filter((e) => !state.status || e.status === state.status);
    const byKind = items.filter((e) => !state.kind || e.kind === state.kind);
    const list = byStatus.filter((e) => byKind.includes(e));
    const narrowed = Boolean(state.status || state.kind);

    slot("pinned").innerHTML = list.filter((e) => e.pinned).map(pinnedNote).join("");
    slot("groups").innerHTML = statuses.map((k) => group(k, list.filter((e) => e.status === k))).join("");
    slot("empty").hidden = list.length > 0;
    if (list.length) slot("empty").innerHTML = ""; else paintEmpty();

    // Each chip counts what it would show with the other filter as it stands.
    for (const [prop, pool] of [["status", byKind], ["kind", byStatus]]) {
      chipRows[prop].querySelectorAll(".rx-chip").forEach((b) => {
        const v = b.dataset.value;
        const n = v ? countBy(pool, prop, v) : pool.length;
        b.setAttribute("aria-pressed", String(v === state[prop]));
        b.toggleAttribute("data-none", n === 0);
        b.querySelector("[data-n]").innerHTML = `${n}<span class="sr-only"> ${plural(n)}</span>`;
      });
    }

    root.querySelector(".rx-clear").hidden = !narrowed;
    const text = narrowed ? `${list.length} of ${total} studies` : `All ${total} studies`;
    if (slot("count").textContent !== text) slot("count").textContent = text;
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: the filter lasts for this visit */ }
  }

  const keepChipsInView = () => {
    for (const box of Object.values(chipRows)) {
      const r = box.querySelector('[aria-pressed="true"]').getBoundingClientRect();
      const b = box.getBoundingClientRect();
      if (r.left < b.left + 8 || r.right > b.right - 24) box.scrollLeft += r.left - b.left - 8;
    }
  };

  const showError = (on) => {
    slot("error").hidden = !on;
    slot("page").hidden = on;
  };

  const onClick = (e) => {
    const b = e.target.closest("[data-act], .rx-chip");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "retry") {
      e.preventDefault();
      try { sessionStorage.removeItem(ERROR_KEY); } catch { /* nothing to clear */ }
      showError(false);
      keepChipsInView();
      window.scrollTo({ top: 0, behavior: "instant" });
      root.querySelector("#research-title").focus({ preventScroll: true });
      return;
    }
    if (act) {
      if (act !== "clear-kind") state.status = "";
      if (act !== "clear-status") state.kind = "";
    } else {
      const prop = b.parentElement === chipRows.status ? "status" : "kind";
      // Pressing the pressed chip lets it go.
      state[prop] = state[prop] === b.dataset.value ? "" : b.dataset.value;
    }
    render();
    keepChipsInView();
    // The button that was pressed is gone; leave the keyboard on the filter it changed.
    if (act) chipRows[act === "clear-kind" ? "kind" : "status"].querySelector('[aria-pressed="true"]').focus({ preventScroll: act === "clear" && b.classList.contains("rx-clear") });
  };
  // `root` outlives this view, so its listener is removed on the way out.
  root.addEventListener("click", onClick);

  render();
  showError(errorWanted());
  if (!slot("page").hidden) keepChipsInView();

  return () => root.removeEventListener("click", onClick);
}
