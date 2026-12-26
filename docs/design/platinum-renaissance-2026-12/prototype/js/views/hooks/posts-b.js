// Page hook: Posts, second half of the archive (older 12).
// Runs once, after the production page has rendered and the shared frame
// (js/views/read.js) has been applied. `page` is the rendered page region;
// `ctx` is { key, kind, params, data, icon, stamp, esc }. Return a cleanup
// function if you add listeners, observers or timers.
//
// Everything touched here is static output (markdown and inline SVG with no
// state). Words, numbers and data marks stay as published; what moves is where
// a label sits, how large it is set, and how a typed glyph is drawn.
import { prefersReducedMotion } from "../../lib.js";

const NS = "http://www.w3.org/2000/svg";
const el = (name, attrs) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};
const set = (node, attrs) => {
  if (node) for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};
/** The text element whose words start with `start`. */
const label = (svg, start) => [...svg.querySelectorAll("text")].find((t) => t.textContent.trim().startsWith(start));
const move = (svg, start, attrs) => set(label(svg, start), attrs);

// The smallest label a drawing may use, in its own units, so that it renders
// at 11px or more at the width the figure is given.
const SMALLEST = { 640: 10.5, 760: 11, 780: 11, 800: 11.5, 820: 11.5, 880: 12.5, 960: 14, 980: 14, 1000: 14, 1100: 15.5 };

function liftSmallType(svg) {
  const least = SMALLEST[svg.viewBox.baseVal.width] ?? 11;
  svg.querySelectorAll("text").forEach((t) => {
    const size = parseFloat(t.getAttribute("font-size"));
    if (size && size < least) t.setAttribute("font-size", least);
  });
}

/** Inline figures repeat ids across a page ("title", "desc"). Each drawing gets its own. */
function ownIds(svg, n) {
  const ids = (svg.getAttribute("aria-labelledby") ?? "").split(/\s+/).filter(Boolean);
  if (!ids.length) return;
  svg.setAttribute("aria-labelledby", ids.map((id) => {
    const node = svg.querySelector(`[id="${id}"]`);
    if (node) node.id = `fig${n}-${id}`;
    return `fig${n}-${id}`;
  }).join(" "));
}

/** The colour family a typed hex belongs to, or null for ink, greys, paper and pale washes. */
function family(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex ?? "");
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const c = max - Math.min(r, g, b);
  if (c < 0.24) return null;
  const h = 60 * (max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4);
  return h < 20 || h >= 345 ? "red" : h < 70 ? "amber" : h < 180 ? "green" : h < 240 ? "blue" : h < 290 ? "violet" : "pink";
}

/** Name each colour's family on the element, so the stylesheet can pick the tone for its job. */
function nameColours(svg) {
  svg.querySelectorAll("[fill], [stroke]").forEach((n) => {
    const fill = family(n.getAttribute("fill"));
    const line = family(n.getAttribute("stroke"));
    if (fill) n.dataset.ink = fill;
    if (line) n.dataset.line = line;
  });
}

/** Arrowheads are referenced by hex, and the recolour pass changes the reference but not the id. */
function mendMarkers(svg) {
  const heads = [...svg.querySelectorAll('marker[id^="arr-"]')];
  svg.querySelectorAll('[marker-end^="url(#arr-"]').forEach((line) => {
    const want = family("#" + line.getAttribute("marker-end").slice(9, 15));
    const head = heads.find((m) => m.querySelector("[data-ink]")?.dataset.ink === want);
    if (head) line.setAttribute("marker-end", `url(#${head.id})`);
  });
}

// Drawn marks for the emoji typed into figure labels, on a 10 by 10 box.
const MARKS = {
  "✅": { d: "M1 5.5 L4 8.5 L9 2", tone: "good" },
  "❌": { d: "M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5", tone: "bad" },
  "⚠️": { d: "M5 0.8 L9.6 9.2 L0.4 9.2 Z M5 3.8 L5 6.2 M5 7.7 L5 7.8", tone: "bad" },
};
function drawMarks(svg) {
  svg.querySelectorAll("text").forEach((t) => {
    const words = t.textContent;
    const glyph = Object.keys(MARKS).find((g) => words.startsWith(g));
    if (!glyph) return;
    t.textContent = words.slice(glyph.length).trim();
    const size = parseFloat(t.getAttribute("font-size")) || 11;
    const box = size * 0.82;
    const gap = size * 0.5;
    const middle = t.getAttribute("text-anchor") === "middle";
    const x = +t.getAttribute("x");
    const start = middle ? x - (t.getComputedTextLength() + box + gap) / 2 : x;
    set(t, { x: middle ? x + (box + gap) / 2 : x + box + gap });
    t.before(el("path", {
      d: MARKS[glyph].d, class: "fig-mark", "data-tone": MARKS[glyph].tone,
      transform: `translate(${start} ${+t.getAttribute("y") - box * 0.95}) scale(${box / 10})`,
    }));
  });
}

/** Lay out a row of boxes and connectors: each entry sets the next child of `row`. */
const layRow = (row, specs) => specs.forEach((attrs, i) => attrs && set(row.children[i], attrs));

// ── Figure by figure: labels that collided or left their boxes ───────────────

const FIGURES = {
  "blog/skill-evaluator-vs-skillopt": [
    null,
    (svg) => {
      set(svg.querySelector('rect[width="380"]'), { x: 185, width: 450 });
      move(svg, "Tier 2: Embedding", { y: 266 });
      move(svg, "• Dense retrieval", { y: 285 });
      move(svg, "• Rejects overlapping", { y: 301 });
      set(svg.querySelector('rect[width="540"]'), { x: 80, width: 660 });
    },
    null, null,
    (svg) => {
      // Four bullets set in two columns ran into each other: one column of four.
      move(svg, "4-Bucket", { y: 232 });
      ["• Explicit", "• Implicit", "• Contextual", "• Negative Controls"].forEach((s, i) => move(svg, s, { x: 55, y: 249 + i * 14.5 }));
    },
  ],
  "blog/agent-plugins-skill-landscape": [
    null,
    (svg) => {
      set(svg.querySelector('rect[width="330"]'), { x: 635, width: 380 });
    },
    (svg) => {
      // The full length of each track, so a bar reads as a share of something.
      svg.querySelectorAll('rect[width="570"]').forEach((r) => r.classList.add("fig-track"));
    },
  ],
  "blog/constrained-autonomy": [
    null,
    (svg) => {
      move(svg, "safe agency frontier", { x: 490, y: 170, transform: "rotate(-26, 490, 170)" });
      ["High-IQ", "kept tight"].forEach((s) => label(svg, s)?.classList.add("fig-halo-band"));
      move(svg, "Small, drift", { y: 268 });
      move(svg, "short leash", { y: 281 });
      move(svg, "Frontier, self", { x: 606, y: 42 });
      move(svg, "loose box", { x: 606, y: 56 });
    },
  ],
  "blog/rumination-index": [
    null,
    (svg) => {
      svg.setAttribute("viewBox", "0 0 780 300");
      const row = (x, y) => svg.querySelector(`g[transform="translate(${x}, ${y})"]`);
      layRow(row(38, 90), [
        { width: 50 }, { x: 25 }, { x1: 50, x2: 68 },
        { x: 68, width: 50 }, { x: 93 }, { x1: 118, x2: 136 },
        { x: 136, width: 54 }, { x: 163 },
        { d: "M 190 13 C 206 0, 206 28, 190 28 L 25 28 L 25 25" }, { x: 212 },
      ]);
      layRow(row(418, 90), [
        { width: 92 }, { x: 46 }, { x1: 92, x2: 110 },
        { x: 110, width: 100 }, { x: 160 }, { x: 218, width: 86 }, { x: 261 },
      ]);
      layRow(row(38, 230), [
        { width: 62 }, { x: 31 }, { x1: 62, x2: 80 },
        { x: 80, width: 112 }, { x: 136 },
        { d: "M 192 13 C 208 2, 208 28, 192 28 L 136 28 L 136 25" }, { x: 212 },
      ]);
      layRow(row(418, 230), [
        { width: 72 }, { x: 36 }, { x1: 72, x2: 88 },
        { x: 88, width: 72 }, { x: 124 }, { x1: 160, x2: 176 },
        { x: 176, width: 82 }, { x: 217 },
      ]);
    },
    (svg) => {
      // The label for the remainder does not fit in it: it sits under the bar's end.
      move(svg, "Wall-clock", { x: 300, y: 74, "text-anchor": "end" });
    },
    (svg) => {
      // Lift the callout clear of the curve it was covering.
      set(svg.querySelector('rect[width="170"]'), { y: 24 });
      move(svg, "Overthinking Tax", { y: 42 });
      move(svg, "Fix-bloat", { y: 58 });
      set(svg.querySelector('line[x1="595"]'), { y1: 68 });
    },
  ],
  "blog/claude-5-system-prompt-shrink": [
    null, null,
    (svg) => {
      svg.setAttribute("viewBox", "0 0 760 356");
      set(svg.querySelector('path[d="M 380 320 V 338"]'), { d: "M 380 306 V 324" });
      move(svg, "Same question", { x: 380, y: 343, "text-anchor": "middle" });
    },
  ],
  "blog/daily-agent-radar-2026-07-24": [
    null,
    (svg) => {
      const bars = [...svg.querySelectorAll('rect[width="22"]')];
      const values = [...svg.querySelectorAll("text")].filter((t) => /\d\.\d%$/.test(t.textContent));
      bars.forEach((b, i) => b.classList.add(i < 6 ? "fig-base" : "fig-point"));
      values.forEach((t, i) => {
        t.classList.add(i < 6 ? "fig-base" : "fig-point");
        if (i < 6) set(t, { x: +t.getAttribute("x") - 5 });
      });
    },
  ],
  "blog/yggdrasil-ii": [
    (svg) => move(svg, "1–3", { x: 424, y: 88 }),
  ],
  "blog/arbor-evidence-loop": [
    (svg) => {
      move(svg, "PROPOSED ARBOR", { "font-size": 20 });
      move(svg, "YGGDRASIL", { "font-size": 20 });
      move(svg, "Independent questions", { class: "fig-repeat" });
      svg.setAttribute("viewBox", "60 26 880 248");
      label(svg, "trust ·")?.setAttribute("font-size", 13.5);
      label(svg, "behavior ·")?.setAttribute("font-size", 13.5);
    },
    (svg) => {
      // Captions were wider than the circles they sat in: they go beneath.
      svg.querySelectorAll("g").forEach((g) => {
        const [title, caption] = g.querySelectorAll("text");
        if (caption) { set(title, { y: 137 }); set(caption, { y: 204 }); }
      });
      svg.querySelectorAll(":scope > text").forEach((t) => t.setAttribute("y", 246));
      svg.setAttribute("viewBox", "0 60 1000 206");
    },
  ],
  "blog/parallel-cheap-scouting-frontier": [
    (svg) => {
      svg.setAttribute("viewBox", "0 34 800 446");
      move(svg, "B (K=1)", { x: 548, y: 212, "text-anchor": "end" });
      move(svg, "A (K=1)", { x: 566, y: 80, "text-anchor": "end" });
      move(svg, "C (K=3)", { y: 130 });
      move(svg, "C (K=4)", { x: 664, y: 58 });
      move(svg, "C (K=5,6)", { x: 716, y: 124 });
      move(svg, "D (K=4)", { x: 724, y: 62, "text-anchor": "start" });
    },
  ],
};

const inlineFigures = (page) =>
  [...page.querySelectorAll(".blog-post-body svg[viewBox]")].filter((s) => s.querySelector("text"));

function tuneFigures(page, key) {
  inlineFigures(page).forEach((svg, i) => {
    ownIds(svg, i);
    nameColours(svg);
    mendMarkers(svg);
    liftSmallType(svg);
    FIGURES[key]?.[i]?.(svg);
    drawMarks(svg);
  });
}

// ── Page by page ─────────────────────────────────────────────────────────────

const PAGES = {
  "blog/agent-plugins-skill-landscape"(page) {
    // Three drawings arrive without a figure around them.
    inlineFigures(page).forEach((svg) => {
      const fig = document.createElement("figure");
      fig.className = "blog-figure blog-figure-chart";
      svg.removeAttribute("style");
      const holder = svg.closest("p") ?? svg;
      holder.replaceWith(fig);
      fig.append(svg);
    });
    // Runs of quoted questions read as one ruled list.
    page.querySelector(".blog-post-body > blockquote")?.classList.add("is-opening");
  },

  "blog/yggdrasil-ii"(page) {
    // The build flattens this folder; the medallions live in a named one.
    page.querySelectorAll('.rank-ladder img[src*="generated/rank-"]').forEach((img) => {
      img.src = img.getAttribute("src").replace("generated/", "assets/yggdrasil-ii-ranks/");
    });
    // The rail lists the sections on wide screens, so the in-post list is for phones.
    const h = [...page.querySelectorAll(".blog-post-body h3")].find((n) => n.textContent.trim() === "In this post");
    if (h?.nextElementSibling?.matches("ol, ul")) {
      h.classList.add("in-post-toc");
      h.nextElementSibling.classList.add("in-post-toc");
    }
  },

  async "blog/parallel-cheap-scouting-frontier"(page) {
    // Prices written as $a … $b were read as math. Put the dollar signs back.
    page.querySelectorAll(".blog-post-body .katex").forEach((k) => {
      const tex = k.querySelector("annotation")?.textContent ?? "";
      if (/\/1M input/.test(tex)) k.replaceWith(`$${tex.trimEnd()} $`);
    });
    page.querySelectorAll(".blog-post-body > div[style] > h3").forEach((h) => {
      const box = h.parentElement;
      const scroller = box.querySelector(":scope > div:last-child");
      if (box.querySelector(".copy-command")) { box.classList.add("scout-install"); return; }
      box.classList.add("scout-chart");
      scroller.classList.add("scout-scroll");
      scroller.tabIndex = 0;
      scroller.setAttribute("role", "region");
      scroller.setAttribute("aria-label", "Chart, scrolls sideways on small screens");
    });
    // On a phone the first chart opens on its points, which all sit at the right.
    const first = page.querySelector(".scout-scroll");
    if (first) first.scrollLeft = first.scrollWidth;
    await inlineTradeoff(page);
  },

  "blog/agentskills-io-standard"(page) { return pausableGif(page); },
};

/** The second chart is an external file drawn for the dark site. Bring it into the page and re-ink it. */
async function inlineTradeoff(page) {
  const img = page.querySelector('img[src*="orchestrator-reading-cost-tradeoff"]');
  if (!img) return;
  try {
    const res = await fetch(img.src);
    if (!res.ok) return;
    const svg = new DOMParser().parseFromString(await res.text(), "image/svg+xml").documentElement;
    if (svg.nodeName !== "svg") return;
    ["style", "width", "height"].forEach((a) => svg.removeAttribute(a));
    svg.querySelectorAll("[filter]").forEach((n) => n.removeAttribute("filter"));
    svg.querySelectorAll("defs").forEach((n) => n.remove());
    svg.querySelectorAll(':scope > rect[width="880"], :scope > rect[width="879"]').forEach((n) => n.remove());
    set(svg, { role: "img", "aria-label": img.alt, class: "scout-tradeoff" });
    const INK = {
      "#0b0c13": "var(--paper)", "#141624": "var(--paper)", "#0d0f1a": "var(--paper)", "#ffffff": "var(--paper)",
      "#1f233b": "var(--rule)", "#545770": "var(--ink-3)", "#8c90aa": "var(--ink-2)", "#f0f1f5": "var(--ink)",
      "#38bdf8": "#006ddd", "#ec4899": "#f5489c", "#f43f5e": "#d42320", "#f87171": "#d42320", "#a78bfa": "var(--ink-2)",
    };
    svg.querySelectorAll("[fill], [stroke]").forEach((n) => {
      for (const a of ["fill", "stroke"]) if (INK[n.getAttribute(a)]) n.setAttribute(a, INK[n.getAttribute(a)]);
    });
    // The arrow named a marker the file never defined.
    const arrow = svg.querySelector("[marker-end]");
    arrow?.removeAttribute("marker-end");
    arrow?.after(el("path", { d: "M 248 120 L 239 125 L 248 130", fill: "none", stroke: "#006ddd", "stroke-width": 2 }));
    // Title clear of the two labels it ran into.
    svg.setAttribute("viewBox", "0 -28 880 508");
    liftSmallType(svg);
    svg.querySelectorAll("text").forEach((t) => t.removeAttribute("letter-spacing"));
    move(svg, "ORCHESTRATOR CONTEXT", { y: -4, x: 24 });
    move(svg, "Lead Orchestrator", { y: 17, x: 24 });
    move(svg, "1.1k tok", { y: 82, class: "fig-halo" });
    move(svg, "Cascaded Funnel (D)", { y: 66, class: "fig-halo" });
    set(svg.querySelector('rect[width="190"]'), { x: 281, width: 208 });
    move(svg, "$0.00086", { y: 187 });
    move(svg, "100% Recall", { y: 171 });
    move(svg, "6.2k tok", { y: 84 });
    move(svg, "9.5k tok", { y: 84 });
    move(svg, "(1.4k tok", { y: 331 });
    svg.querySelectorAll('circle[cy="452"]').forEach((c, i) => set(c, { cx: [140, 455, 640][i] }));
    move(svg, "Bounded RRF Fleet", { x: 152 });
    move(svg, "Cascaded Two-Tier", { x: 467 });
    move(svg, "Naive Raw", { x: 652 });
    img.replaceWith(document.importNode(svg, true));
  } catch { /* the original image stays */ }
}

/** A looping GIF needs a way to stop. Paused, it is a canvas holding its first frame. */
function pausableGif(page) {
  const img = page.querySelector('.blog-post-figure img[src$=".gif"]');
  if (!img) return;
  const fig = img.closest("figure");
  fig.classList.add("gif-figure");
  const stage = document.createElement("div");
  stage.className = "gif-stage";
  img.before(stage);
  const still = document.createElement("canvas");
  still.setAttribute("role", "img");
  still.setAttribute("aria-label", img.alt);
  still.hidden = true;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "gif-toggle";
  stage.append(img, still, button);

  let paused = false;
  const show = (next) => {
    if (next && img.naturalWidth) {
      still.width = img.naturalWidth;
      still.height = img.naturalHeight;
      still.getContext("2d").drawImage(img, 0, 0);
    }
    paused = next;
    img.hidden = next;
    still.hidden = !next;
    button.innerHTML = `<svg class="i" aria-hidden="true">${next
      ? '<use href="#i-play"/>'
      : '<path d="M8 5v14M16 5v14"/>'}</svg>${next ? "Play" : "Pause"}`;
    if (!next) button.firstElementChild.setAttribute("viewBox", "0 0 24 24");
    button.setAttribute("aria-label", next ? "Play the recording" : "Pause the recording");
  };
  const toggle = () => show(!paused);
  button.addEventListener("click", toggle);
  show(false);
  if (prefersReducedMotion()) {
    if (img.complete && img.naturalWidth) show(true);
    else img.addEventListener("load", () => show(true), { once: true });
  }
  return () => button.removeEventListener("click", toggle);
}

export default async function hook(page, ctx) {
  // The first mark in the body sits right under the plate, where nothing has been said yet to break from.
  const first = page.querySelector(".blog-post-body > :first-child");
  if (first?.tagName === "HR") first.classList.add("is-idle");
  // A picture and its caption typed as one paragraph: "image, then an italic line".
  page.querySelectorAll(".blog-post-body p > img.blog-post-body-img").forEach((img) => img.parentElement.classList.add("body-plate"));
  // A formula alone on its line scrolls in place when it is wider than the phone.
  page.querySelectorAll(".blog-post-body p > .katex:only-child").forEach((k) => {
    if (k.parentElement.textContent.trim() === k.textContent.trim()) k.parentElement.classList.add("formula-line");
  });
  await document.fonts.ready;
  const off = await PAGES[ctx.key]?.(page, ctx);
  tuneFigures(page, ctx.key);
  return off;
}
