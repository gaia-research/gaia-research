// The prototype's shell: a small hash router over view partials, plus the
// behaviours every sheet shares ("Show the work", copy buttons, and links that
// keep their production paths).
//
// Links in the views are written exactly as the live site writes them
// ("/research/hh-benchmark", "/#ledger"). The router maps each production path
// to a prototype view, so the link inventory stays readable in the markup.

import { data, posts, esc, copyFrom } from "./lib.js";

const main = document.getElementById("main");
const statusEl = document.getElementById("route-status");

// ── Views ────────────────────────────────────────────────────────────────────
// name = the hash. path = the production route the view stands for.

const SITE = "Gaia Research";
const VIEWS = {
  home: { path: "/", title: `${SITE} — Open AI Agent Skills and Evidence Lab` },
  about: { path: "/about", title: `About Gaia — one system, three names | ${SITE}` },
  research: { path: "/research", title: `Research | ${SITE}` },
  blog: { path: "/blog", title: `Blog | ${SITE}` },
  labs: { path: "/labs", title: `Labs & Games | ${SITE}` },
  mcp: { path: "/mcp", title: `Gaia MCP has moved | ${SITE}` },
  "labs-context-diet": { path: "/labs/context-diet", title: `Context Diet | ${SITE}` },
  "labs-infinite-skill-craft": { path: "/labs/infinite-skill-craft", title: `Infinite Skill Craft | ${SITE}` },
  "labs-supabase": { path: "/labs/supabase", title: `Supabase Hub | ${SITE}` },
  system: { path: "/", title: `Design system | ${SITE} prototype`, prototypeOnly: true },
};

// Research routes that exist on the live site. Articles and reports render the
// production page inside the reading view (js/views/read.js).
const REPORT_SLUGS = [
  "agent-playbook", "agent-role-intelligence", "ci-churn", "context-compaction-phase-2", "cost",
  "hh-benchmark", "hh-benchmark/claims", "hh-benchmark/demo", "nova-skill-evaluations",
  "orchestration-guide", "parallel-scouting",
];

// Research pages that are not ledger entries of their own.
const REPORT_TITLES = { "hh-benchmark/claims": "Claim index", "hh-benchmark/demo": "The three-minute demo" };

const hashOfPath = (path) => path.replace(/^\/+|\/+$/g, "").replace(/\//g, "-") || "home";

function resolve(hash) {
  const name = hash || "home";
  if (VIEWS[name]) return { name, view: name, def: VIEWS[name], params: {} };
  if (name.startsWith("blog-")) {
    const post = posts.find((p) => "blog-" + p.slug === name);
    if (post) return { name, view: "read", def: { path: post.href, title: `${post.title} | ${SITE}` }, params: { kind: "post", key: "blog/" + post.slug, post } };
  }
  if (name.startsWith("research-")) {
    const slug = REPORT_SLUGS.find((s) => "research-" + s.replace(/\//g, "-") === name);
    if (slug) {
      const path = "/research/" + slug;
      const entry = data.researchEntries.find((e) => e.href === path);
      const title = entry?.title ?? REPORT_TITLES[slug] ?? slug;
      return { name, view: "read", def: { path, title: `${title} | ${SITE}` }, params: { kind: "report", key: "research/" + slug, slug, entry } };
    }
  }
  return { name, view: "unbuilt", def: { path: "/" + name.replace(/-/g, "/"), title: `Not found | ${SITE}` }, params: { name } };
}

// ── Rendering ────────────────────────────────────────────────────────────────

const partials = new Map();
async function loadPartial(view) {
  if (!partials.has(view)) {
    partials.set(view, fetch(`views/${view}.html`).then((r) => {
      if (!r.ok) throw new Error(`views/${view}.html: ${r.status}`);
      return r.text();
    }));
  }
  return partials.get(view);
}

let cleanup = null;
let renderToken = 0;
let milim = null; // the production Milim islands, loaded once

// ── Mini Milim on working surfaces ───────────────────────────────────────────
// On a tool or a game the companion starts docked: she waits as a small tab at
// the edge and comes out when called, so she never sits on a control. The
// component's own minimise and restore do the work; nothing about her changes.
// Docked routes: the tools and the game, and the reading pages that use the
// whole width of the sheet (a ledger, the two manuals, a report with its own
// rail), where there is no margin for her to stand in without covering evidence.
const DOCKED_VIEWS = new Set([
  "labs-context-diet", "labs-infinite-skill-craft", "labs-supabase",
  "research-hh-benchmark-claims", "research-orchestration-guide", "research-agent-playbook", "research-context-compaction-phase-2",
]);
// On a phone there is no spare margin for her to stand in, so she starts docked
// everywhere except the home page, where the hero hands off to her.
const isPhone = () => window.matchMedia("(max-width: 700px)").matches;
const shouldDock = (view) => DOCKED_VIEWS.has(view) || (isPhone() && view !== "home");
// Her own engine saves "minimised" in the browser. Two more facts are saved here.
// Whether this shell did the docking, so a reload on another page brings her
// back. And whether the visitor called her out where she would be docked, so she
// stays as they left her until they tuck her away again.
const saved = (key) => (on) => {
  try {
    if (on === undefined) return localStorage.getItem(key) === "1";
    if (on) localStorage.setItem(key, "1"); else localStorage.removeItem(key);
  } catch { /* private mode */ }
  return on;
};
const autoDocked = saved("gaia-proto:pet-auto-docked");
const calledOut = saved("gaia-proto:pet-called-out");
let viewName = "home";
function dockCompanion(view) {
  viewName = view;
  const pet = document.querySelector(".gaia-web-pet");
  if (!pet) return;
  const docked = pet.dataset.minimized === "true";
  if (shouldDock(view)) {
    if (!docked && !calledOut()) { pet.querySelector(".gaia-web-pet__toggle")?.click(); autoDocked(true); }
  } else if (docked && autoDocked()) {
    pet.querySelector(".gaia-web-pet__mini")?.click();
    autoDocked(false);
  }
}
// A real press on her own controls is the visitor's choice: stop managing it.
const visitorMoved = (out) => { autoDocked(false); calledOut(out && shouldDock(viewName)); };
document.addEventListener("click", (e) => {
  if (!e.isTrusted) return;
  if (e.target.closest?.(".gaia-web-pet__mini")) visitorMoved(true);
  else if (e.target.closest?.(".gaia-web-pet__toggle")) visitorMoved(false);
}, true);
// Her drag handler captures the mouse, so a click on the docked portrait never
// reaches its button (the live site has the same fault). Here a press that hardly
// moves brings her out, and a longer one still drags her. A tap and the keyboard
// already work. HANDOFF.md, section 10.1, has the repair for her own code.
let press = null;
document.addEventListener("pointerdown", (e) => {
  const onPortrait = e.button === 0 && e.pointerType !== "touch" && e.target.closest?.(".gaia-web-pet__mini");
  press = onPortrait ? { x: e.clientX, y: e.clientY } : null;
}, true);
window.addEventListener("pointerup", (e) => {
  const from = press;
  press = null;
  if (!from || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6) return;
  visitorMoved(true);
  document.querySelector('.gaia-web-pet[data-minimized="true"] .gaia-web-pet__mini')?.click();
});

// Her first speech bubble waits until the reader has started to scroll, so it
// never covers the top of a page as it loads.
const markTop = () => { document.documentElement.dataset.atTop = String(window.scrollY < 160); };
window.addEventListener("scroll", markTop, { passive: true });
markTop();

function loadMilim() {
  milim ??= import("../build/islands/milim.js").catch((err) => {
    console.warn("[prototype] Milim islands unavailable:", err);
    return null;
  });
  return milim;
}

async function show(hash, anchor, restoreY = null) {
  const token = ++renderToken;
  const route = resolve(hash);
  document.documentElement.dataset.view = route.view;
  main.setAttribute("aria-busy", "true");

  let html;
  try {
    html = await loadPartial(route.view);
  } catch (err) {
    html = `<section class="sheet field-paper"><div class="shell sheet-pad"><h1 class="t-display-2">This sheet failed to load.</h1><p class="t-lede">${esc(err.message)}</p></div></section>`;
  }
  if (token !== renderToken) return;

  try { cleanup?.(); } catch (err) { console.warn(err); }
  cleanup = null;
  main.innerHTML = html;
  document.title = route.def.title;
  markCurrent(route);

  const islands = await loadMilim();
  if (token !== renderToken) return;
  islands?.setPathname(route.def.path);
  dockCompanion(route.name);

  try {
    const mod = await import(`./views/${route.view}.js`);
    if (token !== renderToken) return;
    cleanup = (await mod.default?.(main, { route, params: route.params, data, islands, navigate })) ?? null;
  } catch (err) {
    if (!/Failed to fetch dynamically imported module|Cannot find module|404/.test(String(err))) console.error(err);
  }

  main.removeAttribute("aria-busy");
  if (stillNow()) setStill(true, false);
  relink(document.body);
  // Views that render after their script returns (lists, production pages) are relinked as they settle.
  setTimeout(() => relink(document.body), 600);
  setTimeout(() => relink(document.body), 2500);
  if (anchor) scrollToId(anchor, false);
  else if (restoreY) {
    // Content that arrives late (plates, a production page) keeps the page
    // growing for a moment: keep putting the reader back until the place
    // exists, and stop as soon as they scroll for themselves.
    let tries = 0;
    let own = false;
    const mine = () => { own = true; };
    window.addEventListener("wheel", mine, { passive: true, once: true });
    window.addEventListener("touchmove", mine, { passive: true, once: true });
    window.addEventListener("keydown", mine, { once: true });
    const settle = () => {
      if (own || token !== renderToken) return;
      window.scrollTo({ top: restoreY, behavior: "instant" });
      if (Math.abs(window.scrollY - restoreY) > 4 && ++tries < 24) setTimeout(settle, 140);
    };
    settle();
  } else window.scrollTo({ top: 0, behavior: "instant" });
  statusEl.textContent = route.def.title;
}

function markCurrent(route) {
  const path = route.def.path;
  const section = "/" + path.split("/")[1];
  document.querySelectorAll(".nav-links a, .nav-menu-panel a").forEach((a) => {
    const href = a.getAttribute("href");
    const on = !route.def.prototypeOnly && href !== "/" && !href.includes("#") && href === section;
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.querySelector(".nav-menu")?.removeAttribute("open");
}

function scrollToId(id, smooth = true) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}

// ── Navigation ───────────────────────────────────────────────────────────────

let pendingAnchor = null;
// Back and Forward return to where the reader was on that sheet; a link opens
// the next sheet at its top.
let arrivedByLink = false;
let lastHash = location.hash.slice(1) || "home";
const scrollMemory = new Map();

export function navigate(href) {
  const url = new URL(href, "https://research.gaiaskilltree.com");
  const hash = hashOfPath(url.pathname);
  const anchor = url.hash.slice(1) || null;
  if (hash === (location.hash.slice(1) || "home")) {
    if (anchor) scrollToId(anchor);
    else window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  pendingAnchor = anchor;
  arrivedByLink = true;
  location.hash = hash;
}

window.addEventListener("hashchange", () => {
  const anchor = pendingAnchor;
  pendingAnchor = null;
  scrollMemory.set(lastHash, window.scrollY);
  const hash = location.hash.slice(1);
  const restore = arrivedByLink ? null : scrollMemory.get(hash || "home") ?? null;
  arrivedByLink = false;
  lastHash = hash || "home";
  show(hash, anchor, restore);
});

// Links are authored with production paths. So that "open in a new tab" and
// "copy link" also work on a static host, each internal link's href becomes the
// prototype's own hash address, and the production path is kept beside it.
function relink(scope) {
  scope.querySelectorAll('a[href^="/"]').forEach((a) => {
    const path = a.getAttribute("href");
    if (path.startsWith("//") || /^\/(reports|assets)\//.test(path)) return;
    const url = new URL(path, "https://research.gaiaskilltree.com");
    a.dataset.path = path;
    a.setAttribute("href", "#" + hashOfPath(url.pathname));
  });
}

document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.("a[href]");
  if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
  const href = a.dataset.path ?? a.getAttribute("href");
  if (href.startsWith("/") && !href.startsWith("//")) {
    // A production path: public files open as files, pages go through the router.
    if (/^\/(reports|assets)\//.test(href)) { a.setAttribute("href", href.slice(1)); return; }
    e.preventDefault();
    navigate(href);
  } else if (href.startsWith("#") && href.length > 1 && !VIEWS[href.slice(1)]) {
    // An in-page anchor: scroll without disturbing the route.
    if (scrollToId(href.slice(1))) e.preventDefault();
  }
});

// ── The light-table switch ───────────────────────────────────────────────────
// On: the annotation layer shows through (tethers, receipts, sources, stage
// marks). Off: the final frame alone. Nothing needed to read or act is hidden.

const LIGHT_KEY = "gaia-proto:light";
const lightSwitch = document.querySelector(".lt-switch");
function setLight(on, save = true) {
  document.documentElement.dataset.light = on ? "on" : "off";
  lightSwitch.setAttribute("aria-pressed", String(on));
  if (save) { try { localStorage.setItem(LIGHT_KEY, on ? "on" : "off"); } catch { /* private mode */ } }
  window.dispatchEvent(new CustomEvent("proto:light", { detail: { on } }));
}
try { if (localStorage.getItem(LIGHT_KEY) === "off") setLight(false, false); } catch { /* ignore */ }
lightSwitch.addEventListener("click", () => setLight(document.documentElement.dataset.light !== "on"));

// ── Hold the drawings still ──────────────────────────────────────────────────
// Looping drawings (the pencil tests, the drifting dots on the one line) run
// until someone asks them to stop. One control, remembered, stops them all.
const STILL_KEY = "gaia-proto:still";
function setStill(on, save = true) {
  document.documentElement.dataset.still = String(on);
  document.querySelectorAll("[data-hold-motion]").forEach((b) => {
    b.setAttribute("aria-pressed", String(on));
    const label = b.querySelector("span");
    if (label) label.textContent = on ? "Let the drawings move" : "Hold the drawings still";
  });
  if (save) { try { localStorage.setItem(STILL_KEY, on ? "1" : "0"); } catch { /* private mode */ } }
}
const stillNow = () => document.documentElement.dataset.still === "true";
try { if (localStorage.getItem(STILL_KEY) === "1") setStill(true, false); } catch { /* ignore */ }
document.addEventListener("click", (e) => {
  if (e.target.closest?.("[data-hold-motion]")) setStill(!stillNow());
});

// ── Copy buttons ─────────────────────────────────────────────────────────────

document.addEventListener("click", (e) => {
  const btn = e.target.closest?.("[data-copy]");
  if (btn) copyFrom(btn, btn.dataset.copy);
});

// ── Boot ─────────────────────────────────────────────────────────────────────

show(location.hash.slice(1));
loadMilim().then((islands) => {
  islands?.mountPet(document.getElementById("milim-pet-mount"));
  // The companion builds itself after mounting; dock it once it exists.
  let tries = 0;
  const settle = () => {
    if (document.querySelector(".gaia-web-pet")) dockCompanion(resolve(location.hash.slice(1)).name);
    else if (++tries < 40) setTimeout(settle, 150);
  };
  settle();
});
