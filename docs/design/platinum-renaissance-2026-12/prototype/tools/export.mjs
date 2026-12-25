// Static export of the prototype. Nothing here ships to production.
//
// Writes a self-contained copy of the prototype that can be published on a host
// with an unknown base URL and a strict content security policy:
//
//   .export/site/          the files, in the URL layout tools/serve.mjs presents
//   .export/manifest.json  [{ as, path, bytes }], index.html first
//   .export/batch-N.json   the same entries, at most 200 files / 55 MB each
//
// Usage (from the prototype directory; run tools/build.mjs first, this script
// only reads .build/):
//
//   node tools/export.mjs              export
//   node tools/export.mjs --verify     export, then crawl it from a nested base path
//   node tools/export.mjs --verify --csp    ...with a strict CSP header (diagnostic)
//   node tools/export.mjs --fresh      ignore the cached crawl
//   node tools/export.mjs --dev-url=http://localhost:4173   (default)
//
// Which files go in: the union of (a) a Playwright crawl of every route of the
// dev server and (b) a static scan of the prototype's HTML/CSS/JS and .build/.
// The crawl needs the dev server (node tools/serve.mjs) and Playwright. Its
// result is cached in .export/crawl-cache.json and reused only while no input
// file has changed. The script deletes and rebuilds .export/ on every run.
//
// Edits made to the EXPORTED copy only (never to the sources):
//   1. views/*.html are inlined into js/partials.js and loadPartial() in
//      js/app.js reads from it, so no HTML fragment is fetched;
//   2. PDFs are not shipped: "reports/….pdf" points at the live site;
//   3. the compaction report starts on its web view, not the PDF frame, so no
//      frame loads from another host before a click;
//   4. the Rive runtime loses its CDN fallback for the wasm file, so a failed
//      local load cannot reach another host;
//   5. video stills are links that open YouTube in a new tab, because a host
//      may refuse frames from other sites;
//   6. Milim's .riv file travels as text in a module, because a host may not
//      serve that file type.
// Each edit matches the expected source text and fails the run if it is gone.
//
// The content security policy the export needs, at minimum, is POLICY below
// ('wasm-unsafe-eval' and img-src blob: are both for the Rive character).

import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import {
  copyFileSync, createReadStream, existsSync, mkdirSync, readdirSync, readFileSync,
  rmSync, statSync, writeFileSync,
} from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PROTO = resolve(HERE, "..");
const REPO = resolve(PROTO, "../../../..");
const BUILD = join(PROTO, ".build");
const EXPORT = join(PROTO, ".export");
const SITE = join(EXPORT, "site");
const CACHE = join(EXPORT, "crawl-cache.json");

const args = process.argv.slice(2);
const FRESH = args.includes("--fresh");
const VERIFY = args.includes("--verify");
const CSP = args.includes("--csp");
const DEV = (args.find((a) => a.startsWith("--dev-url="))?.slice(10) || "http://localhost:4173").replace(/\/+$/, "");

const LIVE = "https://research.gaiaskilltree.com/";
const VERIFY_PORT = Number(process.env.VERIFY_PORT || 4199);
const VERIFY_BASE = "/some/nested/base/";
const MAX_FILE = 30 * 1000 * 1000;
const BATCH_FILES = 200;
const BATCH_BYTES = 55 * 1000 * 1000;
const NEVER = new Set([".pdf", ".tex", ".map"]);

// The URL layout of tools/serve.mjs.
const MOUNTS = [
  ["build/", BUILD],
  ["assets/", join(REPO, "public/assets")],
  ["milim/", join(REPO, "public/milim")],
  ["rive/", join(REPO, "public/rive")],
  ["reports/", join(REPO, "public/reports")],
  ["generated/", join(REPO, "assets/generated")],
  ["katex/", join(REPO, "node_modules/katex/dist")],
  ["katex-md/", join(REPO, "node_modules/rehype-katex/node_modules/katex/dist")],
  ["brand/", join(REPO, "assets/brand")],
  ["", PROTO],
];

const fail = (msg) => {
  console.error(`export failed: ${msg}`);
  process.exit(1);
};

{
  const served = [...readFileSync(join(HERE, "serve.mjs"), "utf8").matchAll(/\[\s*"\/([^"]*)",\s*(?:join|PROTO)/g)].map((m) => m[1]);
  const here = MOUNTS.map(([p]) => p);
  if (served.slice().sort().join() !== here.slice().sort().join())
    fail(`tools/serve.mjs mounts [${served}] differ from the export's [${here}]`);
}
if (!existsSync(join(BUILD, "site-data.js")) || !existsSync(join(BUILD, "islands")))
  fail(".build/ is missing; run node tools/build.mjs first");

/** Disk file for a site-relative URL path, or null. */
function diskOf(url) {
  for (const [prefix, root] of MOUNTS) {
    if (!url.startsWith(prefix)) continue;
    const file = resolve(root, url.slice(prefix.length) || "index.html");
    if (!file.startsWith(root + sep)) return null;
    try { return statSync(file).isFile() ? file : null; } catch { return null; }
  }
  return null;
}

function walk(dir, skip = () => false) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (skip(e.name)) continue;
    if (e.isDirectory()) out.push(...walk(p, skip));
    else if (e.isFile()) out.push(p);
  }
  return out;
}

const posix = (p) => p.split(sep).join("/");
const buildTemp = (name) => name.startsWith("_") || name === "islands.next" || name === "islands.old" || name.startsWith(".");

/** Files that always go in: [url, disk]. */
function baseFiles() {
  const out = [["index.html", join(PROTO, "index.html")]];
  for (const dir of ["css", "js", "fonts", "views"])
    for (const f of walk(join(PROTO, dir), (n) => n.startsWith("."))) out.push([posix(relative(PROTO, f)), f]);
  for (const f of walk(BUILD, buildTemp)) out.push(["build/" + posix(relative(BUILD, f)), f]);
  return out;
}

// ── Static scan ──────────────────────────────────────────────────────────────

const TEXT = new Set([".html", ".css", ".js", ".mjs", ".json", ".svg"]);
const REF = /(?<![\w.\-/:])(?:\.\/|\/)?((?:assets|generated|milim|rive|reports|brand|katex|katex-md)\/[A-Za-z0-9_\-./%@+]*?\.[A-Za-z0-9]{2,5})(?![A-Za-z0-9_\-/]|\.[A-Za-z0-9])/g;

function cssUrls(url, text) {
  const out = [];
  for (const m of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
    const ref = m[2];
    if (/^(data:|https?:|#|\/\/)/.test(ref)) continue;
    out.push(new URL(ref, "http://x/" + url).pathname.slice(1));
  }
  return out;
}

function staticScan() {
  const found = new Set();
  for (const [url, file] of baseFiles()) {
    if (!TEXT.has(extname(file))) continue;
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(REF)) found.add(decodeURIComponent(m[1]));
    if (file.endsWith(".css")) for (const u of cssUrls(url, text)) found.add(decodeURIComponent(u));
  }
  // KaTeX: each stylesheet, and only the woff2 fonts it names.
  for (const dir of ["katex", "katex-md"]) {
    const url = `${dir}/katex.min.css`;
    const file = diskOf(url);
    if (!file) fail(`${url} not found (npm ci at the repository root)`);
    found.add(url);
    for (const u of cssUrls(url, readFileSync(file, "utf8"))) if (u.endsWith(".woff2")) found.add(u);
  }
  return found;
}

// ── Browser ──────────────────────────────────────────────────────────────────

function playwright() {
  const froms = [
    process.env.PLAYWRIGHT_FROM,
    join(REPO, "package.json"),
    "/tmp/claude-0/s/812142518365/scratchpad/tools/x.js",
    "/opt/node-tools/x.js",
  ].filter(Boolean);
  for (const from of froms) {
    try { return createRequire(from)("playwright"); } catch { /* try the next */ }
  }
  fail("Playwright not found; set PLAYWRIGHT_FROM to a file that can require('playwright')");
}

const REPORTS = [
  "agent-playbook", "agent-role-intelligence", "ci-churn", "context-compaction-phase-2", "cost",
  "hh-benchmark", "hh-benchmark-claims", "hh-benchmark-demo", "nova-skill-evaluations",
  "orchestration-guide", "parallel-scouting",
];

async function routes() {
  const { default: data } = await import(pathToFileURL(join(BUILD, "site-data.js")).href);
  return [
    "home", "about", "research", "blog", "labs", "mcp", "labs-context-diet", "labs-infinite-skill-craft",
    "labs-supabase", "system", "no-such-sheet",
    ...data.blogPosts.map((p) => "blog-" + p.href.split("/").filter(Boolean).pop()),
    ...REPORTS.map((s) => "research-" + s),
  ];
}

const SIZES = [
  { label: "1440x900", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { label: "390x844", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scrollThrough(page) {
  for (let y = 0, i = 0; i < 400; i++) {
    const [height, view] = await page.evaluate((top) => {
      window.scrollTo({ top, behavior: "instant" });
      return [document.documentElement.scrollHeight, window.innerHeight];
    }, y);
    await sleep(90);
    if (y + view >= height) break;
    y += Math.round(view * 0.7);
  }
}

async function clickEach(page, selector, log, label) {
  const all = page.locator(selector);
  const n = await all.count();
  let done = 0;
  for (let i = 0; i < n; i++) {
    const el = all.nth(i);
    if (!(await el.isVisible())) continue;
    try {
      await el.click({ timeout: 4000 });
      done++;
      await sleep(350);
    } catch (err) {
      log.problems.push(`${label}: click ${i} failed: ${err.message.split("\n")[0]}`);
    }
  }
  log.actions.push(`${label}: ${done} clicks`);
  if (!done) log.problems.push(`${label}: nothing clickable for ${selector}`);
}

async function interact(route, page, idle, log) {
  if (route === "home") {
    await sleep(4000);
    for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, 150); await sleep(150); }
    await sleep(2000);
    const pet = await page.locator(".gaia-web-pet").count();
    log.actions.push(`home: waited, scrolled to y=${await page.evaluate(() => Math.round(scrollY))}, companion=${pet}`);
    if (!pet) log.problems.push("home: companion did not mount");
  }
  if (route === "blog-the-right-to-ship") {
    await clickEach(page, "main .rlh-btn", log, "ship play/pause/step");
    await clickEach(page, "main .rlh-tab", log, "ship tabs");
    await clickEach(page, "main .rlh-btn:has-text('Play'), main .rlh-btn:has-text('Pause')", log, "ship play/pause again");
  }
  if (route === "research-orchestration-guide") {
    await clickEach(page, "main [role=tab]", log, "guide tabs");
  }
  if (route === "labs-infinite-skill-craft") {
    // The game opens on its board; the welcome is behind "How to play".
    if (await page.locator("dialog[open]").count()) log.problems.push("craft: a dialog covers the board on arrival");
    await page.locator("main button:has-text('How to play'):visible").first().click({ timeout: 4000 }).catch(() => log.problems.push("craft: no How to play button"));
    if (!(await page.locator("dialog[open]").count())) log.problems.push("craft: How to play opened nothing");
    await page.keyboard.press("Escape");
    let clicked = 0;
    for (const skill of ["/prompt", "/code"]) {
      const b = page.locator(`main button[aria-label="Drop ${skill} onto the canvas"]:visible`).first();
      if (await b.count()) { await b.click({ timeout: 4000 }).then(() => clicked++, () => {}); await sleep(600); }
    }
    log.actions.push(`craft starter skills: ${clicked} clicks`);
    if (clicked < 2) log.problems.push("craft: could not click two starter skills");
  }
  if (route === "blog-agentskills-io-standard" || route === "blog-the-right-to-ship") {
    const gifs = page.locator('main img[src$=".gif"]');
    const n = await gifs.count();
    for (let i = 0; i < n; i++) await gifs.nth(i).scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {});
    await idle();
    log.actions.push(`${route}: ${n} GIF(s) scrolled into view`);
    const toggle = page.locator("main button.gif-toggle:visible, main button:visible:text-is('Pause GIF')").first();
    if (await toggle.count()) { await toggle.click({ timeout: 4000 }); await sleep(400); await toggle.click({ timeout: 4000 }).catch(() => {}); }
    if (!n) log.problems.push(`${route}: no GIF found`);
  }
}

/** Crawl every route at both sizes. `base` ends with "/". */
async function crawl(base, label, { extra = [] } = {}) {
  const { chromium } = playwright();
  const browser = await chromium.launch();
  const origin = new URL(base).origin;
  const basePath = new URL(base).pathname;
  const out = {
    paths: new Set(), outside: new Set(), failed: new Set(), errors: new Set(), external: new Set(),
    console: new Set(), problems: [], actions: [], links: new Set(), cancelled: new Set(), leaving: new Set(), runs: 0,
  };
  const names = [...(await routes()), ...extra];
  const queue = SIZES.flatMap((size) => names.map((route) => ({ route, size })));

  async function visit({ route, size }) {
    const at = `[${size.label} ${route}]`;
    const context = await browser.newContext({ viewport: size.viewport, deviceScaleFactor: size.deviceScaleFactor });
    const page = await context.newPage();
    let inflight = 0, last = Date.now(), closing = false;
    const answered = new Set();
    const idle = async () => {
      const start = Date.now();
      while (Date.now() - start < 12000) {
        if (inflight <= 0 && Date.now() - last > 600) return;
        await sleep(100);
      }
    };
    const own = (u) => u.startsWith(origin + "/");
    context.on("request", (r) => {
      inflight++; last = Date.now();
      const u = r.url();
      if (/^https?:/.test(u) && !own(u)) out.external.add(`${u} ${at}`);
    });
    context.on("requestfinished", () => { inflight--; last = Date.now(); });
    context.on("requestfailed", (r) => {
      inflight--; last = Date.now();
      if (closing) return;
      const line = `${r.url().slice(0, 200)} ${r.failure()?.errorText} ${at}`;
      // A browser drops a media transfer it has read enough of (or cannot
      // decode). That is not a failure of the file if the server answered it.
      const media = r.resourceType() === "media" && r.failure()?.errorText === "net::ERR_ABORTED" && answered.has(r.url());
      (media ? out.cancelled : out.failed).add(line);
    });
    context.on("response", (res) => {
      const u = res.url();
      if (!own(u)) return;
      if (res.status() < 400) answered.add(u);
      const path = decodeURIComponent(new URL(u).pathname);
      if (res.status() >= 400) out.errors.add(`${res.status()} ${path} ${at}`);
      else if (path.startsWith(basePath)) out.paths.add(path.slice(basePath.length) || "index.html");
      else out.outside.add(path);
    });
    page.on("console", (m) => { if (m.type() === "error") out.console.add(`${m.text().slice(0, 300)} ${at}`); });
    page.on("pageerror", (e) => out.console.add(`${String(e.message).slice(0, 300)} ${at}`));

    try {
      const isFile = route.endsWith(".html");
      await page.goto(isFile ? base + route : `${base}#${route}`, { waitUntil: "load", timeout: 45000 });
      if (!isFile) {
        await page.waitForFunction(() => {
          const m = document.getElementById("main");
          return m && m.children.length > 0 && !m.hasAttribute("aria-busy");
        }, null, { timeout: 45000 });
      }
      await idle();
      await interact(route, page, idle, out);
      await scrollThrough(page);
      await idle();
      // Videos: ask for their first bytes, so the file itself is exercised.
      await page.evaluate(() => Promise.all([...document.querySelectorAll("video")].map((v) => new Promise((done) => {
        v.preload = "auto";
        if (v.readyState >= 1) return done();
        v.addEventListener("loadedmetadata", done, { once: true });
        setTimeout(done, 5000);
        // No v.load(): it would cancel the transfer that "preload" just began.
      }))));
      await idle();
      const state = await page.evaluate(() => ({
        broken: [...document.images].filter((i) => i.getAttribute("src") && i.complete && !i.naturalWidth).map((i) => i.getAttribute("src")),
        failedSheet: document.body.textContent.includes("This sheet failed to load"),
        links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"))
          .filter((h) => !/^([a-z][a-z0-9+.-]*:|#|\/(?!reports\/|assets\/))/i.test(h)),
      }));
      for (const src of state.broken) out.problems.push(`broken image ${src} ${at}`);
      if (state.failedSheet) out.problems.push(`sheet failed to load ${at}`);
      for (const h of state.links) {
        const url = new URL(h.replace(/^\//, ""), base).href.split("#")[0];
        if (url.startsWith(base)) out.links.add(url);
        else out.leaving.add(`"${h}" on ${route}`);
      }
      out.runs++;
    } catch (err) {
      out.problems.push(`${at} ${err.message.split("\n")[0]}`);
    }
    closing = true;
    await context.close();
  }

  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < queue.length) {
      const job = queue[next++];
      await visit(job);
      process.stdout.write(`\r${label}: ${next}/${queue.length} page loads   `);
    }
  }));
  process.stdout.write("\n");

  // Local files the pages link to (opened only on a click) must exist too.
  for (const url of out.links) {
    const res = await fetch(url, { method: "HEAD" });
    if (res.status >= 400) out.errors.add(`${res.status} ${new URL(url).pathname} [linked]`);
    else out.paths.add(decodeURIComponent(new URL(url).pathname).slice(basePath.length) || "index.html");
  }
  await browser.close();
  out.routes = names.length;
  return out;
}

// ── Export ───────────────────────────────────────────────────────────────────

function fingerprint() {
  const h = createHash("sha1");
  const files = [...baseFiles().map(([, f]) => f), fileURLToPath(import.meta.url), join(HERE, "serve.mjs")];
  for (const f of files.sort()) {
    const s = statSync(f);
    h.update(`${f}\0${s.size}\0${s.mtimeMs}\n`);
  }
  return h.digest("hex");
}

const print = (title, items, max = 40) => {
  const list = [...items];
  console.log(`${title}: ${list.length}`);
  for (const i of list.slice(0, max)) console.log("  " + i);
  if (list.length > max) console.log(`  … ${list.length - max} more`);
};

async function discover(key) {
  if (!FRESH && existsSync(CACHE)) {
    const cached = JSON.parse(readFileSync(CACHE, "utf8"));
    if (cached.key === key) {
      console.log("crawl: inputs unchanged, using the cached asset list (--fresh to redo)");
      return cached;
    }
  }
  try { await fetch(DEV + "/"); } catch { fail(`dev server not reachable at ${DEV} (node tools/serve.mjs)`); }
  const got = await crawl(DEV + "/", "discovery crawl (dev server)");
  print("  dev server HTTP errors", got.errors);
  print("  dev server failed requests", got.failed);
  print("  dev server console errors", got.console);
  print("  dev crawl problems", got.problems);
  print("  dev server requests to other hosts", got.external);
  return { key, paths: [...got.paths].sort() };
}

function copyInto(url, file) {
  const to = join(SITE, url);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(file, to);
}

/** Replace exactly one occurrence of `from` (string or RegExp) in an exported file, or fail. */
function patch(url, from, to, why) {
  const file = join(SITE, url);
  const text = readFileSync(file, "utf8");
  const count = typeof from === "string" ? text.split(from).length - 1 : [...text.matchAll(new RegExp(from, "g"))].length;
  if (count !== 1) fail(`${why}: expected the source text once in ${url}, found it ${count} times:\n${from}`);
  writeFileSync(file, text.replace(from, () => to));
  console.log(`patched ${url}: ${why}`);
}

const LOAD_PARTIAL = `const partials = new Map();
async function loadPartial(view) {
  if (!partials.has(view)) {
    partials.set(view, fetch(\`views/\${view}.html\`).then((r) => {
      if (!r.ok) throw new Error(\`views/\${view}.html: \${r.status}\`);
      return r.text();
    }));
  }
  return partials.get(view);
}
`;

const LOAD_PARTIAL_STATIC = `import { PARTIALS } from "./partials.js"; // export: views are inlined
async function loadPartial(view) {
  if (!Object.hasOwn(PARTIALS, view)) throw new Error(\`views/\${view}.html is not in the export\`);
  return PARTIALS[view];
}
`;

function rewrite() {
  // 1. View partials.
  const views = Object.fromEntries(
    readdirSync(join(SITE, "views")).filter((f) => f.endsWith(".html")).sort()
      .map((f) => [f.slice(0, -5), readFileSync(join(SITE, "views", f), "utf8")]),
  );
  writeFileSync(join(SITE, "js/partials.js"), `// GENERATED by tools/export.mjs from views/*.html.\nexport const PARTIALS = ${JSON.stringify(views)};\n`);
  patch("js/app.js", LOAD_PARTIAL, LOAD_PARTIAL_STATIC, "loadPartial reads js/partials.js instead of fetching");

  // The fragments themselves are no longer needed, and a host may refuse HTML without a head.
  rmSync(join(SITE, "views"), { recursive: true });

  // 5. A host may refuse frames from other sites, so a video still is a link
  //    that opens YouTube in a new tab instead of a player that loads in place.
  patch("js/views/read.js", `    const facade = document.createElement("button");
    facade.type = "button";
`, `    const facade = document.createElement("a");
    facade.href = "https://www.youtube.com/watch?v=" + new URL(src).pathname.split("/").pop();
    facade.target = "_blank";
    facade.rel = "noreferrer";
`, "video stills are links");
  patch("js/views/read.js", "Plays from YouTube. Nothing loads from there until you press play.", "Opens on YouTube in a new tab.", "video stills say what they do");
  patch("js/views/read.js", `    facade.addEventListener("click", () => {
      const live = frame.cloneNode();`, `    if (false) facade.addEventListener("click", () => {
      const live = frame.cloneNode();`, "video stills do not swap in a frame");

  // 6. A host may not serve .riv files, so the character's file travels as
  //    text in a module and is handed to the runtime's own fetch call.
  const rivs = walk(join(SITE, "milim")).filter((f) => f.endsWith(".riv"));
  if (rivs.length !== 1) fail(`expected one .riv file in the export, found ${rivs.length}`);
  writeFileSync(join(SITE, "milim/milim-riv.js"), `// GENERATED by tools/export.mjs from ${posix(relative(SITE, rivs[0]))}.\nexport default "${readFileSync(rivs[0]).toString("base64")}";\n`);
  rmSync(rivs[0]);
  writeFileSync(join(SITE, "js/riv-fetch.js"), `// GENERATED by tools/export.mjs. Answers the character runtime's request for its .riv file from milim/milim-riv.js.
const pass = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url = String(input?.url ?? input);
  if (!/\\.riv(\\?|$)/.test(url)) return pass(input, init);
  const { default: text } = await import("../milim/milim-riv.js");
  return new Response(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), { status: 200, headers: { "content-type": "application/octet-stream" } });
};
`);
  patch("index.html", `<script type="module" src="js/app.js"></script>`, `<script type="module" src="js/riv-fetch.js"></script>\n<script type="module" src="js/app.js"></script>`, "the .riv file travels as text");

  // 2. PDFs live on the live site.
  const pdf = /(?<![\w.\-/:])(?:\.\/|\/)?(reports\/[A-Za-z0-9_\-./%]+?\.pdf)(?![A-Za-z0-9])/g;
  const texts = walk(SITE).filter((f) => TEXT.has(extname(f)));
  const rewrites = new Map();
  for (const file of texts) {
    const text = readFileSync(file, "utf8");
    const next = text.replace(pdf, (m, path) => {
      const k = `${posix(relative(SITE, file))}: "${m}" -> "${LIVE}${path}"`;
      rewrites.set(k, (rewrites.get(k) ?? 0) + 1);
      return LIVE + path;
    });
    if (next !== text) writeFileSync(file, next);
  }
  print("PDF references rewritten", [...rewrites].map(([k, n]) => `${k} (×${n})`));

  // 4. No CDN fallback in the Rive runtime.
  let rive = 0;
  for (const file of texts.filter((f) => extname(f) === ".js")) {
    if (!readFileSync(file, "utf8").includes("wasmFallbackURL=")) continue;
    patch(posix(relative(SITE, file)),
      /\.wasmFallbackURL="https:\/\/cdn\.jsdelivr\.net\/npm\/"\.concat\([\w$]+\.name,"@"\)\.concat\([\w$]+\.version,"\/rive_fallback\.wasm"\)/,
      ".wasmFallbackURL=null", "Rive runtime no longer falls back to a CDN for its wasm");
    rive++;
  }
  if (!rive) fail("the Rive runtime chunk was not found, so its CDN fallback could not be removed");

  // 3. No frame from another host before a click.
  for (const file of texts.filter((f) => posix(relative(SITE, f)).startsWith("build/"))) {
    if (extname(file) !== ".js" || !readFileSync(file, "utf8").includes("latex-pdf-frame")) continue;
    patch(posix(relative(SITE, file)), 'useState)("pdf-embed")', 'useState)("web-view")',
      "compaction report starts on Web View; the PDF frame mounts only after its tab is clicked");
  }
}

function writeManifest() {
  const all = walk(SITE).map((path) => ({ as: posix(relative(SITE, path)), path, bytes: statSync(path).size }));
  all.sort((a, b) => (b.as === "index.html") - (a.as === "index.html") || (a.as < b.as ? -1 : a.as > b.as ? 1 : 0));
  writeFileSync(join(EXPORT, "manifest.json"), JSON.stringify(all, null, 1) + "\n");

  const batches = [[]];
  let size = 0;
  for (const f of all) {
    const batch = batches.at(-1);
    if (batch.length && (batch.length >= BATCH_FILES || size + f.bytes > BATCH_BYTES)) { batches.push([]); size = 0; }
    batches.at(-1).push(f);
    size += f.bytes;
  }
  batches.forEach((b, i) => writeFileSync(join(EXPORT, `batch-${i + 1}.json`), JSON.stringify(b, null, 1) + "\n"));

  const sum = (list) => list.reduce((n, f) => n + f.bytes, 0);
  const mb = (n) => `${(n / 1e6).toFixed(2)} MB`;
  console.log(`\ntotal: ${all.length} files, ${sum(all)} bytes (${mb(sum(all))})`);
  const dirs = new Map();
  for (const f of all) {
    const d = f.as.includes("/") ? f.as.split("/")[0] + "/" : "(root)";
    dirs.set(d, [...(dirs.get(d) ?? []), f]);
  }
  for (const [d, list] of [...dirs].sort()) console.log(`  ${d.padEnd(12)} ${String(list.length).padStart(4)} files  ${mb(sum(list))}`);
  batches.forEach((b, i) => console.log(`batch-${i + 1}.json: ${b.length} files, ${mb(sum(b))}`));
  console.log("ten largest:");
  for (const f of [...all].sort((a, b) => b.bytes - a.bytes).slice(0, 10)) console.log(`  ${String(f.bytes).padStart(10)}  ${f.as}`);
  const byExt = new Map();
  for (const f of all) byExt.set(extname(f.as), (byExt.get(extname(f.as)) ?? 0) + 1);
  console.log("by extension: " + [...byExt].sort().map(([e, n]) => `${e}×${n}`).join(" "));
  const common = new Set([".html", ".css", ".js", ".json", ".svg", ".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4", ".webm"]);
  print("files outside HTML/CSS/JS/JSON and common image/video types",
    all.filter((f) => !common.has(extname(f.as)) && extname(f.as) !== ".woff2").map((f) => `${f.as}  ${f.bytes} bytes`));
  console.log(`  plus ${byExt.get(".woff2") ?? 0} .woff2 fonts`);

  const bad = all.filter((f) => NEVER.has(extname(f.as)) || f.bytes > MAX_FILE);
  if (bad.length) fail("forbidden files in the export: " + bad.map((f) => f.as).join(", "));
}

// ── Verification ─────────────────────────────────────────────────────────────

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".wasm": "application/wasm", ".riv": "application/octet-stream", ".mp4": "video/mp4", ".webm": "video/webm",
};

const POLICY = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; " +
  "font-src 'self'; media-src 'self'; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'";

function staticServer() {
  const server = createServer((req, res) => {
    let file = null;
    try {
      const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      if (path.startsWith(VERIFY_BASE)) {
        file = resolve(SITE, path.slice(VERIFY_BASE.length) || "index.html");
        if (!file.startsWith(SITE + sep)) file = null;
      }
      const size = statSync(file).size;
      const head = { "content-type": TYPES[extname(file)] || "application/octet-stream", "accept-ranges": "bytes" };
      if (CSP) head["content-security-policy"] = POLICY;
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
      const start = range ? Number(range[1]) : 0;
      const end = range && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (range) head["content-range"] = `bytes ${start}-${end}/${size}`;
      res.writeHead(range ? 206 : 200, { ...head, "content-length": end - start + 1 });
      if (req.method === "HEAD") res.end();
      else createReadStream(file, { start, end }).pipe(res);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  return new Promise((done, no) => server.once("error", no).listen(VERIFY_PORT, () => done(server)));
}

async function verify() {
  const base = `http://localhost:${VERIFY_PORT}${VERIFY_BASE}`;
  const server = await staticServer();
  const extra = walk(join(SITE, "reports")).filter((f) => f.endsWith(".html")).map((f) => posix(relative(SITE, f)));
  const got = await crawl(base, `verification${CSP ? " (strict CSP)" : ""}`, { extra });
  server.closeAllConnections();
  server.close();

  // Every video, downloaded whole from the export: same bytes as on disk.
  for (const f of walk(SITE).filter((f) => [".mp4", ".webm"].includes(extname(f)))) {
    const url = base + posix(relative(SITE, f));
    const again = await staticServer();
    const body = Buffer.from(await (await fetch(url)).arrayBuffer());
    again.closeAllConnections();
    again.close();
    const ok = body.equals(readFileSync(f));
    got.actions.push(`full download ${posix(relative(SITE, f))}: ${body.length} bytes, ${ok ? "identical" : "DIFFERENT"}`);
    if (!ok) got.problems.push(`video differs: ${url}`);
  }

  console.log(`\nverified ${got.routes} routes × ${SIZES.length} sizes = ${got.runs} completed page loads at ${base}`);
  const actions = new Map();
  for (const a of got.actions) actions.set(a, (actions.get(a) ?? 0) + 1);
  print("interactions", [...actions].sort().map(([a, n]) => (n > 1 ? `${a} (at ${n} sizes)` : a)));
  print("media transfers the browser cancelled after a good response", got.cancelled);
  print("page links that point outside the export (not crawled)", new Set([...got.leaving].sort()));
  print("failed requests", got.failed);
  print("HTTP status >= 400", got.errors);
  print("console errors", got.console);
  print("requests outside the base path", got.outside);
  print("requests to other hosts", got.external);
  print("other problems", got.problems);
  const clean = !(got.failed.size || got.errors.size || got.console.size || got.outside.size || got.external.size || got.problems.length);
  console.log(clean ? "VERIFY: clean" : "VERIFY: NOT CLEAN");
  if (!clean) process.exitCode = 1;
}

// ── Run ──────────────────────────────────────────────────────────────────────

const started = Date.now();
const key = fingerprint();
const found = await discover(key);

rmSync(EXPORT, { recursive: true, force: true });
mkdirSync(SITE, { recursive: true });
writeFileSync(CACHE, JSON.stringify(found, null, 1) + "\n");

for (const [url, file] of baseFiles()) copyInto(url, file);

const scanned = staticScan();
const excluded = [];
const missing = [];
let fromCrawl = 0, fromScan = 0, fromBoth = 0;
for (const url of [...new Set([...found.paths, ...scanned])].sort()) {
  const inCrawl = found.paths.includes(url), inScan = scanned.has(url);
  if (existsSync(join(SITE, url))) continue;
  // Files of the always-included directories are already there or are gone.
  const file = diskOf(url);
  if (!file) { missing.push(url); continue; }
  if (NEVER.has(extname(file)) || statSync(file).size > MAX_FILE) { excluded.push(url); continue; }
  if (/^(css|js|fonts|views|build)\//.test(url) || url === "index.html") continue;
  copyInto(url, file);
  if (inCrawl && inScan) fromBoth++;
  else if (inCrawl) fromCrawl++;
  else fromScan++;
}
console.log(`assets outside the prototype: ${fromBoth} found by crawl and scan, ${fromCrawl} by crawl only, ${fromScan} by scan only`);
print("referenced but excluded (PDF/TeX/map/over 30 MB)", excluded);
print("referenced strings with no file on disk", missing.filter((u) => !u.startsWith("build/")));

rewrite();
writeManifest();
const changed = fingerprint() !== key;
if (VERIFY) await verify();
if (changed) {
  console.log("WARNING: prototype files changed while this ran; run the export again. Changed:");
  for (const [url, f] of baseFiles()) if (statSync(f).mtimeMs > started) console.log("  " + url);
  process.exitCode = 1;
}
