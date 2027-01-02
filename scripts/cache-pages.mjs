// Puts the prerendered pages where the Worker's static-assets cache reads them, and fails the
// build when a page in the sitemap has no copy there.
// Same copy as `opennextjs-cloudflare populateCache`, which also needs a Cloudflare login.
//
//   node scripts/cache-pages.mjs [build folder]     (default: .open-next)
//
// The check runs here because Cloudflare deploys a merge as soon as `npm run build` passes. A page
// without a copy still works, but the Worker renders it again on every visit, and a long page then
// runs past the CPU limit (error 1102, #390).
import { cpSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { sitemapPages } from "./check-site.mjs";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const build = process.argv[2] ?? ".open-next";
const from = join(build, "cache");
const to = join(build, "assets/cdn-cgi/_next_cache");

if (!existsSync(from)) fail(`No prerendered pages in ${from}. Without them every visit renders the page again.`);
cpSync(from, to, { recursive: true });

// Next.js names the folder after the build. The Worker reads only its own build's folder, so a
// second one would hide a page that is missing from the first.
const builds = readdirSync(to).filter((name) => name !== "__fetch");
if (builds.length !== 1) fail(`Expected the pages of one build in ${to}, found ${builds.length}: ${builds.join(", ")}`);
const copies = join(to, builds[0]);

// Since Next.js 15.5.27 a copy is stored under its route, as route-cache/<kind>/<hash>/$/<page>.cache.
const files = new Map(
  readdirSync(copies, { recursive: true })
    .filter((file) => file.endsWith(".cache"))
    .map((file) => [file.split(sep).join("/").replace(/^route-cache\/[A-Z_]+\/[0-9a-f]{64}\/\$\//, ""), join(copies, file)]),
);

const sitemap = files.get("sitemap.xml.cache");
if (!sitemap) fail(`No sitemap in ${copies}, so the pages can't be checked.`);
const pages = sitemapPages(JSON.parse(readFileSync(sitemap, "utf8")).body ?? "", "https://build.invalid").map((url) =>
  decodeURIComponent(new URL(url).pathname).replace(/\/$/, ""),
);
if (!pages.length) fail(`The sitemap in ${copies} lists no pages, so they can't be checked.`);

const missing = pages.filter((page) => !files.has(`${page.slice(1) || "index"}.cache`));
if (missing.length) {
  fail(
    `${missing.length} of ${pages.length} pages in the sitemap were not prerendered:\n` +
      missing.map((page) => `  ${page || "/"}\n`).join("") +
      "The Worker would render each of them again on every visit. Look in the page and its layouts for what\n" +
      "makes it dynamic, such as `dynamic`, `cookies()`, `headers()` or `searchParams`.",
  );
}

console.log(`Cached ${files.size} prerendered pages, with all ${pages.length} in the sitemap among them.`);
