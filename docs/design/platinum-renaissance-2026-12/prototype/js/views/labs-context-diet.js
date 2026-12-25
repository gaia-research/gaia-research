// Context Diet ( /labs/context-diet ). A working port of
// components/labs/ContextDietAnalyzer.tsx, ContextDietEvidence.tsx and
// LabLeaderboard.tsx. The measuring runs here, in the browser, exactly as on
// the live page. The two server routes (/api/context-diet/github and
// /api/context-diet/leaderboard) do not exist in the prototype, and the page
// says so where they would answer.

import { data, esc, icon } from "../lib.js";

// ═══ lib/context-diet/analyze.ts ════════════════════════════════════════════

const DEFAULT_LIMIT = 40_000;
const TOKENS_PER_CHAR = 0.25; // chars/4 heuristic; the record's unit is chars.
const HEADING = /^(#{1,6})\s+(.*)$/;

const normalizeNewlines = (text) => text.replace(/\r\n?/g, "\n");

/** Round half to even, matching Python's built-in round(). */
function roundHalfToEven(x) {
  const floor = Math.floor(x);
  const frac = x - floor;
  if (frac < 0.5) return floor;
  if (frac > 0.5) return floor + 1;
  return floor % 2 === 0 ? floor : floor + 1;
}

const approxTokens = (chars) => roundHalfToEven(chars * TOKENS_PER_CHAR);

function splitLinesKeepEnds(text) {
  const lines = [];
  const n = text.length;
  let start = 0;
  let i = 0;
  while (i < n) {
    const ch = text[i];
    if (ch === "\n") {
      lines.push(text.slice(start, i + 1));
      i += 1;
      start = i;
    } else if (ch === "\r") {
      if (i + 1 < n && text[i + 1] === "\n") {
        lines.push(text.slice(start, i + 2));
        i += 2;
      } else {
        lines.push(text.slice(start, i + 1));
        i += 1;
      }
      start = i;
    } else {
      i += 1;
    }
  }
  if (start < n) lines.push(text.slice(start));
  return lines;
}

function splitSections(text, atLevel = 2) {
  const lines = splitLinesKeepEnds(normalizeNewlines(text));
  const sections = [];
  let curTitle = "(preamble)";
  let curLevel = 0;
  let curLines = [];
  let curStart = 1;

  const flush = (title, level, buf, start) => {
    const body = buf.join("");
    if (body === "" && sections.length === 0) return; // skip an empty leading preamble
    sections.push({ title, level, chars: body.length, approxTokens: approxTokens(body.length), lineStart: start });
  };

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    const m = HEADING.exec(line.replace(/\n$/, ""));
    if (m && m[1].length === atLevel) {
      flush(curTitle, curLevel, curLines, curStart);
      curTitle = m[2].trim();
      curLevel = m[1].length;
      curLines = [line];
      curStart = lineNo;
    } else {
      curLines.push(line);
    }
  });
  flush(curTitle, curLevel, curLines, curStart);
  return sections;
}

function measure(text, limit = DEFAULT_LIMIT, atLevel = 2, file = "pasted") {
  const normalized = normalizeNewlines(text);
  const totalChars = normalized.length;
  const sections = splitSections(normalized, atLevel);
  const ranked = [...sections].sort((a, b) => b.chars - a.chars);
  return {
    file,
    totalChars,
    approxTokens: approxTokens(totalChars),
    limit,
    overLimit: totalChars > limit,
    overBy: Math.max(0, totalChars - limit),
    headroom: Math.max(0, limit - totalChars),
    sectionCount: sections.length,
    sections,
    ranked,
  };
}

// ═══ Lab 001 record ═════════════════════════════════════════════════════════
// content/reports/context-diet-lab-001/{baseline,after,bakeoff}.json, the
// fields the page renders. site-data.js does not carry these three files.

const BASELINE = { totalChars: 49687, approxTokens: 12422, limit: 40000, overBy: 9687, sectionCount: 36 };
const AFTER = { totalChars: 29040, approxTokens: 7260, headroom: 10960, sectionCount: 33 };
const BAKEOFF = {
  target: 34000,
  winnerKey: "externalize",
  winner: { title: "Externalize + link", newFileCount: 5 },
  comparison: [
    { key: "externalize", title: "Externalize + link", charCount: 29040, reductionPct: 41.6, underTarget: true, faithfulness: 100 },
    { key: "condense", title: "Condense in place", charCount: 39266, reductionPct: 21, underTarget: false, faithfulness: 100 },
    { key: "caveman", title: "Telegraphic / caveman", charCount: 37949, reductionPct: 23.6, underTarget: false, faithfulness: 100 },
    { key: "hybrid", title: "Hybrid route", charCount: 33916, reductionPct: 31.7, underTarget: true, faithfulness: 100 },
  ],
};

// ═══ lib/context-diet/project.ts ════════════════════════════════════════════

const STRATEGIES = BAKEOFF.comparison
  .map((c) => ({ key: c.key, title: c.title, reductionPct: c.reductionPct }))
  .sort((a, b) => a.reductionPct - b.reductionPct);
const WINNER = STRATEGIES.find((s) => s.key === BAKEOFF.winnerKey) ?? STRATEGIES[STRATEGIES.length - 1];

function projectReduction(m) {
  const low = STRATEGIES[0];
  const high = STRATEGIES[STRATEGIES.length - 1];
  const charsAfter = (pct) => Math.round(m.totalChars * (1 - pct / 100));
  const projectedCharsLow = charsAfter(low.reductionPct);
  const projectedCharsHigh = charsAfter(high.reductionPct);
  const projectedCharsTarget = charsAfter(WINNER.reductionPct);
  return {
    lowPct: low.reductionPct,
    highPct: high.reductionPct,
    targetPct: WINNER.reductionPct,
    targetKey: WINNER.key,
    targetTitle: WINNER.title,
    projectedCharsLow,
    projectedCharsHigh,
    projectedCharsTarget,
    projectedTokensLow: approxTokens(projectedCharsLow),
    projectedTokensHigh: approxTokens(projectedCharsHigh),
    projectedTokensTarget: approxTokens(projectedCharsTarget),
    strategies: STRATEGIES,
  };
}

// ═══ lib/context-diet/target.ts ═════════════════════════════════════════════

const ESTIMATED_PROTECTED_FLOOR_PCT = 20;
const MAX_ESTIMATED_REDUCTION_PCT = 100 - ESTIMATED_PROTECTED_FLOOR_PCT;

function projectTarget(totalChars, requestedPct) {
  const requested = Math.min(100, Math.max(0, Math.round(requestedPct)));
  const appliedPct = Math.min(requested, MAX_ESTIMATED_REDUCTION_PCT);
  const projectedChars = Math.round(Math.max(0, totalChars) * (1 - appliedPct / 100));
  return {
    requestedPct: requested,
    appliedPct,
    projectedChars,
    projectedTokens: approxTokens(projectedChars),
    tokensSaved: approxTokens(Math.max(0, totalChars)) - approxTokens(projectedChars),
    clamped: requested > appliedPct,
  };
}

// ═══ lib/context-diet/cost.ts ═══════════════════════════════════════════════

const MODEL_RATES = [
  { id: "opus", label: "Claude Opus", inputPerMTok: 5, outputPerMTok: 25 },
  { id: "sonnet", label: "Claude Sonnet", inputPerMTok: 3, outputPerMTok: 15 },
  { id: "haiku", label: "Claude Haiku", inputPerMTok: 1, outputPerMTok: 5 },
];
const DEFAULT_RATE_PER_MTOK = 3;

function estimateCost(tokensSaved, ratePerMTok = DEFAULT_RATE_PER_MTOK) {
  const dollarsSaved = (tokensSaved / 1_000_000) * ratePerMTok;
  return { tokensSaved, ratePerMTok, dollarsSaved, dollarsSavedPerMReads: dollarsSaved * 1_000_000 };
}

// ═══ lib/context-diet/github.ts (URL rules only; no request is made) ════════

const PART = /^[A-Za-z0-9_.-]+$/;

function isAgentContextPath(path) {
  const normalized = path.replace(/^\/+/, "");
  const base = normalized.split("/").pop() ?? "";
  if (["CLAUDE.md", "AGENTS.md", "GEMINI.md", ".cursorrules", ".windsurfrules", ".clinerules"].includes(base)) return true;
  if (normalized === ".github/copilot-instructions.md") return true;
  return /^(?:\.cursor\/rules\/.*\.mdc|\.roo\/rules\/.*\.md)$/.test(normalized);
}

function parsePublicGitHubUrl(input) {
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Enter a complete public GitHub URL.");
  }
  if (url.protocol !== "https:" || url.hostname !== "github.com" || url.username || url.password || url.port) {
    throw new Error("Only public https://github.com URLs are supported.");
  }
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts.length < 2 || !PART.test(parts[0]) || !PART.test(parts[1])) throw new Error("Use a GitHub repository or file URL.");
  const repo = parts[1].replace(/\.git$/, "");
  if (!repo || !PART.test(repo)) throw new Error("Invalid GitHub repository name.");
  const target = { owner: parts[0], repo };
  if (parts.length === 2) return target;
  if (parts[2] !== "blob" || parts.length < 5 || !PART.test(parts[3])) throw new Error("Use a repository URL or a GitHub /blob/ file link.");
  const path = parts.slice(4).join("/");
  if (!isAgentContextPath(path)) throw new Error("That link is not a recognized agent-context file.");
  return { ...target, ref: parts[3], path };
}

// ═══ components/labs/ContextDietAnalyzer.tsx ════════════════════════════════

const num = (n) => n.toLocaleString("en-US");
const usd = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const MAX_ANALYZE_CHARS = 200_000;

// ── The weigh-in: the file as a stack of sheets ─────────────────────────────
// Every sheet stands for the same number of characters in both stacks, so the
// heights are the measurement. The unit is the smallest that keeps the stack
// at a countable number of sheets.

const FIG_H = 168;
const MAX_SHEETS = 36;
const MAX_SHEET_PX = 11;
const UNITS = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];

function weighIn(totalChars, limit) {
  const unit = UNITS.find((u) => totalChars / u <= MAX_SHEETS) ?? UNITS[UNITS.length - 1];
  const showLimit = totalChars >= limit * 0.8;
  const domain = showLimit ? Math.max(totalChars, limit * 1.04) : totalChars;
  const pxPerChar = Math.min((FIG_H - 6) / domain, MAX_SHEET_PX / unit);
  const pitch = unit * pxPerChar;
  const count = Math.ceil(totalChars / unit);
  const gap = Math.min(2.2, pitch * 0.3);
  let sheets = "";
  for (let i = 0; i < count; i++) {
    const full = Math.min(1, totalChars / unit - i); // the top sheet may be a partial one
    const h = Math.max(0.8, pitch * full - gap);
    const x = 4.5 + ((i * 7) % 5 - 2) * 0.6; // squared by hand, not by machine; fixed, so both stacks match
    const y = FIG_H - i * pitch - h;
    sheets += `<rect x="${x.toFixed(1)}" y="${y.toFixed(2)}" width="91" height="${h.toFixed(2)}" style="--i:${i}"/>`;
  }
  return { unit, sheets, stackPx: totalChars * pxPerChar, limitPx: showLimit ? limit * pxPerChar : null };
}

export default async function init(root) {
  const el = (name) => root.querySelector(`[data-el="${name}"]`);
  const skill = data.skills.find((s) => s.slug === "skill-context-diet");
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const reveal = (node) => node.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });

  // ── Static fills ──────────────────────────────────────────────────────────
  el("install").innerHTML = `<code>${esc(skill.installCmd)}</code><button type="button" data-copy="${esc(skill.installCmd)}" aria-label="Copy the install command">${icon("copy")}<span data-copy-label>Copy</span></button>`;
  el("get-skill").href = skill.repoUrl;
  el("rate").innerHTML = MODEL_RATES.map((r) => `<option value="${r.id}"${r.id === "sonnet" ? " selected" : ""}>${esc(r.label)} ($${r.inputPerMTok}/M in)</option>`).join("");
  el("tick").style.setProperty("--at", WINNER.reductionPct / 100);
  el("tick").innerHTML = `<a href="#evidence-title">${WINNER.reductionPct}% in Lab 001</a>`;
  renderEvidence(el("ev-diet"), el("ev-bake"));

  // ── Tabs: paste, or fetch ─────────────────────────────────────────────────
  const tabs = [...el("tabs").children];
  const pickTab = (tab, focus = true) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      root.querySelector(`#${t.getAttribute("aria-controls")}`).hidden = !on;
    });
    if (focus) tab.focus();
  };
  el("tabs").addEventListener("click", (e) => { const t = e.target.closest('[role="tab"]'); if (t) pickTab(t); });
  el("tabs").addEventListener("keydown", (e) => {
    const at = tabs.indexOf(document.activeElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pickTab(tabs[(to + tabs.length) % tabs.length]);
  });

  // ── Measure ───────────────────────────────────────────────────────────────
  const text = el("text");
  const analyzeBtn = el("analyze");
  let measured = null;
  let fig = null;

  const onText = () => {
    el("count").textContent = `${num(text.value.length)} characters`;
    analyzeBtn.disabled = text.value.trim().length === 0;
  };
  text.addEventListener("input", onText);
  onText();

  const FIRST_ROWS = 5;
  const MAX_ROWS = 15; // as in production
  const showRows = (all) => {
    const rows = [...el("sec-rows").children];
    rows.forEach((tr, i) => { tr.hidden = !all && i >= FIRST_ROWS; });
    const more = el("sec-more");
    more.hidden = rows.length <= FIRST_ROWS;
    more.setAttribute("aria-expanded", String(all));
    more.textContent = all ? `Show only the top ${FIRST_ROWS}` : `Show the top ${rows.length}`;
  };
  el("sec-more").addEventListener("click", () => showRows(el("sec-more").getAttribute("aria-expanded") !== "true"));

  const renderMeasured = (m, truncated) => {
    el("tok-before").textContent = num(m.approxTokens);
    el("detail").innerHTML = `${num(m.totalChars)} characters in ${num(m.sectionCount)} ${m.sectionCount === 1 ? "section" : "sections"}. ` + (m.overLimit
      ? `<mark>${num(m.overBy)} over a ${num(m.limit)}-character budget</mark>, if you keep one.`
      : `${num(m.headroom)} under a ${num(m.limit)}-character budget, if you keep one.`);

    fig = weighIn(m.totalChars, m.limit);
    const svg = (inner, attrs) => `<svg viewBox="0 0 100 ${FIG_H}" preserveAspectRatio="none" ${attrs}>${inner}</svg>`;
    const limit = fig.limitPx === null ? "" : `<i class="cdl-limit" style="bottom:${fig.limitPx.toFixed(1)}px"></i>`;
    el("stacks").innerHTML = `
      ${svg(`<g class="s-measured">${fig.sheets}</g>`, `class="cdl-stack" aria-hidden="true"`)}
      <span></span>
      ${svg(
        `<defs><clipPath id="cdl-keep"><rect x="-10" width="120"/></clipPath><clipPath id="cdl-trim"><rect x="-10" y="-10" width="120"/></clipPath></defs>
         <g clip-path="url(#cdl-trim)"><g class="s-trimmed">${fig.sheets}</g></g><g clip-path="url(#cdl-keep)"><g class="s-kept">${fig.sheets}</g></g>`,
        `class="cdl-stack" role="img" data-after`,
      )}
      <span class="cdl-dim" aria-hidden="true"><span class="cdl-dim-trim num"><b></b></span><span class="cdl-dim-keep num"><b></b></span></span>
      ${limit}`;
    el("key").innerHTML = `<span><i class="k-sheet"></i>1 sheet is ${num(fig.unit)} characters</span>` + (fig.limitPx === null ? "" : `<span><i class="k-limit"></i>${num(m.limit)} budget</span>`);

    el("truncated").hidden = !truncated;
    el("truncated").textContent = truncated ? `Your file is longer than ${num(MAX_ANALYZE_CHARS)} characters, so we weighed the first ${num(MAX_ANALYZE_CHARS)} only.` : "";

    const named = m.ranked.filter((s) => s.title !== "(preamble)");
    el("sec-count").textContent = named.length === 0 ? "" : named.length > MAX_ROWS ? `${named.length} sections. The ${MAX_ROWS} heaviest are listed.` : `${named.length} ${named.length === 1 ? "section" : "sections"}.`;
    el("sec-rows").innerHTML = named.slice(0, MAX_ROWS)
      .map((s) => `<tr><th scope="row">${esc(s.title)}</th><td>${num(s.chars)}</td><td>${num(s.approxTokens)}</td><td>${s.lineStart}</td></tr>`)
      .join("") || `<tr><td colspan="4">No second-level headings (##) in this file, so there are no sections to rank.</td></tr>`;
    showRows(false);
  };

  // Production warns as soon as the target passes 41.6%, and its own default is
  // 42%. The thresholds here are the same; 42% is read as what it is, 41.6% rounded.
  const guidance = (target, band) => {
    const best = `${band.targetPct}%`;
    if (target.clamped) return `The estimate stops at ${MAX_ESTIMATED_REDUCTION_PCT}%. We assume about ${ESTIMATED_PROTECTED_FLOOR_PCT}% of a file is protected until the skill has read your actual rules.`;
    if (target.requestedPct >= 80) return "That’s a stretch. The skill may recommend less once it finds the rules your file has to keep.";
    if (target.requestedPct === Math.round(band.targetPct)) return `A good place to start: Lab 001 reached ${best} without losing a rule. The skill checks every protected rule in your file before it recommends a number.`;
    if (target.requestedPct > band.targetPct) return `Deeper than the ${best} measured in Lab 001. Expect to retire some rules, with your say-so. That’s a different job from compacting them.`;
    return `Within the ${best} measured in Lab 001. The skill still checks every protected rule in your file.`;
  };

  const renderTarget = () => {
    if (!measured) return;
    const desired = Number(el("pct").value);
    const rate = MODEL_RATES.find((r) => r.id === el("rate").value) ?? MODEL_RATES[1];
    const band = projectReduction(measured);
    const target = projectTarget(measured.totalChars, desired);
    const cost = estimateCost(target.tokensSaved, rate.inputPerMTok);

    el("tok-after").textContent = `~${num(target.projectedTokens)}`;
    el("pct-out").textContent = `${target.requestedPct}%`;
    el("pct").style.setProperty("--v", `${desired}%`);

    const keepPx = measured.totalChars ? (target.projectedChars / measured.totalChars) * fig.stackPx : 0;
    const cut = FIG_H - keepPx;
    const keep = root.querySelector("#cdl-keep rect");
    keep.setAttribute("y", cut);
    keep.setAttribute("height", keepPx + 10);
    root.querySelector("#cdl-trim rect").setAttribute("height", cut + 10);
    root.querySelector("[data-after]").setAttribute("aria-label", `What would be left after trimming ${target.appliedPct}%`);
    const dim = (sel, px, label) => {
      const d = root.querySelector(sel);
      d.style.height = `${px}px`;
      d.hidden = px < 14;
      d.firstElementChild.textContent = label;
    };
    dim(".cdl-dim-trim", fig.stackPx - keepPx, `−${target.appliedPct}%`);
    dim(".cdl-dim-keep", keepPx, `${100 - target.appliedPct}%`);

    el("chars-after").textContent = num(target.projectedChars);
    el("saved").textContent = num(target.tokensSaved);
    el("usd").textContent = usd(cost.dollarsSavedPerMReads);
    const guide = el("guide");
    guide.dataset.warn = String(target.requestedPct >= 80);
    guide.textContent = guidance(target, band);
    el("live").textContent = `Estimate updated: ${num(measured.approxTokens)} tokens now, about ${num(target.projectedTokens)} after trimming ${target.appliedPct}%.`;
  };

  analyzeBtn.addEventListener("click", () => {
    const capped = text.value.length > MAX_ANALYZE_CHARS;
    measured = measure(capped ? text.value.slice(0, MAX_ANALYZE_CHARS) : text.value);
    renderMeasured(measured, capped);
    renderTarget();
    el("idle").hidden = true;
    el("result").hidden = false;
    el("heavy").hidden = false;
    // Milim companion reacts to a fresh analysis.
    window.dispatchEvent(new CustomEvent("milim:page-event", { detail: { topic: "context-diet:analyzed" } }));
    // Move focus to the results so keyboard and screen-reader users land on the new output.
    requestAnimationFrame(() => {
      const result = el("result");
      if (!result) return;
      result.focus({ preventScroll: true });
      const top = result.getBoundingClientRect().top;
      if (top < 84 || top > innerHeight * 0.55) reveal(result);
    });
  });
  el("pct").addEventListener("input", renderTarget);
  el("rate").addEventListener("change", renderTarget);

  // ── Get it from GitHub ────────────────────────────────────────────────────
  // The URL rules are production's own. The scan itself is a server route.
  const ghUrl = el("gh-url");
  const ghFind = el("gh-find");
  const ghOut = el("gh-out");
  const GH_SAYS = {
    "Enter a complete public GitHub URL.": "That isn’t a full link. Start with https://github.com/",
    "Only public https://github.com URLs are supported.": "Only public https://github.com links work here.",
    "Use a GitHub repository or file URL.": "Link to a repo or a file, for example https://github.com/owner/repo",
    "Invalid GitHub repository name.": "That repo name isn’t one GitHub would accept.",
    "Use a repository URL or a GitHub /blob/ file link.": "Link to the repo itself, or to a file with /blob/ in its address.",
    "That link is not a recognized agent-context file.": "That file isn’t one agents read by default. Try a CLAUDE.md, AGENTS.md or .cursorrules, or paste the text instead.",
  };
  const ghError = (msg, badUrl = Boolean(msg)) => { el("gh-error").textContent = msg; ghUrl.setAttribute("aria-invalid", String(badUrl)); };
  let scanning = false;
  ghUrl.addEventListener("input", () => { ghFind.disabled = scanning || !ghUrl.value.trim(); });
  el("gh-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (scanning || !ghUrl.value.trim()) return;
    ghError("");
    ghOut.innerHTML = "";
    try {
      parsePublicGitHubUrl(ghUrl.value);
    } catch (error) {
      ghError(GH_SAYS[error?.message] ?? "We couldn’t read that link.");
      return;
    }
    scanning = true;
    ghFind.disabled = true;
    ghFind.textContent = "Looking…";
    later(() => {
      scanning = false;
      ghFind.disabled = false;
      ghFind.textContent = "Find files";
      ghOut.innerHTML = `
        <div class="callout cdl-note" data-tone="plain"><span class="stamp">Prototype</span><p>Your link is fine. The scan runs on the live site’s server, which this prototype can’t reach.</p></div>
        <p class="cdl-note-acts"><button type="button" class="cdl-textbtn" data-gh-paste>Paste the file instead</button><button type="button" class="cdl-textbtn" data-gh-sample>See the file list with sample rows</button></p>`;
      ghOut.querySelector("[data-gh-paste]").addEventListener("click", () => { pickTab(tabs[0], false); text.focus(); });
      ghOut.querySelector("[data-gh-sample]").addEventListener("click", sampleFiles);
    }, 500);
  });

  function sampleFiles() {
    const files = [{ name: "sample/CLAUDE.md", size: 1000 }, { name: "sample/AGENTS.md", size: 2000 }, { name: "sample/.cursorrules", size: 3000 }];
    ghOut.innerHTML = `
      <fieldset class="cdl-files">
        <legend>Which file should we weigh?</legend>
        <p class="cdl-fine"><span class="stamp">Prototype</span> Synthetic sample rows. No repo was scanned.</p>
        ${files.map((f, i) => `<label><input type="radio" name="github-context-file" value="${i}"><span>${esc(f.name)}</span><small class="num">${num(f.size)} bytes</small></label>`).join("")}
        <button type="button" class="btn btn-primary" disabled>Use this file</button>
      </fieldset>`;
    const use = ghOut.querySelector(".btn");
    ghOut.querySelectorAll("input").forEach((r) => r.addEventListener("change", () => { use.disabled = false; }));
    use.addEventListener("click", () => {
      use.disabled = true;
      use.textContent = "Fetching…";
      later(() => {
        use.disabled = false;
        use.textContent = "Use this file";
        ghError("We couldn’t fetch that file. Try again, or paste its text instead.", false);
      }, 500);
    });
    ghOut.querySelector("input").focus();
  }

  // ── Leaderboard ───────────────────────────────────────────────────────────
  const lb = el("lb");
  const LB_STATES = [["offline", "Not reachable"], ["loading", "Loading"], ["empty", "Empty"], ["error", "Error"], ["sample", "Sample rows"]];
  const pegs = (cls = "") => `<span class="pegs ${cls}" aria-hidden="true"><i></i><i></i><i></i></span>`;
  const LB_BODY = {
    loading: () => `<div class="state">${pegs("loading-pegs")}<p>Fetching results…</p></div>`,
    empty: () => `<div class="state">${pegs()}<p>Nobody has submitted a result yet. The number to beat is ${WINNER.reductionPct}%.</p></div>`,
    error: () => `<div class="state" data-kind="error">${pegs()}<p><strong>The leaderboard didn’t load.</strong> The fault is on our side. There may be results we can’t show you right now.</p><button type="button" class="btn" data-lb-retry>Try again</button></div>`,
    offline: () => `<div class="state">${pegs()}<span class="stamp">Prototype</span><p>Results come from the live site’s server, which this prototype can’t reach. None are shown here.</p></div>`,
    sample: () => sampleBoard(),
  };
  const setLb = (state) => {
    el("lb-body").innerHTML = LB_BODY[state]();
    el("lb-states").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.state === state)));
  };
  el("lb-states").innerHTML = LB_STATES.map(([k, label]) => `<button type="button" data-state="${k}" aria-pressed="false">${label}</button>`).join("");
  el("lb-states").addEventListener("click", (e) => { const b = e.target.closest("[data-state]"); if (b) setLb(b.dataset.state); });
  const loadLb = () => { setLb("loading"); later(() => setLb("offline"), 700); };
  el("lb-body").addEventListener("click", (e) => { if (e.target.closest("[data-lb-retry]")) loadLb(); });
  let lbLoaded = false;
  lb.addEventListener("toggle", () => { if (lb.open && !lbLoaded) { lbLoaded = true; loadLb(); } });

  return () => { timers.forEach(clearTimeout); timers.clear(); };
}

// ═══ components/labs/LabLeaderboard.tsx, with synthetic rows ════════════════

function sampleBoard() {
  const BEAT = 41.6;
  const rows = [[10000, 5000], [10000, 6000], [10000, 7000]].map(([before, after], i) => ({ i, before, after, pct: ((before - after) / before) * 100 }));
  return `
    <p class="cdl-sample"><span class="stamp" data-s="rev">Sample</span> Synthetic rows that show the layout. These are not real results.</p>
    <div class="table-scroll" tabindex="0" role="region" aria-label="Leaderboard layout with synthetic sample rows">
      <table class="sheet-table cdl-board">
        <thead><tr><th scope="col">#</th><th scope="col">Handle</th><th scope="col">Reduction</th><th scope="col">Before → After</th><th scope="col">Strategy</th><th scope="col">Date</th></tr></thead>
        <tbody>${rows.map((r) => `
          <tr>
            <td>${r.i + 1}</td>
            <th scope="row">sample row</th>
            <td>${r.pct.toFixed(1)}%${r.pct >= BEAT ? ` <span class="stamp" data-s="vrf">beat</span>` : ""}</td>
            <td>${num(r.before)} → ${num(r.after)}</td>
            <td>${r.i === 2 ? "Legacy" : "Verified public"}</td>
            <td>YYYY-MM-DD</td>
          </tr>`).join("")}</tbody>
      </table>
    </div>`;
}

// ═══ components/labs/ContextDietEvidence.tsx ════════════════════════════════

function renderEvidence(diet, bake) {
  const saved = BASELINE.totalChars - AFTER.totalChars;
  const savedPct = ((saved / BASELINE.totalChars) * 100).toFixed(1);
  const pct = (n) => `${((n / BASELINE.totalChars) * 100).toFixed(1)}%`;

  diet.innerHTML = `
    <figcaption>
      <h3 class="t-title">The winner cut ${num(saved)} characters</h3>
      <p class="t-read">That is <strong>${savedPct}%</strong> of the original Lab 001 file, enough to bring it under a ${num(BASELINE.limit)}-character limit. The limit belonged to this run. You don’t need one to use Context Diet.</p>
    </figcaption>
    <div>
      <div class="cdl-bars" style="--limit:${pct(BASELINE.limit)}" role="img" aria-label="Before, ${num(BASELINE.totalChars)} characters, over the ${num(BASELINE.limit)} limit; after the diet ${num(AFTER.totalChars)} characters, ${num(AFTER.headroom)} under the limit.">
        <p class="cdl-bars-limit"><span class="num">Limit ${num(BASELINE.limit)}</span></p>
        <div class="cdl-bar">
          <p class="num"><b>Before</b> <strong>${num(BASELINE.totalChars)}</strong> characters, about ${num(BASELINE.approxTokens)} tokens</p>
          <span class="cdl-bar-track"><i style="width:${pct(BASELINE.limit)}"></i><i class="is-over" style="width:${pct(BASELINE.overBy)}"></i></span>
          <p class="cdl-bar-tag num" data-over>+${num(BASELINE.overBy)} over</p>
        </div>
        <div class="cdl-bar">
          <p class="num"><b>After</b> <strong>${num(AFTER.totalChars)}</strong> characters, about ${num(AFTER.approxTokens)} tokens</p>
          <span class="cdl-bar-track"><i style="width:${pct(AFTER.totalChars)}"></i></span>
          <p class="cdl-bar-tag num" style="--from:min(${pct(AFTER.totalChars)}, 100% - 8rem)">${num(AFTER.headroom)} headroom</p>
        </div>
      </div>
      <p class="cdl-foot">The winning strategy, ${esc(BAKEOFF.winner.title)}, moved detail into ${BAKEOFF.winner.newFileCount} linked files and took the file from ${BASELINE.sectionCount} sections to ${AFTER.sectionCount}.</p>
    </div>`;

  const BAKEOFF_MAX = 50; // a round ceiling above the winner, as in production
  bake.innerHTML = `
    <figcaption>
      <h3 class="t-title">Four strategies, not one rule lost</h3>
      <p class="t-read">Every one was verified <strong>100% faithful</strong> to the file’s 124 rules, so the contest was only about size. Today’s skill also accepts “no change” as an answer, and it keeps compacting rules apart from retiring them, which needs the owner’s approval.</p>
      <p class="cdl-foot">The limit was ${num(BASELINE.limit)} characters. The target was ${num(BAKEOFF.target)}, to leave some headroom.</p>
    </figcaption>
    <table class="sheet-table cdl-bake">
      <thead class="sr-only"><tr><th scope="col">Strategy</th><th scope="col">Reduction %</th><th scope="col">Chars</th><th scope="col">Faithful</th><th scope="col">Limit</th></tr></thead>
      <tbody>${[...BAKEOFF.comparison].sort((a, b) => b.reductionPct - a.reductionPct).map((c) => {
        const win = c.key === BAKEOFF.winnerKey;
        return `
        <tr${win ? ` class="is-win"` : ""}>
          <th scope="row">${esc(c.title)}${win ? ` <span class="stamp" data-s="vrf">winner</span>` : ""}</th>
          <td class="cdl-bake-pct"><b class="num">${c.reductionPct}%</b><span class="meter" data-tone="ink" aria-hidden="true"><i style="--v:${(c.reductionPct / BAKEOFF_MAX) * 100}%"></i></span></td>
          <td>${num(c.charCount)} characters</td>
          <td><span class="cdl-faith">${icon("check")} ${c.faithfulness}% faithful</span></td>
          <td>${c.underTarget ? "under target" : "under limit"}</td>
        </tr>`;
      }).join("")}</tbody>
    </table>`;
}
