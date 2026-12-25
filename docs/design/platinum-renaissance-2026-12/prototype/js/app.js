// The prototype's shell: a small hash router over view partials, plus the
// behaviours every sheet shares ("Show the work", copy buttons, and links that
// keep their production paths).
//
// Links in the views are written exactly as the live site writes them
// ("/research/hh-benchmark", "/#ledger"). The router maps each production path
// to a prototype view, so the link inventory stays readable in the markup.

import { data, posts, esc } from "./lib.js";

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
      return { name, view: "read", def: { path, title: `${entry?.title ?? slug} | ${SITE}` }, params: { kind: "report", key: "research/" + slug, slug, entry } };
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
const DOCKED_VIEWS = new Set(["labs-context-diet", "labs-infinite-skill-craft", "labs-supabase"]);
// On a phone there is no spare margin for her to stand in, so she starts docked
// everywhere except the home page, where the hero hands off to her.
const isPhone = () => window.matchMedia("(max-width: 700px)").matches;
const shouldDock = (view) => DOCKED_VIEWS.has(view) || (isPhone() && view !== "home");
// Her own engine saves "minimised" in the browser. Whether this shell did the
// docking is saved too, so a reload on another page brings her back, while a
// visitor who tucked her away by hand stays undisturbed.
const AUTO_DOCK_KEY = "gaia-proto:pet-auto-docked";
const autoDocked = (on) => {
  try {
    if (on === undefined) return localStorage.getItem(AUTO_DOCK_KEY) === "1";
    if (on) localStorage.setItem(AUTO_DOCK_KEY, "1"); else localStorage.removeItem(AUTO_DOCK_KEY);
  } catch { /* private mode */ }
  return on;
};
function dockCompanion(view) {
  const pet = document.querySelector(".gaia-web-pet");
  if (!pet) return;
  const docked = pet.dataset.minimized === "true";
  if (shouldDock(view)) {
    if (!docked) { pet.querySelector(".gaia-web-pet__toggle")?.click(); autoDocked(true); }
  } else if (docked && autoDocked()) {
    pet.querySelector(".gaia-web-pet__mini")?.click();
    autoDocked(false);
  }
}
// A real press on her own controls is the visitor's choice: stop managing it.
document.addEventListener("click", (e) => {
  if (e.isTrusted && e.target.closest?.(".gaia-web-pet__toggle, .gaia-web-pet__mini")) autoDocked(false);
}, true);

// On a phone her first speech bubble waits until the reader has started to
// scroll, so it never covers the top of a page as it loads.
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

async function show(hash, anchor) {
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
  dockCompanion(route.view);

  try {
    const mod = await import(`./views/${route.view}.js`);
    if (token !== renderToken) return;
    cleanup = (await mod.default?.(main, { route, params: route.params, data, islands, navigate })) ?? null;
  } catch (err) {
    if (!/Failed to fetch dynamically imported module|Cannot find module|404/.test(String(err))) console.error(err);
  }

  main.removeAttribute("aria-busy");
  if (stillNow()) setStill(true, false);
  if (anchor) scrollToId(anchor, false);
  else window.scrollTo({ top: 0, behavior: "instant" });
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
  location.hash = hash;
}

window.addEventListener("hashchange", () => {
  const anchor = pendingAnchor;
  pendingAnchor = null;
  show(location.hash.slice(1), anchor);
});

document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.("a[href]");
  if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
  const href = a.getAttribute("href");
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

document.addEventListener("click", async (e) => {
  const btn = e.target.closest?.("[data-copy]");
  if (!btn) return;
  const text = btn.dataset.copy;
  const label = btn.querySelector("[data-copy-label]");
  try {
    await navigator.clipboard.writeText(text);
    btn.dataset.done = "true";
    if (label) label.textContent = "Copied";
    statusEl.textContent = "Copied to the clipboard.";
  } catch {
    if (label) label.textContent = "Select and copy";
    statusEl.textContent = "Copying was blocked. Select the text and copy it.";
  }
  setTimeout(() => { delete btn.dataset.done; if (label) label.textContent = "Copy"; }, 1800);
});

// ── Boot ─────────────────────────────────────────────────────────────────────

show(location.hash.slice(1));
loadMilim().then((islands) => {
  islands?.mountPet(document.getElementById("milim-pet-mount"));
  // The companion builds itself after mounting; dock it once it exists.
  let tries = 0;
  const settle = () => {
    if (document.querySelector(".gaia-web-pet")) dockCompanion(document.documentElement.dataset.view);
    else if (++tries < 40) setTimeout(settle, 150);
  };
  settle();
});
