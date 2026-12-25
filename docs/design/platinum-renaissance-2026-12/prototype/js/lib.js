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

/** The word a status key stands for, in sentence case ("VRF" -> "Verified"). From statusText in data/research.ts. */
export const statusWord = (key) => {
  const w = data.statusText[key] ?? key;
  return w.charAt(0) + w.slice(1).toLowerCase();
};

/** A status stamp prints the short key alone. Its word is the tooltip and the spoken name. */
export const stamp = (key) =>
  `<span class="stamp" data-s="${esc(key.toLowerCase())}" title="${esc(statusWord(key))}"><b aria-hidden="true">${esc(key)}</b> <span class="sr-only">${esc(statusWord(key))}</span></span>`;

/** The key to the stamps on a page, as one sentence: "VRF is verified, ACT active, WIP experimental." */
export const stampKey = (keys) =>
  keys.map((k, i) => `<b>${esc(k)}</b> ${i === 0 ? "is " : ""}${esc(statusWord(k).toLowerCase())}`).join(", ") + ".";

/** "/blog/the-right-to-ship" -> "the-right-to-ship" */
export const slugOf = (href) => href.split("/").filter(Boolean).pop();

export const posts = data.blogPosts.map((p) => ({ ...p, slug: slugOf(p.href) }));

/** Bylines are stored as "Name · Role". Nova's carries the AI disclosure on the destination page. */
export const parseAuthor = (author) => {
  const [name, ...rest] = author.split("·").map((s) => s.trim());
  return { name, role: rest.join(" · "), isNova: name === "Nova" };
};

/** The compact canonical byline (docs/authorship/nova-editorial-authority.md), from the author records. */
export const compactByline = (author) => {
  const { name } = parseAuthor(author);
  if (name === data.nova.display_name) return `${name} · ${data.nova.role}, ${data.nova.organization}`;
  if (/^Marcus/.test(name)) return `Marcus Tiongson · ${data.marcus.role}, ${data.marcus.organization}`;
  return author;
};

/** Say something to assistive technology through the shell's polite status region. */
export const announce = (text) => {
  const el = document.getElementById("route-status");
  if (!el) return;
  el.textContent = ""; // so the same words are read out again
  setTimeout(() => { el.textContent = text; }, 40);
};

const copyTimers = new WeakMap();
/** Copy text, and confirm it on the button's label and to a screen reader. */
export async function copyFrom(btn, text) {
  const label = btn.querySelector("[data-copy-label]");
  try {
    await navigator.clipboard.writeText(text);
    btn.dataset.done = "true";
    if (label) label.textContent = "Copied";
    announce("Copied to the clipboard.");
  } catch {
    if (label) label.textContent = "Select and copy";
    announce("Copying was blocked. Select the text and copy it.");
  }
  clearTimeout(copyTimers.get(btn));
  copyTimers.set(btn, setTimeout(() => { delete btn.dataset.done; if (label) label.textContent = "Copy"; }, 1800));
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Run fn on the next frame after layout has settled (fonts included). */
export const whenSettled = async (fn) => {
  try { await document.fonts.ready; } catch { /* fonts API missing: carry on */ }
  requestAnimationFrame(() => requestAnimationFrame(fn));
};
