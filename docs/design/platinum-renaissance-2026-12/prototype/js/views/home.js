// Home ( / ). Fills the data-driven parts from data/*.ts (every count on the
// page is computed here, never typed), mounts the production hero Milim and her
// hand-off to the companion, draws the tethers, and runs the concept map of the
// two field manuals (same states as components/FieldManual.tsx).

import { data, posts, esc, icon, stamp, linkAttrs, goIcon, isExternal, whenSettled, prefersReducedMotion, statusWord } from "../lib.js";
import { postCard } from "../parts.js";

/** Types and status words are stored in capitals; set them in sentence case. */
const typeLabel = (t) => t.charAt(0) + t.slice(1).toLowerCase();

/** The arrow stays with the last word when the label wraps. */
const withArrow = (label) => {
  const cut = label.lastIndexOf(" ") + 1;
  return `${esc(label.slice(0, cut))}<span class="slip-end">${esc(label.slice(cut))} ${icon("arrow")}</span>`;
};

/** The ledger entry behind each phrase of the hero lede, in reading order. */
const RECEIPTS = [
  { entry: "/research/parallel-scouting" },
  { entry: "/research/context-compaction-phase-2" },
  { entry: "/research/hh-benchmark", as: { title: "HH Benchmark claim index", action: "See every claim and its record", href: "/research/hh-benchmark/claims" } },
];
/** An entry that has left the ledger is replaced by the next VERIFIED one not already used. */
function bindReceipts(entries) {
  const bound = RECEIPTS.map((r) => entries.find((e) => e.href === r.entry));
  const spare = entries.filter((e) => e.status === "VRF" && !bound.includes(e));
  return RECEIPTS.map((r, i) => {
    const e = bound[i] ?? spare.shift();
    return e && { status: e.status, type: e.type, title: e.shortName ?? e.title, action: e.action, href: e.href, ...(bound[i] && r.as) };
  }).filter(Boolean);
}

export default async function init(root, { islands }) {
  const cleanups = [];
  const $ = (sel) => root.querySelector(sel);

  // ── Receipts: each phrase in the lede is bound to the entry that proves it ──
  const receipts = bindReceipts(data.researchEntries);
  root.querySelectorAll(".tether-from").forEach((a) => {
    const r = receipts[a.dataset.tether];
    if (r && a.getAttribute("href") !== r.href) a.setAttribute("href", r.href);
  });
  $('[data-slot="receipts"]').innerHTML = receipts
    .map(
      (r, i) => `
      <a class="slip" data-receipt="${i}" href="${esc(r.href)}">
        <strong>${esc(r.title)}</strong>
        <span class="slip-meta">${stamp(r.status)} <span>${esc(typeLabel(r.type))}</span></span>
        <span class="slip-foot">${withArrow(r.action)}</span>
      </a>`,
    )
    .join("");

  // ── The lab, counted ──────────────────────────────────────────────────────
  const entries = data.researchEntries;
  const count = (key) => entries.filter((e) => e.status === key).length;
  $('[data-slot="lab-count"]').innerHTML = `
    <dt>Sheet</dt><dd>Home</dd>
    <dt>On the ledger</dt><dd class="num">${entries.length} studies</dd>
    <dt>VRF</dt><dd class="num">${count("VRF")} ${esc(statusWord("VRF").toLowerCase())}</dd>
    <dt>On the blog</dt><dd class="num">${posts.length} posts</dd>
    <dt>Source</dt><dd>Public</dd>`;

  // ── Latest posts ──────────────────────────────────────────────────────────
  $('[data-slot="blog-meta"]').innerHTML = `
    <dt>Posts</dt><dd class="num">${posts.length}</dd>
    <dt>Latest</dt><dd>${esc(posts[0].date)}</dd>`;
  $('[data-slot="latest-posts"]').innerHTML = posts
    .slice(0, 3)
    .map((p, i) => postCard(p, { lead: i === 0, eager: true }))
    .join("");

  // ── Ledger: what is verified, then what is still on the bench ─────────────
  const order = ["VRF", "REV", "ACT", "WIP", "PRP", "PLN", "DEP"];
  $('[data-slot="ledger-tally"]').innerHTML = order
    .filter((k) => count(k))
    .map((k) => `<dt>${esc(k)}</dt><dd class="num">${count(k)} ${esc(statusWord(k).toLowerCase())}</dd>`)
    .join("");
  const linkTo = (e, text) => `<a ${linkAttrs(e.href)}>${text}${isExternal(e.href) ? " " + icon("out") : ""}</a>`;
  const proven = entries.filter((e) => e.status === "VRF");
  $('[data-slot="verified-title"]').innerHTML = `${stamp("VRF")} <span class="num">${proven.length} ${esc(statusWord("VRF").toLowerCase())} studies, with public receipts</span>`;
  $('[data-slot="ledger-verified"]').innerHTML = proven
    .map(
      (e) => `
      <li class="ledger-row">
        <h4 class="ledger-title">${linkTo(e, esc(e.title))}</h4>
        <p class="ledger-type">${esc(typeLabel(e.type))}</p>
        <p class="ledger-note">${esc(e.description)}</p>
        <a class="go" ${linkAttrs(e.href)}><span>${esc(e.action)}</span> ${goIcon(e.href)}</a>
      </li>`,
    )
    .join("");
  $('[data-slot="ledger-bench"]').innerHTML = entries
    .filter((e) => e.status !== "VRF")
    .map(
      (e) => `
      <li>
        <span class="ledger-list-title">${linkTo(e, esc(e.shortName ?? e.title))}</span>
        ${stamp(e.status)}
        <span class="ledger-list-type">${esc(typeLabel(e.type))}</span>
      </li>`,
    )
    .join("");

  // ── Skills ────────────────────────────────────────────────────────────────
  $('[data-slot="skills"]').innerHTML = data.skills
    .map((s) => {
      const links = [`<a class="go out" href="${esc(s.repoUrl)}" target="_blank" rel="noreferrer"><span>Repo</span> ${icon("out")}</a>`];
      if (s.treeUrl) links.push(`<a class="go out" href="${esc(s.treeUrl)}" target="_blank" rel="noreferrer"><span>In the Skill Tree</span> ${icon("out")}</a>`);
      if (s.surface) links.push(`<a class="go${isExternal(s.surface.href) ? " out" : ""}" ${linkAttrs(s.surface.href)}><span>${esc(s.surface.label)}</span> ${goIcon(s.surface.href)}</a>`);
      return `
      <li class="skill-row">
        <div class="skill-id"><h3 class="t-display-3">${esc(s.name)}</h3>${stamp(s.status)}</div>
        <p class="skill-blurb">${esc(s.blurb)}</p>
        <div class="cmd skill-cmd">
          <code>${esc(s.installCmd)}</code>
          <button type="button" data-copy="${esc(s.installCmd)}" aria-label="Copy the install command for ${esc(s.name)}">${icon("copy")}<span data-copy-label>Copy</span></button>
        </div>
        <div class="skill-links">${links.join("")}</div>
      </li>`;
    })
    .join("");

  // ── The one line: touching a band lights its rungs ────────────────────────
  const line = $(".line");
  const lightBand = (band) => { if (band) line.dataset.lit = band; else delete line.dataset.lit; };
  line.addEventListener("pointerover", (e) => lightBand(e.target.closest("[data-band]")?.dataset.band));
  line.addEventListener("pointerleave", () => lightBand(null));

  // ── Three names: a step in the loop lifts the sheet it belongs to ─────────
  const system = $(".system");
  system.querySelectorAll(".system-loop li").forEach((li) => {
    li.addEventListener("pointerenter", () => { system.dataset.lit = li.dataset.site; });
    li.addEventListener("pointerleave", () => { delete system.dataset.lit; });
  });

  // ── Milim: the production hero, then the production hand-off ──────────────
  if (islands) {
    const heroEl = $("#hero-milim");
    cleanups.push(
      islands.mountHero(heroEl, {
        fallbackAlt: "Milim, Gaia Research's Chief Capability Scout, standing in a laboratory hoodie.",
        sizes: "(max-width: 700px) 88vw, (max-width: 1200px) 46vw, 34vw",
        caption: "Milim · Chief Capability Scout",
        enableTooltips: true,
      }),
    );
    // HeroMilimBridge looks for .live-stage when it mounts, so wait for the hero to commit.
    let alive = true;
    cleanups.push(() => { alive = false; });
    const waitForStage = () =>
      new Promise((res) => {
        const tick = () => (heroEl.querySelector(".live-stage") || !alive ? res() : requestAnimationFrame(tick));
        tick();
      });
    await waitForStage();
    if (alive) cleanups.push(islands.mountBridge($("#hero-bridge-mount")));
  }

  // ── A quiet place: the companion does not talk over the Skill Tree scene ──
  const quiet = new IntersectionObserver(([e]) => { document.documentElement.dataset.quiet = String(e.isIntersecting); }, { rootMargin: "-30% 0px -30% 0px" });
  quiet.observe($(".take-root-art"));
  cleanups.push(() => { quiet.disconnect(); delete document.documentElement.dataset.quiet; });

  // ── Tethers: each claim in the lede is tied to a receipt ──────────────────
  const shell = $(".hero-shell");
  const svg = $(".tethers");
  const drawTethers = () => {
    const box = shell.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.setAttribute("width", box.width);
    svg.setAttribute("height", box.height);
    if (getComputedStyle(svg).display === "none") { svg.innerHTML = ""; return; }
    let out = "";
    root.querySelectorAll(".tether-from").forEach((from) => {
      const slip = root.querySelector(`.slip[data-receipt="${from.dataset.tether}"]`);
      if (!slip) return;
      // Each claim closes its own line of the lede, so the tether leaves from the line's end.
      const rects = (from.closest(".lede-line") ?? from).getClientRects();
      const last = rects[rects.length - 1];
      const to = slip.getBoundingClientRect();
      const sx = last.right - box.left + 10;
      const sy = last.top + last.height * 0.56 - box.top;
      const ex = to.left - box.left - 3;
      const ey = to.top - box.top + Math.min(28, to.height / 2);
      // Run level like a ruled line, then turn into the slip close to it, so
      // tethers stay parallel and never cross.
      const turn = Math.max(sx + 24, ex - 230);
      const ease = (ex - turn) * 0.5;
      out += `<path d="M${sx} ${sy} L${turn} ${sy} C${turn + ease} ${sy}, ${ex - ease} ${ey}, ${ex} ${ey}" pathLength="1"/>`;
      out += `<circle cx="${sx}" cy="${sy}" r="3.5"/><circle cx="${ex}" cy="${ey}" r="3.5"/>`;
    });
    svg.innerHTML = out;
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(drawTethers));
  ro.observe(shell);
  cleanups.push(() => ro.disconnect());
  whenSettled(drawTethers);

  // ── Field manual ──────────────────────────────────────────────────────────
  cleanups.push(fieldManual($(".fm")));

  return () => cleanups.forEach((fn) => { try { fn(); } catch { /* already gone */ } });
}

// ── Field manual (same content and states as components/FieldManual.tsx) ────

const STATES = {
  none: { title: "A swarm of strangers", body: "Many agents, none of them know your rules. Tokens go to chatter and to re-explaining what “done” means." },
  method: { title: "Right-sized, still a stranger", body: "The guide picks the cheapest rung that works. Every new session still asks how you want it done." },
  memory: { title: "Remembers you, over-delegates", body: "Your rules carry across sessions, but work one agent could finish still fans out to many." },
  both: { title: "Right-sized, and it remembers you", body: "One warm agent by default, climbing the ladder only when lanes pay for themselves, under rules you wrote once." },
};
const TOKEN_POS = { none: [196, 246], method: [292, 272], memory: [126, 104], both: [284, 112] };

function fieldManual(fm) {
  let method = true;
  let memory = true;
  let touched = false;
  let timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const token = fm.querySelector(".fm-token");
  const readout = fm.querySelector(".fm-readout");
  const title = fm.querySelector("#fm-map-svg-title");
  const [methodBtn, memoryBtn] = fm.querySelectorAll(".fm-switch");
  const replay = fm.querySelector(".fm-replay");

  const render = () => {
    const state = method && memory ? "both" : method ? "method" : memory ? "memory" : "none";
    fm.dataset.state = state;
    const [x, y] = TOKEN_POS[state];
    token.style.transform = `translate(${x}px, ${y}px)`;
    fm.querySelectorAll(".fm-q").forEach((q) => { q.dataset.on = String(q.dataset.q === state); });
    methodBtn.setAttribute("aria-pressed", String(method));
    memoryBtn.setAttribute("aria-pressed", String(memory));
    readout.querySelector("strong").textContent = STATES[state].title;
    readout.querySelector("span").textContent = STATES[state].body;
    title.textContent = `Concept map. Horizontal axis: method, from the Orchestration Guide. Vertical axis: memory, from the Agent Playbook. Current position: ${STATES[state].title}.`;
  };

  const play = () => {
    clearTimers();
    replay.hidden = true;
    method = false; memory = false; render();
    timers.push(setTimeout(() => { method = true; render(); }, 900));
    timers.push(setTimeout(() => { memory = true; render(); }, 2100));
    timers.push(setTimeout(() => { replay.hidden = false; }, 2700));
  };

  const toggle = (which) => {
    touched = true;
    clearTimers();
    replay.hidden = false;
    if (which === "method") method = !method; else memory = !memory;
    render();
  };
  methodBtn.addEventListener("click", () => toggle("method"));
  memoryBtn.addEventListener("click", () => toggle("memory"));
  replay.addEventListener("click", () => { touched = false; play(); });

  // The map shows its resolved state by default; with motion allowed it
  // rewinds and plays the crossing once, when it scrolls into view.
  let io = null;
  render();
  if (!prefersReducedMotion() && "IntersectionObserver" in window) {
    method = false; memory = false; replay.hidden = true; render();
    io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { io.disconnect(); if (!touched) play(); }
    }, { threshold: 0.55 });
    io.observe(fm.querySelector(".fm-map"));
  }

  return () => { clearTimers(); io?.disconnect(); };
}
