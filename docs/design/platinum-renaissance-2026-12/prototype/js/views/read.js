// The reading view: one frame for every article and report.
//
// The body is the production page itself (see tools/build.mjs): its words,
// figures, tables, code and interactive components are the live site's. This
// module adds the frame the redesign specifies around it:
//
//   - a title block beside the heading, with one byline component fed from the
//     author records (content/authors/*.json) in place of nine hand-written
//     byline formats;
//   - a margin rail that lists the sections and the ledger receipts this sheet
//     cites, with a tether drawn from each citation to its receipt while it is
//     on screen (the light-table layer);
//   - copy buttons on code, scroll frames on wide tables, drawn icons where
//     the source typed arrow glyphs;
//   - the signature at the foot and the next sheet in the stack.
import { data, esc, icon, stamp, posts, prefersReducedMotion, whenSettled } from "../lib.js";
import { hookFor } from "./hooks/index.js";

const nova = data.nova;
const marcus = data.marcus;
const reviewer = nova.editorial.human_editorial_reviewer;

// Pages that bring their own in-page navigation or run as a tool: no rail.
const OWN_NAV = new Set(["research/orchestration-guide", "research/agent-playbook", "research/context-compaction-phase-2", "research/hh-benchmark/claims"]);

/** Say something to assistive technology through the shell's polite status region. */
const announce = (text) => { const el = document.getElementById("route-status"); if (el) el.textContent = text; };

const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 80);

/** "RESEARCH · FIELD MANUAL 01" -> "Research · Field manual 01". The source types these labels in capitals. */
const sentenceCase = (s) =>
  s.split("·").map((part) => {
    const t = part.trim().toLowerCase();
    return t.replace(/^\w/, (c) => c.toUpperCase()).replace(/\b(i{1,3}|iv|v|ai|ci|kc9|m2)\b/g, (w) => w.toUpperCase());
  }).join(" · ");

// ── Bylines ──────────────────────────────────────────────────────────────────

/** Read who the live page credits, from its own byline line. */
function creditsFrom(text) {
  const withoutReview = text.replace(/Editorial review by[^·]*/i, "");
  const nova = /\bNova\b/.test(withoutReview);
  const founder = /Marcus/.test(withoutReview);
  // Where both are credited, the order of names is the live page's.
  const founderFirst = nova && founder && withoutReview.indexOf("Marcus") < withoutReview.search(/\bNova\b/);
  return { nova, founder, founderFirst };
}

const novaCredit = () => `
  <span class="by-name"><a href="${esc(nova.links.github)}" target="_blank" rel="noreferrer">${esc(nova.display_name)}</a></span>
  <span class="by-role">${esc(nova.role)}, ${esc(nova.organization)}</span>
  <span class="by-kind">AI research agent</span>`;

const founderCredit = () => `
  <span class="by-name"><a href="${esc(marcus.links.github)}" target="_blank" rel="noreferrer">${esc(marcus.display_name)}</a></span>
  <span class="by-role">${esc(marcus.role)}, ${esc(marcus.organization)}</span>`;

// The short form of the reviewer's name is the one the canonical byline uses
// (docs/authorship/nova-editorial-authority.md).
const reviewLine = () => `Marcus Tiongson, ${esc(reviewer.role.split(",")[0])}`;

function bylineRows(credits) {
  let rows = "";
  if (credits.founder && !credits.nova) rows += `<dt>Written by</dt><dd class="by">${founderCredit()}</dd>`;
  else if (credits.nova && credits.founder && credits.founderFirst) rows += `<dt>Written by</dt><dd class="by">${founderCredit()}</dd><dt>With</dt><dd class="by">${novaCredit()}</dd>`;
  else if (credits.nova && credits.founder) rows += `<dt>Written by</dt><dd class="by">${novaCredit()}</dd><dt>With</dt><dd class="by">${founderCredit()}</dd>`;
  else if (credits.nova) rows += `<dt>Written by</dt><dd class="by">${novaCredit()}</dd>`;
  // The review line is the standing rule for Nova's own pieces. Where the
  // founder is the lead author there is no separate reviewer to name.
  if (credits.nova && !credits.founderFirst) rows += `<dt>Editorial review</dt><dd>${reviewLine()}</dd>`;
  return rows;
}

function signature(credits) {
  const cards = [];
  const reviewed = credits.nova && !credits.founderFirst;
  if (credits.nova) {
    cards.push(`
      <div class="sig-card">
        <img class="sig-face" src="brand/exports/nova-avatar/nova-avatar-256.webp" width="96" height="96" alt="" loading="lazy">
        <div class="sig-copy">
          <p class="sig-name">${esc(nova.display_name)} <span>${esc(nova.role)}, ${esc(nova.organization)}</span></p>
          <p class="sig-note">${esc(nova.identity.public_disclosure)}</p>
          <p class="sig-links"><a class="go" href="${esc(nova.links.github)}" target="_blank" rel="noreferrer">nova-gaia on GitHub ${icon("out")}</a></p>
        </div>
      </div>${reviewed ? `
      <div class="sig-review slip">
        <span class="stamp" data-s="rev">Editorial review</span>
        <p class="sig-reviewer">${esc(reviewer.name)} <span>${esc(reviewer.role)}</span></p>
        <ul>${reviewer.responsibilities.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      </div>` : ""}`);
  }
  if (credits.founder) {
    cards.push(`
      <div class="sig-card">
        <div class="sig-copy">
          <p class="sig-name">${esc(marcus.display_name)} <span>${esc(marcus.role)}, ${esc(marcus.organization)}</span></p>
          <p class="sig-note">${esc(marcus.identity.public_disclosure)}</p>
          <p class="sig-links"><a class="go" href="${esc(marcus.links.github)}" target="_blank" rel="noreferrer">GitHub ${icon("out")}</a></p>
        </div>
      </div>`);
  }
  return cards.length ? `<section class="read-signed" aria-label="Authorship">${cards.join("")}</section>` : "";
}

// ── Passes over the rendered page ────────────────────────────────────────────

/** The source types arrows as text ("Back to Blog →"). Draw them instead. */
function drawArrows(scope) {
  const GLYPH = { "→": "arrow", "↗": "out", "↓": "down", "←": "back" };
  scope.querySelectorAll("a, .button").forEach((el) => {
    if (el.closest("[data-live], .apb-walk, [class*='omh-'], [class*='rlh-'], .oid-card")) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const node of texts) {
      const m = node.nodeValue.match(/^(\s*)([←])\s*(.*)$/s) || node.nodeValue.match(/^(.*?)\s*([→↗↓])(\s*)$/s);
      if (!m) continue;
      const leading = m[2] === "←";
      const glyph = m[2];
      const text = leading ? m[3] : m[1];
      const span = document.createElement("span");
      span.className = "arrow-icon";
      span.innerHTML = icon(GLYPH[glyph]);
      const holder = node.parentElement;
      if (holder !== el && holder.childNodes.length === 1 && !text.trim()) {
        // <span>→</span> on its own: the span becomes the icon.
        holder.replaceChildren(...span.childNodes);
        holder.classList.add("arrow-icon");
        continue;
      }
      node.nodeValue = text;
      if (leading) node.before(span, " ");
      else node.after(" ", span);
    }
  });
}

function frameCode(scope) {
  scope.querySelectorAll("pre").forEach((pre) => {
    // Code inside a stateful component belongs to that component.
    if (pre.closest(".code-block, [data-live], figure.copy-prompt, .cp-figure, .oid-card, .apb-walk, .apb-prompt, [class*='omh-'], [class*='rlh-']")) return;
    if (pre.parentElement?.matches("[class*='copy'], [class*='terminal']")) return;
    const code = pre.querySelector("code");
    const lang = code?.className.match(/language-([\w-]+)/)?.[1] ?? "";
    if (/[\u2500-\u257F\u2190-\u21FF]/.test(pre.textContent)) pre.classList.add("is-diagram");
    const wrap = document.createElement("div");
    wrap.className = "code-block";
    const head = document.createElement("div");
    head.className = "code-block-head";
    head.innerHTML = `<span>${esc(lang || "text")}</span><button type="button">${icon("copy")}<span data-copy-label>Copy</span></button>`;
    pre.before(wrap);
    wrap.append(head, pre);
    head.querySelector("button").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const label = btn.querySelector("[data-copy-label]");
      try {
        await navigator.clipboard.writeText(pre.innerText);
        btn.dataset.done = "true";
        label.textContent = "Copied";
        announce("Copied to the clipboard.");
      } catch {
        label.textContent = "Select and copy";
        announce("Copying was blocked. Select the text and copy it.");
      }
      setTimeout(() => { delete btn.dataset.done; label.textContent = "Copy"; }, 1800);
    });
  });
}

function frameTables(scope) {
  scope.querySelectorAll("table").forEach((table) => {
    if (table.closest(".table-scroll, .table-scroll-container, .table-wrap, .claim-table-wrap, [data-live], details.guide-table-source")) return;
    if (table.dataset.stack) return; // the guide stacks its own tables on phones
    const wrap = document.createElement("div");
    wrap.className = "table-scroll";
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Table, scrolls sideways on small screens");
    table.before(wrap);
    wrap.append(table);
  });
}

/** Where a table or chart is wider than its frame, a small cue says it scrolls sideways. */
function cueWideFrames(scope, cleanups) {
  const scrollers = scope.querySelectorAll(".table-scroll, .table-scroll-container, .blog-figure-chart, .claim-table-wrap");
  if (!scrollers.length) return;
  const ro = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const wide = target.scrollWidth > target.clientWidth + 2;
      const cue = target.previousElementSibling?.classList.contains("scroll-cue") ? target.previousElementSibling : null;
      if (cue) cue.hidden = !wide;
    }
  });
  scrollers.forEach((el) => {
    if (el.closest(".rpt-wide, [data-live]") || el.previousElementSibling?.classList.contains("scroll-cue")) return;
    const cue = document.createElement("p");
    cue.className = "scroll-cue";
    cue.hidden = true;
    cue.setAttribute("aria-hidden", "true");
    cue.innerHTML = `<span>Scroll sideways</span> ${icon("arrow")}`;
    el.before(cue);
    ro.observe(el);
  });
  cleanups.push(() => ro.disconnect());
}

/** A video loads from its host only when asked: until then it is a still frame with a play button. */
function frameVideos(scope) {
  scope.querySelectorAll('iframe[data-video-src], iframe[src*="youtube"]').forEach((frame) => {
    const src = frame.dataset.videoSrc ?? frame.getAttribute("src");
    const title = frame.getAttribute("title") || "Video";
    const facade = document.createElement("button");
    facade.type = "button";
    facade.className = "video-facade";
    facade.innerHTML = `
      <span class="video-facade-play" aria-hidden="true">${icon("play")}</span>
      <span class="video-facade-text"><b>${esc(title)}</b><small>Plays from YouTube. Nothing loads from there until you press play.</small></span>`;
    facade.setAttribute("aria-label", `Play video: ${title}`);
    facade.addEventListener("click", () => {
      const live = frame.cloneNode();
      live.removeAttribute("data-video-src");
      const url = new URL(src);
      url.searchParams.set("autoplay", "1");
      live.src = url.href;
      facade.replaceWith(live);
      live.focus();
    });
    frame.replaceWith(facade);
  });
}

/** Sections of this sheet, from its second-level headings. */
function sections(article) {
  const used = new Set();
  return [...article.querySelectorAll(":scope > h2, :scope > section > h2, :scope > div > h2")].map((h) => {
    if (!h.id) {
      let id = slugify(h.textContent) || "section";
      while (used.has(id) || document.getElementById(id)) id += "-2";
      h.id = id;
    }
    used.add(h.id);
    return { id: h.id, text: h.textContent.trim() };
  });
}

/** Ledger entries this sheet cites, in reading order. */
function citations(article) {
  const byHref = new Map(data.researchEntries.map((e) => [e.href, e]));
  const seen = new Map();
  article.querySelectorAll('a[href^="/"]').forEach((a) => {
    const href = a.getAttribute("href").split("#")[0].replace(/\/$/, "");
    const entry = byHref.get(href);
    if (!entry) return;
    if (!seen.has(href)) seen.set(href, { entry, links: [] });
    seen.get(href).links.push(a);
    a.classList.add("cites-ledger");
    a.dataset.ledger = entry.status.toLowerCase();
  });
  return [...seen.values()];
}

// ── The frame ────────────────────────────────────────────────────────────────

export default async function init(root, { params, route }) {
  const host = root.querySelector("#page-root");
  const cleanups = [];
  let unmount = () => {};

  try {
    const pages = await import("../../build/islands/pages.js");
    unmount = await pages.mountPage(host, params.key);
  } catch (err) {
    console.error(err);
    host.removeAttribute("aria-busy");
    host.innerHTML = `
      <div class="shell sheet-pad"><div class="state" data-kind="error">
        <span class="pegs" aria-hidden="true"><i></i><i></i><i></i></span>
        <h1 class="t-display-3">This sheet did not load.</h1>
        <p>The production page for <code>${esc(route.def.path)}</code> could not be rendered in the prototype.</p>
        <a class="go" href="${params.kind === "post" ? "/blog" : "/research"}">${icon("back")} Back to the ${params.kind === "post" ? "blog" : "research index"}</a>
      </div></div>`;
    return;
  }
  host.removeAttribute("aria-busy");

  const page = host.querySelector("[data-page-main]");
  if (!page) return () => unmount();
  page.dataset.kind = params.kind;
  page.dataset.key = params.key;
  const hasRail = !OWN_NAV.has(params.key);
  page.dataset.rail = hasRail ? "yes" : "no";

  // Titles were broken by hand for the old condensed face. They now balance
  // their own lines.
  page.querySelectorAll(".report-head h1 br, .blog-post-head h1 br").forEach((br) => br.replaceWith(" "));

  // Labels typed in capitals in the source are set in sentence case.
  page.querySelectorAll(".signal").forEach((el) => {
    const textNode = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && n.nodeValue.trim());
    if (textNode) textNode.nodeValue = " " + sentenceCase(textNode.nodeValue);
  });

  // Status chips print the short key alone, like every stamp; the full label is
  // the tooltip and the spoken name. A scope that narrows the claim ("Arc I
  // verified") stays in view beside the key, so the key never says more than
  // the page does.
  page.querySelectorAll(".chip").forEach((chip) => {
    const m = chip.textContent.trim().match(/^([A-Z]{3})\b[\s·]*(.+)$/);
    if (!m || !data.statusText[m[1]]) return;
    const full = sentenceCase(m[2]);
    chip.title = full;
    chip.innerHTML = `<b aria-hidden="true">${esc(m[1])}</b> <span class="sr-only">${esc(full)}</span>`;
    const scope = m[2].match(/^ARC\s+\w+/i)?.[0];
    if (scope) chip.insertAdjacentHTML("afterend", ` <span class="chip-scope">${esc(sentenceCase(scope))}</span>`);
  });

  const article = page.querySelector("article.report-body, article.blog-post-body, .report-body") ?? page;
  drawArrows(page);
  frameCode(page);
  frameTables(page);
  frameVideos(page);

  // ── Title block ────────────────────────────────────────────────────────────
  let credits = { nova: false, founder: false };
  if (params.kind === "post") {
    const post = params.post;
    const head = page.querySelector(".blog-post-head");
    const meta = head?.querySelector(".blog-post-meta");
    credits = creditsFrom(meta?.textContent ?? post.author);
    const time = meta?.querySelector("time");
    if (head) {
      head.dataset.framed = "true";
      const block = document.createElement("div");
      block.className = "read-block";
      block.innerHTML = `
        <dl class="tblock read-tblock">
          <dt>Published</dt><dd><time datetime="${esc(time?.getAttribute("datetime") ?? "")}">${esc(time?.textContent ?? post.date)}</time></dd>
          ${bylineRows(credits)}
          <dt>Filed under</dt><dd>${esc(post.category)}</dd>
          <dt>Reading time</dt><dd>${esc(post.readTime.replace(/ read$/, ""))}</dd>
        </dl>`;
      head.append(block);
      // The live share control joins the title block instead of floating over the page.
      const share = page.querySelector(".post-share");
      if (share) block.append(share);
    }
  } else {
    const head = page.querySelector(".report-head");
    const authors = [...(head?.querySelectorAll(".report-meta div") ?? [])].find((d) => /Authors?/i.test(d.querySelector("dt")?.textContent ?? ""));
    const text = authors?.querySelector("dd")?.textContent ?? "";
    credits = { ...creditsFrom(text), nova: /\bNova\b/.test(text) || params.key === "research/nova-skill-evaluations" };
    if (head) head.dataset.framed = "true";
  }

  // ── Margin rail: sections and receipts ─────────────────────────────────────
  const refreshers = [];
  if (hasRail && article !== page) {
    const secs = sections(article);
    const cites = citations(article);
    if (secs.length >= 3 || cites.length) {
      const rail = document.createElement("aside");
      rail.className = "read-rail";
      rail.setAttribute("aria-label", "On this sheet");
      rail.innerHTML = `
        <div class="read-rail-inner">
          ${secs.length >= 3 ? `
          <nav class="read-toc" aria-label="Sections">
            <p class="read-rail-title">On this sheet</p>
            <ol>${secs.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.text)}</a></li>`).join("")}</ol>
          </nav>` : ""}
          ${cites.length ? `
          <div class="read-receipts anno">
            <p class="read-rail-title">Receipts this sheet cites</p>
            ${cites.map((c, i) => `
              <a class="slip read-slip" data-cite="${i}" href="${esc(c.entry.href)}">
                ${stamp(c.entry.status)}
                <strong>${esc(c.entry.shortName ?? c.entry.title)}</strong>
                <span>${esc(c.entry.action)} ${icon("arrow")}</span>
              </a>`).join("")}
          </div>` : ""}
        </div>`;
      article.after(rail);
      page.dataset.railBuilt = "true";

      // Current section.
      const tocLinks = new Map([...rail.querySelectorAll(".read-toc a")].map((a) => [a.getAttribute("href").slice(1), a]));
      if (tocLinks.size) {
        const io = new IntersectionObserver((entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            tocLinks.forEach((a) => a.removeAttribute("aria-current"));
            tocLinks.get(e.target.id)?.setAttribute("aria-current", "location");
          }
        }, { rootMargin: "-18% 0px -70% 0px" });
        secs.forEach((s) => io.observe(document.getElementById(s.id)));
        cleanups.push(() => io.disconnect());
      }

      // Tethers: a pencil line from a citation in the text to its receipt in
      // the rail, drawn while the citation is on screen and the light is on.
      if (cites.length) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "read-tethers anno");
        svg.setAttribute("aria-hidden", "true");
        page.append(svg);
        let tick = 0;
        const draw = () => {
          tick = 0;
          if (document.documentElement.dataset.light === "off" || getComputedStyle(rail).display === "none") { svg.replaceChildren(); return; }
          const box = page.getBoundingClientRect();
          svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
          svg.style.height = box.height + "px";
          let out = "";
          cites.forEach((c, i) => {
            const slip = rail.querySelector(`[data-cite="${i}"]`);
            const to = slip.getBoundingClientRect();
            const link = c.links.find((a) => {
              const r = a.getBoundingClientRect();
              return r.top > 96 && r.bottom < window.innerHeight - 24;
            });
            slip.dataset.tethered = link ? "true" : "false";
            if (!link) return;
            // The tether continues the citation's underline to the edge of
            // the column, below the words that follow it, then turns to the slip.
            const rects = link.getClientRects();
            const from = rects[rects.length - 1];
            const col = article.getBoundingClientRect();
            const sx = from.right - box.left + 1;
            const sy = from.bottom - box.top + 3;
            const edge = col.right - box.left + 10;
            const ex = to.left - box.left - 3;
            const ey = to.top - box.top + Math.min(22, to.height / 2);
            const ease = Math.max(18, (ex - edge) * 0.5);
            out += `<path d="M${sx} ${sy} L${edge} ${sy} C${edge + ease} ${sy}, ${ex - ease} ${ey}, ${ex} ${ey}"/><circle cx="${ex}" cy="${ey}" r="3"/>`;
          });
          svg.innerHTML = out;
        };
        const schedule = () => { tick ||= requestAnimationFrame(draw); };
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        window.addEventListener("proto:light", schedule);
        cleanups.push(() => {
          window.removeEventListener("scroll", schedule);
          window.removeEventListener("resize", schedule);
          window.removeEventListener("proto:light", schedule);
        });
        refreshers.push(schedule);
        whenSettled(schedule);
      }
    }
  }

  // ── Signed at the foot, and the next sheet ────────────────────────────────
  const foot = page.querySelector("footer.blog-post-foot, footer.report-foot");
  const signed = signature(credits);
  let tail = signed;
  if (params.kind === "post") {
    const i = posts.findIndex((p) => p.slug === params.post.slug);
    const newer = posts[i - 1];
    const older = posts[i + 1];
    const turn = (p, label) => p ? `
      <a class="read-turn" href="${esc(p.href)}">
        <span class="read-turn-label">${label}</span>
        <strong>${esc(p.title)}</strong>
        <span class="read-turn-meta">${esc(p.date)}</span>
      </a>` : `<span class="read-turn is-empty"></span>`;
    tail += `<nav class="read-stack" aria-label="More from the blog">${turn(newer, "Newer sheet")}${turn(older, "Older sheet")}</nav>`;
  }
  if (tail) {
    const wrap = document.createElement("div");
    wrap.className = "read-tail";
    wrap.innerHTML = tail;
    wrap.querySelectorAll("img.sig-face").forEach((img) => img.addEventListener("error", () => img.remove()));
    if (foot) foot.before(wrap);
    else page.append(wrap);
  }

  // ── Page hook: delivery that belongs to this page or family alone ─────────
  try {
    const mod = await hookFor(params.key)();
    const off = await mod.default?.(page, { key: params.key, kind: params.kind, params, data, icon, stamp, esc });
    if (typeof off === "function") cleanups.push(off);
  } catch (err) {
    console.error("[prototype] page hook failed for", params.key, err);
  }
  refreshers.forEach((fn) => fn());
  cueWideFrames(page, cleanups);

  page.dataset.ready = "true";
  if (!prefersReducedMotion()) page.classList.add("is-registering");

  return () => {
    cleanups.forEach((fn) => { try { fn(); } catch { /* already gone */ } });
    unmount();
  };
}
