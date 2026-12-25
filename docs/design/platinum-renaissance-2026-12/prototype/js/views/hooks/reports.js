// Page hook: Plain reports: ci-churn, cost, agent-role-intelligence, parallel-scouting, hh-benchmark, hh-benchmark/demo.
// Runs once, after the production page has rendered and the shared frame
// (js/views/read.js) has been applied. Everything it touches is static output:
// none of these pages re-renders except the copy-command strip, which is left alone.
// Styles: css/views/report.css, scoped to the `.rpt` class set here.

const el = (tag, className, html = "") => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.innerHTML = html;
  return node;
};

/** Forced line breaks become spaces, and hyphenated names stay on one line. */
function settleHeadings(page) {
  page.querySelectorAll(".report-head h1 br").forEach((br) => br.replaceWith(" "));
  page.querySelectorAll(".report-head h1, .report-body h2, .report-body h3").forEach((h) => {
    for (const node of [...h.childNodes]) {
      if (node.nodeType !== 3 || !/\w-\w/.test(node.nodeValue)) continue;
      const parts = node.nodeValue.split(/(\S*\w-\w\S*)/);
      node.replaceWith(...parts.filter(Boolean).map((part) => {
        if (!/\w-\w/.test(part)) return document.createTextNode(part);
        const keep = el("span", "rpt-keep");
        keep.textContent = part;
        return keep;
      }));
    }
  });
}

/**
 * Text the Markdown pipeline mangles, put back as the author typed it:
 *  - dollar prices read as TeX ("$5.00/1M), Claude Fable 5 ($4.00/1M"); KaTeX
 *    keeps its source in an annotation, so the original characters are restored;
 *  - "$K$" typed into JSX, where nothing parses TeX;
 *  - HTML comments (linter directives) printed as prose.
 */
function restoreSource(page) {
  // The site's KaTeX stylesheet (0.18) is newer than the KaTeX that sets the
  // formulas (0.16) and has since prefixed these class names. Answer to both.
  for (const name of ["accent", "base", "fix", "hline", "inner", "overlay", "overline", "root", "rule", "sizing", "smash", "stretchy", "strut", "tag", "thinbox", "underline", "vbox"]) {
    page.querySelectorAll(`.katex .${name}`).forEach((n) => n.classList.add(`katex-${name}`));
  }
  page.querySelectorAll(".report-body .katex").forEach((math) => {
    const tex = math.querySelector("annotation")?.textContent ?? "";
    if (/^\d+(\.\d+)?[^=]*[a-z]{2}/i.test(tex)) math.replaceWith(`$${tex}$`);
    else if (tex.length > 40) math.classList.add("rpt-formula");
  });
  const sub = page.querySelector(".report-sub");
  if (sub?.childNodes.length === 1 && /\$K\$/.test(sub.textContent)) {
    const [before, after] = sub.textContent.split("$K$");
    sub.replaceChildren(before, el("em", "", "K"), after);
  }
  const walker = document.createTreeWalker(page.querySelector(".report-body"), NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeValue.includes("<!--")) node.nodeValue = node.nodeValue.replace(/\s*<!--[\s\S]*?-->/g, "");
  }
}

/** Backticks typed into JSX paragraphs are code. */
function drawBackticks(node) {
  if (node && !node.children.length) node.innerHTML = node.innerHTML.replace(/`([^`]+)`/g, "<code>$1</code>");
}

/** Column widths from what the cells hold, so that no cell falls to one word a line. */
function measureTable(table) {
  const heads = [...table.querySelectorAll("thead th")];
  const rows = [...table.querySelectorAll("tbody tr")].map((tr) => [...tr.children]);
  let total = 0;
  heads.forEach((th, c) => {
    const cells = rows.map((r) => r[c]).filter(Boolean);
    const longest = Math.max(0, ...cells.map((td) => td.textContent.trim().length));
    if (longest <= (c === 0 ? 16 : 11)) {
      cells.forEach((td) => td.classList.add("rpt-short"));
      total += 3;
      return;
    }
    // A value with its deviation ("98.9% (±4.0)") may break before the bracket.
    const paired = longest <= 16 && cells.every((td) => /\d.*\(/.test(td.textContent));
    const width = paired ? 4 : longest <= 32 ? 5.5 : longest <= 60 ? 6.75 : longest <= 110 ? 7.75 : 12;
    th.style.minWidth = `${width}rem`;
    total += width + 1.1;
  });
  if (heads.length >= 8) table.classList.add("rpt-dense");
  if (heads.length > 2) table.style.minWidth = `${(total - 1.1).toFixed(1)}rem`;
  // Paths may break after a slash, never in the middle of a word.
  table.querySelectorAll("code").forEach((code) => {
    if (code.children.length || !/[/@_:]/.test(code.textContent)) return;
    const parts = code.textContent.split(/(?<=[/@_:])/);
    code.replaceChildren(...parts.flatMap((p, i) => (i ? [document.createElement("wbr"), p] : [p])));
  });
}

export default function hook(page, ctx) {
  page.classList.add("rpt");
  const body = page.querySelector(".report-body");
  const offs = [];

  // ── Sideways scrolling that shows itself ──────────────────────────────────
  // `box` carries the state and draws the fade; `scroller` is what moves.
  const watch = (box, scroller, onChange) => {
    const read = () => {
      const over = scroller.scrollWidth - scroller.clientWidth > 2;
      box.dataset.over = String(over);
      box.dataset.more = String(over && scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 2);
      box.dataset.moved = String(over && scroller.scrollLeft > 2);
      if (over) scroller.tabIndex = 0;
      else scroller.removeAttribute("tabindex");
      onChange?.(over);
    };
    scroller.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(scroller);
    offs.push(() => { ro.disconnect(); scroller.removeEventListener("scroll", read); });
  };
  const hint = () => {
    const p = el("p", "rpt-hint", `<span>Scroll sideways</span> ${ctx.icon("arrow")}`);
    p.setAttribute("aria-hidden", "true"); // the region's own label says it
    return p;
  };
  const scrollFrame = (scroller, label) => {
    const outer = el("div", "rpt-wide");
    const box = el("div", "rpt-scroll");
    scroller.before(outer);
    box.append(scroller);
    outer.append(hint(), box);
    scroller.setAttribute("role", "region");
    scroller.setAttribute("aria-label", label);
    return outer;
  };
  /** A drawing keeps its lettering readable on a phone by scrolling inside its frame. */
  const scrollDrawing = (svg, label) => {
    const scroller = el("div", "rpt-drawing");
    svg.before(scroller);
    scroller.append(svg);
    watch(scrollFrame(scroller, label), scroller);
  };

  /** Commands and transcripts: code on paper, with a named bar and a copy button. */
  const codeFrame = (pre, label, extra = "") => {
    const wrap = el("div", "code-block");
    const head = el("div", "code-block-head", `<span class="rpt-code-label">${label}</span>${extra}<button type="button">${ctx.icon("copy")}<span data-copy-label>Copy</span></button>`);
    pre.before(wrap);
    wrap.append(head, pre);
    const btn = head.querySelector("button");
    let timer;
    btn.addEventListener("click", async () => {
      const text = btn.querySelector("[data-copy-label]");
      try {
        await navigator.clipboard.writeText(pre.innerText);
        btn.dataset.done = "true";
        text.textContent = "Copied";
      } catch {
        text.textContent = "Select and copy";
      }
      clearTimeout(timer);
      timer = setTimeout(() => { delete btn.dataset.done; text.textContent = "Copy"; }, 1800);
    });
    offs.push(() => clearTimeout(timer));
    return wrap;
  };

  settleHeadings(page);
  restoreSource(page);

  // A stamp's colour is its meaning: a proposal is not printed in VERIFIED pink.
  page.querySelectorAll(".report-meta .chip.vrf").forEach((chip) => {
    if (/^PRP\b/.test(chip.textContent)) chip.classList.replace("vrf", "prp");
  });

  // The provenance note that opens a report is its check sheet.
  if (body.firstElementChild?.matches("blockquote")) body.firstElementChild.classList.add("rpt-receipt");

  // ── Tables ────────────────────────────────────────────────────────────────
  body.querySelectorAll("table").forEach((table) => {
    const scroller = table.closest(".table-scroll, .table-scroll-container");
    if (!scroller) return;
    measureTable(table);
    const outer = scrollFrame(scroller, "Table, scrolls sideways where it is wider than the page");
    const columns = table.querySelectorAll("thead th").length;
    const first = table.querySelector("thead th");
    watch(outer, scroller, (over) => {
      outer.dataset.sticky = String(over && columns >= 3 && first.offsetWidth < scroller.clientWidth * 0.45);
    });
  });

  // ── Code: a figure drawn in text is captioned as a figure ─────────────────
  body.querySelectorAll(".code-block").forEach((block) => {
    const pre = block.querySelector("pre");
    const code = pre.querySelector("code") ?? pre;
    const label = block.querySelector(".code-block-head > span");
    label.classList.add("rpt-code-label");
    const text = code.textContent;
    const caption = text.match(/^(Figure \d+\. .+)\n(?:[ \t]*\n)*/);
    if (caption) {
      block.classList.add("rpt-textfig");
      label.textContent = caption[1];
      code.textContent = text.slice(caption[0].length);
    } else if (label.textContent === "text" && /^\$ /.test(text)) {
      label.textContent = "Transcript";
    }
    if (/[─│├└┼]/.test(text)) block.classList.add("rpt-boxart");
  });

  // ── The planned cost study: an example run, labelled as one ───────────────
  const cost = page.querySelector(".cost-terminal");
  if (cost) {
    cost.querySelectorAll("p").forEach(drawBackticks);
    const pre = cost.querySelector("pre");
    const label = cost.querySelector(".signal")?.textContent.trim() ?? "";
    const badge = cost.querySelector(".cost-terminal-badge")?.textContent.trim().toLowerCase() ?? "";
    const frame = codeFrame(pre, label, `<span class="stamp" data-s="rev">${badge.replace(/^\w/, (c) => c.toUpperCase())}</span>`);
    const run = el("figure", "rpt-run");
    const note = el("figcaption", "", cost.querySelector(".cost-terminal-note")?.innerHTML ?? "");
    cost.append(run);
    run.append(frame, note);
    cost.querySelectorAll(".signal, .cost-terminal-badge, .cost-terminal-output, .cost-terminal-note").forEach((n) => { n.hidden = true; });
  }

  // ── Parallel scouting: commands to reproduce, and the figure in its place ──
  const directives = page.querySelector(".report-directives");
  if (directives) {
    const pre = directives.querySelector("pre");
    const old = pre.closest(".cost-terminal-output");
    old.before(pre);
    codeFrame(pre, "Shell");
    old.hidden = true;
  }
  const chart = body.querySelector('img[src*="orchestrator-reading-cost-tradeoff"]');
  if (chart) {
    const holder = chart.parentElement;
    const panel = holder.parentElement;
    panel.className = "rpt-figure";
    [panel, holder, chart, ...panel.querySelectorAll("h3, p")].forEach((n) => n.removeAttribute("style"));
    // It belongs beside the ingestion-cost table it draws, not after the recommendations.
    const section = [...body.querySelectorAll("h3")].find((h) => /Ingestion Costs/i.test(h.textContent));
    let after = section?.nextElementSibling;
    while (after?.nextElementSibling && !after.nextElementSibling.matches("h2, h3, hr")) after = after.nextElementSibling;
    after?.after(panel);
    redrawTradeoff(chart).then((svg) => {
      if (!svg || !page.isConnected) return;
      chart.hidden = true;
      holder.append(svg);
      scrollDrawing(svg, "Figure 1, scrolls sideways on small screens");
    });
  }

  // ── Role intelligence: two inline drawings ────────────────────────────────
  body.querySelectorAll("figure.blog-post-figure > svg").forEach((svg) => {
    svg.parentElement.removeAttribute("style");
    svg.removeAttribute("style");
    scrollDrawing(svg, `${svg.querySelector("title")?.textContent ?? "Figure"}. Scrolls sideways on small screens`);
  });

  page.querySelectorAll(".code-block").forEach((block) => watch(block, block.querySelector("pre")));

  // The way back is a button on every report.
  page.querySelectorAll(".report-foot p > a:only-child").forEach((a) => {
    if (a.parentElement.textContent.trim() !== a.textContent.trim()) return;
    a.classList.add("button", "secondary");
    a.parentElement.classList.add("rpt-back");
  });

  return () => offs.forEach((off) => off());
}

// ── Figure 1 of the scouting report ──────────────────────────────────────────
// The live figure is a dark SVG file, out of reach of the page's tokens. The
// same drawing is read in and inked for paper. Marks, positions, axes and
// values are untouched; the lettering is larger and the legend re-spaced to fit it.
const INK = {
  "#38bdf8": "var(--blue)", "#ec4899": "var(--pink)", "#a78bfa": "var(--ink-2)",
  "#f43f5e": "var(--fig-red)", "#f87171": "var(--ink-2)",
  "#1f233b": "var(--rule)", "#545770": "var(--ink-3)", "#8c90aa": "var(--ink-2)", "#f0f1f5": "var(--ink)",
  "#0b0c13": "var(--paper)", "#141624": "var(--paper)", "#0d0f1a": "none", "#ffffff": "var(--paper)",
};

async function redrawTradeoff(img) {
  try {
    const source = await (await fetch(img.src)).text();
    const svg = document.importNode(new DOMParser().parseFromString(source, "image/svg+xml").documentElement, true);
    if (svg.localName !== "svg") return null;
    svg.querySelectorAll("defs, script").forEach((n) => n.remove());
    [...svg.querySelectorAll(":scope > rect")].slice(0, 3).forEach((n) => n.remove());
    ["style", "width", "height"].forEach((a) => svg.removeAttribute(a));
    svg.setAttribute("viewBox", "24 8 832 468");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", img.alt);
    svg.classList.add("rpt-tradeoff");

    svg.querySelectorAll("*").forEach((n) => {
      n.removeAttribute("filter");
      n.removeAttribute("letter-spacing");
      n.removeAttribute("marker-end");
      for (const a of ["fill", "stroke"]) {
        const to = INK[n.getAttribute(a)?.toLowerCase()];
        if (to) { n.removeAttribute(a); n.style[a] = to; }
      }
    });
    svg.querySelectorAll("text").forEach((t) => {
      const text = t.textContent;
      t.setAttribute("font-size", "13.5");
      if (/^ORCHESTRATOR CONTEXT/.test(text)) { t.remove(); return; } // the figure's own heading says it
      if (/^Lead Orchestrator/.test(text)) { t.setAttribute("y", "28"); t.style.fill = "var(--ink)"; }
      if (/^(Bounded RRF \(|100% Recall|Naive K|Cascaded Funnel)/.test(text)) t.setAttribute("font-weight", "700");
      if (t.style.fill === "var(--pink)") t.style.fill = "var(--pink-deep)";
      if (/[A-Z]{3}/.test(text) && text === text.toUpperCase()) {
        t.textContent = text.toLowerCase().replace(/[a-z]/, (c) => c.toUpperCase()).replace("-72.4% Context", "-72.4% context");
      }
      if (t.getAttribute("y") === "328") t.setAttribute("y", "332");
      if (t.getAttribute("y") === "170") t.setAttribute("y", "172");
      if (t.getAttribute("y") === "184") t.setAttribute("y", "189");
      if (t.getAttribute("y") === "60") t.setAttribute("y", "58");
    });
    // The arrow the source points at an undefined marker.
    const head = document.createElementNS("http://www.w3.org/2000/svg", "path");
    head.setAttribute("d", "M250 118 L240 125 L250 132");
    Object.assign(head.style, { fill: "none", stroke: "var(--blue)", strokeWidth: "2" });
    svg.append(head);
    // Legend: three keys spread across the frame, no box.
    svg.querySelector('rect[y="435"]')?.remove();
    const spots = { 145: 60, 158: 74, 435: 420, 448: 434, 630: 640, 643: 654 };
    svg.querySelectorAll('circle[cy="452"], text[y="456"]').forEach((n) => {
      const a = n.localName === "circle" ? "cx" : "x";
      n.setAttribute(a, spots[n.getAttribute(a)] ?? n.getAttribute(a));
    });
    return svg;
  } catch (err) {
    console.error("[prototype] figure not redrawn", err);
    return null; // the original image stays
  }
}
