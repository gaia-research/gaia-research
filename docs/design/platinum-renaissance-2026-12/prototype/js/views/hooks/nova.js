// Page hook: Nova's Skill Evaluations (research/nova-skill-evaluations).
//
// The production page is a title and a run of reports, one <article> each. This
// hook delivers it as Nova's bench log: who Nova is, the log of evaluations,
// then one sheet per evaluation with its title block in the margin.
//
// Nothing about an evaluation is typed here. The number and question come from
// the report's own heading ("001 · Can a commit title…"), the date, status and
// scope from its bold line ("Nova / December 7, 2026 · Experimental · …"), the
// sections from its headings. A report added to the page joins the log by
// itself. A report that does not follow the pattern keeps its heading and its
// bold line exactly as written.

const LOG_ID = "nova-log";
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60);
const external = 'target="_blank" rel="noreferrer"';

/** "December 7, 2026" -> "2026-12-07", or "" when the text is not a date. */
function isoDate(text) {
  const m = text.match(/^([A-Za-z]+) (\d{1,2}), (\d{4})$/);
  const month = m ? MONTHS.indexOf(m[1].toLowerCase()) + 1 : 0;
  return month ? `${m[3]}-${String(month).padStart(2, "0")}-${m[2].padStart(2, "0")}` : "";
}

/** One evaluation, read from its article. */
function readReport(article) {
  const heading = article.querySelector(":scope > h2");
  if (!heading) return null;
  const title = heading.textContent.trim();
  const numbered = title.match(/^(\d+)\s*·\s*(.+)$/s);
  const report = {
    article, heading, title,
    number: numbered?.[1] ?? "",
    question: numbered?.[2] ?? title,
    author: "", date: "", iso: "", status: "", scope: "", line: null,
  };
  const line = heading.nextElementSibling;
  if (line?.matches("p") && line.children.length === 1 && line.firstElementChild.matches("strong") && line.textContent === line.firstElementChild.textContent) {
    const [lead, status, ...scope] = line.textContent.trim().split(/\s+·\s+/);
    const [author, date] = lead.split(/\s+\/\s+/);
    const iso = isoDate(date ?? "");
    if (iso && status && scope.length) Object.assign(report, { author, date, iso, status, scope: scope.join(" · "), line });
  }
  return report;
}

export default function hook(page, ctx) {
  const { data, icon, stamp, esc } = ctx;
  const { nova, marcus } = data;
  const reviewer = nova.editorial.human_editorial_reviewer;
  const arrowUp = `<span class="nova-up">${icon("down")}</span>`;

  /** The report's status word as a ledger stamp; an unknown word is printed as it stands. */
  const statusStamp = (word) => {
    const key = Object.keys(data.statusText).find((k) => data.statusText[k].toLowerCase() === word.toLowerCase());
    return key ? stamp(key) : `<span class="stamp">${esc(word)}</span>`;
  };
  const dateOf = (r) => `<time datetime="${r.iso}">${esc(r.date)}</time>`;

  const reports = [...page.querySelectorAll(":scope > article.report-body")].map(readReport).filter(Boolean);
  if (!reports.length) return;
  // Newest first; on the same day, the later number first.
  reports.sort((a, b) => b.iso.localeCompare(a.iso) || Number(b.number) - Number(a.number));
  const latest = reports.find((r) => r.iso);
  const count = `${reports.length} ${reports.length === 1 ? "evaluation" : "evaluations"}`;

  // If the shared frame ever builds its own rail here, its section links keep
  // working, the title block stays under the heading and no second list of
  // sections is drawn.
  const framedRail = Boolean(page.querySelector(".read-rail"));

  // ── Ids, so every sheet and section can be linked ─────────────────────────
  for (const r of reports) {
    r.id = (framedRail && r.heading.id) || `evaluation-${r.number || slug(r.question)}`;
    r.heading.id = r.id;
    r.sections = [...r.article.querySelectorAll(":scope > h3")].map((h) => {
      h.id ||= `${r.id}-${slug(h.textContent)}`;
      return { id: h.id, text: h.textContent.trim() };
    });
    r.followUps = r.sections.filter((s) => /\bfollow-?up\b/i.test(s.text));
  }

  // ── Heading area: the kind of page and the state of the log, in one block ──
  const head = page.querySelector(".report-head");
  const signal = head?.querySelector(".signal");
  if (head && signal) {
    const [area, kind] = signal.textContent.split("·").map((s) => s.trim());
    const block = document.createElement("dl");
    block.className = "tblock nova-head-block";
    block.innerHTML = `
      <dt>Filed under</dt><dd>${esc([area, kind].filter(Boolean).join(", "))}</dd>
      <dt>On the log</dt><dd>${count}</dd>
      ${latest ? `<dt>Latest</dt><dd>${dateOf(latest)}</dd>` : ""}`;
    signal.hidden = true;
    head.append(block);
  }

  // ── Masthead: who runs the bench, and who reviews it ──────────────────────
  const masthead = document.createElement("section");
  masthead.className = "nova-mast field-method";
  masthead.setAttribute("aria-labelledby", "nova-mast-name");
  masthead.innerHTML = `
    <img class="nova-face" src="brand/exports/nova-avatar/nova-avatar-512.webp" width="512" height="512" alt="">
    <div class="nova-who">
      <h2 id="nova-mast-name">${esc(nova.display_name)}</h2>
      <p class="nova-role">${esc(nova.role)}, ${esc(nova.organization)} <span class="stamp" data-s="wip">AI research agent</span></p>
      <p class="nova-disclosure">${esc(nova.identity.public_disclosure)}</p>
      <p class="nova-method">Each evaluation takes one skill from the Gaia Skill Tree and tests it on fixtures you can replay yourself.</p>
      <a class="go" href="${esc(nova.links.github)}" ${external}><span>${esc(nova.links.github.split("/").pop())} on GitHub</span> ${icon("out")}</a>
    </div>
    <div class="nova-review slip">
      <span class="stamp" data-s="rev">Editorial review</span>
      <p class="sig-reviewer">${marcus?.links?.github ? `<a href="${esc(marcus.links.github)}" ${external}>${esc(reviewer.name)}</a>` : esc(reviewer.name)} <span>${esc(reviewer.role)}</span></p>
      <ul>${reviewer.responsibilities.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    </div>`;

  // ── The log ───────────────────────────────────────────────────────────────
  const log = document.createElement("section");
  log.className = "nova-log";
  log.setAttribute("aria-labelledby", LOG_ID);
  log.innerHTML = `
    <div class="nova-log-head">
      <h2 id="${LOG_ID}">The bench log</h2>
      <p>${count}${reports.length > 1 ? ", newest first" : ""}</p>
    </div>
    <ol>${reports.map((r) => `
      <li>
        <span class="nova-log-no">${esc(r.number)}</span>
        <div class="nova-log-what">
          <a class="nova-log-q" href="#${esc(r.id)}">${esc(r.question)}</a>
          ${r.scope ? `<p>${esc(r.scope)}</p>` : ""}
          ${r.followUps.map((s) => `<a class="nova-log-more" href="#${esc(s.id)}">${icon("plus")}<span>${esc(s.text)}</span></a>`).join("")}
        </div>
        <div class="nova-log-when">${r.date ? dateOf(r) : ""}${r.status ? statusStamp(r.status) : ""}</div>
      </li>`).join("")}</ol>`;

  if (head) head.after(masthead, log);
  else page.prepend(masthead, log);

  // ── One sheet per evaluation ──────────────────────────────────────────────
  const sectionLinks = new Map();
  let previous = log;
  for (const r of reports) {
    r.article.classList.add("nova-sheet");
    r.article.setAttribute("aria-labelledby", r.id);
    if (framedRail) r.article.dataset.framedRail = "true";

    const rest = [...r.article.childNodes].filter((n) => n !== r.heading && n !== r.line);
    const body = document.createElement("div");
    body.className = "nova-body report-body";
    body.append(...rest);
    body.querySelectorAll("table").forEach((table) => {
      if ((table.tHead?.rows[0]?.cells.length ?? 9) <= 3) table.dataset.narrow = "true";
      const last = table.tBodies[0]?.rows[table.tBodies[0].rows.length - 1];
      if (last?.cells[0]?.textContent.trim() === "Total") last.classList.add("nova-total");
    });
    const back = document.createElement("p");
    back.className = "nova-back";
    back.innerHTML = `<a class="go" href="#${LOG_ID}">${arrowUp}<span>Back to the log</span></a>`;
    body.append(back);

    if (r.number) {
      r.heading.innerHTML = `<span class="nova-no">${esc(r.number)}</span><span class="nova-dot"> · </span><span class="nova-q">${esc(r.question)}</span>`;
    }

    const side = document.createElement("aside");
    side.className = "nova-side";
    side.setAttribute("aria-label", r.number ? `Evaluation ${r.number}: details` : "Details");
    if (r.line) {
      const isNova = r.author === nova.display_name;
      side.innerHTML = `
        <dl class="tblock nova-tblock">
          ${r.number ? `<dt>Evaluation</dt><dd>${esc(r.number)}</dd>` : ""}
          <dt>Date</dt><dd>${dateOf(r)}</dd>
          <dt>Status</dt><dd>${statusStamp(r.status)}</dd>
          <dt>Scope</dt><dd>${esc(r.scope)}</dd>
          <dt>By</dt><dd>${esc(r.author)}${isNova ? ", AI research agent" : ""}</dd>
        </dl>`;
      r.line.hidden = true;
    }
    if (!framedRail && r.sections.length > 1) {
      side.insertAdjacentHTML("beforeend", `
        <nav class="read-toc nova-toc" aria-label="Sections of ${r.number ? `evaluation ${esc(r.number)}` : "this evaluation"}">
          <ol>${r.sections.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.text)}</a></li>`).join("")}</ol>
        </nav>`);
      side.querySelectorAll(".nova-toc a").forEach((a) => sectionLinks.set(a.getAttribute("href").slice(1), a));
    }
    (r.line ?? r.heading).after(side, body);
    previous.after(r.article);
    previous = r.article;
  }

  // The section being read (the last heading that has passed the top quarter of
  // the window) is marked in the margin.
  if (!sectionLinks.size) return;
  const marks = [...sectionLinks].map(([id, link]) => ({ heading: document.getElementById(id), link }));
  let frame = 0;
  const mark = () => {
    frame = 0;
    const line = window.innerHeight * 0.25;
    const current = marks.findLast((m) => m.heading.getBoundingClientRect().top < line);
    marks.forEach((m) => {
      if (m === current) m.link.setAttribute("aria-current", "location");
      else m.link.removeAttribute("aria-current");
    });
  };
  const schedule = () => { frame ||= requestAnimationFrame(mark); };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  schedule();
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
