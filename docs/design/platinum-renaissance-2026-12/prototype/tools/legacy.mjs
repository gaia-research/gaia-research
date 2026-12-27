// Presentation transforms applied when the prototype renders production pages.
//
// The prototype mounts the real page components (app/blog/**, app/research/**)
// so that every word, figure and interaction is the live site's. Those sources
// were written for the old obsidian canvas: colours typed as hex, labels set in
// tracked-out capitals, glows and glass. The functions here move that
// presentation into the new world at build time. Sources are never edited.
//
// Each rule below is also a migration rule for the engineering campaign. The
// handoff lists them (HANDOFF.md, "Moving the article figures").

import postcss from "postcss";
import { readFileSync } from "node:fs";
import { RECOLOUR, ROLES, byRule, textTone } from "./figure-palette.mjs";

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const INK = hexToRgb(ROLES.ink.hex);

const expand3 = (h) => (h.length === 3 ? h.split("").map((c) => c + c).join("") : h);

// Three-digit values are mapped only when they are in the table: "#800" in a
// sentence is a pull request, not a colour.
function mapHex(h, misses) {
  const key = h.toLowerCase();
  if (RECOLOUR[key]) return RECOLOUR[key];
  if (key.length === 3) return RECOLOUR[expand3(key)] && /[a-f]/.test(key) ? RECOLOUR[expand3(key)] : null;
  misses?.set(key, (misses.get(key) ?? 0) + 1);
  return byRule(key);
}

/** Recolour every typed colour in a string: #rgb, #rrggbb, #rrggbbaa, rgb(), rgba(). */
export function recolourAll(text, misses) {
  return text
    .replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (m, h) => {
      const alpha = h.length === 8 ? h.slice(6) : "";
      const base = h.length === 8 ? h.slice(0, 6) : h;
      const to = mapHex(base, misses);
      return to ? to + alpha : m;
    })
    .replace(/rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*(?:[,/]\s*([\d.]+%?)\s*)?\)/g, (m, r, g, b, a) => {
      const hex = [r, g, b].map((v) => Number(v).toString(16).padStart(2, "0")).join("");
      // A black veil on a dark page is a shadow or a dimmer. On paper it stays
      // dark but much lighter.
      if (hex === "000000") {
        const alpha = a === undefined ? 1 : a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
        return `rgba(${INK.join(", ")}, ${Math.round(alpha * 0.3 * 1000) / 1000})`;
      }
      const to = mapHex(hex, misses);
      const [nr, ng, nb] = hexToRgb(to);
      return a === undefined ? `rgb(${nr}, ${ng}, ${nb})` : `rgba(${nr}, ${ng}, ${nb}, ${a})`;
    });
}

// Declarations the new world does not carry: tracked-out capitals, glows, glass.
const DROP_PROPS = new Set(["text-transform", "backdrop-filter", "-webkit-backdrop-filter", "text-shadow", "box-shadow"]);

function dropDecl(prop, value) {
  const p = prop.toLowerCase();
  const v = value.trim().toLowerCase();
  if (p === "text-transform") return v === "uppercase";
  if (p === "letter-spacing") return /^\+?(\d|\.\d)/.test(v) && parseFloat(v) > 0;
  if (p === "filter") return /drop-shadow|blur/.test(v);
  if (p === "color-scheme") return true;
  return DROP_PROPS.has(p);
}

/** Normalise CSS that lives inside a string (an inline <style> block in a component). */
export function normaliseCssText(css) {
  return css.replace(/(^|[;{\s])([a-z-]+)\s*:\s*([^;{}]+?)\s*(;|(?=\}))/gi, (m, lead, prop, value, end) =>
    dropDecl(prop, value) ? lead : m,
  );
}

const CAMEL = {
  textTransform: "text-transform",
  letterSpacing: "letter-spacing",
  backdropFilter: "backdrop-filter",
  WebkitBackdropFilter: "-webkit-backdrop-filter",
  textShadow: "text-shadow",
  boxShadow: "box-shadow",
  filter: "filter",
};

/** Transform one production TSX/TS source file for the prototype bundle. */
export function transformSource(src, misses) {
  let out = src;

  // 1. The prototype shell owns <main>; a rendered page is a region inside it.
  out = out.replace(/<main id="main" className=/g, '<div data-page-main="" className=').replace(/<\/main>/g, "</div>");

  // 1b. A video frame must not contact its host until the reader asks: the
  //     address moves to a data attribute and the reading view builds a
  //     click-to-play still from it.
  out = out.replace(/(<iframe\b[^>]*?)\bsrc=("https:\/\/www\.youtube[^"]*")/g, "$1data-video-src=$2");

  // 2. Public files are addressed relative to the document, not the site root.
  out = out.replace(/(["'`(])\/(assets|reports|milim|rive)\//g, "$1$2/");

  // 3. Inline style objects: drop the old world's label styling.
  out = out.replace(/\b(textTransform|letterSpacing|backdropFilter|WebkitBackdropFilter|textShadow|boxShadow|filter)\s*:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|-?[\d.]+)\s*,?/g, (m, prop, raw) => {
    const value = /^["'`]/.test(raw) ? raw.slice(1, -1) : raw;
    return dropDecl(CAMEL[prop], value) ? "" : m;
  });

  // 4. SVG attributes that do the same job.
  out = out.replace(/\s(?:letterSpacing|textTransform)=(?:"[^"]*"|\{[^}]*\})/g, (m) => {
    const v = m.match(/=(?:"([^"]*)"|\{["']?([^}"']*)["']?\})/);
    const value = v?.[1] ?? v?.[2] ?? "";
    return /uppercase/.test(value) || parseFloat(value) > 0 ? "" : m;
  });

  // 5. Inline <style> blocks and CSS-in-template-literals.
  out = out.replace(/`([^`]*\{[^`]*:[^`]*\}[^`]*)`/g, (m, css) => (/[.#@a-z-]+[^{}]*\{[^{}]*:[^{}]*\}/i.test(css) ? "`" + normaliseCssText(css) + "`" : m));

  // 6. Named white and black in colour positions.
  out = out
    .replace(/\b(fill|stroke|color|stopColor|floodColor|background|backgroundColor|borderColor)(\s*[=:]\s*)(["'])white\3/g, `$1$2$3${ROLES.ink.hex}$3`)
    .replace(/\b(fill|stroke|color|stopColor|floodColor|background|backgroundColor|borderColor)(\s*[=:]\s*)(["'])black\3/g, `$1$2$3${ROLES.paper.hex}$3`)
    .replace(/(color|background|background-color|fill|stroke)(\s*:\s*)white\b/g, `$1$2${ROLES.ink.hex}`)
    .replace(/(color|background|background-color|fill|stroke)(\s*:\s*)black\b/g, `$1$2${ROLES.paper.hex}`);

  // 7. White as a surface is paper; white anywhere else was text on the dark canvas.
  out = out.replace(/\b(background|backgroundColor|background-color)(\s*[:=]\s*)(["']?)#(?:fff|ffffff)\b/gi, `$1$2$3${ROLES.paper.hex}`);

  // 8. Typed colours.
  out = recolourAll(out, misses);

  // 8b. Marker and gradient ids that are named after a colour ("arr-38bdf8")
  //     follow that colour, so `url(#arr-${colour})` still finds its marker.
  out = out.replace(/(\bid=)(["'])([\w-]*-)([0-9a-fA-F]{6})\2/g, (m, pre, q, stem, hex) => {
    const to = mapHex(hex, null);
    return to ? `${pre}${q}${stem}${to.slice(1)}${q}` : m;
  });

  // 9. Colour typed on text takes its family's readable tone: SVG <text> and
  //    <tspan> fills, and `color` in style objects and inline CSS.
  const tone = (m, pre, hex) => pre + textTone("#" + hex);
  out = out.replace(/<(?:text|tspan)\b[^>]*>/g, (tag) => tag.replace(/(\bfill=["'{]+["']?)#([0-9a-fA-F]{6})\b/g, tone));
  out = out.replace(/(\bcolor\s*:\s*["']?)#([0-9a-fA-F]{6})\b/g, tone);
  return out;
}

/** Markdown bodies: only public-file URLs change. */
export function transformMarkdown(md) {
  return md.replace(/(\]\(|src=")\/(assets|reports)\//g, "$1$2/");
}

// ── The legacy stylesheet ────────────────────────────────────────────────────
// The old site's CSS, scoped so it can only reach a rendered production page
// (`.legacy`), recoloured, and stripped of the old label styling. It is the
// fallback that keeps every long-tail component laid out; css/read.css is
// loaded after it and sets the new world's reading system on top.

const SCOPE = ":where(.legacy)";

function scopeSelector(sel) {
  const s = sel.trim();
  if (/^(:root|html|body)$/.test(s)) return ".legacy";
  if (/^(:root|html|body)(?=[\s.:>\[])/.test(s)) return s.replace(/^(:root|html|body)/, ".legacy");
  return `${SCOPE} ${s}`;
}

export function buildLegacyCss(files, misses) {
  let out = "/* GENERATED by tools/build.mjs from the production stylesheets. Do not edit. */\n";
  for (const file of files) {
    const root = postcss.parse(readFileSync(file, "utf8"), { from: file });
    root.walkAtRules((at) => {
      if (at.name === "import" || at.name === "font-face") at.remove();
    });
    root.walkRules((rule) => {
      const parent = rule.parent;
      if (parent?.type === "atrule" && /keyframes$/i.test(parent.name)) return;
      // Page-level rules (html, body, :root) carry the old canvas: its grid
      // background, its fonts. Only their custom properties come across.
      if (rule.selectors.every((sel) => /^(:root|html|body)$/.test(sel.trim()))) {
        rule.walkDecls((decl) => { if (!decl.prop.startsWith("--")) decl.remove(); });
      }
      rule.selectors = rule.selectors.map(scopeSelector);
    });
    root.walkDecls((decl) => {
      if (dropDecl(decl.prop, decl.value)) {
        decl.remove();
        return;
      }
      decl.value = recolourAll(decl.value, misses).replace(/(["'(])\/(assets|reports|milim|rive)\//g, "$1../$2/");
    });
    // Rules emptied by the pass above add nothing.
    root.walkRules((rule) => {
      if (rule.nodes.length === 0) rule.remove();
    });
    out += `\n/* ── ${file.split("/").slice(-3).join("/")} ── */\n${root.toString()}\n`;
  }
  return out;
}
