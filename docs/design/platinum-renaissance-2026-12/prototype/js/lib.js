// Small shared helpers for the prototype's views.
import data from "../build/site-data.js";

export { data };

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const icon = (name) => `<svg class="i" aria-hidden="true"><use href="#i-${name}"/></svg>`;

export const isExternal = (href) => /^https?:/.test(href);

/** Link attributes for an href taken from site data: external links open in a new tab, as on the live site. */
export const linkAttrs = (href) => (isExternal(href) ? `href="${esc(href)}" target="_blank" rel="noreferrer"` : `href="${esc(href)}"`);

/** The arrow that follows a link label: out for external, forward for internal. */
export const goIcon = (href) => icon(isExternal(href) ? "out" : "arrow");

/** A status stamp. The key and its word both come from statusText in data/research.ts. */
export const stamp = (key) => {
  const label = data.statusText[key];
  return `<span class="stamp" data-s="${esc(key.toLowerCase())}"><b>${esc(key)}</b> ${esc(label ?? "")}</span>`;
};

/** "/blog/the-right-to-ship" -> "the-right-to-ship" */
export const slugOf = (href) => href.split("/").filter(Boolean).pop();

export const posts = data.blogPosts.map((p) => ({ ...p, slug: slugOf(p.href) }));

/** Bylines are stored as "Name · Role". Nova's carries the AI disclosure on the destination page. */
export const parseAuthor = (author) => {
  const [name, ...rest] = author.split("·").map((s) => s.trim());
  return { name, role: rest.join(" · "), isNova: name === "Nova" };
};

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Run fn on the next frame after layout has settled (fonts included). */
export const whenSettled = async (fn) => {
  try { await document.fonts.ready; } catch { /* fonts API missing: carry on */ }
  requestAnimationFrame(() => requestAnimationFrame(fn));
};
