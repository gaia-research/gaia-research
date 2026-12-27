// Design system specimen (#system, prototype only). Values are read from the
// live stylesheets (getComputedStyle), records from site data, so the sheet
// cannot drift from the system it documents.

import { data, posts, esc, icon, stamp, statusWord, linkAttrs, whenSettled, prefersReducedMotion } from "../lib.js";

const sentence = (t) => t.charAt(0) + t.slice(1).toLowerCase();

/** Colour tokens and their jobs, grouped as css/tokens.css groups them. */
const COLOURS = [
  ["Paper and ink", [
    ["--paper", "Backlit animation paper: the page."],
    ["--paper-under", "The sheet beneath, seen at edges: code, plates."],
    ["--ink", "Hoodie black: text and rules that matter."],
    ["--ink-2", "Secondary text."],
    ["--ink-3", "Form labels and captions."],
    ["--rule", "The printed form rule."],
  ]],
  ["Milim’s colour model", [
    ["--pink", "Her hair: the lab’s voice, the primary action, verified."],
    ["--pink-deep", "Pink that can carry small text on paper."],
    ["--pink-wash", "Her sheet, pale."],
    ["--blue", "Her eyes: the pencil line. Links, tethers, construction."],
    ["--blue-soft", "Construction lines."],
    ["--blue-wash", "The method sheet."],
    ["--yellow", "Star clips: the check sheet, receipts, notes."],
    ["--yellow-edge", "Rules drawn on yellow."],
  ]],
  ["Sibling rooms, used only inside their own gateway", [
    ["--night", "The Skill Tree scene, lights off."],
    ["--night-2", "The second layer of the night scene."],
    ["--night-ink", "Text on night."],
    ["--night-ink-2", "Secondary text on night."],
    ["--gold", "The Skill Tree."],
    ["--violet", "Skill Heaven."],
    ["--violet-wash", "Skill Heaven’s pale sheet."],
  ]],
  ["Figure colours, inside charts and diagrams", [
    ["--fig-green", "The good outcome."],
    ["--fig-green-soft", "Good outcome, as a mark."],
    ["--fig-green-wash", "Good outcome, as a ground."],
    ["--fig-red", "The cost, the failure."],
    ["--fig-red-soft", "Cost, as a mark."],
    ["--fig-red-wash", "Cost, as a ground."],
    ["--fig-amber", "Attention."],
    ["--fig-violet-soft", "A violet series."],
    ["--fig-rule-strong", "A stronger rule for plots."],
  ]],
];

const GROUNDS = [
  ["field-paper", "Paper", "The default sheet, where most reading happens."],
  ["field-method", "Method", "For how something was measured."],
  ["field-check", "Check", "Review, receipts and the ledger."],
  ["field-milim", "Milim", "Her colour, printed edge to edge."],
  ["field-blush", "Blush", "Her sheet, pale."],
  ["field-heaven", "Heaven", "Skill Heaven’s room."],
  ["field-night", "Night", "The Skill Tree scene, lights off."],
  ["field-ink", "Ink", "Hoodie black, as under the colophon."],
];

const FACES = [
  ["--f-title", "Titles", "Display headings and names."],
  ["--f-form", "Forms and labels", "Controls, navigation, tables, short headings."],
  ["--f-read", "Reading", "Ledes, articles, reports."],
  ["--f-note", "Pencil notes", "A short note in the margin, used sparingly."],
  ["--f-code", "Code", "Code, commands and measured values only."],
];

const BUTTON_GROUNDS = [
  ["field-paper", "On paper"],
  ["field-milim", "On the Milim field, where primary turns ink"],
  ["field-night", "On night, where primary turns gold"],
];
const BUTTON_STATES = [
  ["", "rest"],
  ["is-hover", "hover"],
  ["is-focus", "focus"],
  ["is-pressed", "pressed"],
  ["", "disabled"],
];

const STAMP_LOOK = {
  VRF: "Pink, inked",
  ACT: "Solid blue",
  REV: "Check-sheet yellow",
  WIP: "Method wash",
  PRP: "Blue outline",
  PLN: "Dashed",
};

// ── Contrast, measured from what the browser actually painted ──────────────
const probe = document.createElement("canvas");
probe.width = probe.height = 1;
const paint = probe.getContext("2d", { willReadFrequently: true });
const rgba = (css) => {
  paint.clearRect(0, 0, 1, 1);
  paint.fillStyle = css;
  paint.fillRect(0, 0, 1, 1);
  return paint.getImageData(0, 0, 1, 1).data;
};
const luminance = ([r, g, b]) => {
  const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (fg, bg) => {
  const [a, b] = [luminance(rgba(fg)), luminance(rgba(bg))];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

export default async function init(root) {
  const sys = root.querySelector(".sys");
  const $ = (s) => sys.querySelector(s);
  const slot = (name) => $(`[data-slot="${name}"]`);
  const cleanups = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };
  const rootStyle = getComputedStyle(document.documentElement);
  const token = (name) => rootStyle.getPropertyValue(name).trim();

  // ── 1 · Colour ────────────────────────────────────────────────────────────
  const listed = new Set(COLOURS.flatMap(([, list]) => list.map(([n]) => n)));
  // Any colour added to tokens.css but not described here still shows up.
  const unlisted = [];
  for (const sheet of document.styleSheets) {
    if (!sheet.href?.endsWith("/css/tokens.css")) continue;
    for (const rule of sheet.cssRules) {
      if (rule.selectorText !== ":root") continue;
      for (const prop of rule.style) {
        if (prop.startsWith("--") && !listed.has(prop) && rule.style.getPropertyValue(prop).trim().startsWith("oklch(")) unlisted.push([prop, "Not yet described on this sheet."]);
      }
    }
  }
  const groups = unlisted.length ? [...COLOURS, ["New in tokens.css", unlisted]] : COLOURS;
  slot("swatches").innerHTML =
    groups
      .map(
        ([title, list]) => `
      <h3 class="t-title sys-h3">${esc(title)}</h3>
      <ul class="sys-swatches">
        ${list
          .map(
            ([name, job]) => `
          <li>
            <span class="sys-chip" style="background:var(${name})"></span>
            <code class="sys-name">${name}</code>
            <code class="sys-val">${esc(token(name))}</code>
            <span class="sys-job">${esc(job)}</span>
          </li>`,
          )
          .join("")}
      </ul>`,
      )
      .join("") +
    `<p class="field-hint sys-pegnote">One more token, <code>--peg</code> (<code>${esc(token("--peg"))}</code> resolved), is meant to follow the sheet you are standing on.</p>`;

  slot("grounds").innerHTML = GROUNDS.map(
    ([cls, name, job]) => `
    <div class="sys-ground ${cls}">
      <h4 class="t-title">${name}</h4>
      <p class="t-read" data-probe="text">${esc(job)}</p>
      <p class="sys-second" data-probe="second">A secondary line, for what supports the sentence above.</p>
      <p class="t-label" data-probe="label"><code>.${cls}</code></p>
      <p><a class="link" data-probe="link" href="/research">A link on this ground</a></p>
      <p class="sys-ground-stamps">${stamp("VRF")} <span data-probe="stamp">${stamp("PRP")}</span></p>
      <p class="sys-ratios" data-ratios></p>
    </div>`,
  ).join("");

  sys.querySelectorAll(".sys-ground").forEach((el) => {
    const bg = getComputedStyle(el).backgroundColor;
    const parts = [...el.querySelectorAll("[data-probe]")].map((p) => {
      const key = p.dataset.probe;
      const target = key === "stamp" ? p.querySelector(".stamp") : p;
      const cs = getComputedStyle(target);
      // An outline stamp is see-through; a filled one brings its own ground.
      const own = rgba(cs.backgroundColor)[3] === 255 ? cs.backgroundColor : bg;
      const value = ratio(cs.color, own);
      const names = { text: "text", second: "secondary", label: "label", link: "link", stamp: "outline stamp" };
      return `<span${value < 4.5 ? ' class="low"' : ""}>${names[key]} ${value.toFixed(1)}${value < 4.5 ? ", below 4.5" : ""}</span>`;
    });
    el.querySelector("[data-ratios]").innerHTML = `Contrast to 1: ${parts.join(" · ")}`;
  });

  // ── 2 · Type ──────────────────────────────────────────────────────────────
  slot("faces").innerHTML = FACES.map(([name, role, job]) => {
    const family = token(name).split(",")[0].replace(/"/g, "");
    return `
    <li>
      <span class="sys-aa" style="font-family:var(${name})" aria-hidden="true">Aa</span>
      <span class="sys-face-text">
        <b>${esc(role)}</b>
        <span style="font-family:var(${name})">${esc(family)}</span>
        <span class="sys-job">${esc(job)}</span>
        <code>${name}</code>
      </span>
    </li>`;
  }).join("");

  const voices = [...sys.querySelectorAll("[data-voice]")].map((li) => {
    const meta = document.createElement("p");
    meta.className = "sys-voice-meta";
    meta.innerHTML = `<code>${esc(li.dataset.voice)}</code><span></span>`;
    li.append(meta);
    return { sample: li.firstElementChild, out: meta.lastElementChild };
  });
  const measure = () => {
    voices.forEach(({ sample, out }) => {
      const cs = getComputedStyle(sample.querySelector("code") ?? sample);
      const size = parseFloat(cs.fontSize);
      const leading = parseFloat(cs.lineHeight);
      out.textContent = `${+size.toFixed(1)}px${leading ? ` / ${+(leading / size).toFixed(2)}` : ""} · weight ${cs.fontWeight}`;
    });
    slot("viewport").textContent = `${document.documentElement.clientWidth}px wide`;
  };
  measure();
  on(window, "resize", measure);

  // ── 3 · Parts ─────────────────────────────────────────────────────────────
  slot("radii").innerHTML = ["--r-chip", "--r-sheet", "--r-frame", "--r-pill"]
    .map((n) => `<li><i style="border-radius:var(${n})"></i><code>${n}</code><code>${esc(token(n))}</code></li>`)
    .join("");
  slot("lifts").innerHTML = [["--lift-slip", "Slips and notes"], ["--lift-sheet", "Sheets"], ["--lift-cel", "Milim, the cel"]]
    .map(([n, use]) => `<li><i ${n === "--lift-cel" ? `style="filter:var(${n})"` : `style="box-shadow:var(${n})"`}></i><code>${n}</code><span class="sys-job">${use}</span></li>`)
    .join("");
  slot("space").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((i) => `<li><code>--s-${i}</code><i style="width:var(--s-${i})"></i><code>${esc(token(`--s-${i}`))}</code></li>`)
    .join("");

  const arrow = icon("arrow");
  slot("buttons").innerHTML = BUTTON_GROUNDS.map(([ground, title]) => {
    const rows = [["btn", ".btn", "Read"], ["btn btn-primary", ".btn-primary", "Open"]];
    if (ground === "field-paper") rows.push(["btn btn-ink", ".btn-ink", "Play"]);
    return `
    <div class="sys-btnground ${ground}">
      <p class="t-label">${esc(title)}</p>
      ${rows
        .map(
          ([cls, name, label]) => `
        <div class="sys-btnrow">
          <code>${name}</code>
          <ul>
            ${BUTTON_STATES.map(
              ([mod, state]) => `
              <li><button type="button" class="${cls} ${mod}"${state === "disabled" ? " disabled" : ""}>${label} ${arrow}</button><span class="t-label">${state}</span></li>`,
            ).join("")}
          </ul>
        </div>`,
        )
        .join("")}
    </div>`;
  }).join("");

  slot("stamps").innerHTML =
    Object.keys(data.statusText)
      .map((k) => `<li>${stamp(k)}<span class="t-label">${esc(statusWord(k))}. ${esc(STAMP_LOOK[k] ?? "Plain outline")}</span></li>`)
      .join("") +
    `<li><span class="stamp" data-s="dep"><b>DEP</b></span><span class="t-label">Reserved for a pending status. Not in the site data yet.</span></li>`;

  const entries = data.researchEntries;
  const count = (key) => entries.filter((e) => e.status === key).length;
  slot("tblock").innerHTML = `
    <dl class="tblock">
      <dt>On the ledger</dt><dd class="num">${entries.length} studies</dd>
      <dt>Verified</dt><dd class="num">${count("VRF")}</dd>
      <dt>Index</dt><dd><a href="/research">Research</a></dd>
    </dl>`;

  const receipt = entries.find((e) => e.status === "VRF") ?? entries[0];
  const slip = (mod, tag = "a") => `
    <${tag} class="slip ${mod}" ${tag === "a" ? linkAttrs(receipt.href) : ""}>
      ${stamp(receipt.status)}
      <strong>${esc(receipt.shortName ?? receipt.title)}</strong>
      <span>${esc(sentence(receipt.type))}</span>
      <span class="slip-foot">${esc(receipt.action)} ${icon("arrow")}</span>
    </${tag}>`;
  slot("slips").innerHTML = [["", "rest"], ["is-hover", "hover"], ["is-focus", "focus"]]
    .map(([mod, state]) => `<figure class="sys-spec">${slip(mod)}<figcaption><code>a.slip</code>, ${state}</figcaption></figure>`)
    .join("");

  const art = posts.find((p) => p.image);
  slot("plate").innerHTML = art
    ? `<div class="plate post-plate"><img src="${esc(art.image.src.src)}" width="${art.image.src.width}" height="${art.image.src.height}" alt="${esc(art.image.alt)}" loading="lazy" decoding="async"></div>
       <figcaption><code>.plate</code> from the post <a class="link" href="${esc(art.href)}">${esc(art.title)}</a></figcaption>`
    : "";

  slot("ledger-rows").innerHTML = entries
    .slice(0, 5)
    .map(
      (e) => `
      <tr>
        <th scope="row"><a ${linkAttrs(e.href)}>${esc(e.shortName ?? e.title)}</a></th>
        <td>${esc(sentence(e.type))}</td>
        <td>${stamp(e.status)}</td>
      </tr>`,
    )
    .join("");

  const skill = data.skills.find((s) => s.name === "cost") ?? data.skills[0];
  const cmd = (mod, attrs, label, name = skill.name) => `
    <div class="cmd">
      <code tabindex="0">${esc(skill.installCmd)}</code>
      <button type="button" class="${mod}" ${attrs} aria-label="Copy the install command for ${esc(name)}">${icon(label === "Copied" ? "check" : "copy")}<span data-copy-label>${label}</span></button>
    </div>`;
  slot("commands").innerHTML = [
    ["Rest: press Copy to see it work", cmd("", `data-copy="${esc(skill.installCmd)}"`, "Copy")],
    ["Hover", cmd("is-hover", "", "Copy")],
    ["Focus", cmd("is-focus", "", "Copy")],
    ["Done", cmd("", 'data-done="true"', "Copied")],
  ]
    .map(([cap, html]) => `<figure class="sys-spec">${html}<figcaption>${cap}</figcaption></figure>`)
    .join("");

  // Tabs: roving focus, arrows, Home and End.
  const tabSkills = data.skills.slice(0, 3);
  const tabsEl = slot("tabs");
  tabsEl.innerHTML = `
    <div class="tabs" role="tablist" aria-label="Three installable skills">
      ${tabSkills.map((s, i) => `<button type="button" role="tab" id="sys-tab-${i}" aria-controls="sys-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(s.name)}</button>`).join("")}
    </div>
    ${tabSkills
      .map(
        (s, i) => `
      <div class="sys-panel" role="tabpanel" id="sys-panel-${i}" aria-labelledby="sys-tab-${i}" tabindex="0"${i ? " hidden" : ""}>
        ${stamp(s.status)}
        <p class="t-read">${esc(s.blurb)}</p>
        <a class="go out" href="${esc(s.repoUrl)}" target="_blank" rel="noreferrer"><span>Repo</span> ${icon("out")}</a>
      </div>`,
      )
      .join("")}`;
  const tabs = [...tabsEl.querySelectorAll('[role="tab"]')];
  const select = (i, focus) => {
    tabs.forEach((t, j) => {
      t.setAttribute("aria-selected", String(i === j));
      t.tabIndex = i === j ? 0 : -1;
      tabsEl.querySelector(`#sys-panel-${j}`).hidden = i !== j;
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", (e) => {
      const n = tabs.length;
      const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next, true);
    });
  });

  // The invalid field recovers as soon as it reads owner/repository.
  const bad = $("#sys-in-bad");
  const badMsg = $("#sys-in-bad-msg");
  bad.addEventListener("input", () => {
    const ok = /^[\w.-]+\/[\w.-]+$/.test(bad.value.trim());
    bad.setAttribute("aria-invalid", String(!ok));
    badMsg.className = ok ? "field-hint" : "field-error";
    badMsg.textContent = ok ? "That reads as owner/repository." : "Add the owner, as in gaia-research/skill-cost.";
  });

  const seg = slot("seg");
  const segOut = slot("seg-out");
  const showSeg = (btn) => {
    seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const key = { Verified: "VRF", Experimental: "WIP" }[btn.textContent.trim()];
    const n = key ? count(key) : entries.length;
    segOut.textContent = `${n} of ${entries.length} studies`;
  };
  seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) showSeg(b); });
  showSeg(seg.querySelector('[aria-pressed="true"]'));

  slot("meters").innerHTML = [["VRF", "pink"], ["WIP", ""], ["PRP", "ink"]]
    .map(([key, tone]) => {
      const n = count(key);
      const label = `${sentence(data.statusText[key])}: ${n} of ${entries.length} studies`;
      return `
      <li>
        <p>${esc(label)}</p>
        <div class="meter" ${tone ? `data-tone="${tone}"` : ""} role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${entries.length}" aria-valuenow="${n}"><i style="--v:${((n / entries.length) * 100).toFixed(1)}%"></i></div>
        <p class="t-label">${tone ? `<code>data-tone="${tone}"</code>` : "Default tone"}</p>
      </li>`;
    })
    .join("");

  // ── 4 · States ────────────────────────────────────────────────────────────
  const retryOut = slot("retry-out");
  $('[data-act="retry"]').addEventListener("click", () => { retryOut.textContent = "Specimen only: there is nothing to reload."; });

  const toastHost = slot("toast");
  let toastTimer = 0;
  $('[data-act="toast"]').addEventListener("click", () => {
    clearTimeout(toastTimer);
    toastHost.innerHTML = `<p class="toast">Saved. This line leaves by itself.</p>`;
    toastTimer = setTimeout(() => { toastHost.innerHTML = ""; }, 2800);
  });
  cleanups.push(() => clearTimeout(toastTimer));

  slot("light-receipt").innerHTML = slip("");
  const lightNow = slot("light-now");
  const sayLight = () => {
    lightNow.textContent = document.documentElement.dataset.light === "off"
      ? "Show the work is off: the tether and receipt are lifted away."
      : "Show the work is on. Use the switch in the header to turn it off.";
  };
  sayLight();
  on(window, "proto:light", sayLight);

  const stage = $(".sys-light");
  const svg = $(".sys-light-tether");
  const from = stage.querySelector(".tether-from");
  const to = stage.querySelector(".sys-light-receipt .slip");
  const draw = () => {
    const box = stage.getBoundingClientRect();
    if (!box.width) return;
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const rects = from.getClientRects();
    const a = rects[rects.length - 1];
    const b = to.getBoundingClientRect();
    const beside = b.left > box.left + box.width / 2 - 1;
    let d, sx, sy, ex, ey;
    if (beside) {
      sx = a.right - box.left + 14; sy = a.top + a.height * 0.56 - box.top;
      ex = b.left - box.left - 3; ey = b.top - box.top + Math.min(30, b.height / 2);
      const mid = (ex - sx) / 2;
      d = `M${sx} ${sy} C${sx + mid} ${sy}, ${ex - mid} ${ey}, ${ex} ${ey}`;
    } else {
      // Stacked: drop from under the claim to the top of the slip.
      sx = a.left - box.left + Math.min(a.width / 2, 60); sy = a.bottom - box.top + 4;
      ex = sx; ey = b.top - box.top - 4;
      d = `M${sx} ${sy} L${ex} ${ey}`;
    }
    svg.innerHTML = `<path d="${d}" pathLength="1"/><circle cx="${sx}" cy="${sy}" r="3.5"/><circle cx="${ex}" cy="${ey}" r="3.5"/>`;
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(draw));
  ro.observe(stage);
  cleanups.push(() => ro.disconnect());
  whenSettled(draw);

  // ── 5 · Motion ────────────────────────────────────────────────────────────
  slot("press").innerHTML = stamp("VRF");
  slot("motion-tokens").innerHTML = ["--ease", "--d-1", "--d-2", "--d-3"]
    .map((n) => `<dt><code>${n}</code></dt><dd><code>${esc(token(n))}</code></dd>`)
    .join("");
  if (prefersReducedMotion()) slot("motion-note").textContent = "Your system asks for reduced motion, so Play leaves each sample at rest.";
  sys.querySelectorAll("[data-play]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = sys.querySelector(`[data-motion="${btn.dataset.play}"]`);
      el.classList.remove("is-playing");
      el.getBoundingClientRect(); // restart the animation from its first frame
      el.classList.add("is-playing");
    });
  });

  // ── The section index follows the reader ──────────────────────────────────
  const links = [...sys.querySelectorAll(".sys-index a")];
  const targets = links.map((a) => sys.querySelector(a.getAttribute("href")));
  let frame = 0;
  const follow = () => {
    frame = 0;
    let current = 0;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top < 140) current = i; });
    links.forEach((a, i) => {
      if (i === current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };
  on(window, "scroll", () => { frame ||= requestAnimationFrame(follow); }, { passive: true });
  cleanups.push(() => cancelAnimationFrame(frame));
  follow();

  return () => cleanups.forEach((fn) => fn());
}
