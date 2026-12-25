// Page hook: Posts, first half of the archive (newest 13).
// Runs once, after the production page has rendered and the shared frame
// (js/views/read.js) has been applied. `page` is the rendered page region;
// `ctx` is { key, kind, params, data, icon, stamp, esc }. Return a cleanup
// function if you add listeners, observers or timers.
//
// Only static output is touched. The review-loop simulator and the GIF keep
// their own state and are styled from css/views/post.css alone.

const SVG = "http://www.w3.org/2000/svg";

export default function hook(page, { key, icon }) {
  page.classList.add("pa");
  const body = page.querySelector(".blog-post-body");
  if (!body) return;

  tagFigures(body);
  tagSources(body);
  body.querySelectorAll("table").forEach((t) => {
    if (key === "blog/the-right-to-ship" && t.rows[0]?.cells.length >= 5) t.parentElement.classList.add("pa-wide");
  });
  if (key === "blog/what-a-chatgpt-dot-can-do") copyablePrompt(body, icon);
  if (key === "blog/context-compaction-curve") spaceCurveLegend(body);
  if (key === "blog/dont-make-the-model-think-harder") clearDeliberation(body);
  if (key === "blog/missing-economic-scheduler" || key === "blog/cheapest-agent-not-cheapest-outcome") partBoxes(body);

  // Inline math longer than the column scrolls inside its own line.
  body.querySelectorAll("p > .katex").forEach((k) => {
    if (k.parentElement.childNodes.length === 1) k.parentElement.classList.add("pa-math");
  });

  let live = true;
  document.fonts.ready.then(() => {
    if (!live) return;
    body.querySelectorAll(".blog-post-figure svg").forEach(fitLettering);
    // A figure that scrolls sideways can be reached from the keyboard.
    body.querySelectorAll(".blog-post-figure").forEach((f) => { if (f.scrollWidth > f.clientWidth + 2) f.tabIndex = 0; });
  });

  const off = yieldRail(page, body);
  return () => { live = false; off(); };
}

function tagFigures(body) {
  let n = 0;
  body.querySelectorAll("figure").forEach((fig) => {
    if (fig.querySelector("img[src*='im-tired-boss']")) { fig.classList.add("pa-meme"); return; }
    if (fig.querySelector(":scope > ol")) { fig.classList.add("pa-steps"); return; }
    const svgs = fig.querySelectorAll("svg");
    if (!svgs.length || fig.classList.contains("blog-video")) return;
    fig.classList.add("blog-post-figure");
    fig.dataset.fig = n++;
    fig.dataset.ovfOk = "";
    svgs.forEach((svg) => {
      const vb = svg.viewBox.baseVal;
      if (vb.width >= 900) fig.classList.add("pa-wide");
      // The drawing's own background card: the figure frame does that job now.
      for (const r of svg.querySelectorAll(":scope > rect")) {
        if (r.width.baseVal.value >= vb.width * 0.97 && r.height.baseVal.value >= vb.height * 0.97) r.dataset.sheet = "";
      }
      drawWarnings(svg);
    });
  });
}

/** Warning emoji typed into a drawing become a drawn triangle of the same ink. */
function drawWarnings(svg) {
  svg.querySelectorAll("text").forEach((t) => {
    const node = [...t.childNodes].find((c) => c.nodeType === 3 && c.nodeValue.includes("⚠"));
    if (!node) return;
    node.nodeValue = node.nodeValue.replace(/⚠\uFE0F?\s*/, "");
    const x = +t.getAttribute("x"), y = +t.getAttribute("y");
    const mark = document.createElementNS(SVG, "path");
    mark.setAttribute("d", `M${x + 5} ${y - 9} l5.2 9.4 h-10.4 Z M${x + 5} ${y - 5.6} v2.8 M${x + 5} ${y - 1.4} v0.1`);
    mark.setAttribute("fill", "none");
    mark.setAttribute("stroke", t.getAttribute("fill"));
    mark.setAttribute("stroke-width", "1.2");
    mark.setAttribute("stroke-linecap", "round");
    mark.setAttribute("stroke-linejoin", "round");
    t.before(mark);
    t.setAttribute("x", x + 14);
  });
}

function tagSources(body) {
  const label = /^(sources|references)\b/i;
  const h = [...body.querySelectorAll(":scope > h2")].find((el) => label.test(el.textContent.trim()));
  const p = [...body.querySelectorAll(":scope > p")].find((el) => label.test(el.textContent.trim()) && el.firstElementChild?.tagName === "STRONG");
  let el = h ? h.nextElementSibling : p;
  if (p && !h && p.textContent.trim().length < 60) { p.classList.add("pa-src-label"); el = p.nextElementSibling; }
  for (; el; el = el.nextElementSibling) if (/^(P|UL|OL)$/.test(el.tagName)) el.classList.add("pa-src");
}

function copyablePrompt(body, icon) {
  const quote = body.querySelector(":scope > blockquote");
  if (!quote) return;
  const wrap = document.createElement("div");
  wrap.className = "code-block pa-prompt";
  wrap.innerHTML = `<div class="code-block-head"><span>Prompt</span><button type="button">${icon("copy")}<span data-copy-label>Copy</span></button></div>`;
  quote.before(wrap);
  wrap.append(quote);
  const btn = wrap.querySelector("button");
  const say = btn.querySelector("[data-copy-label]");
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(quote.innerText.trim());
      btn.dataset.done = "true";
      say.textContent = "Copied";
    } catch {
      say.textContent = "Select and copy";
    }
    setTimeout(() => { delete btn.dataset.done; say.textContent = "Copy"; }, 1800);
  });
}

/** The wide drawing prints its legend across the axis titles. Give each its own line. */
function spaceCurveLegend(body) {
  const svg = body.querySelector('svg[viewBox="0 0 960 480"]');
  if (!svg) return;
  svg.querySelectorAll('text[y="455"]').forEach((t) => t.setAttribute("y", 441));
  svg.querySelectorAll('text[y="449"]').forEach((t) => {
    t.setAttribute("y", 458);
    if (t.getAttribute("x") === "320") t.setAttribute("x", 372);
  });
  svg.querySelectorAll('line[y1="445"]').forEach((l) => {
    l.setAttribute("y1", 454); l.setAttribute("y2", 454);
    if (l.getAttribute("x1") === "290") { l.setAttribute("x1", 342); l.setAttribute("x2", 367); }
  });
}

/** Two diagrams draw a box over its neighbour's edge. Pull the box in; nothing else changes. */
function partBoxes(body) {
  const set = (el, attrs) => el && Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  // The eligibility gate: "below the floor" ran under "clears the floor".
  set(body.querySelector('svg rect[x="30"][y="164"][width="250"]'), { width: 226 });
  // The scheduler: the verifier stuck out of the panel that holds it.
  const verifier = body.querySelector('svg rect[x="455"][y="60"][width="85"]');
  if (verifier) {
    set(verifier, { x: 446, width: 76 });
    verifier.parentElement.querySelectorAll('text[x="497"]').forEach((t) => t.setAttribute("x", 484));
    set(verifier.parentElement.querySelector('path[d="M 430 86 L 450 86"]'), { d: "M 429 86 L 442 86" });
  }
}

/**
 * In the deliberation drawings some labels sit under a line or a badge. Move the
 * labels to the clear side; the curve, the zones and the wording stay as drawn.
 */
function clearDeliberation(body) {
  const move = (svg, picks, dx, dy) => picks.forEach((sel) => svg.querySelectorAll(sel).forEach((el) => {
    for (const [a, d] of [["x", dx], ["y", dy]]) if (d && el.hasAttribute(a)) el.setAttribute(a, +el.getAttribute(a) + d);
  }));
  const drawings = (vb) => [...body.querySelectorAll(`svg[viewBox="${vb}"]`)];

  // The inverted U: labels clear of the curve, and the badge clear of the next zone.
  drawings("0 0 960 480").forEach((svg) => {
    move(svg, ['text[x="545"]'], 112, 0);
    move(svg, ['text[x="335"]'], 14, 4);
    svg.querySelector('circle[cx="314"][cy="86"]')?.remove();
    const badge = svg.querySelector('rect[x="300"][y="74"]');
    badge?.setAttribute("x", 280); badge?.setAttribute("width", 256);
    move(svg, ['text[x="420"][y="90"]'], -12, 0);
  });
  drawings("0 0 420 960").forEach((svg) => move(svg, ['text[x="162"][y="136"]', 'text[x="162"][y="150"]', 'text[x="162"][y="163"]'], 0, 50));

  // Three agents: the source line ran into the takeaway box.
  drawings("0 0 960 460").forEach((svg) => move(svg, ['text[x="480"][y="453"]'], 0, 3));

  // The lifecycle: the retry badge sat on the subtitle, and on phones behind the steps.
  drawings("0 0 900 380").forEach((svg) => {
    if (!svg.querySelector("#summary-loop-title, [id^='summary']")) return;
    move(svg, ['text[x="450"][y="28"]'], 0, -5);
    move(svg, ['text[x="450"][y="48"]'], 0, -9);
  });
  drawings("0 0 420 1100").forEach((svg) => {
    svg.querySelectorAll('rect[x="16"][y="440"], text[x="84"][y="454"]').forEach((el) => el.setAttribute("transform", "translate(14 433) rotate(-90) translate(-84 -450)"));
  });
}

/**
 * Lettering in these drawings was set for a wide screen. Bring small type up to
 * a readable size wherever its own box has the room, and pull in the few lines
 * that run past their box in the new typeface.
 */
function fitLettering(svg) {
  const vb = svg.viewBox.baseVal;
  const floor = vb.width >= 900 ? 10.6 : vb.width >= 600 ? 13 : vb.width >= 450 ? 14 : 12;
  const holder = svg.closest(".blog-svg-desktop, .blog-svg-mobile");
  const hidden = holder && getComputedStyle(holder).display === "none";
  if (hidden) holder.style.setProperty("display", "block", "important");

  const frame = svg.getBoundingClientRect();
  if (frame.width) {
    const k = frame.width / vb.width;
    const painted = (el) => { const s = getComputedStyle(el); return s.fill !== "none" || s.stroke !== "none"; };
    const boxes = [...svg.querySelectorAll("rect")].filter((r) => !("sheet" in r.dataset) && painted(r)).map((r) => Object.assign(r.getBoundingClientRect(), { outlined: getComputedStyle(r).stroke !== "none" }));
    const texts = [...svg.querySelectorAll("text")].filter((t) => {
      const m = t.getScreenCTM();
      return Math.abs(m.b) < 0.01 && !t.querySelector("tspan[x], tspan[dy]");
    });
    for (const t of texts) {
      const size = parseFloat(getComputedStyle(t).fontSize);
      const b = t.getBoundingClientRect();
      if (!b.width) continue;
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const holds = (r) => cx > r.left && cx < r.right && cy > r.top && cy < r.bottom;
      const around = boxes.filter(holds).sort((p, q) => p.width * p.height - q.width * q.height);
      // A label may be printed across a bar shorter than itself: its box is then the track behind.
      // An outlined box always holds its label.
      const inner = around.find((r) => r.outlined || (r.left <= b.left + 1 && r.right >= b.right - 1)) ?? around[0] ?? frame;
      let left = inner.left + 4 * k, right = inner.right - 4 * k, line = Infinity;
      const near = (r) => {
        if (r.left >= b.left + b.width * 0.6) right = Math.min(right, r.left - 4 * k);
        else if (r.right <= b.left + b.width * 0.4) left = Math.max(left, r.right + 4 * k);
      };
      for (const r of boxes) if (!holds(r) && r.top < cy && r.bottom > cy) near(r);
      for (const o of texts) {
        if (o === t) continue;
        const r = o.getBoundingClientRect();
        const dy = Math.abs(r.top + r.height / 2 - cy);
        if (dy < b.height * 0.75 && (r.left >= b.right - 2 || r.right <= b.left + 2 || dy < b.height * 0.4)) near(r);
        else if (r.left < b.right && r.right > b.left) line = Math.min(line, dy);
      }
      const anchor = getComputedStyle(t).textAnchor;
      const room = anchor === "middle" ? 2 * Math.min(cx - left, right - cx) : anchor === "end" ? b.right - left : right - b.left;
      const byWidth = size * (room / b.width);
      let next = Math.min(Math.max(size, floor), byWidth, line / k / 1.08);
      if (byWidth < size) next = Math.max(byWidth, size * 0.86);
      else next = Math.max(next, size);
      if (Math.abs(next - size) > 0.05) t.style.fontSize = next.toFixed(2) + "px";
    }
  }
  if (hidden) holder.style.removeProperty("display");
}

/** While a full-width drawing passes the margin rail, the rail steps back. */
function yieldRail(page, body) {
  const wide = [...body.querySelectorAll(".pa-wide")];
  const rail = page.querySelector(".read-rail-inner");
  if (!wide.length || !rail) return () => {};
  let tick = 0;
  const check = () => {
    tick = 0;
    const r = rail.getBoundingClientRect();
    const on = wide.some((f) => { const b = f.getBoundingClientRect(); return b.top < r.bottom + 12 && b.bottom > r.top - 12; });
    page.dataset.wide = on ? "on" : "off";
  };
  const schedule = () => { tick ||= requestAnimationFrame(check); };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  schedule();
  return () => { cancelAnimationFrame(tick); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
}
