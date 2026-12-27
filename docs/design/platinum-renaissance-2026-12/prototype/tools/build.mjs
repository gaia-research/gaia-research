// Prototype build step. Nothing here ships to production.
//
// It produces two generated files under ../.build/ (gitignored):
//
//   site-data.js        The site's real content, loaded from data/blog.ts,
//                       data/research.ts and data/mcp.ts. The prototype never
//                       re-types a title, a status or a link.
//   islands/milim.js    The production Milim components (MilimLive, MilimPet,
//                       HeroMilimBridge) bundled unmodified, so the prototype
//                       runs the real character, companion and hand-off.
//   islands/pages.js    Every production article and report page
//                       (app/blog/*/page.tsx, app/research/**/page.tsx) as a
//                       lazily loaded chunk: real content, real figures, real
//                       interactive components. Presentation only is changed,
//                       by the transforms in tools/legacy.mjs.
//   legacy.css          The production stylesheets, scoped to a rendered page,
//                       recoloured and stripped of the old label styling. A
//                       fallback under css/read.css, which sets the new look.
//
// Usage: node tools/build.mjs        (from the prototype directory, after `npm ci`)

import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, renameSync } from "node:fs";
import { dirname, join, resolve, relative, basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transformSource, transformMarkdown, buildLegacyCss } from "./legacy.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PROTO = resolve(HERE, "..");
const REPO = resolve(PROTO, "../../../..");
const OUT = join(PROTO, ".build");

// ── WebP dimensions, read from the header (no image library needed) ─────────
function webpSize(file) {
  const b = readFileSync(file);
  const fourcc = b.toString("ascii", 12, 16);
  if (fourcc === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (fourcc === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (fourcc === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { width: 0, height: 0 };
}

// `@/…` is the repo root, as in tsconfig.json.
const atAlias = {
  name: "at-alias",
  setup(b) {
    b.onResolve({ filter: /^rive-runtime-real$/ }, () => ({ path: join(REPO, "node_modules/@rive-app/webgl2/rive.js") }));
    // The production header and footer are replaced by the prototype's shell.
    b.onResolve({ filter: /^@\/components\/SiteChrome$/ }, () => ({ path: join(PROTO, "tools/shims/site-chrome.tsx") }));
    b.onResolve({ filter: /^@\// }, async (args) => {
      const r = await b.resolve("./" + args.path.slice(2), { resolveDir: REPO, kind: args.kind });
      return r.errors.length ? { errors: r.errors } : { path: r.path };
    });
  },
};

// Next's static image import yields { src, width, height }. Mirror that shape
// with a prototype-relative URL: assets/generated/x.webp is served at
// generated/x.webp (see serve.mjs).
const staticImages = {
  name: "static-images",
  setup(b) {
    b.onLoad({ filter: /\.(webp|png|jpe?g)$/ }, (args) => {
      const rel = relative(REPO, args.path).split("\\").join("/");
      const url = rel.startsWith("assets/generated/") ? "generated/" + rel.slice("assets/generated/".length) : rel;
      const size = args.path.endsWith(".webp") ? webpSize(args.path) : { width: 0, height: 0 };
      return { contents: `export default ${JSON.stringify({ src: url, ...size })};`, loader: "js" };
    });
  },
};

// Production code addresses public files from the site root ("/milim/…").
// A statically hosted prototype has no site root, so those literals become
// document-relative. This is the only edit made to production modules, and it
// happens in the bundle, never in the source.
const relativePublicUrls = {
  name: "relative-public-urls",
  setup(b) {
    b.onLoad({ filter: /(milim-rive\/asset\.ts|MilimPet\.tsx|HeroMilimBridge\.tsx)$/ }, (args) => {
      const src = readFileSync(args.path, "utf8")
        // The pet sheet is read through a CSS custom property, where a relative
        // URL would resolve against the stylesheet. Make it absolute at runtime.
        .replace(/"\/(assets\/pets\/[^"]+)"/g, 'new URL("$1", document.baseURI).href')
        .replace(/"\/(assets|milim|rive)\//g, '"$1/');
      return { contents: src, loader: args.path.endsWith(".tsx") ? "tsx" : "ts" };
    });
  },
};

async function buildSiteData() {
  const tmp = join(OUT, "_site-data.bundle.mjs");
  await build({
    stdin: {
      contents: `
        import * as blog from "@/data/blog";
        import * as research from "@/data/research";
        import * as mcp from "@/data/mcp";
        import nova from "@/content/authors/nova.json";
        import marcus from "@/content/authors/marcus.json";
        const skills = research.skills.map((s) => ({
          ...s,
          name: research.displayName(s.slug),
          repoUrl: research.repoUrl(s.slug),
          installCmd: research.installCmd(s.slug),
          treeUrl: s.inTree ? research.treeUrl(s.slug) : null,
        }));
        export default {
          blogPosts: blog.blogPosts,
          researchEntries: research.researchEntries,
          statusText: research.statusText,
          skills,
          mcp: { ...mcp },
          nova,
          marcus,
        };`,
      resolveDir: REPO,
      loader: "ts",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: tmp,
    plugins: [atAlias, staticImages],
    logLevel: "warning",
  });
  const mod = await import(pathToFileURL(tmp).href + "?t=" + Date.now());
  const json = JSON.stringify(mod.default, null, 1);
  writeFileSync(
    join(OUT, "site-data.js"),
    "// GENERATED by tools/build.mjs from data/blog.ts, data/research.ts, data/mcp.ts and content/authors/*.json.\n" +
      "// Do not edit: change the source data and rebuild.\n" +
      `export default ${json};\n`,
  );
  rmSync(tmp);
  return mod.default;
}

// ── Production pages ─────────────────────────────────────────────────────────

/** Every article and report route on the live site, found on disk. */
function findPages() {
  const pages = {};
  const walk = (dir, key) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const sub = join(dir, entry.name);
      const subKey = `${key}/${entry.name}`;
      if (existsSync(join(sub, "page.tsx"))) pages[subKey] = `@/app/${subKey}/page`;
      walk(sub, subKey);
    }
  };
  walk(join(REPO, "app/blog"), "blog");
  walk(join(REPO, "app/research"), "research");
  return pages;
}

const misses = new Map();

// The page modules as a virtual manifest: route key -> lazy import.
const pagesManifest = (pages) => ({
  name: "pages-manifest",
  setup(b) {
    b.onResolve({ filter: /^pages-manifest$/ }, () => ({ path: "pages-manifest", namespace: "virtual" }));
    b.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({
      contents:
        "export const PAGES = {\n" +
        Object.entries(pages).map(([key, spec]) => `  ${JSON.stringify(key)}: () => import(${JSON.stringify(spec)}),`).join("\n") +
        "\n};\n",
      resolveDir: REPO,
      loader: "js",
    }));
  },
});

// Production sources rendered by the prototype get presentation transforms at
// load time (colours, label styling, the <main> wrapper, public URLs). Milim's
// own components are left exactly as they are.
const UNTOUCHED = /(components\/(MilimLive|HeroMilimBridge|MilimDragon)\.tsx|components\/MilimPet\/|lib\/(milim|pet)[^/]*)/;
const presentation = {
  name: "presentation",
  setup(b) {
    b.onLoad({ filter: /\/(app|components)\/.*\.(tsx|ts)$/ }, (args) => {
      const rel = relative(REPO, args.path).split("\\").join("/");
      if (rel.startsWith("..") || rel.startsWith("node_modules") || rel.startsWith("docs/") || UNTOUCHED.test(rel)) return null;
      return { contents: transformSource(readFileSync(args.path, "utf8"), misses), loader: args.path.endsWith(".tsx") ? "tsx" : "ts" };
    });
    b.onLoad({ filter: /\.md$/ }, (args) => ({ contents: transformMarkdown(readFileSync(args.path, "utf8")), loader: "text" }));
    // Page-scoped stylesheets are collected into legacy.css instead.
    b.onLoad({ filter: /\.css$/ }, () => ({ contents: "", loader: "js" }));
  },
};

async function buildIslands(pages) {
  await build({
    entryPoints: { milim: join(PROTO, "tools/islands-entry.tsx"), pages: join(PROTO, "tools/pages-runtime.tsx") },
    bundle: true,
    format: "esm",
    splitting: true,
    minify: true,
    outdir: join(OUT, "islands.next"),
    chunkNames: "chunk-[name]-[hash]",
    jsx: "automatic",
    target: "es2022",
    define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_GIT_COMMIT_SHA": '"prototype"' },
    alias: {
      "next/image": join(PROTO, "tools/shims/next-image.tsx"),
      "next/navigation": join(PROTO, "tools/shims/next-navigation.ts"),
      "next/link": join(PROTO, "tools/shims/next-link.tsx"),
      "next/script": join(PROTO, "tools/shims/next-script.tsx"),
      "@rive-app/webgl2": join(PROTO, "tools/shims/rive-webgl2.ts"),
      "@/components/SiteChrome": join(PROTO, "tools/shims/site-chrome.tsx"),
    },
    plugins: [pagesManifest(pages), atAlias, staticImages, relativePublicUrls, presentation],
    logLevel: "warning",
  });
}

function buildLegacy() {
  const css = buildLegacyCss(
    [
      join(REPO, "app/globals.css"),
      join(REPO, "app/research/orchestration-guide/guide.css"),
      join(REPO, "app/research/agent-playbook/playbook.css"),
    ],
    misses,
  );
  writeFileSync(join(OUT, "legacy.css"), css);
}

mkdirSync(OUT, { recursive: true });
const data = await buildSiteData();
const pages = findPages();
// Build beside the live bundle and swap, so a running prototype never sees a
// half-written directory.
rmSync(join(OUT, "islands.next"), { recursive: true, force: true });
await buildIslands(pages);
rmSync(join(OUT, "islands.old"), { recursive: true, force: true });
if (existsSync(join(OUT, "islands"))) renameSync(join(OUT, "islands"), join(OUT, "islands.old"));
renameSync(join(OUT, "islands.next"), join(OUT, "islands"));
rmSync(join(OUT, "islands.old"), { recursive: true, force: true });
buildLegacy();
console.log(
  `built .build/site-data.js (${data.blogPosts.length} posts, ${data.researchEntries.length} ledger entries, ${data.skills.length} skills), ` +
    `.build/islands/ (${Object.keys(pages).length} production pages) and .build/legacy.css`,
);
if (misses.size) {
  const top = [...misses.entries()].sort((a, b) => b[1] - a[1]);
  console.log(`${top.length} one-off colours mapped by rule (most used: ${top.slice(0, 8).map(([h, n]) => `#${h}×${n}`).join(" ")})`);
}
